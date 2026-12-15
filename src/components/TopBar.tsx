import React from 'react';
import { LogIn, LogOut, Menu, MessageSquarePlus, Store } from 'lucide-react';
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
    title: 'Ringkasan Pembukuan Usaha',
    subtitle: 'Pantau omzet, pengeluaran usaha, laba bersih, dan tren harian',
  },
  whatsapp: {
    title: 'Catat via Chat & Foto Struk',
    subtitle: 'Ketik transaksi harian atau unggah nota belanja untuk pencatatan otomatis',
  },
  hpp: {
    title: 'Analisis Produk, HPP & Simulasi Harga',
    subtitle: 'Evaluasi margin per menu dan uji skenario kenaikan harga bahan baku',
  },
  insights: {
    title: 'Insight Business Intelligence & Stok',
    subtitle: 'Rekomendasi keputusan praktis, konsultan BI, dan peringatan umur stok',
  },
  reports: {
    title: 'Laporan Laba-Rugi & Kelayakan KUR',
    subtitle: 'Laporan keuangan formal siap ekspor PDF untuk pengajuan modal bank',
  },
  integrations: {
    title: 'Integrasi Bot Telegram & WhatsApp',
    subtitle: 'Sambungkan ponsel untuk mencatat transaksi langsung ke buku kas',
  },
  pricing: {
    title: 'Paket Berlangganan & Kalkulator ROI',
    subtitle: 'Struktur paket SaaS RWPU serta simulasi penghematan untuk UMKM',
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
    <header className="sticky top-0 z-30 border-b border-[#E6E0D4] bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="flex flex-col gap-3 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden mt-0.5 rounded-lg border border-[#DDD6C7] bg-white p-2 text-[#57534E] hover:bg-[#F3EFE7]"
            aria-label="Buka navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-[22px] font-semibold tracking-tight text-[#1C1917]">
                {info.title}
              </h1>
              <span className="rounded bg-[#EDE8DE] px-2 py-0.5 text-[11px] font-medium text-[#57534E]">
                {business.isDemo ? 'Mode Simulasi' : 'Akun Terdaftar'}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#78716C]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#44403C]">
                <Store className="h-3.5 w-3.5 text-[#1B4332]" />
                {business.name}
              </span>
              {business.linkCode && (
                <span className="rounded bg-[#EDE8DE] px-1.5 py-0.5 font-mono-code text-[10px] font-medium text-[#57534E]">
                  Kode: {business.linkCode}
                </span>
              )}
              {realtimeConnected && (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#57534E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
                  Tersambung
                </span>
              )}
              <span className="hidden xl:inline text-[#A8A29E]">·</span>
              <span className="hidden xl:inline">{info.subtitle}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Filter */}
          <div className="inline-flex rounded-lg bg-[#EDE8DE] p-1 border border-[#E2DACB]">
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
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  period === opt.id
                    ? 'bg-white text-[#1C1917] shadow-2xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Catat Transaksi
            </button>
          )}

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6C7] bg-white px-3 py-2 text-xs font-semibold text-[#44403C] hover:bg-[#F3EFE7] transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6C7] bg-white px-3 py-2 text-xs font-semibold text-[#44403C] hover:bg-[#F3EFE7] transition"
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
