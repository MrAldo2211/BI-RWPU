import React from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Landmark,
  XCircle,
} from 'lucide-react';
import { BiInsight, BusinessProfile, PeriodFilter, Transaction } from '../types';
import {
  ExpenseSlice,
  KpiSummary,
  KurReadiness,
  ProductPerformance,
} from '../utils/biEngine';
import { formatPercent, formatRupiah } from '../utils/format';
import { exportProfitLossPdf, exportTransactionsCsv } from '../utils/reportExport';

interface ReportsPageProps {
  business: BusinessProfile;
  period: PeriodFilter;
  kpis: KpiSummary;
  expenseBreakdown: ExpenseSlice[];
  productPerformance: ProductPerformance[];
  insights: BiInsight[];
  kur: KurReadiness;
  transactions: Transaction[];
  onExportSuccess: (message: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  business,
  period,
  kpis,
  expenseBreakdown,
  productPerformance,
  insights,
  kur,
  transactions,
  onExportSuccess,
}) => {
  const handleDownloadPdf = () => {
    exportProfitLossPdf({
      business,
      period,
      kpis,
      products: productPerformance,
      insights,
      kur,
    });
    onExportSuccess('Laporan Laba-Rugi PDF berhasil diunduh.');
  };

  const handleDownloadCsv = () => {
    exportTransactionsCsv(transactions);
    onExportSuccess('Data transaksi simulasi (.csv) berhasil diekspor.');
  };

  const periodText =
    period === '7d' ? '7 Hari Terakhir' : period === '14d' ? '14 Hari Terakhir' : 'Semua Periode';

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Paper-Ledger P&L Preview */}
      <div className="xl:col-span-7 rounded-xl border border-[#E6E0D4] bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E6E0D4]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF5F0] text-[#1B4332]">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Pratinjau Laporan Laba-Rugi (Profit &amp; Loss)
              </h2>
              <p className="text-xs text-[#78716C]">
                {business.name} · Periode: {periodText} (Data Simulasi)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
            >
              <Download className="h-4 w-4" />
              Unduh PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6CFC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#44403C] hover:bg-[#F3EFE7] transition"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#1B4332]" />
              Ekspor CSV
            </button>
          </div>
        </div>

        {/* Ledger P&L Rows */}
        <div className="mt-5 space-y-3.5 text-sm tabular-nums">
          <div className="flex items-center justify-between rounded-lg bg-[#EDF5F0]/70 px-4 py-3.5 border border-[#C5DDD0]">
            <div>
              <p className="font-bold text-[#1C1917]">Pendapatan Penjualan (Omzet)</p>
              <p className="text-xs text-[#57534E]">Akumulasi seluruh order kasir &amp; chat</p>
            </div>
            <span className="font-display text-lg font-semibold text-[#1B4332]">
              {formatRupiah(kpis.totalRevenue)}
            </span>
          </div>

          <div className="rounded-lg border border-[#E6E0D4] p-4 space-y-2.5 bg-[#FAF8F4]/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Rincian Pengeluaran Usaha
            </p>
            {expenseBreakdown
              .filter((e) => e.category !== 'Pribadi (Tercampur)')
              .map((exp) => (
                <div key={exp.category} className="flex items-center justify-between text-xs py-0.5">
                  <span className="text-[#44403C] font-medium">{exp.category}</span>
                  <span className="font-semibold text-[#1C1917]">{formatRupiah(exp.amount)}</span>
                </div>
              ))}
            <div className="pt-2.5 border-t border-[#E6E0D4] flex items-center justify-between font-bold text-xs sm:text-sm">
              <span className="text-[#1C1917]">Total Pengeluaran Usaha</span>
              <span className="text-[#9A3412]">-{formatRupiah(kpis.businessExpense)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-[#1B4332] px-4 py-4 text-[#FAF8F4]">
            <div>
              <p className="font-bold">Laba Bersih Usaha</p>
              <p className="text-xs text-[#FAF8F4]/75">
                Margin bersih: {formatPercent(kpis.marginPct)}
              </p>
            </div>
            <span className="font-display text-2xl font-semibold text-[#FAF8F4]">
              {formatRupiah(kpis.netProfit)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#E7C6B3] bg-[#FDF4EE] px-4 py-3 text-xs">
            <div>
              <p className="font-bold text-[#7C2D12]">
                Catatan Pengeluaran Pribadi (Dipisahkan dari Laba Usaha)
              </p>
              <p className="text-[#9A3412]">
                Dipisahkan otomatis agar laporan keuangan tetap layak di mata perbankan
              </p>
            </div>
            <span className="font-bold text-[#7C2D12] shrink-0 ml-2">
              {formatRupiah(kpis.personalLeakage)}
            </span>
          </div>
        </div>
      </div>

      {/* Right: KUR Readiness Score */}
      <div className="xl:col-span-5 rounded-xl border border-[#E6E0D4] bg-white p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3EFE7] text-[#1B4332]">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Skor Kesiapan Modal / KUR Bank
              </h2>
              <p className="text-xs text-[#78716C]">
                Evaluasi kelayakan dokumen pembiayaan formal UMKM
              </p>
            </div>
          </div>

          {/* Score Meter */}
          <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E0D4] p-5 text-center tabular-nums">
            <div className="inline-flex items-baseline gap-1">
              <span className="font-display text-5xl font-semibold text-[#1C1917]">
                {kur.score}
              </span>
              <span className="text-base font-semibold text-[#78716C]">/ 100</span>
            </div>
            <div className="mt-2">
              <span className="inline-block rounded-md bg-[#EDF5F0] border border-[#C5DDD0] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                {kur.label}
              </span>
            </div>
            <div className="mt-4 h-2 w-full rounded-full bg-[#E6E0D4] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B4332] transition-all"
                style={{ width: `${kur.score}%` }}
              />
            </div>
          </div>

          {/* Checklist */}
          <div className="mt-5 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Checklist Kelayakan Dokumen
            </p>
            {kur.checks.map((chk) => (
              <div
                key={chk.label}
                className="flex items-start gap-3 rounded-lg border border-[#E6E0D4] bg-[#FAF8F4]/70 p-3"
              >
                {chk.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-[#1B4332] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1C1917]">{chk.label}</p>
                  <p className="text-[11px] text-[#78716C]">{chk.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-[11px] text-[#78716C] leading-relaxed">
          * Skor kesiapan KUR pada prototype ini merupakan simulasi edukatif berdasarkan kelengkapan catatan transaksi dan kesehatan arus kas UMKM.
        </p>
      </div>
    </div>
  );
};
