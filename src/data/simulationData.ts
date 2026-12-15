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
  name: 'Ronggo Tech Computer',
  ownerName: 'Andi Pratama',
  category: 'Toko Komponen PC & Laptop',
  city: 'Surakarta',
  outlets: 1,
  employees: 2,
  plan: 'Paket Juragan (Rp29.000/bln)',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-rtx-4060',
    name: 'VGA RTX 4060 8GB OC',
    category: 'Komponen PC',
    sellingPrice: 5150000,
    hpp: 4550000,
    stockItemId: 'stk-vga',
    notes: 'Margin persentase tipis (11,7%) — sensitif kenaikan kurs distributor',
  },
  {
    id: 'prod-ryzen-5600',
    name: 'Processor AMD Ryzen 5 5600',
    category: 'Komponen PC',
    sellingPrice: 1950000,
    hpp: 1620000,
    stockItemId: 'stk-cpu',
    notes: 'Best-seller rakit PC mid-range & upgrade gaming',
  },
  {
    id: 'prod-ssd-1tb',
    name: 'SSD NVMe Gen4 1TB',
    category: 'Komponen PC',
    sellingPrice: 1150000,
    hpp: 890000,
    stockItemId: 'stk-ssd',
    notes: 'Komponen fast-moving harian untuk upgrade laptop & PC',
  },
  {
    id: 'prod-ram-16gb',
    name: 'RAM DDR4 16GB (2x8GB) 3200MHz',
    category: 'Komponen PC',
    sellingPrice: 680000,
    hpp: 510000,
    stockItemId: 'stk-ram',
    notes: 'Margin sehat, sering dibeli bundling dengan SSD',
  },
  {
    id: 'prod-psu-650',
    name: 'PSU 650W 80+ Bronze',
    category: 'Komponen PC',
    sellingPrice: 780000,
    hpp: 615000,
    stockItemId: 'stk-psu',
    notes: 'Wajib untuk rakitan PC GPU kelas menengah',
  },
  {
    id: 'prod-laptop-i5',
    name: 'Laptop Kerja Core i5 / 16GB / 512GB',
    category: 'Laptop & Unit',
    sellingPrice: 7850000,
    hpp: 6850000,
    notes: 'Unit laptop mahasiswa & kantor — margin 12,7% perlu bundling aksesoris',
  },
  {
    id: 'prod-paste-service',
    name: 'Thermal Paste + Jasa Repaste & Bersih',
    category: 'Aksesoris & Jasa',
    sellingPrice: 150000,
    hpp: 45000,
    stockItemId: 'stk-paste',
    notes: 'Margin jasa sangat tinggi (70%), cocok untuk upselling customer servis',
  },
  {
    id: 'prod-rakit-pc',
    name: 'Jasa Rakit PC + Cable Management & OS',
    category: 'Aksesoris & Jasa',
    sellingPrice: 350000,
    hpp: 60000,
    stockItemId: 'stk-packing',
    notes: 'Penyumbang margin persentase tertinggi tanpa beban stok besar',
  },
];

export const INITIAL_STOCKS: StockItem[] = [
  {
    id: 'stk-ssd',
    name: 'SSD NVMe Gen4 1TB',
    unit: 'pcs',
    currentStock: 2,
    dailyUsage: 1.2,
    minThreshold: 4,
    unitCost: 890000,
    lastPriceChangePct: 9,
  },
  {
    id: 'stk-paste',
    name: 'Thermal Paste Syringe 4g',
    unit: 'pcs',
    currentStock: 3,
    dailyUsage: 1.5,
    minThreshold: 5,
    unitCost: 45000,
    lastPriceChangePct: 6,
  },
  {
    id: 'stk-ram',
    name: 'RAM DDR4 16GB (2x8GB) Kit',
    unit: 'pcs',
    currentStock: 6,
    dailyUsage: 1.5,
    minThreshold: 5,
    unitCost: 510000,
    lastPriceChangePct: 4,
  },
  {
    id: 'stk-psu',
    name: 'PSU 650W 80+ Bronze',
    unit: 'pcs',
    currentStock: 5,
    dailyUsage: 0.8,
    minThreshold: 3,
    unitCost: 615000,
    lastPriceChangePct: 2,
  },
  {
    id: 'stk-vga',
    name: 'VGA RTX 4060 8GB OC',
    unit: 'pcs',
    currentStock: 3,
    dailyUsage: 0.4,
    minThreshold: 2,
    unitCost: 4550000,
    lastPriceChangePct: 7,
  },
  {
    id: 'stk-packing',
    name: 'Bubble Wrap & Dus Packing Anti-Static',
    unit: 'pack',
    currentStock: 18,
    dailyUsage: 2.5,
    minThreshold: 6,
    unitCost: 18000,
    lastPriceChangePct: 0,
  },
];

export function createInitialTransactions(): Transaction[] {
  const rows: Transaction[] = [
    // Hari ke-13 lalu
    { id: 'tx-pc-01', date: daysAgoIso(13), time: '10:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x SSD NVMe Gen4 1TB', amount: 2300000, productId: 'prod-ssd-1tb', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-02', date: daysAgoIso(13), time: '14:20', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x RAM DDR4 16GB 3200MHz', amount: 1360000, productId: 'prod-ram-16gb', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-03', date: daysAgoIso(13), time: '09:10', type: 'pengeluaran', category: 'Kulakan Komponen', description: 'Kulakan 3x SSD NVMe 1TB (Distributor Jaya Komputama)', amount: 2670000, source: 'telegram-struk' },

    // Hari ke-12 lalu
    { id: 'tx-pc-04', date: daysAgoIso(12), time: '13:15', type: 'pemasukan', category: 'Penjualan', description: 'Jual 1x Processor AMD Ryzen 5 5600', amount: 1950000, productId: 'prod-ryzen-5600', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-05', date: daysAgoIso(12), time: '16:40', type: 'pemasukan', category: 'Penjualan', description: 'Jasa Rakit PC + Cable Management & OS (2 unit)', amount: 700000, productId: 'prod-rakit-pc', qty: 2, source: 'web-ai' },
    { id: 'tx-pc-06', date: daysAgoIso(12), time: '18:00', type: 'pengeluaran', category: 'Operasional', description: 'Bayar listrik toko & internet fiber biznet', amount: 420000, source: 'web-struk' },

    // Hari ke-11 lalu
    { id: 'tx-pc-07', date: daysAgoIso(11), time: '11:45', type: 'pemasukan', category: 'Penjualan', description: 'Jual 1x VGA RTX 4060 8GB OC', amount: 5150000, productId: 'prod-rtx-4060', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-08', date: daysAgoIso(11), time: '15:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 1x PSU 650W 80+ Bronze', amount: 780000, productId: 'prod-psu-650', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-09', date: daysAgoIso(11), time: '09:30', type: 'pengeluaran', category: 'Kulakan Komponen', description: 'Nota restock VGA RTX 4060 8GB (Distributor Pusat)', amount: 4550000, source: 'telegram-struk' },

    // Hari ke-10 lalu
    { id: 'tx-pc-10', date: daysAgoIso(10), time: '13:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 1x Laptop Kerja Core i5 / 16GB / 512GB', amount: 7850000, productId: 'prod-laptop-i5', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-11', date: daysAgoIso(10), time: '17:05', type: 'pemasukan', category: 'Penjualan', description: '3x Thermal Paste + Jasa Repaste & Bersih Laptop', amount: 450000, productId: 'prod-paste-service', qty: 3, source: 'web-ai' },
    { id: 'tx-pc-12', date: daysAgoIso(10), time: '09:00', type: 'pengeluaran', category: 'Kulakan Komponen', description: 'Nota pembelian unit Laptop Core i5 distributor', amount: 6850000, source: 'web-struk' },

    // Hari ke-9 lalu
    { id: 'tx-pc-13', date: daysAgoIso(9), time: '12:30', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x RAM DDR4 16GB + 1x SSD NVMe 1TB', amount: 2510000, productId: 'prod-ssd-1tb', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-14', date: daysAgoIso(9), time: '16:15', type: 'pengeluaran', category: 'Packaging & Kirim', description: 'Beli bubble wrap tebal, lakban & dus packing kiriman luar kota', amount: 180000, source: 'telegram-struk' },
    { id: 'tx-pc-15', date: daysAgoIso(9), time: '19:00', type: 'pengeluaran', category: 'Pribadi (Tercampur)', description: 'Ambil kas toko buat bensin motor & makan malam pribadi', amount: 120000, source: 'telegram-text', isPersonalLeak: true },

    // Hari ke-8 lalu
    { id: 'tx-pc-16', date: daysAgoIso(8), time: '14:00', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x Processor AMD Ryzen 5 5600', amount: 3900000, productId: 'prod-ryzen-5600', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-17', date: daysAgoIso(8), time: '16:20', type: 'pemasukan', category: 'Penjualan', description: '2x Jasa Rakit PC + Cable Management & OS', amount: 700000, productId: 'prod-rakit-pc', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-18', date: daysAgoIso(8), time: '20:00', type: 'pengeluaran', category: 'Gaji Teknisi', description: 'Upah mingguan 2 teknisi rakit & admin toko (pekan 1)', amount: 1200000, source: 'manual' },

    // Hari ke-6 lalu
    { id: 'tx-pc-19', date: daysAgoIso(6), time: '11:50', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x SSD NVMe Gen4 1TB', amount: 2300000, productId: 'prod-ssd-1tb', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-20', date: daysAgoIso(6), time: '15:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x PSU 650W 80+ Bronze', amount: 1560000, productId: 'prod-psu-650', qty: 2, source: 'web-ai' },
    { id: 'tx-pc-21', date: daysAgoIso(6), time: '09:15', type: 'pengeluaran', category: 'Kulakan Komponen', description: 'Kulakan 2x RAM DDR4 16GB & 2x PSU 650W Bronze', amount: 2250000, source: 'telegram-struk' },

    // Hari ke-4 lalu
    { id: 'tx-pc-22', date: daysAgoIso(4), time: '13:40', type: 'pemasukan', category: 'Penjualan', description: '4x Thermal Paste + Jasa Repaste & Bersih PC', amount: 600000, productId: 'prod-paste-service', qty: 4, source: 'telegram-text' },
    { id: 'tx-pc-23', date: daysAgoIso(4), time: '16:50', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x RAM DDR4 16GB 3200MHz', amount: 1360000, productId: 'prod-ram-16gb', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-24', date: daysAgoIso(4), time: '18:20', type: 'pengeluaran', category: 'Pribadi (Tercampur)', description: 'Nilep uang laci kas buat pulsa & cicilan pribadi', amount: 150000, source: 'telegram-text', isPersonalLeak: true },

    // Hari ke-2 lalu
    { id: 'tx-pc-25', date: daysAgoIso(2), time: '12:25', type: 'pemasukan', category: 'Penjualan', description: 'Jual 1x Processor AMD Ryzen 5 5600', amount: 1950000, productId: 'prod-ryzen-5600', qty: 1, source: 'telegram-text' },
    { id: 'tx-pc-26', date: daysAgoIso(2), time: '19:45', type: 'pengeluaran', category: 'Gaji Teknisi', description: 'Upah mingguan 2 teknisi rakit & admin toko (pekan 2)', amount: 1200000, source: 'manual' },

    // Kemarin & Hari ini
    { id: 'tx-pc-27', date: daysAgoIso(1), time: '15:10', type: 'pemasukan', category: 'Penjualan', description: 'Jual 2x SSD NVMe Gen4 1TB (upgrade laptop pelanggan)', amount: 2300000, productId: 'prod-ssd-1tb', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-28', date: daysAgoIso(0), time: '11:20', type: 'pemasukan', category: 'Penjualan', description: '2x Jasa Rakit PC + Cable Management & OS', amount: 700000, productId: 'prod-rakit-pc', qty: 2, source: 'telegram-text' },
    { id: 'tx-pc-29', date: daysAgoIso(0), time: '09:05', type: 'pengeluaran', category: 'Packaging & Kirim', description: 'Kirim paket sparepart + bubble wrap anti-static', amount: 75000, source: 'web-struk' },
  ];

  return rows.sort((a, b) => {
    const da = `${a.date} ${a.time}`;
    const db = `${b.date} ${b.time}`;
    return db.localeCompare(da);
  });
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-pc-1',
    channel: 'web',
    sender: 'bot',
    text: 'Halo! Saya asisten Ronggo Warsito Pranoto Utomo (RWPU). Ketik transaksi komponen PC/laptop dengan santai (misal: "Laku SSD NVMe 1TB 1,15jt") atau kirim foto nota pembelian part PC asli.',
    timestamp: '08:30',
  },
  {
    id: 'msg-pc-2',
    channel: 'web',
    sender: 'user',
    text: 'Kirim paket sparepart + bubble wrap anti-static 75rb',
    timestamp: '09:05',
  },
  {
    id: 'msg-pc-3',
    channel: 'web',
    sender: 'bot',
    text: 'Tercatat! Pengeluaran Packaging & Kirim Rp75.000 sudah masuk ke pembukuan hari ini & dashboard diperbarui.',
    timestamp: '09:05',
    parsedSummary: 'PENGELUARAN • Packaging & Kirim • Rp75.000',
  },
  {
    id: 'msg-pc-4',
    channel: 'telegram',
    sender: 'user',
    text: 'Laku 2 jasa rakit pc cable management 700rb',
    timestamp: '11:20',
  },
  {
    id: 'msg-pc-5',
    channel: 'telegram',
    sender: 'bot',
    text: 'Mantap! Pemasukan Penjualan Rp700.000 (2x Jasa Rakit PC + Cable Management & OS) sudah masuk kas.',
    timestamp: '11:20',
    parsedSummary: 'PEMASUKAN • Penjualan • Rp700.000',
  },
];

export const QUICK_CHAT_PROMPTS = [
  {
    label: 'Jual SSD NVMe 1TB',
    text: 'Laku 1 SSD NVMe 1TB 1,15jt',
    badge: 'Pemasukan',
  },
  {
    label: 'Jasa Rakit PC',
    text: 'Laku jasa rakit PC full cable management 350rb',
    badge: 'Jasa & Margin',
  },
  {
    label: 'Kulakan RAM 16GB 2pcs',
    text: 'Kulakan RAM DDR4 16GB 2pcs 1,02jt',
    badge: 'Kulakan Komponen',
  },
  {
    label: 'Bayar WiFi & Listrik Toko',
    text: 'Bayar listrik dan wifi toko komputer 420rb',
    badge: 'Operasional',
  },
  {
    label: 'Ambil Kas Pribadi (Test Deteksi)',
    text: 'Nilep duit kas buat bensin motor pribadi 100rb',
    badge: 'Kebocoran Kas',
  },
];

export const RECEIPT_PRESETS: ReceiptPreset[] = [
  {
    id: 'nota-part-pc',
    title: 'Nota Pembelian Part PC Distributor',
    merchant: 'PT Distribusi Komputama Nusantara',
    dateLabel: 'Contoh Nota Asli • Part Rakit PC',
    items: [
      { name: 'SSD NVMe Gen4 1TB (2 pcs)', subtotal: 1780000 },
      { name: 'RAM DDR4 16GB 3200MHz (2 kit)', subtotal: 1020000 },
      { name: 'Thermal Paste Syringe 4g (4 pcs)', subtotal: 180000 },
    ],
    total: 2980000,
    category: 'Kulakan Komponen',
    stockId: 'stk-ssd',
    stockAddAmount: 2,
  },
  {
    id: 'nota-packing',
    title: 'Nota Perlengkapan Packing & Kirim',
    merchant: 'Sentra Packing Anti-Static',
    dateLabel: 'Contoh Nota • Pengiriman Sparepart',
    items: [
      { name: 'Bubble Wrap Tebal 1 Roll', subtotal: 95000 },
      { name: 'Dus Packing Komponen (20 pcs)', subtotal: 60000 },
    ],
    total: 155000,
    category: 'Packaging & Kirim',
    stockId: 'stk-packing',
    stockAddAmount: 10,
  },
];
