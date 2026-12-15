import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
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
  whatsapp: boolean;
  telegramBotUsername: string;
  whatsappVerifyToken: string;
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
    whatsapp: false,
    telegramBotUsername:
      (import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined) || 'ronggowarsito_bot',
    whatsappVerifyToken: 'rwpu_verify_2026',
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
            whatsapp: Boolean(d.whatsapp),
            telegramBotUsername: d.telegramBotUsername || 'ronggowarsito_bot',
            whatsappVerifyToken: d.whatsappVerifyToken || 'rwpu_verify_2026',
          });
        }
      })
      .catch(() => {
        // Keep defaults on local vite dev without serverless proxy
      });
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rwpu-bi.vercel.app';
  const waWebhookUrl = `${origin}/api/webhook-whatsapp`;
  const linkCommand = `/link ${business.linkCode || 'RWPU-DEMO'}`;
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
      {/* Quiet Status Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            name: 'Supabase Cloud & Realtime',
            active: health.supabase && realtimeConnected,
            detail: realtimeConnected ? 'WebSocket terhubung langsung' : 'Database cloud aktif',
            label: health.supabase && realtimeConnected ? 'Tersambung' : 'Siap',
          },
          {
            name: 'Mesin OCR & Ekstraksi Teks',
            active: health.gemini,
            detail: health.gemini ? 'Gemini Vision aktif' : 'Mode parser cadangan',
            label: health.gemini ? 'Aktif' : 'Cadangan',
          },
          {
            name: 'Bot Telegram',
            active: health.telegram,
            detail: `@${health.telegramBotUsername} siap terima chat`,
            label: health.telegram ? 'Aktif' : 'Nonaktif',
          },
          {
            name: 'Meta WhatsApp Cloud API',
            active: health.whatsapp,
            detail: health.whatsapp
              ? 'Terhubung penuh'
              : 'Endpoint webhook siap · menunggu token',
            label: health.whatsapp ? 'Aktif' : 'Menunggu Token',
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

      {/* Main 2-Column Channels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Telegram Live Bot Card */}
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
                  Aktif dan siap didemokan langsung dari ponsel ke dashboard web.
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
                  Perintah untuk menghubungkan chat ke <strong>{business.name}</strong>:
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

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-[#1C1917]">Contoh pesan untuk diuji di Telegram:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Jual 8 kopi susu 144rb dan beli gas 22rb',
                'Ambil kas buat bensin pribadi 35rb',
                'Kirim foto struk belanja pasar/minimarket',
                '/ringkasan',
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

        {/* Meta WhatsApp Cloud API Card */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1C1917] text-[#FAF8F4]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Meta WhatsApp Cloud API
                </h2>
                <p className="text-xs text-[#78716C]">
                  Endpoint webhook siap pakai — tinggal mengisi kredensial Meta dari anggota tim.
                </p>
              </div>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                health.whatsapp
                  ? 'bg-[#EDF5F0] border-[#C5DDD0] text-[#1B4332]'
                  : 'bg-[#FEF7EC] border-[#F3D8A8] text-[#B45309]'
              }`}
            >
              {health.whatsapp ? 'Aktif' : 'Menunggu Token'}
            </span>
          </div>

          <div className="space-y-3 rounded-xl bg-[#FAF8F4] border border-[#E6E0D4] p-4 text-xs">
            <div>
              <p className="text-[11px] font-semibold text-[#78716C] mb-1">
                Callback URL Webhook (untuk Meta App Dashboard):
              </p>
              <div className="flex items-center gap-2">
                <code className="font-mono-code flex-1 truncate rounded-md bg-white border border-[#E6E0D4] px-3 py-1.5 text-[11px] text-[#1C1917]">
                  {waWebhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(waWebhookUrl, 'Webhook URL WhatsApp')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D6CFC2] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#44403C] hover:bg-[#F3EFE7]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-[#78716C] mb-1">Verify Token:</p>
              <div className="flex items-center gap-2">
                <code className="font-mono-code rounded-md bg-white border border-[#E6E0D4] px-3 py-1.5 text-[11px] text-[#1C1917]">
                  {health.whatsappVerifyToken}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(health.whatsappVerifyToken, 'Verify Token')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D6CFC2] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#44403C] hover:bg-[#F3EFE7]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold text-[#1C1917] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#1B4332]" />
              3 Langkah Aktivasi Setelah Token WhatsApp Tersedia:
            </p>
            <ol className="space-y-2 text-[#57534E] list-decimal list-inside">
              <li>
                Tambahkan <code className="font-mono-code bg-[#F3EFE7] px-1 rounded">WHATSAPP_ACCESS_TOKEN</code> &amp;{' '}
                <code className="font-mono-code bg-[#F3EFE7] px-1 rounded">WHATSAPP_PHONE_NUMBER_ID</code> ke
                Vercel Environment Variables lalu redeploy.
              </li>
              <li>
                Di Meta Developers → <strong>WhatsApp → Configuration</strong>, isi Callback URL
                &amp; Verify Token di atas lalu klik <strong>Verify and Save</strong>.
              </li>
              <li>
                Pada bagian <strong>Webhook fields</strong>, klik <strong>Subscribe</strong> untuk
                event <code className="font-mono-code bg-[#F3EFE7] px-1 rounded">messages</code>.
              </li>
            </ol>
          </div>

          <div className="rounded-lg bg-[#EDF5F0] border border-[#C5DDD0] px-3.5 py-2.5 text-[11px] text-[#1B4332] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Sementara menunggu token WhatsApp, Anda dapat mendemokan tab{' '}
              <strong>Catat Chat &amp; Struk</strong> atau <strong>Bot Telegram</strong> — keduanya memakai database yang sama.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
