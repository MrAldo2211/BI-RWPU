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

function fallbackDeterministicParse(
  rawText: string,
  products: ProductPromptItem[]
): GeminiParseResult {
  const text = (rawText || 'Transaksi kedai').trim();
  const lower = text.toLowerCase();

  const personalWords = ['pribadi', 'keluarga', 'bensin motor', 'pulsa pribadi', 'jajan anak', 'ambil kas'];
  const isPersonalLeak = personalWords.some((k) => lower.includes(k));
  const expenseWords = ['beli', 'belanja', 'bayar', 'keluar', 'gaji', 'listrik', 'wifi', 'gas', 'sewa', 'bensin', 'restock', 'ambil'];

  let type: 'pemasukan' | 'pengeluaran' = 'pemasukan';
  if (isPersonalLeak || expenseWords.some((k) => lower.includes(k))) {
    type = 'pengeluaran';
  }

  let category: ParsedTransactionItem['category'] = 'Penjualan';
  if (type === 'pengeluaran') {
    if (isPersonalLeak) category = 'Pribadi (Tercampur)';
    else if (lower.includes('gaji') || lower.includes('karyawan')) category = 'Gaji Karyawan';
    else if (lower.includes('cup') || lower.includes('kemasan') || lower.includes('plastik')) category = 'Kemasan';
    else if (lower.includes('listrik') || lower.includes('wifi') || lower.includes('gas') || lower.includes('air')) category = 'Operasional';
    else category = 'Bahan Baku';
  }

  const clean = lower.replace(/rp\.?\s*/g, '');
  let amount: number | null = null;
  const unitMatch = clean.match(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)\b/);
  if (unitMatch) {
    const val = parseFloat(unitMatch[1].replace(',', '.'));
    amount = unitMatch[2] === 'jt' || unitMatch[2] === 'juta' ? Math.round(val * 1_000_000) : Math.round(val * 1_000);
  } else {
    const plain = clean.match(/\b\d{1,3}(?:\.\d{3})+\b|\b\d{4,9}\b/g);
    if (plain && plain.length > 0) {
      amount = Math.max(...plain.map((s) => Number(s.replace(/\./g, ''))));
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

  if (amount === null) {
    const price = matched ? (matched.selling_price ?? matched.sellingPrice ?? 15000) : 50000;
    amount = matched ? price * qty : 50000;
  }

  const item: ParsedTransactionItem = {
    type,
    category,
    description: text.slice(0, 120),
    amount,
    product_slug: matched?.slug ?? null,
    qty: matched ? qty : null,
    is_personal_leak: isPersonalLeak,
    stock_slug: matched?.stock_slug ?? null,
    stock_delta: 0,
  };

  const summary = `${type === 'pemasukan' ? 'PEMASUKAN' : 'PENGELUARAN'} • ${category} • ${formatIdr(amount)}`;
  const botReply = isPersonalLeak
    ? `Peringatan Kas Tercampur! Pengeluaran pribadi ${formatIdr(amount)} dipisahkan ke kategori "Pribadi (Tercampur)" agar laba usaha tetap akurat.`
    : `Tercatat! ${summary} sudah masuk pembukuan & dashboard diperbarui.`;

  return { usedAi: false, transactions: [item], botReply, parsedSummary: summary };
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

  const systemInstruction = `Kamu adalah AI parser transaksi keuangan dan OCR struk belanja untuk aplikasi SaaS UMKM Indonesia bernama Ronggo Warsito Pranoto Utomo (RWPU).
Nama usaha: ${businessName}.
Daftar menu/produk usaha:
${productListText || '(belum ada daftar produk)'}

Daftar stok bahan baku usaha:
${stockListText || '(belum ada daftar stok)'}

Tugasmu:
1. Ekstrak semua transaksi dari pesan teks user dan/atau foto struk belanja menjadi array JSON "transactions". Satu kalimat bisa berisi lebih dari satu transaksi (pisahkan jika ada pemasukan dan pengeluaran berbeda).
2. Jika ada foto struk belanja, baca nama toko/merchant, daftar item utama, dan TOTAL akhir di struk tersebut (biasanya pengeluaran Bahan Baku, Operasional, atau Kemasan).
3. Kategori yang diizinkan HANYA: "Penjualan", "Bahan Baku", "Operasional", "Gaji Karyawan", "Kemasan", "Pribadi (Tercampur)".
4. Jika ada pengambilan uang kas untuk keperluan pribadi/bensin motor pribadi/pulsa pribadi/jajan keluarga, set type="pengeluaran", category="Pribadi (Tercampur)", dan is_personal_leak=true.
5. Jika transaksi cocok dengan salah satu produk di daftar, isi "product_slug" dengan slug yang sesuai dan perkirakan "qty". Jika jumlah rupiah tidak disebut pada penjualan produk, hitung qty * harga_jual.
6. Jika pengeluaran membeli/restock salah satu bahan baku di daftar stok, isi "stock_slug" dan perkiraan jumlah penambahan "stock_delta" (angka positif).
7. Kembalikan JSON dengan skema PERSIS:
{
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
  "botReply": "Balasan ramah bahasa Indonesia (maks 2-3 kalimat, sebut nominal dalam Rp dan estimasi laba kotor atau peringatan jika kas pribadi tercampur)",
  "parsedSummary": "Ringkasan singkat 1 baris, misal: 2 transaksi dicatat • Total +Rp180.000 / -Rp22.000"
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
    let res = await callGeminiEndpoint('gemini-3.5-flash-lite', apiKey, parts);
    if (!res.ok) {
      console.error('Gemini 3.5 flash lite error:', res.status, await res.text());
      res = await callGeminiEndpoint('gemini-flash-latest', apiKey, parts);
    }

    if (!res.ok) {
      console.error('Gemini fallback model error:', res.status, await res.text());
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
      transactions?: ParsedTransactionItem[];
      botReply?: string;
      parsedSummary?: string;
    };

    if (!Array.isArray(parsed.transactions) || parsed.transactions.length === 0) {
      return fallbackDeterministicParse(text, products);
    }

    return {
      usedAi: true,
      transactions: parsed.transactions.map((t) => ({
        type: t.type === 'pengeluaran' ? 'pengeluaran' : 'pemasukan',
        category: t.category || (t.type === 'pengeluaran' ? 'Bahan Baku' : 'Penjualan'),
        description: t.description || text || 'Transaksi dari foto struk',
        amount: Math.max(0, Math.round(Number(t.amount) || 0)),
        product_slug: t.product_slug ?? null,
        qty: t.qty ? Math.round(Number(t.qty)) : null,
        is_personal_leak: Boolean(t.is_personal_leak || t.category === 'Pribadi (Tercampur)'),
        stock_slug: t.stock_slug ?? null,
        stock_delta: Number(t.stock_delta) || 0,
      })),
      botReply:
        parsed.botReply ||
        `Berhasil mencatat ${parsed.transactions.length} transaksi ke pembukuan ${businessName}.`,
      parsedSummary:
        parsed.parsedSummary ||
        `${parsed.transactions.length} transaksi diproses oleh Gemini AI`,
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
    const models = ['gemini-3.5-flash-lite', 'gemini-flash-latest'];
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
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
