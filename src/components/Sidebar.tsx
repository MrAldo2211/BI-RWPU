import React from 'react';
import {
  BarChart3,
  Bot,
  Calculator,
  FileText,
  Home,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  alertCount: number;
  onResetSimulation: () => void;
  onBackToLanding: () => void;
  isDemo: boolean;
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
    label: 'Dashboard Ringkasan',
    sublabel: 'Omzet, biaya & laba',
    icon: LayoutDashboard,
  },
  {
    id: 'whatsapp',
    label: 'Chat & Scan Struk AI',
    sublabel: 'Gemini OCR & omnichannel',
    icon: MessageSquare,
  },
  {
    id: 'hpp',
    label: 'Analisis Produk & HPP',
    sublabel: 'Margin & simulasi harga',
    icon: Calculator,
  },
  {
    id: 'insights',
    label: 'Insight BI & Stok',
    sublabel: 'Tanya AI & prediksi stok',
    icon: Lightbulb,
  },
  {
    id: 'reports',
    label: 'Laporan & KUR',
    sublabel: 'Laba-rugi PDF & skor modal',
    icon: FileText,
  },
  {
    id: 'integrations',
    label: 'Integrasi Bot Live',
    sublabel: 'Telegram aktif & WA siap',
    icon: Bot,
  },
  {
    id: 'pricing',
    label: 'Paket SaaS & ROI',
    sublabel: 'Model bisnis & kalkulator',
    icon: Tag,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  alertCount,
  onResetSimulation,
  onBackToLanding,
  isDemo,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (tab: AppTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-100 w-72 p-4 overflow-y-auto">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pb-4 pt-1 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-white leading-tight">Ronggo Warsito</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Pranoto Utomo (RWPU)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <div className="truncate">
                    <div className="text-xs font-bold truncate">{item.label}</div>
                    <div
                      className={`text-[10px] truncate ${
                        isActive ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </div>
                {item.id === 'insights' && alertCount > 0 && (
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive ? 'bg-white text-emerald-700' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {alertCount}
                  </span>
                )}
                {(item.id === 'whatsapp' || item.id === 'integrations') && (
                  <span
                    className={`ml-2 h-2 w-2 shrink-0 rounded-full ${
                      isActive ? 'bg-white' : 'bg-emerald-400 animate-pulse'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Plan & Actions */}
      <div className="space-y-2.5 pt-4 border-t border-slate-800 mt-4">
        <div className="rounded-xl bg-slate-800/80 p-3 border border-slate-700/70">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Paket Juragan
            </span>
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              AKTIF
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Rp29.000/bulan • Gemini OCR, Bot Telegram &amp; Laporan KUR
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/40 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
        >
          <Home className="h-3.5 w-3.5" />
          Halaman Utama SaaS
        </button>

        {isDemo && (
          <button
            type="button"
            onClick={onResetSimulation}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Data Simulasi
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
