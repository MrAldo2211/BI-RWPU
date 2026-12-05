import { ExpenseCategory, Product, Transaction, TransactionType } from '../types';
import { formatRupiah, getCurrentTimeHm, getTodayIso } from './format';

interface ParseResult {
  transaction: Transaction;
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

  // Match patterns like 180rb, 1.5jt, 1,5 jt, 45k, 120.000
  const unitMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)\b/);
  if (unitMatch) {
    const numStr = unitMatch[1].replace(',', '.');
    const val = parseFloat(numStr);
    const unit = unitMatch[2];
    if (unit === 'jt' || unit === 'juta') return Math.round(val * 1_000_000);
    return Math.round(val * 1_000);
  }

  // Match formatted thousand digits like 180.000 or plain 50000
  const plainMatches = text.match(/\b\d{1,3}(?:\.\d{3})+\b|\b\d{4,9}\b/g);
  if (plainMatches && plainMatches.length > 0) {
    // Take the largest numeric token (likely price rather than qty)
    const nums = plainMatches.map((s) => Number(s.replace(/\./g, '')));
    return Math.max(...nums);
  }

  return null;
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
    'keperluan rumah',
  ];
  const isPersonalLeak = personalKeywords.some((k) => lower.includes(k));

  const incomeKeywords = ['jual', 'laku', 'terjual', 'order', 'masuk', 'omzet', 'gofood', 'grabfood', 'qris'];
  const expenseKeywords = ['beli', 'belanja', 'bayar', 'keluar', 'gaji', 'listrik', 'wifi', 'gas', 'sewa', 'bensin', 'restock', 'ambil'];

  let type: TransactionType = 'pemasukan';
  if (isPersonalLeak || expenseKeywords.some((k) => lower.includes(k))) {
    type = 'pengeluaran';
  } else if (incomeKeywords.some((k) => lower.includes(k))) {
    type = 'pemasukan';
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
      lower.includes('galon')
    ) {
      category = 'Operasional';
    } else {
      category = 'Bahan Baku';
    }
  }

  const matchedProduct = type === 'pemasukan' ? matchProduct(rawText, products) : undefined;
  const qty = extractQty(rawText);
  let amount = extractAmount(rawText);

  if (amount === null) {
    if (matchedProduct) {
      amount = matchedProduct.sellingPrice * qty;
    } else {
      amount = 50000;
    }
  }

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
