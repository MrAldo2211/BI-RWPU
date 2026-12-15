import { ExpenseCategory, Product, Transaction, TransactionType } from '../types';
import { formatRupiah, getCurrentTimeHm, getTodayIso } from './format';

interface ParseResult {
  transaction: Transaction | null;
  botReply: string;
  parsedSummary: string;
}

const PRODUCT_KEYWORDS: { productId: string; keywords: string[] }[] = [
  { productId: 'prod-geprek-matah', keywords: ['matah', 'sambal matah'] },
  { productId: 'prod-geprek-ori', keywords: ['geprek', 'ayam geprek'] },
  { productId: 'prod-kopi-aren', keywords: ['kopi', 'kopi susu', 'aren'] },
  { productId: 'prod-telor-crispy', keywords: ['telor', 'telur', 'crispy'] },
  { productId: 'prod-mie-goreng', keywords: ['mie', 'mie goreng'] },
  { productId: 'prod-teh-jumbo', keywords: ['teh', 'es teh'] },
  { productId: 'prod-matcha', keywords: ['matcha'] },
  { productId: 'prod-pisang-keju', keywords: ['pisang', 'pisang goreng'] },
];

function extractAmount(rawText: string): number | null {
  const text = rawText.toLowerCase().replace(/rp\.?\s*/g, '');

  // Match patterns like 180rb, 1.5jt, 1,5 jt, 45k, 15 rebu, 120.000
  const unitMatch = text.match(/\b(\d+(?:[.,]\d+)?)\s*(jt|juta|jutaan|rb|ribu|rebu|k)\b/);
  if (unitMatch) {
    const numStr = unitMatch[1].replace(',', '.');
    const val = parseFloat(numStr);
    const unit = unitMatch[2];
    if (unit.startsWith('jt') || unit.startsWith('juta')) return Math.round(val * 1_000_000);
    return Math.round(val * 1_000);
  }

  const slangMap: { pattern: RegExp; amount: number }[] = [
    { pattern: /\bsetengah\s+juta\b/, amount: 500_000 },
    { pattern: /\bsejuta\b/, amount: 1_000_000 },
    { pattern: /\bgoban\b/, amount: 50_000 },
    { pattern: /\bceban\b/, amount: 10_000 },
    { pattern: /\bgoceng\b/, amount: 5_000 },
    { pattern: /\bseceng\b/, amount: 1_000 },
    { pattern: /\bseribu\b/, amount: 1_000 },
  ];
  for (const s of slangMap) {
    if (s.pattern.test(text)) return s.amount;
  }

  // Match formatted thousand digits like 180.000 or plain 50000
  const plainMatches = text.match(/\b\d{1,3}(?:\.\d{3})+\b|\b[1-9]\d{3,8}\b/g);
  if (plainMatches && plainMatches.length > 0) {
    const nums = plainMatches.map((s) => Number(s.replace(/\./g, '')));
    return Math.max(...nums);
  }

  const rpMatch = rawText.toLowerCase().match(/\brp\.?\s*(\d+)\b/);
  if (rpMatch) return Number(rpMatch[1]);

  return null;
}

function looksLikeChatOrQuestion(rawText: string): boolean {
  const trimmed = rawText.trim();
  if (!trimmed) return true;
  if (trimmed.includes('?')) return true;
  if (
    /^(?:emang|apakah|kenapa|kok|gimana|bagaimana|berapa|siapa|dari\s+mana|apa\s+itu|bisa\s+ga|bisa\s+nggak|kok\s+bisa|tolong\s+jelasin|jelasin)\b/i.test(
      trimmed
    )
  ) {
    return true;
  }
  if (
    /^(?:halo|hai|hi|tes|test|testing|p|pagi|siang|sore|malam|makasih|terima\s+kasih|oke|ok|siap|mantap|sip|yo|bro|min|permisi)[\s!.,]*$/i.test(
      trimmed
    )
  ) {
    return true;
  }
  return false;
}

function extractQty(rawText: string): number {
  const match = rawText.toLowerCase().match(/(?:jual|laku|terjual|order|beli)\s+(\d{1,3})\b/);
  if (match) {
    const q = Number(match[1]);
    if (q > 0 && q <= 500) return q;
  }
  const anySmallNum = rawText.toLowerCase().match(/\b(\d{1,2})\s*(?:porsi|cup|gelas|pcs|bungkus|box)\b/);
  if (anySmallNum) return Number(anySmallNum[1]);
  return 1;
}

function matchProduct(rawText: string, products: Product[]): Product | undefined {
  const lower = rawText.toLowerCase();
  for (const mapping of PRODUCT_KEYWORDS) {
    if (mapping.keywords.some((kw) => lower.includes(kw))) {
      return products.find((p) => p.id === mapping.productId);
    }
  }
  return undefined;
}

export function parseWhatsAppMessage(
  rawText: string,
  products: Product[],
  source: 'whatsapp-text' | 'whatsapp-voice' = 'whatsapp-text'
): ParseResult {
  const lower = rawText.toLowerCase();

  const personalKeywords = [
    'pribadi',
    'keluarga',
    'bensin motor',
    'pulsa pribadi',
    'jajan anak',
    'ambil kas',
    'nilep',
    'keperluan rumah',
  ];
  const isPersonalLeak = personalKeywords.some((k) => lower.includes(k));

  const incomeKeywords = ['jual', 'laku', 'terjual', 'order', 'masuk', 'omzet', 'gofood', 'grabfood', 'qris', 'dapet', 'dapat'];
  const expenseKeywords = ['beli', 'belanja', 'bayar', 'keluar', 'gaji', 'listrik', 'wifi', 'gas', 'sewa', 'bensin', 'restock', 'ambil', 'kulakan', 'jajan'];

  const hasIncomeWord = incomeKeywords.some((k) => lower.includes(k));
  const hasExpenseWord = expenseKeywords.some((k) => lower.includes(k));
  const amount = extractAmount(rawText);

  if (
    looksLikeChatOrQuestion(rawText) ||
    amount === null ||
    amount <= 0 ||
    (!isPersonalLeak && !hasExpenseWord && !hasIncomeWord)
  ) {
    return {
      transaction: null,
      botReply:
        'Pesan ini tidak dicatat ke pembukuan karena bukan transaksi atau nominal rupiahnya belum disebutkan. Untuk mencatat, ketik santai beserta nominalnya, contoh: "laku 5 kopi susu 90rb" atau "beli gas 22rb".',
      parsedSummary: '',
    };
  }

  let type: TransactionType = 'pemasukan';
  if (isPersonalLeak || hasExpenseWord) {
    type = 'pengeluaran';
  }

  let category: ExpenseCategory = 'Penjualan';
  if (type === 'pengeluaran') {
    if (isPersonalLeak) {
      category = 'Pribadi (Tercampur)';
    } else if (lower.includes('gaji') || lower.includes('karyawan') || lower.includes('upah')) {
      category = 'Gaji Karyawan';
    } else if (lower.includes('cup') || lower.includes('kemasan') || lower.includes('box') || lower.includes('plastik') || lower.includes('sedotan')) {
      category = 'Kemasan';
    } else if (
      lower.includes('listrik') ||
      lower.includes('wifi') ||
      lower.includes('gas') ||
      lower.includes('air') ||
      lower.includes('sewa') ||
      lower.includes('galon') ||
      lower.includes('es batu')
    ) {
      category = 'Operasional';
    } else {
      category = 'Bahan Baku';
    }
  }

  const matchedProduct = type === 'pemasukan' ? matchProduct(rawText, products) : undefined;
  const qty = extractQty(rawText);

  const transaction: Transaction = {
    id: `tx-${Date.now()}`,
    date: getTodayIso(),
    time: getCurrentTimeHm(),
    type,
    category,
    description: rawText.trim(),
    amount,
    productId: matchedProduct?.id,
    qty: matchedProduct ? qty : undefined,
    source,
    isPersonalLeak,
  };

  const typeLabel = type === 'pemasukan' ? 'PEMASUKAN' : 'PENGELUARAN';
  const parsedSummary = `${typeLabel} • ${category} • ${formatRupiah(amount)}`;

  let botReply = '';
  if (isPersonalLeak) {
    botReply = `Peringatan Kas Tercampur! Pengeluaran pribadi sebesar ${formatRupiah(amount)} telah dipisahkan ke kategori "Pribadi (Tercampur)" agar laba usaha Anda tetap akurat.`;
  } else if (type === 'pemasukan' && matchedProduct) {
    const estGross = (matchedProduct.sellingPrice - matchedProduct.hpp) * qty;
    botReply = `Tercatat! Penjualan ${qty}x ${matchedProduct.name} (${formatRupiah(amount)}) masuk ke kas. Estimasi laba kotor: ${formatRupiah(estGross)}.`;
  } else if (type === 'pemasukan') {
    botReply = `Siap! Pemasukan sebesar ${formatRupiah(amount)} berhasil dicatat dan langsung memperbarui grafik dashboard.`;
  } else {
    botReply = `Tercatat! Pengeluaran kategori ${category} sebesar ${formatRupiah(amount)} sudah masuk ke pembukuan hari ini.`;
  }

  return { transaction, botReply, parsedSummary };
}
