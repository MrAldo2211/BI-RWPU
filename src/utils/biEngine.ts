import {
  BiInsight,
  ExpenseCategory,
  PeriodFilter,
  Product,
  StockItem,
  Transaction,
} from '../types';
import { formatRupiah, formatShortDateId } from './format';

export interface KpiSummary {
  totalRevenue: number;
  businessExpense: number;
  personalLeakage: number;
  totalExpenseWithLeak: number;
  netProfit: number;
  marginPct: number;
  txCount: number;
  avgTicket: number;
}

export interface DailyPoint {
  date: string;
  label: string;
  omzet: number;
  pengeluaran: number;
  laba: number;
}

export interface ExpenseSlice {
  category: ExpenseCategory;
  amount: number;
  pct: number;
  color: string;
}

export interface ProductPerformance {
  product: Product;
  qtySold: number;
  revenue: number;
  totalHpp: number;
  grossProfit: number;
  unitProfit: number;
  marginPct: number;
  profitSharePct: number;
  status: 'Sehat' | 'Margin Tipis' | 'Perlu Evaluasi';
}

export interface StockForecast {
  item: StockItem;
  daysLeft: number;
  status: 'Kritis' | 'Menipis' | 'Aman';
  recommendedQty: number;
  estimatedRestockCost: number;
}

export interface KurReadiness {
  score: number;
  label: string;
  checks: { label: string; passed: boolean; detail: string }[];
}

const EXPENSE_COLORS: Record<string, string> = {
  'Kulakan Komponen': '#1B4332',
  'Bahan Baku': '#1B4332',
  'Gaji Teknisi': '#3F4E4F',
  'Gaji Karyawan': '#3F4E4F',
  Operasional: '#B45309',
  'Packaging & Kirim': '#78716C',
  Kemasan: '#78716C',
  'Pribadi (Tercampur)': '#9A3412',
};

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: PeriodFilter
): Transaction[] {
  if (period === 'all') return transactions;
  const days = period === '7d' ? 7 : 14;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (days - 1));
  const y = cutoff.getFullYear();
  const m = String(cutoff.getMonth() + 1).padStart(2, '0');
  const d = String(cutoff.getDate()).padStart(2, '0');
  const cutoffIso = `${y}-${m}-${d}`;

  return transactions.filter((tx) => tx.date >= cutoffIso);
}

export function computeKpis(transactions: Transaction[]): KpiSummary {
  let totalRevenue = 0;
  let businessExpense = 0;
  let personalLeakage = 0;
  let incomeCount = 0;

  for (const tx of transactions) {
    if (tx.type === 'pemasukan') {
      totalRevenue += tx.amount;
      incomeCount += 1;
    } else if (tx.isPersonalLeak || tx.category === 'Pribadi (Tercampur)') {
      personalLeakage += tx.amount;
    } else {
      businessExpense += tx.amount;
    }
  }

  const netProfit = totalRevenue - businessExpense;
  const marginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const avgTicket = incomeCount > 0 ? totalRevenue / incomeCount : 0;

  return {
    totalRevenue,
    businessExpense,
    personalLeakage,
    totalExpenseWithLeak: businessExpense + personalLeakage,
    netProfit,
    marginPct,
    txCount: transactions.length,
    avgTicket,
  };
}

export function computeDailyTrend(transactions: Transaction[]): DailyPoint[] {
  const map = new Map<string, { omzet: number; pengeluaran: number }>();

  for (const tx of transactions) {
    const existing = map.get(tx.date) ?? { omzet: 0, pengeluaran: 0 };
    if (tx.type === 'pemasukan') {
      existing.omzet += tx.amount;
    } else if (!tx.isPersonalLeak && tx.category !== 'Pribadi (Tercampur)') {
      existing.pengeluaran += tx.amount;
    }
    map.set(tx.date, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({
      date,
      label: formatShortDateId(date),
      omzet: vals.omzet,
      pengeluaran: vals.pengeluaran,
      laba: vals.omzet - vals.pengeluaran,
    }));
}

export function computeExpenseBreakdown(transactions: Transaction[]): ExpenseSlice[] {
  const totals = new Map<ExpenseCategory, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type === 'pengeluaran') {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      grandTotal += tx.amount;
    }
  }

  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      pct: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
      color: EXPENSE_COLORS[category] ?? '#64748b',
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeProductAnalytics(
  transactions: Transaction[],
  products: Product[]
): ProductPerformance[] {
  const salesMap = new Map<string, { qty: number; rev: number }>();

  for (const tx of transactions) {
    if (tx.type === 'pemasukan' && tx.productId) {
      const curr = salesMap.get(tx.productId) ?? { qty: 0, rev: 0 };
      curr.qty += tx.qty ?? 1;
      curr.rev += tx.amount;
      salesMap.set(tx.productId, curr);
    }
  }

  const rawRows = products.map((product) => {
    const sold = salesMap.get(product.id) ?? { qty: 0, rev: 0 };
    const unitProfit = product.sellingPrice - product.hpp;
    const marginPct = product.sellingPrice > 0 ? (unitProfit / product.sellingPrice) * 100 : 0;
    const totalHpp = product.hpp * sold.qty;
    const grossProfit = sold.rev - totalHpp;

    let status: ProductPerformance['status'] = 'Sehat';
    if (marginPct < 10) status = 'Perlu Evaluasi';
    else if (marginPct < 15) status = 'Margin Tipis';

    return {
      product,
      qtySold: sold.qty,
      revenue: sold.rev,
      totalHpp,
      grossProfit,
      unitProfit,
      marginPct,
      profitSharePct: 0,
      status,
    };
  });

  const totalGrossProfit = rawRows.reduce((sum, r) => sum + Math.max(0, r.grossProfit), 0);

  return rawRows
    .map((r) => ({
      ...r,
      profitSharePct:
        totalGrossProfit > 0 ? (Math.max(0, r.grossProfit) / totalGrossProfit) * 100 : 0,
    }))
    .sort((a, b) => b.grossProfit - a.grossProfit);
}

export function computeStockForecast(stocks: StockItem[]): StockForecast[] {
  return stocks
    .map((item) => {
      const daysLeft = item.dailyUsage > 0 ? item.currentStock / item.dailyUsage : 99;
      let status: StockForecast['status'] = 'Aman';
      if (daysLeft <= 2.0) status = 'Kritis';
      else if (daysLeft <= 4.0) status = 'Menipis';

      const targetSevenDays = Math.ceil(item.dailyUsage * 7);
      const recommendedQty = Math.max(1, targetSevenDays - Math.floor(item.currentStock));
      const estimatedRestockCost = recommendedQty * item.unitCost;

      return {
        item,
        daysLeft,
        status,
        recommendedQty,
        estimatedRestockCost,
      };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function generateBiInsights(
  transactions: Transaction[],
  products: Product[],
  stocks: StockItem[]
): BiInsight[] {
  const kpis = computeKpis(transactions);
  const prodPerf = computeProductAnalytics(transactions, products);
  const stockForecast = computeStockForecast(stocks);
  const insights: BiInsight[] = [];

  // 1. Critical stocks
  const criticalStocks = stockForecast.filter((s) => s.status === 'Kritis');
  if (criticalStocks.length > 0) {
    const first = criticalStocks[0];
    const dailyRevenueImpact = Math.max(250000, Math.round(first.item.dailyUsage * first.item.unitCost * 1.2));
    insights.push({
      id: 'ins-stock-critical',
      severity: 'critical',
      title: `Stok ${first.item.name} Tersisa ${first.daysLeft.toFixed(1)} Hari`,
      description: `Dengan penjualan/pemakaian rata-rata ${first.item.dailyUsage} ${first.item.unit}/hari, stok saat ini (${first.item.currentStock} ${first.item.unit}) berisiko habis dan menghambat order pelanggan.`,
      recommendation: `Segera restock ${first.recommendedQty} ${first.item.unit} (estimasi modal ${formatRupiah(first.estimatedRestockCost)}) agar stok komponen utama tetap siap jual.`,
      impactEstimate: `Cegah potensi hilang omzet ~${formatRupiah(dailyRevenueImpact)}/hari`,
      actionLabel: 'Catat Restock Sekarang',
      targetTab: 'insights',
    });
  }

  // 2. Thin / low margin products
  const lowMarginProducts = prodPerf.filter((p) => p.status !== 'Sehat');
  if (lowMarginProducts.length > 0) {
    const weakest = [...lowMarginProducts].sort((a, b) => a.marginPct - b.marginPct)[0];
    const suggestedIncrease = Math.max(
      25000,
      Math.round((weakest.product.sellingPrice * 0.05) / 5000) * 5000
    );
    const estMonthlyExtra = Math.max(weakest.qtySold, 4) * 2 * suggestedIncrease;
    insights.push({
      id: 'ins-margin-warning',
      severity: 'warning',
      title: `Margin "${weakest.product.name}" Tertekan (${weakest.marginPct.toFixed(1)}%)`,
      description: `Harga jual ${formatRupiah(weakest.product.sellingPrice)} dengan HPP distributor ${formatRupiah(weakest.product.hpp)} menyisakan laba ${formatRupiah(weakest.unitProfit)} per unit.`,
      recommendation: `Uji penyesuaian harga +${formatRupiah(suggestedIncrease)} atau tawarkan bundling Jasa Rakit / Thermal Paste di Simulasi What-If HPP.`,
      impactEstimate: `+${formatRupiah(estMonthlyExtra)} tambahan laba/bulan`,
      actionLabel: 'Buka Simulasi HPP',
      targetTab: 'hpp',
    });
  }

  // 3. Personal leakage alert
  if (kpis.personalLeakage > 0) {
    insights.push({
      id: 'ins-personal-leak',
      severity: 'warning',
      title: `Terdeteksi Uang Pribadi Tercampur (${formatRupiah(kpis.personalLeakage)})`,
      description: `Sistem Telegram & Web mendeteksi ${formatRupiah(kpis.personalLeakage)} pengambilan kas toko untuk keperluan non-usaha dalam periode ini.`,
      recommendation: `Tetapkan gaji pemilik tetap per bulan agar modal putar stok part PC/laptop tidak ikut tergerus.`,
      impactEstimate: `Mengamankan ${formatRupiah(kpis.personalLeakage * 2)}/bulan modal kerja`,
      actionLabel: 'Lihat Laporan P&L',
      targetTab: 'reports',
    });
  }

  // 4. Profit driver opportunity
  if (prodPerf.length > 0 && prodPerf[0].qtySold > 0) {
    const star = prodPerf[0];
    insights.push({
      id: 'ins-profit-star',
      severity: 'opportunity',
      title: `"${star.product.name}" Menyumbang ${star.profitSharePct.toFixed(0)}% Total Laba Kotor`,
      description: `Item ini terjual ${star.qtySold} unit dengan margin ${star.marginPct.toFixed(1)}%. Ini merupakan penggerak laba utama toko Anda.`,
      recommendation: `Promosikan paket bundling "${star.product.name} + Jasa Rakit / Repaste" untuk mendongkrak margin per transaksi.`,
      impactEstimate: `Potensi naik margin +10%–18% per order`,
      actionLabel: 'Cek Detail Produk',
      targetTab: 'hpp',
    });
  }

  return insights;
}

export function computeKurReadiness(transactions: Transaction[]): KurReadiness {
  const kpis = computeKpis(transactions);
  const uniqueDays = new Set(transactions.map((t) => t.date)).size;

  const checks = [
    {
      label: 'Konsistensi Pencatatan Harian',
      passed: uniqueDays >= 7,
      detail: `${uniqueDays} hari aktif tercatat`,
    },
    {
      label: 'Laba Usaha Positif & Sehat (>15%)',
      passed: kpis.netProfit > 0 && kpis.marginPct >= 15,
      detail: `Margin bersih ${kpis.marginPct.toFixed(1)}%`,
    },
    {
      label: 'Pemisahan Kas Usaha & Pribadi',
      passed: kpis.personalLeakage === 0,
      detail:
        kpis.personalLeakage === 0
          ? 'Tidak ada kas tercampur'
          : `Masih ada ${formatRupiah(kpis.personalLeakage)} tercampur`,
    },
    {
      label: 'Bukti Transaksi Terarsip Digital',
      passed: transactions.length >= 15,
      detail: `${transactions.length} transaksi terverifikasi`,
    },
  ];

  let score = 20;
  if (uniqueDays >= 7) score += 25;
  if (kpis.netProfit > 0 && kpis.marginPct >= 15) score += 25;
  if (kpis.personalLeakage === 0) score += 15;
  else score += 5; // partially penalized, because RWPU separates it cleanly
  if (transactions.length >= 15) score += 15;

  const clamped = Math.min(100, score);
  const label =
    clamped >= 80
      ? 'Sangat Layak Ajukan KUR'
      : clamped >= 65
        ? 'Cukup Layak (Perlu Rapikan Kas Pribadi)'
        : 'Perlu Pembukuan Lebih Rutin';

  return { score: clamped, label, checks };
}
