export interface ParsedTransactionItem {
  type: 'pemasukan' | 'pengeluaran';
  category:
    | 'Penjualan'
    | 'Bahan Baku'
    | 'Operasional'
    | 'Gaji Karyawan'
    | 'Kemasan'
    | 'Pribadi (Tercampur)';
  description: string;
  amount: number;
  product_slug: string | null;
  qty: number | null;
  is_personal_leak: boolean;
  stock_slug: string | null;
  stock_delta: number;
}

export interface GeminiParseResult {
  usedAi: boolean;
  intent: 'transaction' | 'question' | 'chat';
  transactions: ParsedTransactionItem[];
  botReply: string;
  parsedSummary: string;
}

interface ProductPromptItem {
  slug: string;
  name: string;
  selling_price?: number;
  sellingPrice?: number;
  hpp: number;
  stock_slug?: string | null;
}

interface StockPromptItem {
  slug: string;
  name: string;
  unit: string;
  current_stock?: number;
  currentStock?: number;
}

function formatIdr(val: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(Math.round(Math.abs(val)))}`;
}

const GEMINI_MODEL_FALLBACKS = [
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
] as const;

const SLANG_NOMINAL_MAP: { pattern: RegExp; amount: number }[] = [
  { pattern: /\bsetengah\s+juta\b/i, amount: 500_000 },
  { pattern: /\bsejuta\b/i, amount: 1_000_000 },
  { pattern: /\bgoban\b/i, amount: 50_000 },
  { pattern: /\bceban\b/i, amount: 10_000 },
  { pattern: /\bgoceng\b/i, amount: 5_000 },
  { pattern: /\bseceng\b/i, amount: 1_000 },
  { pattern: /\bseribu\b/i, amount: 1_000 },
  { pattern: /\bcepek\b/i, amount: 100 },
];

export function hasExplicitNominal(rawText: string): boolean {
  const text = (rawText || '').trim();
  if (!text) return false;
  if (/\b\d+(?:[.,]\d+)?\s*(jt|juta|jutaan|rb|ribu|rebu|k)\b/i.test(text)) return true;
  if (/\b\d{1,3}(?:\.\d{3})+\b|\b[1-9]\d{3,8}\b/.test(text)) return true;
  if (/\brp\.?\s*\d+/i.test(text)) return true;
  if (
    /\b(goceng|ceban|goban|seceng|cepek|seribu|sejuta|setengah\s+juta|(?:dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|dua\s+puluh|tiga\s+puluh|empat\s+puluh|lima\s+puluh|seratus|dua\s+ratus|lima\s+ratus)\s+(?:ribu|rebu|rb|juta|jt))\b/i.test(
      text
    )
  ) {
    return true;
  }
  return false;
}

function looksLikeQuestionOrChitChat(rawText: string): boolean {
  const text = (rawText || '').trim();
  if (!text) return true;
  if (text.includes('?')) return true;
  if (
    /^(?:emang|apakah|kenapa|kok|gimana|bagaimana|berapa|siapa|dari\s+mana|apa\s+itu|bisa\s+ga|bisa\s+nggak|kok\s+bisa|tolong\s+jelasin|jelasin)\b/i.test(
      text
    )
  ) {
    return true;
  }
  if (
    /^(?:halo|hai|hi|tes|test|testing|p|pagi|siang|sore|malam|makasih|terima\s+kasih|oke|ok|siap|mantap|sip|yo|bro|min|permisi)[\s!.,]*$/i.test(
      text
    )
  ) {
    return true;
  }
  return false;
}

function extractFallbackAmount(rawText: string): number | null {
  const clean = rawText.toLowerCase().replace(/rp\.?\s*/g, '');
  const unitMatch = clean.match(/\b(\d+(?:[.,]\d+)?)\s*(jt|juta|jutaan|rb|ribu|rebu|k)\b/);
  if (unitMatch) {
    const val = parseFloat(unitMatch[1].replace(',', '.'));
    return unitMatch[2].startsWith('jt') || unitMatch[2].startsWith('juta')
      ? Math.round(val * 1_000_000)
      : Math.round(val * 1_000);
  }

  for (const slang of SLANG_NOMINAL_MAP) {
    if (slang.pattern.test(clean)) {
      return slang.amount;
    }
  }

  const plain = clean.match(/\b\d{1,3}(?:\.\d{3})+\b|\b[1-9]\d{3,8}\b/g);
  if (plain && plain.length > 0) {
    return Math.max(...plain.map((s) => Number(s.replace(/\./g, ''))));
  }

  const rpMatch = rawText.toLowerCase().match(/\brp\.?\s*(\d+)\b/);
  if (rpMatch) {
    return Number(rpMatch[1]);
  }

  return null;
}

const PERSONAL_LEAK_WORDS = [
  'pribadi',
  'keluarga',
  'bensin motor',
  'pulsa pribadi',
  'jajan anak',
  'ambil kas',
  'nilep',
  'keperluan rumah',
];

const EXPENSE_WORDS = [
  'beli',
  'belanja',
  'bayar',
  'keluar',
  'gaji',
  'listrik',
  'wifi',
  'gas',
  'sewa',
  'bensin',
  'restock',
  'ambil',
  'kulakan',
  'jajan',
];

const INCOME_WORDS = [
  'jual',
  'laku',
  'terjual',
  'order',
  'masuk',
  'omzet',
  'gofood',
  'grabfood',
  'qris',
  'dapet',
  'dapat',
];

function parseSingleFallbackClause(
  rawClause: string,
  products: ProductPromptItem[],
  inheritedType?: 'pemasukan' | 'pengeluaran'
): ParsedTransactionItem | null {
  const clause = (rawClause || '').trim();
  const lower = clause.toLowerCase();
  const amount = extractFallbackAmount(clause);
  if (amount === null || amount <= 0) {
    return null;
  }

  const isPersonalLeak = PERSONAL_LEAK_WORDS.some((k) => lower.includes(k));
  const hasExpenseWord = EXPENSE_WORDS.some((k) => lower.includes(k));
  const hasIncomeWord = INCOME_WORDS.some((k) => lower.includes(k));

  let type: 'pemasukan' | 'pengeluaran';
  if (isPersonalLeak || hasExpenseWord) {
    type = 'pengeluaran';
  } else if (hasIncomeWord) {
    type = 'pemasukan';
  } else if (inheritedType) {
    type = inheritedType;
  } else {
    return null;
  }

  let category: ParsedTransactionItem['category'] = 'Penjualan';
  if (type === 'pengeluaran') {
    if (isPersonalLeak) category = 'Pribadi (Tercampur)';
    else if (lower.includes('gaji') || lower.includes('karyawan')) category = 'Gaji Karyawan';
    else if (lower.includes('cup') || lower.includes('kemasan') || lower.includes('plastik')) category = 'Kemasan';
    else if (
      lower.includes('listrik') ||
      lower.includes('wifi') ||
      lower.includes('gas') ||
      lower.includes('air') ||
      lower.includes('es batu')
    ) {
      category = 'Operasional';
    } else {
      category = 'Bahan Baku';
    }
  }

  const qtyMatch = lower.match(/(?:jual|laku|terjual|order|beli)\s+(\d{1,3})\b/);
  const qty = qtyMatch ? Number(qtyMatch[1]) : 1;

  let matched: ProductPromptItem | undefined;
  if (type === 'pemasukan') {
    matched = products.find((p) => {
      const pname = p.name.toLowerCase();
      return pname.split(' ').some((w) => w.length >= 4 && lower.includes(w));
    });
  }

  return {
    type,
    category,
    description: clause.slice(0, 120),
    amount,
    product_slug: matched?.slug ?? null,
    qty: matched ? qty : null,
    is_personal_leak: isPersonalLeak,
    stock_slug: matched?.stock_slug ?? null,
    stock_delta: 0,
  };
}

function fallbackDeterministicParse(
  rawText: string,
  products: ProductPromptItem[]
): GeminiParseResult {
  const text = (rawText || '').trim();

  if (looksLikeQuestionOrChitChat(text) || !hasExplicitNominal(text)) {
    return {
      usedAi: false,
      intent: text.includes('?') ? 'question' : 'chat',
      transactions: [],
      botReply:
        'Pesan ini tidak dicatat ke pembukuan karena bukan transaksi atau nominal rupiahnya belum disebutkan. Untuk mencatat, ketik santai saja beserta nominalnya, contoh: "laku 5 kopi susu 90rb" atau "beli gas 22rb".',
      parsedSummary: '',
    };
  }

  const segments = text
    .split(
      /\s*(?:,\s*(?:terus|trus|lalu|sama|dan|juga)\s+|;\s*|\n+|,\s+|\s+(?:terus|trus|lalu)\s+|\s+(?:sama|dan|&)\s+)/i
    )
    .map((s) => s.trim())
    .filter(Boolean);

  const nominalSegments = segments.filter((seg) => hasExplicitNominal(seg));
  const items: ParsedTransactionItem[] = [];

  if (nominalSegments.length >= 2) {
    let lastType: 'pemasukan' | 'pengeluaran' | undefined;
    for (const seg of nominalSegments) {
      const parsedItem = parseSingleFallbackClause(seg, products, lastType);
      if (parsedItem) {
        items.push(parsedItem);
        lastType = parsedItem.type;
      }
    }
  } else {
    const single = parseSingleFallbackClause(text, products);
    if (single) {
      items.push(single);
    }
  }

  if (items.length === 0) {
    return {
      usedAi: false,
      intent: text.includes('?') ? 'question' : 'chat',
      transactions: [],
      botReply:
        'Pesan ini tidak dicatat ke pembukuan karena bukan transaksi atau nominal rupiahnya belum disebutkan. Untuk mencatat, ketik santai saja beserta nominalnya, contoh: "laku 5 kopi susu 90rb" atau "beli gas 22rb".',
      parsedSummary: '',
    };
  }

  if (items.length === 1) {
    const item = items[0];
    const summary = `${item.type === 'pemasukan' ? 'PEMASUKAN' : 'PENGELUARAN'} • ${item.category} • ${formatIdr(item.amount)}`;
    const botReply = item.is_personal_leak
      ? `Peringatan Kas Tercampur! Pengeluaran pribadi ${formatIdr(item.amount)} dipisahkan ke kategori "Pribadi (Tercampur)" agar laba usaha tetap akurat.`
      : `Tercatat! ${summary} sudah masuk pembukuan & dashboard diperbarui.`;
    return { usedAi: false, intent: 'transaction', transactions: items, botReply, parsedSummary: summary };
  }

  const summary = items
    .map((it) => `${it.type === 'pemasukan' ? '+' : '-'}${formatIdr(it.amount)} (${it.category})`)
    .join(', ');
  const botReply = `Tercatat ${items.length} transaksi sekaligus (${summary}) & dashboard diperbarui.`;

  return { usedAi: false, intent: 'transaction', transactions: items, botReply, parsedSummary: summary };
}

async function callGeminiEndpoint(
  model: string,
  apiKey: string,
  parts: unknown[]
): Promise<Response> {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
    }
  );
}

export async function parseWithGemini(params: {
  text?: string;
  imageBase64?: string;
  mimeType?: string;
  products?: ProductPromptItem[];
  stocks?: StockPromptItem[];
  businessName?: string;
}): Promise<GeminiParseResult> {
  const {
    text = '',
    imageBase64,
    mimeType = 'image/jpeg',
    products = [],
    stocks = [],
    businessName = 'UMKM',
  } = params;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallbackDeterministicParse(text, products);
  }

  const productListText = products
    .map(
      (p) =>
        `- slug: "${p.slug}", nama: "${p.name}", harga_jual: ${p.selling_price ?? p.sellingPrice ?? 0}, hpp: ${p.hpp}`
    )
    .join('\n');

  const stockListText = stocks
    .map((s) => `- slug: "${s.slug}", nama: "${s.name}", unit: "${s.unit}"`)
    .join('\n');

  const systemInstruction = `Kamu adalah asisten keuangan & pencatat pembukuan untuk UMKM Indonesia bernama Ronggo Warsito Pranoto Utomo (RWPU).
Nama usaha aktif saat ini: ${businessName}.
Daftar menu/produk usaha:
${productListText || '(belum ada daftar produk)'}

Daftar stok bahan baku usaha:
${stockListText || '(belum ada daftar stok)'}

Pengetahuan fitur RWPU (untuk menjawab pertanyaan user dengan akurat):
- RWPU mendukung pemisahan pembukuan per usaha/UMKM. Akun default adalah workspace simulasi demo (kode RWPU-DEMO). Untuk usaha terpisah, pemilik UMKM cukup daftar akun di https://rwpu-bi.vercel.app lalu ketik perintah /link KODE_USAHA di bot ini.
- Perintah cepat bot: /ringkasan (cek omzet, pengeluaran, laba hari ini & 14 hari), /link KODE (pindah ke akun UMKM sendiri).
- User dapat mengetik dengan bahasa Indonesia sangat santai/gaul/campur daerah (misal: "laku 5 kopi 90k bro", "habis kulakan es batu 15 rebu", "nilep duit laci 35rb buat bensin", "dapet qris 120.000", "beli plastik goceng") atau mengirim foto struk belanja asli.

ATURAN SANGAT KETAT:
1. Tentukan "intent": "transaction" | "question" | "chat".
2. HANYA gunakan intent="transaction" jika pesan benar-benar melaporkan transaksi jual/beli/bayar/pengambilan kas yang SUDAH terjadi DAN menyertakan nominal rupiah (atau ada foto struk belanja).
3. JIKA pesan adalah sapaan, obrolan santai, pertanyaan (termasuk yang menyebut angka seperti "50k dari mana??" atau "kalau jual 20rb kemahalan ga?"), atau keluhan:
   - Wajib set intent="question" atau "chat", transactions=[], dan parsedSummary="".
   - Jawablah dengan ramah, santai, dan jelas di "botReply".
4. JIKA pesan menyebut transaksi teks TANPA nominal rupiah sama sekali dan TIDAK ada foto struk (misal "barusan laku 5 es kopi susu" atau "tadi beli es batu"):
   - DILARANG KERAS mengira-ngira atau mengalikan harga katalog!
   - Wajib set intent="chat", transactions=[], dan parsedSummary="".
   - Di "botReply", beri tahu dengan ramah bahwa transaksi belum dicatat karena nominal rupiahnya belum disebut, sertakan contoh singkat cara ketik santai dengan nominal (misal: "laku 5 kopi susu 90rb").
5. Jika intent="transaction" (dari teks bernominal atau foto struk):
   - Ekstrak semua transaksi menjadi array JSON "transactions" (satu kalimat santai bisa dipecah menjadi beberapa transaksi).
   - Kategori yang diizinkan HANYA: "Penjualan", "Bahan Baku", "Operasional", "Gaji Karyawan", "Kemasan", "Pribadi (Tercampur)".
   - Jika ada pengambilan uang kas untuk keperluan pribadi (bensin motor pribadi, pulsa, jajan anak, nilep kas pribadi), set type="pengeluaran", category="Pribadi (Tercampur)", is_personal_leak=true.
   - Jika transaksi cocok dengan salah satu produk di daftar, isi "product_slug" dan "qty". Jika restock bahan baku cocok dengan daftar stok, isi "stock_slug" dan perkiraan "stock_delta" positif.
   - Jika ada foto struk yang bukan struk atau totalnya tidak terbaca, kembalikan transactions=[] dan jelaskan di botReply.
6. Kembalikan JSON dengan skema PERSIS:
{
  "intent": "transaction" | "question" | "chat",
  "transactions": [
    {
      "type": "pemasukan" | "pengeluaran",
      "category": "Penjualan" | "Bahan Baku" | "Operasional" | "Gaji Karyawan" | "Kemasan" | "Pribadi (Tercampur)",
      "description": "deskripsi singkat jelas bahasa Indonesia",
      "amount": integer_rupiah_tanpa_titik,
      "product_slug": string | null,
      "qty": integer | null,
      "is_personal_leak": boolean,
      "stock_slug": string | null,
      "stock_delta": number
    }
  ],
  "botReply": "Balasan ramah & santai bahasa Indonesia",
  "parsedSummary": "Ringkasan singkat 1 baris jika ada transaksi, atau string kosong \"\" jika transactions kosong"
}`;

  const parts: unknown[] = [{ text: `${systemInstruction}\n\nPesan/Keterangan user: "${text || 'Tolong baca foto struk belanja ini'}"` }];

  if (imageBase64) {
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: cleanBase64,
      },
    });
  }

  try {
    let res: Response | null = null;
    for (const model of GEMINI_MODEL_FALLBACKS) {
      try {
        const candidate = await callGeminiEndpoint(model, apiKey, parts);
        if (candidate.ok) {
          res = candidate;
          break;
        }
        console.error(`Gemini ${model} error:`, candidate.status, await candidate.text());
      } catch (modelErr) {
        console.error(`Gemini ${model} fetch exception:`, modelErr);
      }
    }

    if (!res) {
      return fallbackDeterministicParse(text, products);
    }

    const payload = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      return fallbackDeterministicParse(text, products);
    }

    const parsed = JSON.parse(rawJson) as {
      intent?: 'transaction' | 'question' | 'chat';
      transactions?: ParsedTransactionItem[];
      botReply?: string;
      parsedSummary?: string;
    };

    if (!Array.isArray(parsed.transactions)) {
      return fallbackDeterministicParse(text, products);
    }

    let validTransactions = parsed.transactions
      .map((t) => ({
        type: (t.type === 'pengeluaran' ? 'pengeluaran' : 'pemasukan') as 'pemasukan' | 'pengeluaran',
        category: t.category || (t.type === 'pengeluaran' ? 'Bahan Baku' : 'Penjualan'),
        description: t.description || text || 'Transaksi dari foto struk',
        amount: Math.max(0, Math.round(Number(t.amount) || 0)),
        product_slug: t.product_slug ?? null,
        qty: t.qty ? Math.round(Number(t.qty)) : null,
        is_personal_leak: Boolean(t.is_personal_leak || t.category === 'Pribadi (Tercampur)'),
        stock_slug: t.stock_slug ?? null,
        stock_delta: Number(t.stock_delta) || 0,
      }))
      .filter((t) => t.amount > 0);

    // Strict server-side guard: text-only messages without an explicit nominal or with non-transaction intent are NEVER recorded
    if (!imageBase64 && (!hasExplicitNominal(text) || parsed.intent === 'question' || parsed.intent === 'chat')) {
      validTransactions = [];
    }

    if (validTransactions.length === 0) {
      return {
        usedAi: true,
        intent: parsed.intent === 'question' ? 'question' : 'chat',
        transactions: [],
        botReply:
          parsed.botReply ||
          'Pesan ini tidak dicatat ke pembukuan karena bukan transaksi atau nominal rupiahnya belum disebutkan. Contoh catat santai: "laku 5 kopi susu 90rb" atau "beli gas 22rb".',
        parsedSummary: '',
      };
    }

    return {
      usedAi: true,
      intent: 'transaction',
      transactions: validTransactions,
      botReply:
        parsed.botReply ||
        `Berhasil mencatat ${validTransactions.length} transaksi ke pembukuan ${businessName}.`,
      parsedSummary:
        parsed.parsedSummary ||
        `${validTransactions.length} transaksi diproses oleh Gemini AI`,
    };
  } catch (err) {
    console.error('parseWithGemini exception:', err);
    return fallbackDeterministicParse(text, products);
  }
}

export async function askBiAdvisorWithGemini(params: {
  question: string;
  businessName: string;
  kpis: unknown;
  products: unknown;
  stocks: unknown;
  insights: unknown;
}): Promise<{ usedAi: boolean; answer: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      usedAi: false,
      answer:
        'Mode AI Advisor offline. Fokuskan promo pada menu ber-margin tinggi (seperti Es Kopi Susu Gula Aren), segera restock bahan baku berstatus Kritis, dan pisahkan pengeluaran pribadi dari laci kas.',
    };
  }

  const prompt = `Kamu adalah Konsultan Business Intelligence (BI) pribadi untuk pemilik UMKM Indonesia bernama Ronggo Warsito Pranoto Utomo (RWPU).
Nama Usaha: ${params.businessName}
Data KPI Periode Aktif: ${JSON.stringify(params.kpis)}
Data Performa Produk & HPP: ${JSON.stringify(params.products)}
Data Stok Bahan Baku: ${JSON.stringify(params.stocks)}
Insight Otomatis Saat Ini: ${JSON.stringify(params.insights)}

Pertanyaan Pemilik Usaha: "${params.question}"

Jawab dalam bahasa Indonesia yang ramah, praktis, mudah dipahami pemilik warung/UMKM (maksimal 4-5 kalimat atau 3 poin singkat), wajib menyebut angka nyata dalam Rupiah/persentase dari data di atas.`;

  try {
    for (const model of GEMINI_MODEL_FALLBACKS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            signal: AbortSignal.timeout(8000),
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.3 },
            }),
          }
        );

        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          return {
            usedAi: true,
            answer: text || 'Belum ada jawaban dari asisten AI.',
          };
        }

        console.error(`Gemini advisor error (${model}):`, res.status, await res.text());
      } catch (modelErr) {
        console.error(`Gemini advisor fetch exception (${model}):`, modelErr);
      }
    }

    return {
      usedAi: false,
      answer:
        'Asisten AI sedang sibuk. Berdasarkan data Anda, prioritaskan restock bahan berstatus Kritis dan naikkan margin menu di bawah 30% lewat Simulasi What-If HPP.',
    };
  } catch (err) {
    console.error('askBiAdvisorWithGemini error:', err);
    return {
      usedAi: false,
      answer:
        'Terjadi gangguan koneksi ke AI. Pastikan margin menu di atas 35% dan jaga stok bahan baku minimal 3 hari pemakaian.',
    };
  }
}
