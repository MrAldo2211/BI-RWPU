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
} from 'lucide-react';
import { QUICK_CHAT_PROMPTS, RECEIPT_PRESETS } from '../data/simulationData';
import { AppTab, ChatMessage, ReceiptPreset, Transaction } from '../types';
import { KpiSummary } from '../utils/biEngine';
import { formatRupiah } from '../utils/format';

interface WhatsAppSimulatorProps {
  messages: ChatMessage[];
  kpis: KpiSummary;
  latestTransaction?: Transaction;
  isAiProcessing: boolean;
  onSendMessage: (text: string, attachmentType?: 'voice') => void;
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
    onSendMessage(trimmed);
    setInput('');
  };

  const handleVoiceDemo = () => {
    if (isAiProcessing) return;
    const sampleVoice = 'Jual 1 SSD NVMe 1TB 1,15jt dan beli bubble wrap 35rb';
    onSendMessage(sampleVoice, 'voice');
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
      {/* Left: Omnichannel Chat Frame */}
      <div className="xl:col-span-5 flex justify-center">
        <div className="w-full max-w-md rounded-[1.75rem] border-[6px] border-[#292524] bg-[#292524] shadow-lg overflow-hidden flex flex-col h-[640px]">
          <div className="bg-[#1B4332] px-4 py-3 text-[#FAF8F4] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF8F4]/15 text-[#FAF8F4]">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold truncate">
                  Ronggo Warsito Pranoto Utomo
                </div>
                <p className="text-[11px] text-[#FAF8F4]/75">
                  Asisten Pembukuan · Web &amp; Telegram
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F2EDE4]">
            <div className="flex justify-center">
              <span className="rounded-md bg-white/90 border border-[#E6E0D4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#57534E]">
                Buku Kas Chat · Sinkronisasi Real-Time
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
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                      isUser
                        ? 'bg-[#E3EFE7] text-[#1C1917] rounded-tr-xs border border-[#C7DEC9]'
                        : 'bg-white text-[#1C1917] rounded-tl-xs border border-[#E6E0D4]'
                    }`}
                  >
                    {msg.channel && msg.channel !== 'web' && (
                      <div className="mb-1">
                        <span className="inline-block rounded bg-[#F3EFE7] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#57534E]">
                          Via {msg.channel}
                        </span>
                      </div>
                    )}

                    {msg.attachmentType === 'struk' && (
                      <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-[#F3EFE7] px-2.5 py-1.5 border border-[#E6E0D4]">
                        <Receipt className="h-4 w-4 text-[#1B4332] shrink-0" />
                        <span className="font-semibold text-[#44403C] text-[11px] truncate">
                          {msg.strukTitle ?? 'Foto Nota Belanja.jpg'}
                        </span>
                      </div>
                    )}
                    {msg.attachmentType === 'voice' && (
                      <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-[#EDF5F0] px-2.5 py-1 border border-[#C5DDD0]">
                        <Mic className="h-3.5 w-3.5 text-[#1B4332]" />
                        <span className="text-[10px] font-semibold text-[#1B4332]">
                          Voice Note → Transkrip Otomatis
                        </span>
                      </div>
                    )}

                    <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                    {msg.parsedSummary && (
                      <div className="mt-2 rounded-lg bg-[#EDF5F0] border border-[#C5DDD0] px-2.5 py-1.5 text-[10px] font-semibold tabular-nums text-[#1B4332]">
                        ✓ {msg.parsedSummary}
                      </div>
                    )}

                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#78716C] tabular-nums">
                      <span>{msg.timestamp}</span>
                      {isUser && <CheckCheck className="h-3.5 w-3.5 text-[#1B4332]" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {isAiProcessing && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white border border-[#E6E0D4] px-3.5 py-2 text-xs text-[#57534E] inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B4332]" />
                  <span>Memproses catatan atau nota transaksi...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-[#EAE4D8] border-t border-[#DDD6C7] px-2.5 py-2.5 flex items-center gap-2 shrink-0"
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
              title="Upload / Foto Nota Pembelian Part PC Asli"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white border border-[#D6CFC2] text-[#1B4332] hover:bg-[#FAF8F4] transition disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleVoiceDemo}
              disabled={isAiProcessing}
              title="Simulasi Voice Note"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white border border-[#D6CFC2] text-[#57534E] hover:bg-[#FAF8F4] hover:text-[#1B4332] transition disabled:opacity-50"
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isAiProcessing}
              placeholder='Ketik santai: "Laku SSD 1TB 1,15jt..."'
              className="flex-1 rounded-full bg-white border border-[#D6CFC2] px-4 py-2 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#1B4332] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isAiProcessing}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B4332] text-[#FAF8F4] hover:bg-[#143326] transition disabled:opacity-50"
              aria-label="Kirim pesan"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Right: AI Scanner + Quick Input + Live Sync */}
      <div className="xl:col-span-7 space-y-5">
        {/* Live Sync Status */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                Ringkasan Langsung &amp; Sinkronisasi
              </h2>
              <p className="text-xs text-[#78716C]">
                Input dari Web, foto nota part PC asli, maupun Bot Telegram otomatis memperbarui angka ini
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1C1917] px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#292524] transition"
            >
              Buka Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
            <div className="rounded-lg bg-[#FAF8F4] p-3.5 border border-[#E6E0D4]">
              <p className="text-[11px] font-medium text-[#78716C]">Total Omzet</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1B4332]">
                {formatRupiah(kpis.totalRevenue)}
              </p>
            </div>
            <div className="rounded-lg bg-[#FAF8F4] p-3.5 border border-[#E6E0D4]">
              <p className="text-[11px] font-medium text-[#78716C]">Laba Bersih</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1C1917]">
                {formatRupiah(kpis.netProfit)}
              </p>
            </div>
            <div className="rounded-lg bg-[#FAF8F4] p-3.5 border border-[#E6E0D4]">
              <p className="text-[11px] font-medium text-[#78716C]">Total Transaksi</p>
              <p className="font-display mt-1 text-lg font-semibold text-[#1C1917]">
                {kpis.txCount} catatan
              </p>
            </div>
          </div>

          {latestTransaction && (
            <div className="mt-3 rounded-lg border border-[#E6E0D4] bg-[#F3EFE7]/70 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 tabular-nums">
              <span className="text-[#44403C] truncate">
                <strong className="text-[#1C1917]">Terbaru masuk:</strong>{' '}
                {latestTransaction.description} ({latestTransaction.category})
              </span>
              <span
                className={`font-semibold shrink-0 ${
                  latestTransaction.type === 'pemasukan' ? 'text-[#1B4332]' : 'text-[#9A3412]'
                }`}
              >
                {latestTransaction.type === 'pemasukan' ? '+' : '-'}
                {formatRupiah(latestTransaction.amount)}
              </span>
            </div>
          )}
        </div>

        {/* Real Photo Receipt OCR Card */}
        <div className="rounded-xl border border-dashed border-[#C7BFA9] bg-[#F8F5EE] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] text-[#FAF8F4]">
                <ImagePlus className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#1C1917]">
                  Scan Foto Nota Pembelian Part PC Asli (Vision OCR)
                </h3>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Unggah foto nota toko komputer, invoice distributor komponen PC/laptop, atau bon belanja — Gemini AI membaca item &amp; grand total otomatis.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isAiProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition disabled:opacity-50"
            >
              {isAiProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
              Pilih / Foto Nota
            </button>
          </div>
          {previewUrl && (
            <div className="mt-3 flex items-center gap-3 rounded-lg bg-white p-2.5 border border-[#E6E0D4]">
              <img
                src={previewUrl}
                alt="Pratinjau nota terakhir"
                className="h-14 w-14 rounded-md object-cover border border-[#E6E0D4]"
              />
              <span className="text-xs text-[#57534E]">
                Foto nota terakhir telah dikirim untuk dipindai ke buku kas.
              </span>
            </div>
          )}
        </div>

        {/* 1-Click Quick Test Prompts */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <h3 className="text-sm font-bold text-[#1C1917] mb-3">
            Contoh Uji Input Cepat (Toko Komponen PC &amp; Bahasa Sehari-hari)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isAiProcessing}
              onClick={() =>
                onSendMessage(
                  'Tadi laku 1 SSD NVMe 1TB 1,15jt sama jasa rakit PC 350rb, terus beli bubble wrap 35rb sama ambil buat bensin pribadi 50rb'
                )
              }
              className="sm:col-span-2 flex items-center justify-between rounded-lg border border-[#C5DDD0] bg-[#EDF5F0]/70 px-3.5 py-2.5 text-left hover:bg-[#EDF5F0] transition disabled:opacity-50"
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs font-bold text-[#1B4332]">
                  Uji Kalimat Gabungan Kompleks (Pecah Multi-Transaksi Sekaligus)
                </p>
                <p className="text-[11px] text-[#44403C] truncate">
                  &quot;Tadi laku 1 SSD NVMe 1TB 1,15jt sama jasa rakit PC 350rb, terus beli bubble wrap 35rb sama ambil buat bensin pribadi 50rb&quot;
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-[#1B4332]">Kirim →</span>
            </button>

            {QUICK_CHAT_PROMPTS.slice(0, 4).map((item) => (
              <button
                key={item.text}
                type="button"
                disabled={isAiProcessing}
                onClick={() => onSendMessage(item.text)}
                className="flex items-center justify-between rounded-lg border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2.5 text-left hover:border-[#1B4332] hover:bg-white transition group disabled:opacity-50"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-semibold text-[#1C1917] group-hover:text-[#1B4332]">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#78716C] truncate">&quot;{item.text}&quot;</p>
                </div>
                <span className="shrink-0 rounded bg-[#EDE8DE] px-2 py-0.5 text-[10px] font-medium text-[#57534E]">
                  {item.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Preset Simulated Invoice */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
              Cadangan Uji Cepat (Contoh Preset Nota Part PC)
            </h3>
            <div className="flex gap-1.5">
              {RECEIPT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedReceiptId(preset.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    selectedReceiptId === preset.id
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'bg-[#F3EFE7] text-[#57534E] hover:bg-[#EAE4D8]'
                  }`}
                >
                  {preset.id === 'nota-part-pc' ? 'Nota Distributor PC' : 'Nota Packing'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex-1 rounded-lg border border-dashed border-[#C7BFA9] bg-[#FAF8F4] p-3 font-mono-code text-[11px] text-[#44403C] tabular-nums">
              <div className="flex justify-between font-semibold text-[#1C1917]">
                <span>{activeReceipt.merchant}</span>
                <span>{formatRupiah(activeReceipt.total)}</span>
              </div>
              <p className="text-[10px] text-[#78716C] mt-1">
                {activeReceipt.items.map((i) => i.name).join(' · ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSendReceipt(activeReceipt)}
              className="shrink-0 rounded-lg bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#292524] transition"
            >
              Kirim Contoh Nota
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
