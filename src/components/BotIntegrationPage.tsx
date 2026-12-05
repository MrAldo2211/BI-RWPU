import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MessageCircle,
  Radio,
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
      {/* Live System Status Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            name: 'Supabase Cloud & Realtime',
            active: health.supabase && realtimeConnected,
            detail: realtimeConnected ? 'WebSocket terhubung langsung' : 'Database cloud aktif',
          },
          {
            name: 'Gemini Vision AI (OCR & NLP)',
            active: health.gemini,
            detail: health.gemini ? 'Gemini 3.5 Flash Lite aktif' : 'Mode parser cadangan',
          },
          {
            name: 'Telegram Live Bot',
            active: health.telegram,
            detail: `@${health.telegramBotUsername} siap terima chat`,
          },
          {
            name: 'Meta WhatsApp Cloud API',
            active: health.whatsapp,
            detail: health.whatsapp
              ? 'Terhubung penuh'
              : 'Endpoint webhook siap • tinggal isi token WA',
          },
        ].map((svc) => (
          <div
            key={svc.name}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-xs font-bold text-slate-900">{svc.name}</p>
              <p className="mt-1 text-[11px] text-slate-500">{svc.detail}</p>
            </div>
            {svc.active ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 shrink-0">
                <Radio className="h-3 w-3 animate-pulse" />
                LIVE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800 shrink-0">
                <Clock className="h-3 w-3" />
                SIAP
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Main 2-Column Channels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Telegram Live Bot Card */}
        <div className="rounded-2xl border border-sky-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Telegram Bot Live (@{health.telegramBotUsername})
                </h2>
                <p className="text-xs text-slate-500">
                  Aktif sekarang! Siap didemokan langsung dari HP di depan dosen &amp; kelas.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              Aktif
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <img
              src={qrUrl}
              alt={`QR Code Telegram @${health.telegramBotUsername}`}
              className="h-36 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shrink-0"
            />
            <div className="space-y-3 text-xs">
              <p className="font-bold text-slate-900">
                Scan QR di samping atau buka bot di Telegram:
              </p>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 font-bold text-white hover:bg-sky-700 transition"
              >
                Buka @{health.telegramBotUsername}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div>
                <p className="text-[11px] text-slate-500 mb-1">
                  Kode untuk menghubungkan chat ke usaha <strong>{business.name}</strong>:
                </p>
                <div className="flex items-center gap-2">
                  <code className="rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-emerald-400">
                    {linkCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(linkCommand, 'Perintah /link')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-slate-800">Contoh pesan yang bisa dicoba di HP:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Jual 8 kopi susu 144rb dan beli gas 22rb',
                'Ambil kas buat bensin pribadi 35rb',
                'Kirim foto struk belanja Indomaret/warung asli',
                '/ringkasan',
              ].map((sample) => (
                <div
                  key={sample}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-700"
                >
                  • {sample}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Meta WhatsApp Cloud API Card */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Meta WhatsApp Cloud API (Resmi)
                </h2>
                <p className="text-xs text-slate-500">
                  Endpoint webhook sudah terpasang di backend — siap disambungkan begitu token tersedia.
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                health.whatsapp
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {health.whatsapp ? 'Aktif' : 'Menunggu Token'}
            </span>
          </div>

          <div className="space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1">
                Callback URL Webhook (untuk Meta App Dashboard):
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-800">
                  {waWebhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(waWebhookUrl, 'Webhook URL WhatsApp')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1">Verify Token:</p>
              <div className="flex items-center gap-2">
                <code className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-800">
                  {health.whatsappVerifyToken}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(health.whatsappVerifyToken, 'Verify Token')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              3 Langkah Aktivasi Nanti (Setelah Dapat Key dari Teman Kelompok):
            </p>
            <ol className="space-y-2 text-slate-600 list-decimal list-inside">
              <li>
                Masukkan <code className="bg-slate-100 px-1 rounded">WHATSAPP_ACCESS_TOKEN</code> &amp;{' '}
                <code className="bg-slate-100 px-1 rounded">WHATSAPP_PHONE_NUMBER_ID</code> ke
                Vercel Environment Variables lalu Redeploy.
              </li>
              <li>
                Di Meta Developers → <strong>WhatsApp → Configuration</strong>, tempel Callback URL
                &amp; Verify Token di atas, klik <strong>Verify and Save</strong>.
              </li>
              <li>
                Di bagian <strong>Webhook fields</strong>, klik <strong>Subscribe</strong> pada
                event <code className="bg-slate-100 px-1 rounded">messages</code>. Selesai!
              </li>
            </ol>
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[11px] text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              Sementara menunggu token WA, gunakan tab <strong>Simulasi &amp; Scan Struk AI</strong> atau{' '}
              <strong>Telegram Bot</strong> — keduanya memakai mesin Gemini AI &amp; database yang sama persis.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
