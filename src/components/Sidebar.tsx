import React from 'react';
import {
  Bot,
  Calculator,
  Database,
  FileText,
  Home,
  LayoutDashboard,
  Lightbulb,
  Loader2,
  MessageSquare,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AppTab } from '../types';
import { RwpuLogo } from './RwpuLogo';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  alertCount: number;
  hasData: boolean;
  isSeedingData: boolean;
  onSeedSampleData: () => void;
  onClearData: () => void;
  onBackToLanding: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'dashboard',
    label: 'Ringkasan Usaha',
    sublabel: 'Omzet, biaya & laba bersih',
    icon: LayoutDashboard,
  },
  {
    id: 'chat',
    label: 'Catat Chat & Nota',
    sublabel: 'Input teks & scan nota asli',
    icon: MessageSquare,
  },
  {
    id: 'hpp',
    label: 'Produk & HPP',
    sublabel: 'Margin & simulasi harga',
    icon: Calculator,
  },
  {
    id: 'insights',
    label: 'Insight BI & Stok',
    sublabel: 'Analisis & prediksi stok',
    icon: Lightbulb,
  },
  {
    id: 'reports',
    label: 'Laporan & KUR',
    sublabel: 'Ekspor PDF & kelayakan bank',
    icon: FileText,
  },
  {
    id: 'integrations',
    label: 'Bot Telegram',
    sublabel: 'Hubungkan Bot Telegram',
    icon: Bot,
  },
  {
    id: 'pricing',
    label: 'Paket & ROI',
    sublabel: 'Model bisnis & kalkulator',
    icon: Tag,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  alertCount,
  hasData,
  isSeedingData,
  onSeedSampleData,
  onClearData,
  onBackToLanding,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (tab: AppTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const handleClear = () => {
    if (
      window.confirm(
        'Kosongkan semua transaksi, katalog produk, stok, dan riwayat chat di akun ini? Anda dapat memulai ulang dari nol atau memuat contoh data lagi.'
      )
    ) {
      onClearData();
    }
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#F3EFE7] border-r border-[#E6E0D4] text-[#1C1917] w-72 p-4 overflow-y-auto">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pb-4 pt-1 border-b border-[#E6E0D4]">
          <div className="flex items-center gap-3 min-w-0">
            <RwpuLogo size={38} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-base font-semibold tracking-tight text-[#1C1917] leading-tight truncate">
                Ronggo Warsito
              </div>
              <p className="text-[11px] text-[#78716C] truncate">Pranoto Utomo · RWPU</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-[#78716C] hover:bg-[#E6E0D4] hover:text-[#1C1917]"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'bg-white text-[#1B4332] border border-[#DDD6C7] shadow-2xs'
                    : 'text-[#57534E] border border-transparent hover:bg-[#EAE4D8] hover:text-[#1C1917]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#1B4332]' : 'text-[#78716C]'
                    }`}
                  />
                  <div className="truncate">
                    <div className={`text-xs truncate ${isActive ? 'font-bold' : 'font-semibold'}`}>
                      {item.label}
                    </div>
                    <div className="text-[10px] truncate text-[#78716C]">{item.sublabel}</div>
                  </div>
                </div>
                {item.id === 'insights' && alertCount > 0 && (
                  <span className="ml-2 shrink-0 rounded-md bg-[#9A3412] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Plan & Actions */}
      <div className="space-y-2.5 pt-4 border-t border-[#E6E0D4] mt-4">
        <div className="rounded-xl bg-[#FAF8F4] p-3.5 border border-[#E2DACB]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1C1917]">Paket Juragan</span>
            <span className="text-[11px] font-semibold text-[#1B4332]">Aktif</span>
          </div>
          <p className="mt-1 text-[11px] text-[#78716C] leading-relaxed">
            Rp29.000/bulan · Scan Nota Asli, Bot Telegram &amp; Laporan KUR
          </p>
        </div>

        {!hasData ? (
          <button
            type="button"
            disabled={isSeedingData}
            onClick={onSeedSampleData}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#C5DDD0] bg-[#EDF5F0] px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#E1EFE6] transition disabled:opacity-60"
          >
            {isSeedingData ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            Isi Contoh Data Toko PC
          </button>
        ) : (
          <button
            type="button"
            disabled={isSeedingData}
            onClick={handleClear}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#E7C6B3] bg-[#FDF4EE] px-3 py-2 text-xs font-semibold text-[#9A3412] hover:bg-[#FAE9DD] transition disabled:opacity-60"
          >
            {isSeedingData ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Kosongkan Data Usaha
          </button>
        )}

        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#DDD6C7] bg-[#FAF8F4]/80 px-3 py-2 text-xs font-semibold text-[#44403C] hover:bg-white hover:text-[#1C1917] transition"
        >
          <Home className="h-3.5 w-3.5" />
          Halaman Utama
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1C1917]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
