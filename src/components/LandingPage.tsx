import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { RwpuLogo } from './RwpuLogo';

interface LandingPageProps {
  onEnterDemo: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  isSignedIn: boolean;
  businessName: string;
}

const PILLARS = [
  {
    num: '01',
    title: 'Catat Semudah Chatting',
    desc: 'Ketik kalimat bebas atau pesan suara — sistem langsung memecah multi-transaksi dalam satu pesan ke buku kas.',
  },
  {
    num: '02',
    title: 'Scan Foto Struk Asli',
    desc: 'Unggah foto nota belanja pasar atau minimarket; Vision OCR mengekstrak total belanja dan menambah stok otomatis.',
  },
  {
    num: '03',
    title: 'Anti-Buta HPP & Margin',
    desc: 'Ketahui menu penyumbang laba terbesar serta menu yang marginnya tergerus kenaikan bahan baku lewat simulator harga.',
  },
  {
    num: '04',
    title: 'Laporan PDF Siap KUR',
    desc: 'Memisahkan pengambilan kas pribadi dari laci usaha dan mencetak laporan laba-rugi formal untuk pengajuan modal bank.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterDemo,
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
                RWPU · Asisten Keuangan &amp; Mini BI UMKM
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onEnterDemo}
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
                  onClick={onEnterDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
                >
                  Buka Demo
                  <ArrowRight className="h-3.5 w-3.5" />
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
              Asisten Keuangan &amp; BI Mikro UMKM
            </div>

            <h1 className="font-display mt-5 text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1917] leading-[1.15]">
              Omzet ramai, tapi kas sering kosong?{' '}
              <span className="text-[#1B4332]">
                Catat lewat chat, tahu laba bersih dalam 5 detik.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-[17px] text-[#57534E] leading-relaxed">
              Ronggo Warsito Pranoto Utomo (RWPU) membantu pelaku UMKM Indonesia mencatat
              pemasukan, biaya bahan baku, dan kebocoran kas pribadi cukup lewat Telegram,
              WhatsApp, atau Web — langsung tersusun menjadi analisis HPP dan laporan siap KUR.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
              >
                Coba Demo Interaktif
                <ArrowRight className="h-4 w-4" />
              </button>

              {!isSignedIn && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D6CFC2] bg-white px-5 py-3.5 text-sm font-semibold text-[#1C1917] hover:bg-[#F3EFE7] transition"
                >
                  Daftarkan UMKM Saya
                </button>
              )}

              <a
                href={`https://t.me/${telegramBotUsername}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#1B4332] hover:text-[#9A3412] transition"
              >
                <Bot className="h-4 w-4" />
                Tes Bot @{telegramBotUsername}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-9 pt-6 border-t border-[#E6E0D4] flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#78716C]">
              <span>Tanpa training kasir</span>
              <span>OCR foto struk belanja asli</span>
              <span>Mulai Rp0 · Paket Juragan Rp29.000/bln</span>
            </div>
          </div>

          {/* Right Column (5 cols): Editorial Ledger Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#E6E0D4] bg-white p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#EDE8DE]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                    Contoh Buku Kas Harian
                  </p>
                  <h2 className="font-display mt-1 text-lg font-semibold text-[#1C1917]">
                    Kedai Kopi &amp; Geprek Nusantara
                  </h2>
                </div>
                <span className="rounded bg-[#EDE8DE] px-2 py-0.5 text-[10px] font-semibold text-[#57534E]">
                  Simulasi 14 Hari
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 pb-4 border-b border-[#EDE8DE] tabular-nums">
                <div>
                  <p className="text-[11px] text-[#78716C]">Total Omzet</p>
                  <p className="font-display mt-0.5 text-xl font-semibold text-[#1C1917]">
                    Rp7.450.000
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Laba Bersih Usaha</p>
                  <p className="font-display mt-0.5 text-xl font-semibold text-[#1B4332]">
                    Rp4.595.000
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Margin Bersih</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">61,7%</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#78716C]">Kas Pribadi Dipisah</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#9A3412]">Rp150.000</p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Jejak Catatan Via Chat Terbaru
                </p>
                {[
                  { desc: 'Jual 15 Es Kopi Susu Gula Aren', src: 'Telegram', val: '+Rp270.000', pos: true },
                  { desc: 'Bayar gas elpiji 2 tabung & galon', src: 'Foto Struk', val: '-Rp88.000', pos: false },
                  { desc: 'Ambil kas bensin pribadi (terpisah)', src: 'Deteksi Otomatis', val: '-Rp65.000', leak: true },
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

      {/* 4 Core Pillars */}
      <section className="border-t border-[#E6E0D4] bg-[#F3EFE7]/70 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Mengapa RWPU Dirancang Berbeda dari Aplikasi Kasir Biasa?
            </h2>
            <p className="mt-2 text-sm text-[#57534E]">
              Aplikasi kasir berhenti di mencatat transaksi; RWPU membantu pemilik warung
              memahami margin dan menjaga arus kas tetap sehat.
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
                Siap Demo Real-Time
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#FAF8F4]">
                Kirim chat dari ponsel lewat Telegram, lihat grafik pembukuan bergerak seketika.
              </h3>
              <p className="text-xs sm:text-sm text-[#FAF8F4]/80">
                Mode demo menggunakan studi kasus simulasi UMKM{' '}
                <em>Kedai Kopi &amp; Geprek Nusantara</em> di database Supabase Cloud.
              </p>
            </div>
            <button
              type="button"
              onClick={onEnterDemo}
              className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#FAF8F4] px-5 py-3 text-sm font-semibold text-[#1B4332] hover:bg-[#F3EFE7] transition"
            >
              <ShieldCheck className="h-4 w-4" />
              Masuk ke Dashboard
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E6E0D4] py-6 text-center text-xs text-[#78716C]">
        Ronggo Warsito Pranoto Utomo (RWPU) · Proyek Akhir Business Intelligence
      </footer>
    </div>
  );
};
