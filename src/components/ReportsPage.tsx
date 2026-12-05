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
      {/* Left: Formal P&L Preview */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Pratinjau Laporan Laba-Rugi (Profit &amp; Loss)
              </h2>
              <p className="text-xs text-slate-500">
                {business.name} • Periode: {periodText} (Data Simulasi)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
            >
              <Download className="h-4 w-4" />
              Unduh PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Ekspor CSV
            </button>
          </div>
        </div>

        {/* P&L Rows */}
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-4 py-3 border border-emerald-100">
            <div>
              <p className="font-bold text-slate-900">Pendapatan Penjualan (Omzet)</p>
              <p className="text-xs text-slate-500">Akumulasi seluruh order via kasir &amp; WhatsApp</p>
            </div>
            <span className="text-base font-extrabold text-emerald-700">
              {formatRupiah(kpis.totalRevenue)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Rincian Pengeluaran Usaha
            </p>
            {expenseBreakdown
              .filter((e) => e.category !== 'Pribadi (Tercampur)')
              .map((exp) => (
                <div key={exp.category} className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 font-medium">{exp.category}</span>
                  <span className="font-bold text-slate-900">{formatRupiah(exp.amount)}</span>
                </div>
              ))}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-bold">
              <span className="text-slate-800">Total Pengeluaran Usaha</span>
              <span className="text-rose-600">-{formatRupiah(kpis.businessExpense)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3.5 text-white">
            <div>
              <p className="font-bold">Laba Bersih Usaha</p>
              <p className="text-xs text-slate-300">
                Margin bersih: {formatPercent(kpis.marginPct)}
              </p>
            </div>
            <span className="text-xl font-extrabold text-emerald-400">
              {formatRupiah(kpis.netProfit)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs">
            <div>
              <p className="font-bold text-amber-900">
                Catatan Pengeluaran Pribadi (Dipisahkan dari Laba Usaha)
              </p>
              <p className="text-amber-800">
                Terdeteksi otomatis oleh bot agar tidak merusak laporan keuangan bank
              </p>
            </div>
            <span className="font-extrabold text-amber-900">
              {formatRupiah(kpis.personalLeakage)}
            </span>
          </div>
        </div>
      </div>

      {/* Right: KUR Readiness Score */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Skor Kesiapan Modal / KUR Bank
              </h2>
              <p className="text-xs text-slate-500">
                Menjawab masalah sulitnya UMKM akses pembiayaan formal
              </p>
            </div>
          </div>

          {/* Score Meter */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center">
            <div className="inline-flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-slate-900">{kur.score}</span>
              <span className="text-base font-bold text-slate-400">/ 100</span>
            </div>
            <p className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {kur.label}
            </p>
            <div className="mt-4 h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all"
                style={{ width: `${kur.score}%` }}
              />
            </div>
          </div>

          {/* Checklist */}
          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Checklist Kelayakan Dokumen
            </p>
            {kur.checks.map((chk) => (
              <div
                key={chk.label}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
              >
                {chk.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">{chk.label}</p>
                  <p className="text-[11px] text-slate-500">{chk.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-[11px] text-slate-400 leading-relaxed">
          * Skor kesiapan KUR pada prototype ini merupakan simulasi edukatif berdasarkan kelengkapan catatan transaksi dan kesehatan arus kas UMKM.
        </p>
      </div>
    </div>
  );
};
