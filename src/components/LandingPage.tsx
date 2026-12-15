import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { RwpuLogo } from './RwpuLogo';

interface LandingPageProps {
  onGoToDashboard: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  isSignedIn: boolean;
  businessName: string;
}

const PILLARS = [
  {
    num: '01',
    title: 'Catat Semudah Chat Telegram',
    desc: 'Ketik santai dari ponsel (misal "laku SSD NVMe 1TB 1,15jt") — AI otomatis memisahkan penjualan, kulakan part PC, dan kas pribadi.',
  },
  {
    num: '02',
    title: 'Scan Foto Nota Part PC Asli',
    desc: 'Unggah foto nota pembelian CPU, VGA, motherboard, SSD, atau laptop; Vision OCR membaca total tagihan dan merangkum itemnya.',
  },
  {
    num: '03',
    title: 'Jaga Margin Hardware & Jasa',
    desc: 'Ketahui part bermargin tipis seperti VGA/laptop vs produk jasa rakit bermargin tebal lewat simulasi harga & HPP real-time.',
  },
  {
    num: '04',
    title: 'Laporan PDF Siap Modal / KUR',
    desc: 'Memisahkan pengambilan kas pribadi pemilik dari modal putar komponen serta mengekspor laporan laba-rugi formal siap bank.',
  },
];

const ONBOARDING_STEPS = [
  {
    step: 'Langkah 01',
    title: 'Buat Akun Usaha Anda',
    desc: 'Daftar dengan email & nama toko (mulai dari dashboard kosong bersih agar data toko tidak tercampur dengan akun lain).',
  },
  {
    step: 'Langkah 02',
    title: 'Dapatkan Kode Usaha Unik',
    desc: 'Sistem otomatis membuatkan kode toko (contoh: RWPU-7K9M2) pada halaman Integrasi Bot Telegram.',
  },
  {
    step: 'Langkah 03',
    title: 'Link Telegram & Scan Nota',
    desc: 'Ketik /link KODE di @ronggowarsito_bot, lalu kirim chat transaksi atau foto nota asli — grafik langsung bergerak real-time.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onGoToDashboard,
  onOpenAuth,
  isSignedIn,
  businessName,
}) => {
  const telegramBotUsername =
    (import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined) || 'ronggowarsito_bot';

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C1917]">
      {/* Minimal Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E6E0D4] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <RwpuLogo size={38} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#1C1917] truncate">
                Ronggo Warsito Pranoto Utomo
              </div>
              <p className="text-[11px] text-[#78716C]">
                RWPU · Asisten Keuangan &amp; BI Toko Komponen PC &amp; Laptop
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onGoToDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
              >
                Buka Dashboard ({businessName})
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6C7] bg-white px-3.5 py-2 text-xs font-semibold text-[#44403C] hover:bg-[#F3EFE7] transition"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Buat Akun
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Asymmetrical Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A3412]">
              <span className="h-px w-6 bg-[#9A3412]" />
              Pembukuan Cerdas &amp; BI Toko PC &amp; Laptop
            </div>

            <h1 className="font-display mt-5 text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1917] leading-[1.15]">
              Jual-beli part PC ramai, tapi modal sering tercampur?{' '}
              <span className="text-[#1B4332]">
                Catat via Telegram, pantau laba bersih dalam 5 detik.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-[17px] text-[#57534E] leading-relaxed">
              Ronggo Warsito Pranoto Utomo (RWPU) membantu pemilik toko komponen PC, laptop, dan
              jasa rakit mencatat penjualan, foto nota distributor asli, dan kas pribadi terpisah
              lewat Telegram &amp; Web — lengkap dengan analisis margin HPP dan laporan siap KUR.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onGoToDashboard}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
                >
                  Buka Dashboard ({businessName})
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
                  >
                    <UserPlus className="h-4 w-4" />
                    Buat Akun Usaha Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D6CFC2] bg-white px-5 py-3.5 text-sm font-semibold text-[#1C1917] hover:bg-[#F3EFE7] transition"
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk ke Akun Saya
                  </button>
                </>
              )}

              <a
                href={`https://t.me/${telegramBotUsername}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#1B4332] hover:text-[#9A3412] transition"
              >
                <Bot className="h-4 w-4" />
                Bot @{telegramBotUsername}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-9 pt-6 border-t border-[#E6E0D4] flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#78716C]">
              <span>Dashboard terpisah per akun toko</span>
              <span>Vision OCR foto nota komponen PC</span>
              <span>Sinkronisasi real-time Telegram &amp; Web</span>
            </div>
          </div>

          {/* Right Column (5 cols): Editorial Ledger Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#E6E0D4] bg-white p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#EDE8DE]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                    Pratinjau Pembukuan Toko PC
                  </p>
                  <h2 className="font-display mt-1 text-lg font-semibold text-[#1C1917]">
                    Ronggo Tech Computer
                  </h2>
                </div>
                <span className="rounded bg-[#EDE8DE] px-2 py-0.5 text-[10px] font-semibold text-[#57534E]">
                  Ilustrasi 14 Hari
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 pb-4 border-b border-[#EDE8DE] tabular-nums">
                <div>
                  <p className="text-[11px] text-[#78716C]">Total Omzet</p>
                  <p className="font-display mt-0.5 text-xl font-semibold text-[#1C1917]">
                    Rp32.510.000
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Laba Bersih Usaha</p>
                  <p className="font-display mt-0.5 text-xl font-semibold text-[#1B4332]">
                    Rp12.815.000
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Margin Bersih</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">39,4%</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Kas Pribadi Dipisah</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#9A3412]">Rp270.000</p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Jejak Catatan Via Telegram &amp; Nota Terbaru
                </p>
                {[
                  { desc: 'Jual 2x SSD NVMe Gen4 1TB', src: 'Telegram', val: '+Rp6.300.000', pos: true },
                  { desc: 'Nota Restock VGA RTX 5060 8GB OC', src: 'Foto Nota Asli', val: '-Rp7.550.000', pos: false },
                  { desc: 'Ambil kas bensin pribadi (terpisah)', src: 'Deteksi Otomatis', val: '-Rp120.000', leak: true },
                ].map((row) => (
                  <div
                    key={row.desc}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F3EFE7] last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C1917] truncate">{row.desc}</p>
                      <p className="text-[11px] text-[#78716C]">{row.src}</p>
                    </div>
                    <span
                      className={`shrink-0 font-semibold tabular-nums ${
                        row.pos
                          ? 'text-[#1B4332]'
                          : row.leak
                            ? 'text-[#9A3412]'
                            : 'text-[#57534E]'
                      }`}
                    >
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Account Onboarding */}
      <section className="border-t border-[#E6E0D4] bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A3412]">
                Alur Penggunaan
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1917]">
                Mulai Pembukuan Toko Anda dalam 3 Langkah
              </h2>
            </div>
            {!isSignedIn && (
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:text-[#9A3412] transition"
              >
                Daftar akun sekarang <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ONBOARDING_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] p-5"
              >
                <span className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[#9A3412]">
                  {item.step}
                </span>
                <h3 className="font-display mt-2 text-lg font-semibold text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="border-t border-[#E6E0D4] bg-[#F3EFE7]/70 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Mengapa RWPU Cocok untuk Toko Komponen PC &amp; Laptop?
            </h2>
            <p className="mt-2 text-sm text-[#57534E]">
              Aplikasi kasir biasa hanya mencatat omzet; RWPU menjaga modal putar part berharga
              tinggi, menghitung margin rakit PC, dan merapikan nota pembelian distributor.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((item) => (
              <div
                key={item.num}
                className="border-t-2 border-[#D6CFC2] pt-4 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono-code text-xs font-semibold text-[#9A3412]">
                    {item.num}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-semibold text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#57534E] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calm CTA Band */}
      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-2xl bg-[#1B4332] px-6 py-8 sm:px-10 text-[#FAF8F4]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D97706]">
                Akun Terisolasi &amp; Real-Time
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#FAF8F4]">
                Buat akun toko Anda, tautkan Telegram, dan uji langsung dengan foto nota asli.
              </h3>
              <p className="text-xs sm:text-sm text-[#FAF8F4]/80">
                Akun baru mulai dari dashboard bersih agar siap mencatat transaksi asli, dengan
                tombol opsional untuk memuat contoh data 14 hari kapan saja.
              </p>
            </div>
            {isSignedIn ? (
              <button
                type="button"
                onClick={onGoToDashboard}
                className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#FAF8F4] px-5 py-3 text-sm font-semibold text-[#1B4332] hover:bg-[#F3EFE7] transition"
              >
                Buka Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FAF8F4] px-5 py-3 text-sm font-semibold text-[#1B4332] hover:bg-[#F3EFE7] transition"
                >
                  <UserPlus className="h-4 w-4" />
                  Buat Akun Gratis
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#FAF8F4]/35 px-4 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
                >
                  Masuk
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E6E0D4] py-6 text-center text-xs text-[#78716C]">
        Ronggo Warsito Pranoto Utomo (RWPU) · Proyek Akhir Business Intelligence
      </footer>
    </div>
  );
};
