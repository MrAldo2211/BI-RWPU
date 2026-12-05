import {
  BusinessProfile,
  ChatMessage,
  Product,
  ReceiptPreset,
  StockItem,
  Transaction,
} from '../types';

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const BUSINESS_PROFILE: BusinessProfile = {
  name: 'Kedai Kopi & Geprek Nusantara',
  ownerName: 'Ibu Rina Kartika',
  category: 'UMKM Kuliner Mikro (F&B)',
  city: 'Yogyakarta',
  outlets: 1,
  employees: 2,
  whatsappNumber: '+62 812-3456-7890',
  plan: 'Paket Juragan (Rp29.000/bln)',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-kopi-aren',
    name: 'Es Kopi Susu Gula Aren',
    category: 'Minuman',
    sellingPrice: 18000,
    hpp: 6800,
    stockItemId: 'stk-kopi',
    notes: 'Menu paling laris & penyumbang laba utama',
  },
  {
    id: 'prod-geprek-ori',
    name: 'Ayam Geprek Original',
    category: 'Makanan',
    sellingPrice: 18000,
    hpp: 10200,
    stockItemId: 'stk-ayam',
    notes: 'Menu inti harian mahasiswa & pekerja',
  },
  {
    id: 'prod-geprek-matah',
    name: 'Ayam Geprek Sambal Matah',
    category: 'Makanan',
    sellingPrice: 20000,
    hpp: 14600,
    stockItemId: 'stk-cabai',
    notes: 'Margin tergerus kenaikan harga cabai rawit +22%',
  },
  {
    id: 'prod-telor-crispy',
    name: 'Nasi Telor Crispy',
    category: 'Makanan',
    sellingPrice: 13000,
    hpp: 7100,
    stockItemId: 'stk-minyak',
    notes: 'Menu hemat favorit akhir bulan',
  },
  {
    id: 'prod-mie-goreng',
    name: 'Mie Goreng Spesial',
    category: 'Makanan',
    sellingPrice: 15000,
    hpp: 11800,
    stockItemId: 'stk-minyak',
    notes: 'Margin di bawah target 25% — perlu penyesuaian harga/porsi',
  },
  {
    id: 'prod-teh-jumbo',
    name: 'Es Teh Manis Jumbo',
    category: 'Minuman',
    sellingPrice: 6000,
    hpp: 1900,
    stockItemId: 'stk-cup',
    notes: 'Margin persentase sangat tinggi, cocok untuk bundling',
  },
  {
    id: 'prod-matcha',
    name: 'Matcha Latte Iced',
    category: 'Minuman',
    sellingPrice: 22000,
    hpp: 11500,
    stockItemId: 'stk-susu',
    notes: 'Permintaan meningkat di sore & akhir pekan',
  },
  {
    id: 'prod-pisang-keju',
    name: 'Pisang Goreng Keju',
    category: 'Snack',
    sellingPrice: 14000,
    hpp: 8900,
    stockItemId: 'stk-minyak',
    notes: 'Snack pendamping minum kopi sore hari',
  },
];

export const INITIAL_STOCKS: StockItem[] = [
  {
    id: 'stk-cabai',
    name: 'Cabai Rawit Merah',
    unit: 'kg',
    currentStock: 1.8,
    dailyUsage: 1.2,
    minThreshold: 3.0,
    unitCost: 58000,
    lastPriceChangePct: 22,
  },
  {
    id: 'stk-cup',
    name: 'Cup Plastik 16oz + Lid',
    unit: 'pcs',
    currentStock: 95,
    dailyUsage: 52,
    minThreshold: 150,
    unitCost: 650,
    lastPriceChangePct: 4,
  },
  {
    id: 'stk-kopi',
    name: 'Biji Kopi House Blend',
    unit: 'kg',
    currentStock: 3.2,
    dailyUsage: 1.0,
    minThreshold: 2.5,
    unitCost: 145000,
    lastPriceChangePct: 5,
  },
  {
    id: 'stk-ayam',
    name: 'Dada Ayam Fillet',
    unit: 'kg',
    currentStock: 14.0,
    dailyUsage: 4.5,
    minThreshold: 10.0,
    unitCost: 42000,
    lastPriceChangePct: 3,
  },
  {
    id: 'stk-susu',
    name: 'Susu UHT Full Cream',
    unit: 'liter',
    currentStock: 18.0,
    dailyUsage: 4.0,
    minThreshold: 8.0,
    unitCost: 19500,
    lastPriceChangePct: 0,
  },
  {
    id: 'stk-minyak',
    name: 'Minyak Goreng Kemasan',
    unit: 'liter',
    currentStock: 16.0,
    dailyUsage: 2.5,
    minThreshold: 6.0,
    unitCost: 17500,
    lastPriceChangePct: -2,
  },
];

export function createInitialTransactions(): Transaction[] {
  const rows: Transaction[] = [
    // Hari ke-13 lalu
    { id: 'tx-01', date: daysAgoIso(13), time: '11:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 16 Ayam Geprek Original', amount: 288000, productId: 'prod-geprek-ori', qty: 16, source: 'whatsapp-text' },
    { id: 'tx-02', date: daysAgoIso(13), time: '15:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 20 Es Kopi Susu Gula Aren', amount: 360000, productId: 'prod-kopi-aren', qty: 20, source: 'whatsapp-text' },
    { id: 'tx-03', date: daysAgoIso(13), time: '08:15', type: 'pengeluaran', category: 'Bahan Baku', description: 'Belanja ayam fillet & beras pasar pagi', amount: 390000, source: 'whatsapp-struk' },

    // Hari ke-12 lalu
    { id: 'tx-04', date: daysAgoIso(12), time: '12:40', type: 'pemasukan', category: 'Penjualan', description: 'Jual 12 Ayam Geprek Sambal Matah', amount: 240000, productId: 'prod-geprek-matah', qty: 12, source: 'whatsapp-text' },
    { id: 'tx-05', date: daysAgoIso(12), time: '16:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 18 Es Teh Manis Jumbo & 10 Nasi Telor', amount: 238000, productId: 'prod-telor-crispy', qty: 10, source: 'whatsapp-voice' },
    { id: 'tx-06', date: daysAgoIso(12), time: '19:00', type: 'pengeluaran', category: 'Operasional', description: 'Bayar gas elpiji 3kg (4 tabung) & es batu', amount: 112000, source: 'whatsapp-text' },

    // Hari ke-11 lalu
    { id: 'tx-07', date: daysAgoIso(11), time: '13:05', type: 'pemasukan', category: 'Penjualan', description: 'Jual 22 Es Kopi Susu Gula Aren', amount: 396000, productId: 'prod-kopi-aren', qty: 22, source: 'whatsapp-text' },
    { id: 'tx-08', date: daysAgoIso(11), time: '18:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 14 Mie Goreng Spesial', amount: 210000, productId: 'prod-mie-goreng', qty: 14, source: 'whatsapp-text' },
    { id: 'tx-09', date: daysAgoIso(11), time: '09:00', type: 'pengeluaran', category: 'Kemasan', description: 'Beli cup plastik 16oz, lid, & box kertas', amount: 215000, source: 'whatsapp-struk' },

    // Hari ke-10 lalu
    { id: 'tx-10', date: daysAgoIso(10), time: '12:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 18 Ayam Geprek Original', amount: 324000, productId: 'prod-geprek-ori', qty: 18, source: 'whatsapp-text' },
    { id: 'tx-11', date: daysAgoIso(10), time: '16:45', type: 'pemasukan', category: 'Penjualan', description: 'Jual 9 Matcha Latte Iced', amount: 198000, productId: 'prod-matcha', qty: 9, source: 'whatsapp-text' },
    { id: 'tx-12', date: daysAgoIso(10), time: '20:10', type: 'pengeluaran', category: 'Bahan Baku', description: 'Belanja biji kopi & susu UHT', amount: 345000, source: 'whatsapp-struk' },

    // Hari ke-9 lalu
    { id: 'tx-13', date: daysAgoIso(9), time: '12:50', type: 'pemasukan', category: 'Penjualan', description: 'Jual 15 Ayam Geprek Sambal Matah', amount: 300000, productId: 'prod-geprek-matah', qty: 15, source: 'whatsapp-voice' },
    { id: 'tx-14', date: daysAgoIso(9), time: '17:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 12 Pisang Goreng Keju', amount: 168000, productId: 'prod-pisang-keju', qty: 12, source: 'whatsapp-text' },
    { id: 'tx-15', date: daysAgoIso(9), time: '14:00', type: 'pengeluaran', category: 'Pribadi (Tercampur)', description: 'Ambil kas buat bensin motor & pulsa pribadi', amount: 85000, source: 'whatsapp-text', isPersonalLeak: true },

    // Hari ke-8 lalu
    { id: 'tx-16', date: daysAgoIso(8), time: '11:45', type: 'pemasukan', category: 'Penjualan', description: 'Jual 25 Es Kopi Susu Gula Aren (weekend)', amount: 450000, productId: 'prod-kopi-aren', qty: 25, source: 'whatsapp-text' },
    { id: 'tx-17', date: daysAgoIso(8), time: '14:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 20 Ayam Geprek Original', amount: 360000, productId: 'prod-geprek-ori', qty: 20, source: 'whatsapp-text' },
    { id: 'tx-18', date: daysAgoIso(8), time: '19:45', type: 'pengeluaran', category: 'Gaji Karyawan', description: 'Uang harian 2 karyawan dapur & kasir (minggu ke-1)', amount: 360000, source: 'manual' },

    // Hari ke-7 lalu
    { id: 'tx-19', date: daysAgoIso(7), time: '13:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 24 Es Teh Manis Jumbo', amount: 144000, productId: 'prod-teh-jumbo', qty: 24, source: 'whatsapp-text' },
    { id: 'tx-20', date: daysAgoIso(7), time: '16:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 16 Nasi Telor Crispy', amount: 208000, productId: 'prod-telor-crispy', qty: 16, source: 'whatsapp-text' },
    { id: 'tx-21', date: daysAgoIso(7), time: '08:30', type: 'pengeluaran', category: 'Bahan Baku', description: 'Restock cabai rawit, bawang merah & ayam fillet', amount: 420000, source: 'whatsapp-struk' },

    // Hari ke-6 lalu (masuk filter 7 hari)
    { id: 'tx-22', date: daysAgoIso(6), time: '12:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 19 Ayam Geprek Original', amount: 342000, productId: 'prod-geprek-ori', qty: 19, source: 'whatsapp-text' },
    { id: 'tx-23', date: daysAgoIso(6), time: '15:40', type: 'pemasukan', category: 'Penjualan', description: 'Jual 24 Es Kopi Susu Gula Aren', amount: 432000, productId: 'prod-kopi-aren', qty: 24, source: 'whatsapp-voice' },
    { id: 'tx-24', date: daysAgoIso(6), time: '18:50', type: 'pengeluaran', category: 'Operasional', description: 'Token listrik & iuran air PDAM', amount: 185000, source: 'whatsapp-struk' },

    // Hari ke-5 lalu
    { id: 'tx-25', date: daysAgoIso(5), time: '12:35', type: 'pemasukan', category: 'Penjualan', description: 'Jual 14 Ayam Geprek Sambal Matah', amount: 280000, productId: 'prod-geprek-matah', qty: 14, source: 'whatsapp-text' },
    { id: 'tx-26', date: daysAgoIso(5), time: '17:05', type: 'pemasukan', category: 'Penjualan', description: 'Jual 11 Mie Goreng Spesial', amount: 165000, productId: 'prod-mie-goreng', qty: 11, source: 'whatsapp-text' },
    { id: 'tx-27', date: daysAgoIso(5), time: '19:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 8 Matcha Latte Iced', amount: 176000, productId: 'prod-matcha', qty: 8, source: 'whatsapp-text' },
    { id: 'tx-28', date: daysAgoIso(5), time: '09:10', type: 'pengeluaran', category: 'Bahan Baku', description: 'Belanja minyak goreng 5L & tepung bumbu', amount: 175000, source: 'whatsapp-struk' },

    // Hari ke-4 lalu
    { id: 'tx-29', date: daysAgoIso(4), time: '11:55', type: 'pemasukan', category: 'Penjualan', description: 'Jual 21 Es Kopi Susu Gula Aren', amount: 378000, productId: 'prod-kopi-aren', qty: 21, source: 'whatsapp-text' },
    { id: 'tx-30', date: daysAgoIso(4), time: '13:45', type: 'pemasukan', category: 'Penjualan', description: 'Jual 18 Nasi Telor Crispy', amount: 234000, productId: 'prod-telor-crispy', qty: 18, source: 'whatsapp-text' },
    { id: 'tx-31', date: daysAgoIso(4), time: '16:10', type: 'pengeluaran', category: 'Pribadi (Tercampur)', description: 'Ambil kas laci untuk jajan anak & paket data pribadi', amount: 65000, source: 'whatsapp-text', isPersonalLeak: true },

    // Hari ke-3 lalu
    { id: 'tx-32', date: daysAgoIso(3), time: '12:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 22 Ayam Geprek Original', amount: 396000, productId: 'prod-geprek-ori', qty: 22, source: 'whatsapp-text' },
    { id: 'tx-33', date: daysAgoIso(3), time: '15:25', type: 'pemasukan', category: 'Penjualan', description: 'Jual 28 Es Teh Manis Jumbo', amount: 168000, productId: 'prod-teh-jumbo', qty: 28, source: 'whatsapp-text' },
    { id: 'tx-34', date: daysAgoIso(3), time: '17:50', type: 'pemasukan', category: 'Penjualan', description: 'Jual 14 Pisang Goreng Keju', amount: 196000, productId: 'prod-pisang-keju', qty: 14, source: 'whatsapp-voice' },
    { id: 'tx-35', date: daysAgoIso(3), time: '08:20', type: 'pengeluaran', category: 'Bahan Baku', description: 'Belanja cabai rawit (harga naik) & bawang', amount: 245000, source: 'whatsapp-struk' },

    // Hari ke-2 lalu
    { id: 'tx-36', date: daysAgoIso(2), time: '12:40', type: 'pemasukan', category: 'Penjualan', description: 'Jual 28 Es Kopi Susu Gula Aren', amount: 504000, productId: 'prod-kopi-aren', qty: 28, source: 'whatsapp-text' },
    { id: 'tx-37', date: daysAgoIso(2), time: '14:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 16 Ayam Geprek Sambal Matah', amount: 320000, productId: 'prod-geprek-matah', qty: 16, source: 'whatsapp-text' },
    { id: 'tx-38', date: daysAgoIso(2), time: '18:00', type: 'pemasukan', category: 'Penjualan', description: 'Jual 10 Matcha Latte Iced', amount: 220000, productId: 'prod-matcha', qty: 10, source: 'whatsapp-text' },
    { id: 'tx-39', date: daysAgoIso(2), time: '20:30', type: 'pengeluaran', category: 'Gaji Karyawan', description: 'Uang harian 2 karyawan dapur & kasir (minggu ke-2)', amount: 360000, source: 'manual' },

    // Kemarin
    { id: 'tx-40', date: daysAgoIso(1), time: '11:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 24 Ayam Geprek Original', amount: 432000, productId: 'prod-geprek-ori', qty: 24, source: 'whatsapp-text' },
    { id: 'tx-41', date: daysAgoIso(1), time: '15:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 13 Mie Goreng Spesial', amount: 195000, productId: 'prod-mie-goreng', qty: 13, source: 'whatsapp-text' },
    { id: 'tx-42', date: daysAgoIso(1), time: '16:40', type: 'pemasukan', category: 'Penjualan', description: 'Jual 26 Es Kopi Susu Gula Aren', amount: 468000, productId: 'prod-kopi-aren', qty: 26, source: 'whatsapp-voice' },
    { id: 'tx-43', date: daysAgoIso(1), time: '09:05', type: 'pengeluaran', category: 'Bahan Baku', description: 'Restock susu UHT 12L & gula aren cair', amount: 280000, source: 'whatsapp-struk' },

    // Hari ini
    { id: 'tx-44', date: daysAgoIso(0), time: '10:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 15 Es Kopi Susu Gula Aren (pagi)', amount: 270000, productId: 'prod-kopi-aren', qty: 15, source: 'whatsapp-text' },
    { id: 'tx-45', date: daysAgoIso(0), time: '12:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 14 Ayam Geprek Original (makan siang)', amount: 252000, productId: 'prod-geprek-ori', qty: 14, source: 'whatsapp-text' },
    { id: 'tx-46', date: daysAgoIso(0), time: '13:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 10 Ayam Geprek Sambal Matah', amount: 200000, productId: 'prod-geprek-matah', qty: 10, source: 'whatsapp-text' },
    { id: 'tx-47', date: daysAgoIso(0), time: '08:40', type: 'pengeluaran', category: 'Operasional', description: 'Bayar gas elpiji 2 tabung & galon air', amount: 88000, source: 'whatsapp-struk' },
  ];

  return rows.sort((a, b) => {
    const da = `${a.date} ${a.time}`;
    const db = `${b.date} ${b.time}`;
    return db.localeCompare(da);
  });
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'bot',
    text: 'Halo Ibu Rina! Saya Ronggo Warsito Pranoto Utomo (RWPU) Assistant. Ketik transaksi harian Anda seperti biasa (contoh: "Jual 10 kopi susu 180rb" atau kirim foto struk belanja).',
    timestamp: '08:30',
  },
  {
    id: 'msg-2',
    sender: 'user',
    text: 'Bayar gas elpiji 2 tabung & galon air 88rb',
    timestamp: '08:40',
  },
  {
    id: 'msg-3',
    sender: 'bot',
    text: 'Tercatat! Pengeluaran Operasional Rp88.000 berhasil masuk ke pembukuan hari ini & dashboard langsung diperbarui.',
    timestamp: '08:40',
    parsedSummary: 'PENGELUARAN • Operasional • Rp88.000',
  },
  {
    id: 'msg-4',
    sender: 'user',
    text: 'Jual 14 ayam geprek original 252rb',
    timestamp: '12:30',
  },
  {
    id: 'msg-5',
    sender: 'bot',
    text: 'Mantap! Pemasukan Penjualan Rp252.000 (14x Ayam Geprek Original, estimasi laba kotor Rp109.200) sudah dicatat.',
    timestamp: '12:30',
    parsedSummary: 'PEMASUKAN • Penjualan • Rp252.000',
  },
];

export const QUICK_WA_PROMPTS = [
  {
    label: 'Jual 10 Es Kopi Susu',
    text: 'Jual 10 es kopi susu 180rb',
    badge: 'Pemasukan',
  },
  {
    label: 'Jual 8 Geprek Sambal Matah',
    text: 'Jual 8 ayam geprek sambal matah 160rb',
    badge: 'Pemasukan',
  },
  {
    label: 'Beli Cabai Rawit 3kg',
    text: 'Beli bahan cabai rawit 3kg 174rb',
    badge: 'Bahan Baku',
  },
  {
    label: 'Bayar WiFi & Listrik',
    text: 'Bayar wifi dan listrik kedai 125rb',
    badge: 'Operasional',
  },
  {
    label: 'Ambil Kas Pribadi (Test Deteksi)',
    text: 'Ambil kas buat bensin pribadi 45rb',
    badge: 'Kebocoran Kas',
  },
];

export const RECEIPT_PRESETS: ReceiptPreset[] = [
  {
    id: 'struk-pasar',
    title: 'Struk Belanja Pasar Induk',
    merchant: 'Kios Sayur & Bumbu Pak Slamet',
    dateLabel: 'Hari ini • 07:45 WIB',
    items: [
      { name: 'Cabai Rawit Merah (2,5 kg)', subtotal: 145000 },
      { name: 'Bawang Merah & Putih (2 kg)', subtotal: 72000 },
      { name: 'Daun Jeruk & Sereh', subtotal: 28000 },
    ],
    total: 245000,
    category: 'Bahan Baku',
    stockId: 'stk-cabai',
    stockAddAmount: 2.5,
  },
  {
    id: 'struk-kemasan',
    title: 'Struk Toko Kemasan Jaya',
    merchant: 'CV Kemasan Mandiri',
    dateLabel: 'Hari ini • 09:20 WIB',
    items: [
      { name: 'Cup Plastik 16oz (200 pcs)', subtotal: 96000 },
      { name: 'Lid Sealer & Sedotan', subtotal: 42000 },
    ],
    total: 138000,
    category: 'Kemasan',
    stockId: 'stk-cup',
    stockAddAmount: 200,
  },
];
