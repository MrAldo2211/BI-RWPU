import React, { useState } from 'react';
import { Calculator, Check } from 'lucide-react';
import { formatRupiah } from '../utils/format';

const SAAS_TIERS = [
  {
    name: 'Paket Rintis',
    price: 'Rp0',
    period: '/bulan',
    target: 'UMKM baru mulai merapikan pembukuan',
    highlight: false,
    features: [
      'Catat transaksi via chat (maks. 50 pesan/bln)',
      'Rekap omzet & pengeluaran harian otomatis',
      'Pemisahan catatan kas pribadi vs usaha',
      'Ringkasan mingguan otomatis',
    ],
  },
  {
    name: 'Paket Juragan',
    price: 'Rp29.000',
    period: '/bulan',
    target: 'UMKM mikro-kecil aktif (Paling Populer)',
    highlight: true,
    features: [
      'Transaksi chat teks & suara tanpa batas',
      'Scan foto nota belanja part PC & distributor (OCR)',
      'Kalkulator HPP & peringatan margin tipis',
      'Prediksi stok komponen kritis & rekomendasi BI harian',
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
      'Integrasi rekap Marketplace & QRIS',
      'Dukungan prioritas & format laporan akuntan',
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
            className={`rounded-xl p-6 flex flex-col justify-between transition ${
              tier.highlight
                ? 'border border-[#1B4332] bg-[#1B4332] text-[#FAF8F4]'
                : 'border border-[#E6E0D4] bg-white text-[#1C1917]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold">{tier.name}</h3>
                {tier.highlight && (
                  <span className="rounded-md bg-[#FAF8F4]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF8F4]">
                    Pilihan Utama
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-xs ${
                  tier.highlight ? 'text-[#FAF8F4]/75' : 'text-[#78716C]'
                }`}
              >
                {tier.target}
              </p>

              <div className="mt-5 flex items-baseline gap-1 tabular-nums">
                <span className="font-display text-3xl font-semibold">{tier.price}</span>
                <span
                  className={`text-xs ${
                    tier.highlight ? 'text-[#FAF8F4]/75' : 'text-[#78716C]'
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
                        tier.highlight ? 'text-[#D97706]' : 'text-[#1B4332]'
                      }`}
                    />
                    <span className={tier.highlight ? 'text-[#FAF8F4]/90' : 'text-[#44403C]'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`mt-6 pt-4 border-t ${
                tier.highlight ? 'border-[#FAF8F4]/15' : 'border-[#EDE8DE]'
              }`}
            >
              <div
                className={`w-full rounded-lg py-2.5 text-center text-xs font-semibold ${
                  tier.highlight
                    ? 'bg-[#FAF8F4] text-[#1B4332]'
                    : 'bg-[#F3EFE7] text-[#44403C]'
                }`}
              >
                {tier.highlight ? 'Paket Aktif Saat Ini' : 'Tersedia untuk Toko'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive ROI Calculator */}
      <div className="rounded-xl border border-[#E6E0D4] bg-white p-6">
        <div className="flex items-center gap-3 mb-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF5F0] text-[#1B4332]">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Kalkulator ROI UMKM: Kelayakan Biaya Langganan Rp29.000/Bulan
            </h2>
            <p className="text-xs text-[#78716C]">
              Simulasi nilai ekonomi RWPU saat sesi tanya-jawab presentasi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-center tabular-nums">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#44403C]">Rata-Rata Omzet Bulanan UMKM</span>
                <span className="font-bold text-[#1C1917]">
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
                className="w-full accent-[#1B4332]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#44403C]">
                  Estimasi Kebocoran Margin / Stok yang Dicegah
                </span>
                <span className="font-bold text-[#1B4332]">{leakPct}% dari omzet</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={leakPct}
                onChange={(e) => setLeakPct(Number(e.target.value))}
                className="w-full accent-[#1B4332]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#FAF8F4] p-5 border border-[#E6E0D4]">
            <div>
              <p className="text-[11px] font-medium text-[#78716C]">Potensi Diselamatkan</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1B4332]">
                {formatRupiah(estimatedSaved)}
              </p>
              <p className="text-[11px] text-[#78716C]">per bulan</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#78716C]">Biaya Paket Juragan</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1C1917]">Rp29.000</p>
              <p className="text-[11px] text-[#78716C]">~Rp960/hari</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#78716C]">Keuntungan Bersih ROI</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1B4332]">
                +{formatRupiah(netBenefit)}
              </p>
              <p className="text-[11px] font-semibold text-[#9A3412]">
                Balik modal {roiMultiple}x lipat
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
