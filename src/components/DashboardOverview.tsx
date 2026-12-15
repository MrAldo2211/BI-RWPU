import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Camera,
  Database,
  Loader2,
  MessageSquare,
  PenLine,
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
  isSeedingData: boolean;
  onSeedSampleData: () => void;
  onNavigate: (tab: AppTab) => void;
}

const SOURCE_META: Record<
  Transaction['source'],
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'telegram-text': { label: 'Telegram', icon: Bot },
  'telegram-struk': { label: 'Nota Telegram', icon: Camera },
  'web-ai': { label: 'Web Input', icon: MessageSquare },
  'web-struk': { label: 'Scan Nota', icon: Camera },
  manual: { label: 'Manual', icon: PenLine },
};

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  kpis,
  dailyTrend,
  expenseBreakdown,
  productPerformance,
  recentTransactions,
  isSeedingData,
  onSeedSampleData,
  onNavigate,
}) => {
  const topProducts = productPerformance.slice(0, 4);
  const isEmpty = recentTransactions.length === 0 && productPerformance.length === 0;

  return (
    <div className="space-y-6">
      {/* Empty Workspace Onboarding Banner */}
      {isEmpty && (
        <div className="rounded-xl border border-[#C5DDD0] bg-[#EDF5F0]/80 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1B4332]">
                Dashboard Akun Baru (Bersih)
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Belum ada transaksi atau produk di pembukuan Anda.
              </h2>
              <p className="text-xs text-[#44403C] leading-relaxed">
                Mulai catat langsung dengan foto <strong>nota asli pembelian komponen PC</strong>,
                hubungkan Bot Telegram Anda, atau muat contoh data 14 hari Toko Komputer bila ingin
                langsung melihat simulasi grafik lengkap.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
              >
                <Camera className="h-4 w-4" />
                Scan Nota Asli / Chat
              </button>
              <button
                type="button"
                onClick={() => onNavigate('integrations')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6CFC2] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F4] transition"
              >
                <Bot className="h-4 w-4 text-[#1B4332]" />
                Hubungkan Telegram
              </button>
              <button
                type="button"
                disabled={isSeedingData}
                onClick={onSeedSampleData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#FAF8F4] transition disabled:opacity-60"
              >
                {isSeedingData ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                Isi Contoh Data Toko PC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Personal Leakage Alert */}
      {kpis.personalLeakage > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-[#E7C6B3] bg-[#FDF4EE] px-4 py-3.5 text-[#7C2D12]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-[#9A3412] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-bold tabular-nums">
                Deteksi Kebocoran Kas Pribadi: {formatRupiah(kpis.personalLeakage)}
              </span>{' '}
              pengeluaran non-usaha tercatat dari kas toko. RWPU memisahkannya otomatis agar laba usaha tetap akurat.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('insights')}
            className="shrink-0 rounded-lg bg-[#9A3412] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7C2D12] transition"
          >
            Lihat Insight BI
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Total Omzet
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#1B4332]" />
          </div>
          <div className="font-display mt-3 text-2xl font-semibold tabular-nums text-[#1C1917]">
            {formatRupiah(kpis.totalRevenue)}
          </div>
          <p className="mt-1.5 text-xs text-[#78716C] tabular-nums">
            Rata-rata {formatRupiah(kpis.avgTicket)} per penjualan
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Pengeluaran Usaha
            </span>
            <ArrowDownRight className="h-4 w-4 text-[#9A3412]" />
          </div>
          <div className="font-display mt-3 text-2xl font-semibold tabular-nums text-[#1C1917]">
            {formatRupiah(kpis.businessExpense)}
          </div>
          <p className="mt-1.5 text-xs text-[#78716C] tabular-nums">
            Di luar {formatRupiah(kpis.personalLeakage)} kas pribadi terpisah
          </p>
        </div>

        <div className="rounded-xl border border-[#1B4332] bg-[#1B4332] p-5 text-[#FAF8F4]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FAF8F4]/75">
              Laba Bersih Usaha
            </span>
            <Wallet className="h-4 w-4 text-[#FAF8F4]/85" />
          </div>
          <div className="font-display mt-3 text-2xl font-semibold tabular-nums text-[#FAF8F4]">
            {formatRupiah(kpis.netProfit)}
          </div>
          <p className="mt-1.5 text-xs text-[#FAF8F4]/80 tabular-nums">
            Dari {kpis.txCount} transaksi tercatat
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Margin Laba Bersih
            </span>
            <TrendingUp className="h-4 w-4 text-[#1B4332]" />
          </div>
          <div className="font-display mt-3 text-2xl font-semibold tabular-nums text-[#1C1917]">
            {formatPercent(kpis.marginPct)}
          </div>
          <p className="mt-1.5 text-xs text-[#78716C]">
            {kpis.txCount === 0
              ? 'Menunggu catatan transaksi pertama'
              : kpis.marginPct >= 15
                ? 'Sehat (di atas rata-rata ritel PC 12%)'
                : 'Perlu evaluasi HPP & harga jual'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Tren Omzet, Pengeluaran &amp; Laba Harian
              </h2>
              <p className="text-xs text-[#78716C]">
                Pembaruan langsung dari input Web, Scan Nota, dan Bot Telegram
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-[#57534E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1B4332]" />
                Omzet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" />
                Laba Harian
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#9A3412]" />
                Pengeluaran
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {dailyTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 text-xs text-[#78716C]">
                Grafik tren harian akan muncul otomatis setelah transaksi pertama dicatat.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradOmzet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B4332" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#1B4332" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradLaba" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B45309" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#B45309" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E0D4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v: number) => formatCompactRupiah(v)}
                    tick={{ fontSize: 11, fill: '#78716C' }}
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
                      borderRadius: '10px',
                      border: '1px solid #E6E0D4',
                      backgroundColor: '#FFFFFF',
                      fontSize: '12px',
                      color: '#1C1917',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="omzet"
                    stroke="#1B4332"
                    strokeWidth={2.2}
                    fill="url(#gradOmzet)"
                  />
                  <Area
                    type="monotone"
                    dataKey="laba"
                    stroke="#B45309"
                    strokeWidth={2}
                    fill="url(#gradLaba)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pengeluaran"
                    stroke="#9A3412"
                    strokeWidth={1.6}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Komposisi Pengeluaran
            </h2>
            <p className="text-xs text-[#78716C]">
              Proporsi kulakan part, operasional, dan kas pribadi
            </p>
          </div>

          {expenseBreakdown.length === 0 ? (
            <div className="my-6 flex-1 flex items-center justify-center rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 p-6 text-center text-xs text-[#78716C]">
              Belum ada catatan pengeluaran atau scan nota di periode ini.
            </div>
          ) : (
            <>
              <div className="h-52 w-full my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {expenseBreakdown.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatRupiah(value)}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E6E0D4',
                        backgroundColor: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 tabular-nums">
                {expenseBreakdown.map((item) => (
                  <div key={item.category} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium text-[#44403C]">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-[#1C1917]">{formatRupiah(item.amount)}</span>
                      <span className="text-[#78716C] w-10 text-right">{item.pct.toFixed(0)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Top 4 Produk &amp; Jasa Penyumbang Laba
              </h2>
              <p className="text-xs text-[#78716C]">Berdasarkan total laba kotor periode aktif</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hpp')}
              className="text-xs font-semibold text-[#1B4332] hover:text-[#9A3412] transition"
            >
              Analisis HPP →
            </button>
          </div>

          {topProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 p-6 text-center text-xs text-[#78716C]">
              Belum ada katalog produk atau jasa. Tambahkan di tab <strong>Produk &amp; HPP</strong> atau muat contoh data Toko PC.
            </div>
          ) : (
            <div className="divide-y divide-[#EDE8DE] tabular-nums">
              {topProducts.map((row, idx) => (
                <div key={row.product.id} className="flex items-center justify-between py-3 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F3EFE7] text-xs font-semibold text-[#44403C]">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1C1917] truncate">
                        {row.product.name}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        Terjual {row.qtySold}x · Margin {formatPercent(row.marginPct)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="text-sm font-semibold text-[#1B4332]">
                      {formatRupiah(row.grossProfit)}
                    </p>
                    <p className="text-[11px] text-[#78716C]">
                      {row.profitSharePct.toFixed(0)}% dari total laba
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Transaksi Terbaru
              </h2>
              <p className="text-xs text-[#78716C]">
                Catatan dari Web, Telegram &amp; Scan Nota Asli
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="text-xs font-semibold text-[#1B4332] hover:text-[#9A3412] transition"
            >
              + Tambah Catatan
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 p-6 text-center text-xs text-[#78716C]">
              Belum ada transaksi masuk. Coba kirim foto nota asli di tab <strong>Catat Chat &amp; Nota</strong> atau lewat Bot Telegram.
            </div>
          ) : (
            <div className="divide-y divide-[#EDE8DE] tabular-nums">
              {recentTransactions.slice(0, 6).map((tx) => {
                const src = SOURCE_META[tx.source] ?? SOURCE_META.manual;
                const SrcIcon = src.icon;
                return (
                  <div key={tx.id} className="flex items-center justify-between py-2.5 first:pt-1 last:pb-1">
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-[#1C1917] truncate">
                          {tx.description}
                        </p>
                        {tx.isPersonalLeak && (
                          <span className="shrink-0 rounded bg-[#FDF4EE] border border-[#E7C6B3] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A3412]">
                            Kas Pribadi
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#78716C]">
                        <span>
                          {formatDateId(tx.date)} · {tx.time}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-[#F3EFE7] px-1.5 py-0.5 text-[10px] font-medium text-[#57534E]">
                          <SrcIcon className="h-3 w-3" />
                          {src.label}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        tx.type === 'pemasukan' ? 'text-[#1B4332]' : 'text-[#9A3412]'
                      }`}
                    >
                      {tx.type === 'pemasukan' ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
