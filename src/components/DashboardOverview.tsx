import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Camera,
  MessageSquare,
  Mic,
  PenLine,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppTab, Transaction } from '../types';
import {
  DailyPoint,
  ExpenseSlice,
  KpiSummary,
  ProductPerformance,
} from '../utils/biEngine';
import {
  formatCompactRupiah,
  formatDateId,
  formatPercent,
  formatRupiah,
} from '../utils/format';

interface DashboardOverviewProps {
  kpis: KpiSummary;
  dailyTrend: DailyPoint[];
  expenseBreakdown: ExpenseSlice[];
  productPerformance: ProductPerformance[];
  recentTransactions: Transaction[];
  onNavigate: (tab: AppTab) => void;
}

const SOURCE_META: Record<
  Transaction['source'],
  { label: string; icon: React.ComponentType<{ className?: string }>; badgeClass: string }
> = {
  'whatsapp-text': {
    label: 'WA Teks',
    icon: MessageSquare,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  'whatsapp-struk': {
    label: 'WA Struk',
    icon: Camera,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  'whatsapp-voice': {
    label: 'WA Suara',
    icon: Mic,
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  'telegram-text': {
    label: 'Telegram',
    icon: Bot,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  'telegram-struk': {
    label: 'Tele Struk',
    icon: Camera,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  'web-ai': {
    label: 'Web AI',
    icon: Sparkles,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  'web-struk': {
    label: 'Scan Struk AI',
    icon: Camera,
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  manual: {
    label: 'Manual',
    icon: PenLine,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  kpis,
  dailyTrend,
  expenseBreakdown,
  productPerformance,
  recentTransactions,
  onNavigate,
}) => {
  const topProducts = productPerformance.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Personal Leakage Alert */}
      {kpis.personalLeakage > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <span className="font-bold">
                Deteksi Kebocoran Kas Pribadi: {formatRupiah(kpis.personalLeakage)}
              </span>{' '}
              pengeluaran non-usaha tercatat dari kas laci. LabaKu memisahkannya otomatis agar laba usaha tetap akurat.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('insights')}
            className="shrink-0 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition"
          >
            Lihat Insight BI
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Omzet
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatRupiah(kpis.totalRevenue)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Rata-rata {formatRupiah(kpis.avgTicket)} per transaksi penjualan
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pengeluaran Usaha
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ArrowDownRight className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatRupiah(kpis.businessExpense)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Tidak termasuk {formatRupiah(kpis.personalLeakage)} kas pribadi tercampur
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Laba Bersih Usaha
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold">{formatRupiah(kpis.netProfit)}</div>
          <p className="mt-1 text-xs text-emerald-100">
            Dari {kpis.txCount} transaksi tercatat via AI &amp; Bot
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Margin Laba Bersih
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900">
            {formatPercent(kpis.marginPct)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {kpis.marginPct >= 25
              ? 'Sehat (di atas rata-rata UMKM F&B 20%)'
              : 'Perlu optimasi HPP & harga menu'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Tren Omzet, Pengeluaran &amp; Laba Harian
              </h2>
              <p className="text-xs text-slate-500">
                Otomatis terupdate real-time dari Web AI, Telegram, maupun WhatsApp
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Omzet
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                Laba Harian
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                Pengeluaran
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradOmzet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradLaba" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v: number) => formatCompactRupiah(v)}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatRupiah(value),
                    name === 'omzet' ? 'Omzet' : name === 'laba' ? 'Laba Bersih' : 'Pengeluaran',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="omzet"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#gradOmzet)"
                />
                <Area
                  type="monotone"
                  dataKey="laba"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fill="url(#gradLaba)"
                />
                <Area
                  type="monotone"
                  dataKey="pengeluaran"
                  stroke="#f43f5e"
                  strokeWidth={1.8}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Komposisi Pengeluaran</h2>
            <p className="text-xs text-slate-500">Proporsi biaya termasuk kebocoran kas pribadi</p>
          </div>

          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {expenseBreakdown.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatRupiah(value)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {expenseBreakdown.map((item) => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700">{item.category}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-slate-900">{formatRupiah(item.amount)}</span>
                  <span className="text-slate-400 w-10 text-right">{item.pct.toFixed(0)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Top 4 Produk Penyumbang Laba</h2>
              <p className="text-xs text-slate-500">Diurutkan berdasarkan total laba kotor periode ini</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hpp')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              Analisis HPP →
            </button>
          </div>

          <div className="space-y-3">
            {topProducts.map((row, idx) => (
              <div
                key={row.product.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{row.product.name}</p>
                    <p className="text-xs text-slate-500">
                      Terjual {row.qtySold}x • Margin {formatPercent(row.marginPct)}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="text-sm font-extrabold text-emerald-600">
                    {formatRupiah(row.grossProfit)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {row.profitSharePct.toFixed(0)}% dari total laba
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Transaksi Terbaru</h2>
              <p className="text-xs text-slate-500">
                Jejak input dari Web AI, Telegram, WhatsApp &amp; Scan Struk
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('whatsapp')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              + Tambah via Chat/Struk
            </button>
          </div>

          <div className="space-y-2.5">
            {recentTransactions.slice(0, 6).map((tx) => {
              const src = SOURCE_META[tx.source] ?? SOURCE_META.manual;
              const SrcIcon = src.icon;
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 hover:bg-slate-50 transition"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {tx.description}
                      </p>
                      {tx.isPersonalLeak && (
                        <span className="shrink-0 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          Kas Pribadi
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>
                        {formatDateId(tx.date)} • {tx.time}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${src.badgeClass}`}
                      >
                        <SrcIcon className="h-3 w-3" />
                        {src.label}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-extrabold ${
                      tx.type === 'pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'pemasukan' ? '+' : '-'}
                    {formatRupiah(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
