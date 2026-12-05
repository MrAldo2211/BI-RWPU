import React from 'react';
import { LogIn, LogOut, Menu, MessageSquarePlus, Radio, Store } from 'lucide-react';
import { AppTab, BusinessProfile, PeriodFilter } from '../types';

interface TopBarProps {
  activeTab: AppTab;
  business: BusinessProfile;
  period: PeriodFilter;
  realtimeConnected: boolean;
  isSignedIn: boolean;
  onPeriodChange: (period: PeriodFilter) => void;
  onJumpToWhatsApp: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<AppTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Ringkasan Bisnis',
    subtitle: 'Pantau omzet, pengeluaran, laba bersih, dan tren harian secara real-time',
  },
  whatsapp: {
    title: 'Chat & Scan Struk AI (Omnichannel)',
    subtitle: 'Ketik transaksi atau unggah foto struk belanja asli — Gemini AI otomatis mencatat',
  },
  hpp: {
    title: 'Analisis Produk, HPP & Simulasi Harga',
    subtitle: 'Deteksi menu paling menguntungkan dan uji skenario kenaikan bahan baku',
  },
  insights: {
    title: 'Insight Cerdas BI, Tanya AI & Prediksi Stok',
    subtitle: 'Rekomendasi tindakan berbahasa sederhana + Asisten BI Gemini + peringatan stok',
  },
  reports: {
    title: 'Laporan Laba-Rugi & Kesiapan KUR',
    subtitle: 'Laporan keuangan siap cetak PDF untuk evaluasi usaha & pengajuan modal bank',
  },
  integrations: {
    title: 'Integrasi Bot Live (Telegram & WhatsApp)',
    subtitle: 'Hubungkan HP Anda untuk mencatat transaksi & foto struk langsung ke dashboard',
  },
  pricing: {
    title: 'Paket Berlangganan SaaS & Kalkulator ROI',
    subtitle: 'Model bisnis LabaKu & simulasi penghematan untuk UMKM mikro-kecil',
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  business,
  period,
  realtimeConnected,
  isSignedIn,
  onPeriodChange,
  onJumpToWhatsApp,
  onOpenAuth,
  onSignOut,
  onOpenMobileMenu,
}) => {
  const info = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden mt-0.5 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Buka navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">{info.title}</h1>
              {business.isDemo ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
                  Mode Data Simulasi
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                  Akun UMKM Aktif
                </span>
              )}
              {realtimeConnected && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 border border-sky-200">
                  <Radio className="h-3 w-3 animate-pulse text-sky-600" />
                  Cloud Realtime
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Store className="h-3.5 w-3.5 text-emerald-600" />
                {business.name}
              </span>
              {business.linkCode && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                  Kode Bot: {business.linkCode}
                </span>
              )}
              <span className="hidden xl:inline">• {info.subtitle}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Filter */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            {(
              [
                { id: '7d', label: '7 Hari' },
                { id: '14d', label: '14 Hari' },
                { id: 'all', label: 'Semua' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPeriodChange(opt.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  period === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {activeTab !== 'whatsapp' && (
            <button
              type="button"
              onClick={onJumpToWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Catat AI
            </button>
          )}

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Masuk / Daftar
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
