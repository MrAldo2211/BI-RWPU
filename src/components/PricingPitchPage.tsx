import React, { useState } from 'react';
import { Calculator, Check, Sparkles } from 'lucide-react';
import { formatRupiah } from '../utils/format';

const SAAS_TIERS = [
  {
    name: 'Paket Rintis',
    price: 'Rp0',
    period: '/bulan',
    target: 'UMKM baru mulai catat keuangan',
    highlight: false,
    features: [
      'Catat transaksi via WhatsApp (maks. 50 chat/bln)',
      'Rekap omzet & pengeluaran harian otomatis',
      'Pemisahan catatan kas pribadi vs usaha',
      'Ringkasan mingguan via WhatsApp',
    ],
  },
  {
    name: 'Paket Juragan',
    price: 'Rp29.000',
    period: '/bulan',
    target: 'UMKM mikro-kecil aktif (Paling Populer)',
    highlight: true,
    features: [
      'Transaksi WhatsApp teks & suara tanpa batas',
      'Scan foto struk belanja bahan baku (OCR)',
      'Kalkulator HPP & peringatan margin menipis',
      'Prediksi stok kritis & rekomendasi BI harian',
      'Ekspor Laporan Laba-Rugi PDF siap KUR',
    ],
  },
  {
    name: 'Paket Pro Multi-Outlet',
    price: 'Rp79.000',
    period: '/bulan',
    target: 'UMKM berkembang dengan 2–3 cabang',
    highlight: false,
    features: [
      'Semua fitur Paket Juragan',
      'Pantau hingga 3 cabang/kasir dalam 1 dashboard',
      'Perbandingan performa antar outlet & karyawan',
      'Integrasi impor data GoFood / GrabFood / QRIS',
      'Dukungan prioritas & template laporan akuntan',
    ],
  },
];

export const PricingPitchPage: React.FC = () => {
  const [monthlyOmzet, setMonthlyOmzet] = useState<number>(15_000_000);
  const [leakPct, setLeakPct] = useState<number>(4);

  const estimatedSaved = Math.round((monthlyOmzet * leakPct) / 100);
  const subCost = 29000;
  const netBenefit = estimatedSaved - subCost;
  const roiMultiple = Math.max(1, Math.round(estimatedSaved / subCost));

  return (
    <div className="space-y-6">
      {/* 3 SaaS Tiers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SAAS_TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`rounded-2xl p-6 flex flex-col justify-between transition ${
              tier.highlight
                ? 'border-2 border-emerald-500 bg-slate-900 text-white shadow-lg'
                : 'border border-slate-200 bg-white text-slate-900 shadow-xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold">{tier.name}</h3>
                {tier.highlight && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <Sparkles className="h-3 w-3" />
                    Rekomendasi
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-xs ${
                  tier.highlight ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {tier.target}
              </p>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold">{tier.price}</span>
                <span
                  className={`text-xs ${
                    tier.highlight ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {tier.period}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        tier.highlight ? 'text-emerald-400' : 'text-emerald-600'
                      }`}
                    />
                    <span className={tier.highlight ? 'text-slate-200' : 'text-slate-700'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-700/30">
              <div
                className={`w-full rounded-xl py-2.5 text-center text-xs font-bold ${
                  tier.highlight
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tier.highlight ? 'Aktif di Mode Demo Ini' : 'Tersedia untuk UMKM'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive ROI Calculator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Kalkulator ROI UMKM: Mengapa Rp29.000/Bulan Sangat Layak Dibayar?
            </h2>
            <p className="text-xs text-slate-500">
              Alat bantu visual saat sesi tanya-jawab pitching untuk membuktikan nilai ekonomi LabaKu
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-center">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-700">Rata-Rata Omzet Bulanan UMKM</span>
                <span className="font-extrabold text-slate-900">
                  {formatRupiah(monthlyOmzet)}
                </span>
              </div>
              <input
                type="range"
                min={5_000_000}
                max={60_000_000}
                step={1_000_000}
                value={monthlyOmzet}
                onChange={(e) => setMonthlyOmzet(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-700">
                  Estimasi Kebocoran Margin/Stok yang Dicegah
                </span>
                <span className="font-extrabold text-emerald-700">{leakPct}% dari omzet</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={leakPct}
                onChange={(e) => setLeakPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-emerald-50 p-5 border border-emerald-200">
            <div>
              <p className="text-[11px] font-semibold text-emerald-800">Potensi Diselamatkan</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-700">
                {formatRupiah(estimatedSaved)}
              </p>
              <p className="text-[11px] text-emerald-700/80">per bulan</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-emerald-800">Biaya Paket Juragan</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">Rp29.000</p>
              <p className="text-[11px] text-slate-600">~Rp960/hari</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-emerald-800">Keuntungan Bersih ROI</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-700">
                +{formatRupiah(netBenefit)}
              </p>
              <p className="text-[11px] font-bold text-emerald-800">
                Balik modal {roiMultiple}x lipat!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
