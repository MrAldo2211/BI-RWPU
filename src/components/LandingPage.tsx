import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Camera,
  CheckCircle2,
  FileText,
  Lightbulb,
  LogIn,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface LandingPageProps {
  onEnterDemo: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  isSignedIn: boolean;
  businessName: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterDemo,
  onOpenAuth,
  isSignedIn,
  businessName,
}) => {
  const telegramBotUsername =
    (import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined) || 'ronggowarsito_bot';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">Ronggo Warsito Pranoto Utomo</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  RWPU • LIVE SAAS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Mini BI &amp; Asisten Keuangan UMKM</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400 transition"
              >
                Buka Dashboard ({businessName})
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400 shadow-lg shadow-emerald-500/25 transition"
                >
                  Coba Demo Instan
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.18),transparent_55%)]" />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24 relative">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini Vision AI + Supabase Cloud Realtime + Telegram Live Bot
            </div>

            <h1 className="mt-6 text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Omzet Ramai Tapi Kas Sering Kosong?{' '}
              <span className="text-emerald-400">
                Catat Lewat Chat, Ketahui Laba Bersih Dalam 5 Detik.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              Ronggo Warsito Pranoto Utomo (RWPU) adalah asisten keuangan &amp; <em>Business Intelligence</em> mikro untuk 65+ juta
              UMKM Indonesia. Cukup ketik transaksi atau foto struk belanja lewat Telegram, WhatsApp,
              atau Web — otomatis jadi pembukuan HPP, deteksi kebocoran kas, dan laporan siap KUR.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-emerald-500/30 hover:bg-emerald-400 transition"
              >
                Coba Demo Interaktif (Tanpa Login)
                <ArrowRight className="h-4 w-4" />
              </button>

              {!isSignedIn && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-bold text-slate-100 hover:bg-slate-800 transition"
                >
                  Daftarkan UMKM Saya (Gratis)
                </button>
              )}

              <a
                href={`https://t.me/${telegramBotUsername}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-sky-500/40 bg-sky-500/10 px-5 py-3.5 text-sm font-bold text-sky-300 hover:bg-sky-500/20 transition"
              >
                <Bot className="h-4 w-4" />
                Tes Bot @{telegramBotUsername}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Zero Learning Curve
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                OCR Foto Struk Belanja Asli
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Mulai Rp0 — Paket Juragan Rp29.000/bln
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="border-t border-slate-800/80 bg-slate-900/50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10">
            <h2 className="text-2xl font-extrabold text-white">
              Kenapa Ronggo Warsito Pranoto Utomo (RWPU) Dibutuhkan UMKM Indonesia?
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Kompetitor berhenti di "mencatat transaksi"; RWPU membantu UMKM mengerti dan menaikkan keuntungan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: MessageSquare,
                title: 'Catat Semudah Chatting',
                desc: 'Ketik kalimat bebas atau kirim pesan suara — AI otomatis memecah multi-transaksi dalam satu kalimat.',
              },
              {
                icon: Camera,
                title: 'Scan Foto Struk Asli',
                desc: 'Foto nota belanja pasar/minimarket pakai kamera HP; Gemini Vision AI mengekstrak nominal & menambah stok.',
              },
              {
                icon: TrendingUp,
                title: 'Anti-Buta HPP & Margin',
                desc: 'Tahu persis menu mana penyumbang laba terbesar dan mana yang tergerus kenaikan bahan baku + simulator harga.',
              },
              {
                icon: FileText,
                title: 'Laporan PDF Siap KUR',
                desc: 'Memisahkan uang pribadi dari kas warung dan mencetak laporan laba-rugi formal untuk pengajuan modal bank.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-emerald-500/40 transition"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Strip */}
      <section className="border-t border-slate-800/80 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 p-6 sm:p-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Lightbulb className="h-4 w-4" />
              SIAP PRESENTASI &amp; DEMO REAL-TIME
            </div>
            <h3 className="text-xl font-extrabold text-white">
              Coba Kirim Chat dari HP Anda via Telegram, Lihat Grafik Bergerak Langsung!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Data pada mode demo menggunakan studi kasus simulasi UMKM <em>Kedai Kopi &amp; Geprek Nusantara</em> di database cloud Supabase dengan sinkronisasi real-time.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterDemo}
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-50 transition"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Masuk ke Dashboard Sekarang
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Ronggo Warsito Pranoto Utomo (RWPU) SaaS • Proyek Akhir Business Intelligence (Data-Driven Business Innovation &amp; Decision Making)
      </footer>
    </div>
  );
};
