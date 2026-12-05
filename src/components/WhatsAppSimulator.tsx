import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCheck,
  ImagePlus,
  Loader2,
  Mic,
  Receipt,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { QUICK_WA_PROMPTS, RECEIPT_PRESETS } from '../data/simulationData';
import { AppTab, ChatMessage, ReceiptPreset, Transaction } from '../types';
import { KpiSummary } from '../utils/biEngine';
import { formatRupiah } from '../utils/format';

interface WhatsAppSimulatorProps {
  messages: ChatMessage[];
  kpis: KpiSummary;
  latestTransaction?: Transaction;
  isAiProcessing: boolean;
  onSendMessage: (text: string, source?: 'whatsapp-text' | 'whatsapp-voice' | 'web-ai') => void;
  onUploadReceiptPhoto: (file: File) => void;
  onSendReceipt: (receipt: ReceiptPreset) => void;
  onNavigate: (tab: AppTab) => void;
}

export const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({
  messages,
  kpis,
  latestTransaction,
  isAiProcessing,
  onSendMessage,
  onUploadReceiptPhoto,
  onSendReceipt,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string>(RECEIPT_PRESETS[0].id);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isAiProcessing) return;
    onSendMessage(trimmed, 'web-ai');
    setInput('');
  };

  const handleVoiceDemo = () => {
    if (isAiProcessing) return;
    const sampleVoice = 'Jual 12 es kopi susu gula aren 216rb dan beli es batu 15rb';
    onSendMessage(sampleVoice, 'whatsapp-voice');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onUploadReceiptPhoto(file);
    e.target.value = '';
  };

  const activeReceipt =
    RECEIPT_PRESETS.find((r) => r.id === selectedReceiptId) ?? RECEIPT_PRESETS[0];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Omnichannel Chat Mockup */}
      <div className="xl:col-span-5 flex justify-center">
        <div className="w-full max-w-md rounded-[2rem] border-8 border-slate-900 bg-slate-900 shadow-xl overflow-hidden flex flex-col h-[650px]">
          <div className="bg-[#075E54] px-4 py-3 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-slate-900 font-extrabold">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold">Ronggo Warsito Pranoto Utomo</span>
                  <span className="rounded bg-emerald-500/30 px-1.5 py-0.5 text-[10px] font-semibold">
                    Gemini AI
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100">
                  Web AI • Telegram Live • Cloud Realtime
                </p>
              </div>
            </div>
          </div>

          <div
            className="flex-1 overflow-y-auto p-3.5 space-y-3"
            style={{
              backgroundColor: '#ECE5DD',
              backgroundImage:
                'radial-gradient(rgba(7,94,84,0.06) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            <div className="flex justify-center">
              <span className="rounded-lg bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-slate-600 shadow-2xs">
                CHAT OMNICHANNEL • TERHUBUNG KE SUPABASE REALTIME
              </span>
            </div>

            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                      isUser
                        ? 'bg-[#DCF8C6] text-slate-900 rounded-tr-xs'
                        : 'bg-white text-slate-800 rounded-tl-xs'
                    }`}
                  >
                    {msg.channel && msg.channel !== 'web' && (
                      <div className="mb-1">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                            msg.channel === 'telegram'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          Via {msg.channel}
                        </span>
                      </div>
                    )}

                    {msg.attachmentType === 'struk' && (
                      <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1.5 border border-slate-200">
                        <Receipt className="h-4 w-4 text-sky-600 shrink-0" />
                        <span className="font-bold text-slate-700 text-[11px] truncate">
                          {msg.strukTitle ?? 'Foto Struk Belanja.jpg'}
                        </span>
                      </div>
                    )}
                    {msg.attachmentType === 'voice' && (
                      <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-emerald-100/80 px-2.5 py-1 border border-emerald-200">
                        <Mic className="h-3.5 w-3.5 text-emerald-700" />
                        <span className="text-[10px] font-semibold text-emerald-800">
                          Voice Note → Transkrip Gemini AI
                        </span>
                      </div>
                    )}

                    <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                    {msg.parsedSummary && (
                      <div className="mt-2 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[10px] font-bold text-emerald-800">
                        ✓ {msg.parsedSummary}
                      </div>
                    )}

                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                      <span>{msg.timestamp}</span>
                      {isUser && <CheckCheck className="h-3.5 w-3.5 text-sky-500" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {isAiProcessing && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white px-3.5 py-2 text-xs text-slate-600 shadow-xs inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                  <span>Gemini AI sedang memproses transaksi/struk...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-[#F0F0F0] px-2.5 py-2.5 flex items-center gap-2 shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAiProcessing}
              title="Upload / Foto Struk Belanja Asli"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 hover:bg-sky-50 shadow-2xs transition disabled:opacity-50"
            >
              <Camera className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleVoiceDemo}
              disabled={isAiProcessing}
              title="Simulasi Voice Note"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 shadow-2xs transition disabled:opacity-50"
            >
              <Mic className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isAiProcessing}
              placeholder='Ketik bebas: "Jual 5 geprek..."'
              className="flex-1 rounded-full bg-white px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isAiProcessing}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#075E54] text-white hover:bg-[#064e46] transition shadow-sm disabled:opacity-50"
              aria-label="Kirim pesan"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Right: AI Scanner + Demo Controls + Live Sync */}
      <div className="xl:col-span-7 space-y-5">
        {/* Live Sync Status */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Sinkronisasi Cloud &amp; Gemini AI Real-Time
                </h2>
                <p className="text-xs text-slate-500">
                  Input dari Web, foto struk asli, maupun Bot Telegram langsung memperbarui angka di sini
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              Buka Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Total Omzet Periode Ini</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-600">
                {formatRupiah(kpis.totalRevenue)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Laba Bersih Periode Ini</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {formatRupiah(kpis.netProfit)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">Total Transaksi</p>
              <p className="mt-1 text-lg font-extrabold text-sky-600">{kpis.txCount} catatan</p>
            </div>
          </div>

          {latestTransaction && (
            <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
              <span className="text-slate-700 truncate">
                <strong className="text-emerald-800">Terbaru masuk:</strong>{' '}
                {latestTransaction.description} ({latestTransaction.category})
              </span>
              <span
                className={`font-extrabold shrink-0 ${
                  latestTransaction.type === 'pemasukan' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {latestTransaction.type === 'pemasukan' ? '+' : '-'}
                {formatRupiah(latestTransaction.amount)}
              </span>
            </div>
          )}
        </div>

        {/* Real Photo Receipt OCR Card */}
        <div className="rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
                <ImagePlus className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Scan Foto Struk Belanja Asli (Gemini Vision OCR)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Unggah foto nota Indomaret, Alfamart, atau bon tulis tangan — AI membaca total belanja dan mencatatnya otomatis!
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isAiProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 shadow-sm transition disabled:opacity-50"
            >
              {isAiProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
              Pilih / Foto Struk Asli
            </button>
          </div>
          {previewUrl && (
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-2.5 border border-sky-200">
              <img
                src={previewUrl}
                alt="Pratinjau struk terakhir"
                className="h-14 w-14 rounded-lg object-cover border border-slate-200"
              />
              <span className="text-xs text-slate-600">
                Foto struk terakhir berhasil dikirim ke Gemini Vision AI untuk ekstraksi nominal.
              </span>
            </div>
          )}
        </div>

        {/* 1-Click Quick Demo Prompts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2.5">
            <Zap className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">
              Tombol Cepat Uji AI (Multi-Transaksi &amp; Bahasa Sehari-hari)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isAiProcessing}
              onClick={() =>
                onSendMessage(
                  'Tadi laku 6 geprek ori sama 4 kopi susu, terus beli gas 22rb sama ambil buat bensin pribadi 30rb',
                  'web-ai'
                )
              }
              className="sm:col-span-2 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-3.5 py-2.5 text-left hover:bg-emerald-100/70 transition disabled:opacity-50"
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs font-extrabold text-emerald-900">
                  Uji Kalimat Gabungan Kompleks (Pecah Jadi 3 Transaksi Sekaligus!)
                </p>
                <p className="text-[11px] text-emerald-800 truncate">
                  "Tadi laku 6 geprek ori sama 4 kopi susu, terus beli gas 22rb sama ambil buat bensin pribadi 30rb"
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                Gemini AI
              </span>
            </button>

            {QUICK_WA_PROMPTS.slice(0, 4).map((item) => (
              <button
                key={item.text}
                type="button"
                disabled={isAiProcessing}
                onClick={() => onSendMessage(item.text, 'web-ai')}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left hover:border-emerald-400 hover:bg-emerald-50/60 transition group disabled:opacity-50"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">"{item.text}"</p>
                </div>
                <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">
                  {item.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Preset Simulated Thermal Receipt */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cadangan Demo Cepat (Preset Struk Simulasi)
            </h3>
            <div className="flex gap-1.5">
              {RECEIPT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedReceiptId(preset.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    selectedReceiptId === preset.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {preset.id === 'struk-pasar' ? 'Struk Pasar' : 'Struk Kemasan'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
              <div className="flex justify-between font-bold text-slate-900">
                <span>{activeReceipt.merchant}</span>
                <span>{formatRupiah(activeReceipt.total)}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {activeReceipt.items.map((i) => i.name).join(' • ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSendReceipt(activeReceipt)}
              className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              Kirim Struk Simulasi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
