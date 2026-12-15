import React, { useEffect, useState } from 'react';
import {
  Bot,
  Camera,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { BusinessProfile } from '../types';

interface BotIntegrationPageProps {
  business: BusinessProfile;
  realtimeConnected: boolean;
  onNotify: (msg: string) => void;
}

interface HealthState {
  supabase: boolean;
  gemini: boolean;
  telegram: boolean;
  telegramBotUsername: string;
}

export const BotIntegrationPage: React.FC<BotIntegrationPageProps> = ({
  business,
  realtimeConnected,
  onNotify,
}) => {
  const [health, setHealth] = useState<HealthState>({
    supabase: true,
    gemini: true,
    telegram: true,
    telegramBotUsername:
      (import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined) || 'ronggowarsito_bot',
  });

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) {
          setHealth({
            supabase: Boolean(d.supabase),
            gemini: Boolean(d.gemini),
            telegram: Boolean(d.telegram),
            telegramBotUsername: d.telegramBotUsername || 'ronggowarsito_bot',
          });
        }
      })
      .catch(() => {
        // Keep defaults on local vite dev without serverless proxy
      });
  }, []);

  const linkCode = business.linkCode || 'RWPU-BARU';
  const linkCommand = `/link ${linkCode}`;
  const telegramUrl = `https://t.me/${health.telegramBotUsername}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    telegramUrl
  )}`;

  const copyText = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    onNotify(`${label} disalin ke clipboard.`);
  };

  return (
    <div className="space-y-6">
      {/* 3-Column Service Status Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            name: 'Supabase Cloud & Realtime',
            active: health.supabase && realtimeConnected,
            detail: realtimeConnected ? 'WebSocket tersambung real-time' : 'Database cloud aktif',
            label: health.supabase && realtimeConnected ? 'Tersambung' : 'Siap',
          },
          {
            name: 'Mesin AI & Vision OCR',
            active: health.gemini,
            detail: health.gemini ? 'Gemini Vision siap baca nota asli' : 'Mode parser cadangan',
            label: health.gemini ? 'Aktif' : 'Cadangan',
          },
          {
            name: 'Bot Telegram',
            active: health.telegram,
            detail: `@${health.telegramBotUsername} siap terima chat & foto nota`,
            label: health.telegram ? 'Aktif' : 'Nonaktif',
          },
        ].map((svc) => (
          <div
            key={svc.name}
            className="rounded-xl border border-[#E6E0D4] bg-white p-4 flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-xs font-bold text-[#1C1917]">{svc.name}</p>
              <p className="mt-1 text-[11px] text-[#78716C]">{svc.detail}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#57534E] shrink-0">
              <span
                className={`h-2 w-2 rounded-full ${
                  svc.active ? 'bg-[#1B4332]' : 'bg-[#B45309]'
                }`}
              />
              {svc.label}
            </span>
          </div>
        ))}
      </div>

      {/* Main 2-Column Telegram Setup & Guide */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Left: Telegram QR & Link Command */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B4332] text-[#FAF8F4]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Bot Telegram (@{health.telegramBotUsername})
                </h2>
                <p className="text-xs text-[#78716C]">
                  Aktif dan tersinkronisasi langsung dengan akun <strong>{business.name}</strong>.
                </p>
              </div>
            </div>
            <span className="rounded-md bg-[#EDF5F0] border border-[#C5DDD0] px-2.5 py-1 text-[11px] font-semibold text-[#1B4332]">
              Aktif
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl bg-[#FAF8F4] border border-[#E6E0D4] p-4">
            <img
              src={qrUrl}
              alt={`QR Code Telegram @${health.telegramBotUsername}`}
              className="h-36 w-36 rounded-lg border border-[#E6E0D4] bg-white p-1.5 shrink-0"
            />
            <div className="space-y-3 text-xs">
              <p className="font-semibold text-[#1C1917]">
                Scan QR di samping atau buka bot di Telegram:
              </p>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
              >
                Buka @{health.telegramBotUsername}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div>
                <p className="text-[11px] text-[#78716C] mb-1.5">
                  Wajib kirim perintah ini di Telegram agar chat masuk ke <strong>{business.name}</strong>:
                </p>
                <div className="flex items-center gap-2">
                  <code className="font-mono-code rounded-md bg-[#1C1917] px-3 py-1.5 text-xs font-medium text-[#FAF8F4]">
                    {linkCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(linkCommand, 'Perintah /link')}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D6CFC2] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#44403C] hover:bg-[#F3EFE7]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#EDF5F0] border border-[#C5DDD0] px-3.5 py-2.5 text-[11px] text-[#1B4332] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Setiap chat atau foto nota asli yang dikirim dari Telegram setelah{' '}
              <code className="font-mono-code font-semibold">{linkCommand}</code> otomatis masuk
              ke dashboard ini secara real-time.
            </span>
          </div>
        </div>

        {/* Right: PC & Laptop Store Usage Guide */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1C1917] text-[#FAF8F4]">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Panduan Demo Nota Asli &amp; Chat Toko PC
              </h2>
              <p className="text-xs text-[#78716C]">
                Format santai didukung — obrolan biasa tanpa nominal tidak akan dicatat ke buku kas.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold text-[#1C1917] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#1B4332]" />
              3 Langkah Menghubungkan &amp; Demo:
            </p>
            <ol className="space-y-2 text-[#57534E] list-decimal list-inside">
              <li>
                Buka bot <strong>@{health.telegramBotUsername}</strong> di aplikasi Telegram HP Anda.
              </li>
              <li>
                Kirim perintah <code className="font-mono-code bg-[#F3EFE7] px-1.5 py-0.5 rounded font-semibold text-[#1C1917]">{linkCommand}</code> untuk mengunci chat ke toko <strong>{business.name}</strong>.
              </li>
              <li>
                Foto langsung <strong>nota asli pembelian komponen PC/laptop</strong> atau ketik transaksi harian seperti contoh di bawah.
              </li>
            </ol>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-[#1C1917]">Contoh pesan untuk diuji di Telegram:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Laku 1 SSD NVMe 1TB 1,15jt bro, terus beli bubble wrap 35 rebu',
                'Laku jasa rakit PC + cable management 350rb',
                'Nilep duit kas 150rb buat bensin motor',
                'Kirim foto nota pembelian part PC asli (CPU/VGA/RAM/SSD)',
                '/ringkasan',
                'Tes ngobrol tanpa nominal (tidak masuk buku kas)',
              ].map((sample) => (
                <div
                  key={sample}
                  className="rounded-lg border border-[#E6E0D4] bg-[#FAF8F4] px-3 py-2 text-[11px] text-[#44403C]"
                >
                  · {sample}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
