import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Lightbulb,
  Loader2,
  MessageSquare,
  PackageCheck,
  RefreshCw,
  Send,
  TrendingUp,
} from 'lucide-react';
import { AppTab, BiInsight } from '../types';
import { KpiSummary, ProductPerformance, StockForecast } from '../utils/biEngine';
import { formatRupiah } from '../utils/format';

interface InsightsStockPageProps {
  businessName: string;
  kpis: KpiSummary;
  productPerformance: ProductPerformance[];
  insights: BiInsight[];
  stockForecast: StockForecast[];
  onRestockItem: (stockId: string, addQty: number, cost: number, itemName: string) => void;
  onNavigate: (tab: AppTab) => void;
}

const INSIGHT_STYLE: Record<
  BiInsight['severity'],
  {
    wrapper: string;
    labelText: string;
    badgeLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  critical: {
    wrapper: 'border-[#E6E0D4] border-l-4 border-l-[#9A3412] bg-white',
    labelText: 'text-[#9A3412]',
    badgeLabel: 'Prioritas Kritis',
    icon: AlertOctagon,
  },
  warning: {
    wrapper: 'border-[#E6E0D4] border-l-4 border-l-[#B45309] bg-white',
    labelText: 'text-[#B45309]',
    badgeLabel: 'Perlu Tindakan',
    icon: AlertTriangle,
  },
  opportunity: {
    wrapper: 'border-[#E6E0D4] border-l-4 border-l-[#1B4332] bg-white',
    labelText: 'text-[#1B4332]',
    badgeLabel: 'Peluang Laba',
    icon: TrendingUp,
  },
  positive: {
    wrapper: 'border-[#E6E0D4] border-l-4 border-l-[#57534E] bg-white',
    labelText: 'text-[#57534E]',
    badgeLabel: 'Performa Baik',
    icon: Lightbulb,
  },
};

const QUICK_AI_QUESTIONS = [
  'Produk atau komponen mana yang marginnya terlalu tipis minggu ini?',
  'Bagaimana cara mengamankan arus kas toko agar tidak tercampur pribadi?',
  'Berapa anggaran restock komponen paling mendesak minggu ini?',
];

export const InsightsStockPage: React.FC<InsightsStockPageProps> = ({
  businessName,
  kpis,
  productPerformance,
  insights,
  stockForecast,
  onRestockItem,
  onNavigate,
}) => {
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [askingAi, setAskingAi] = useState(false);

  const askAdvisor = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || askingAi) return;
    setQuestion(trimmed);
    setAskingAi(true);
    try {
      const res = await fetch('/api/ai-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          businessName,
          kpis,
          products: productPerformance.map((p) => ({
            name: p.product.name,
            sellingPrice: p.product.sellingPrice,
            hpp: p.product.hpp,
            marginPct: Number(p.marginPct.toFixed(1)),
            qtySold: p.qtySold,
            grossProfit: p.grossProfit,
          })),
          stocks: stockForecast.map((s) => ({
            name: s.item.name,
            daysLeft: Number(s.daysLeft.toFixed(1)),
            status: s.status,
            restockCost: s.estimatedRestockCost,
          })),
          insights: insights.map((i) => ({ title: i.title, recommendation: i.recommendation })),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; answer?: string };
      setAiAnswer(data.answer || 'Maaf, asisten belum bisa menjawab.');
    } catch {
      setAiAnswer(
        'Asisten AI sedang sibuk. Prioritaskan restock komponen berstatus Kritis dan evaluasi item dengan margin < 15%.'
      );
    } finally {
      setAskingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive BI Advisor (Flat Deep Forest) */}
      <div className="rounded-xl bg-[#1B4332] p-6 text-[#FAF8F4]">
        <div className="flex items-start gap-3 mb-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#143326] text-[#FAF8F4]">
            <MessageSquare className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold">
              Konsultan Business Intelligence (Berbasis Data Usaha Anda)
            </h2>
            <p className="text-xs text-[#FAF8F4]/75">
              Tanyakan soal penetapan harga part PC/laptop, penyelamatan arus kas toko, atau prioritas restock komponen
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_AI_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={askingAi}
              onClick={() => askAdvisor(q)}
              className="rounded-lg border border-[#2F5D48] bg-[#143326]/60 px-3 py-1.5 text-[11px] font-medium text-[#FAF8F4]/90 hover:bg-[#143326] hover:text-white transition"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAdvisor(question);
          }}
          className="mt-3.5 flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ketik pertanyaan bisnis Anda..."
            className="flex-1 rounded-lg border border-[#2F5D48] bg-[#143326] px-3.5 py-2.5 text-xs text-[#FAF8F4] placeholder:text-[#FAF8F4]/55 focus:outline-none focus:ring-2 focus:ring-[#FAF8F4]/40"
          />
          <button
            type="submit"
            disabled={askingAi}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F4] px-4 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F3EFE7] disabled:opacity-60 transition"
          >
            {askingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Kirim
          </button>
        </form>

        {aiAnswer && (
          <div className="mt-4 rounded-lg border border-[#2F5D48] bg-[#143326]/80 p-4 text-xs leading-relaxed text-[#FAF8F4] whitespace-pre-line">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#D97706] mb-1">
              Jawaban Asisten BI RWPU
            </span>
            {aiAnswer}
          </div>
        )}
      </div>

      {/* Section 1: Actionable BI Cards */}
      <div className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1C1917]">
            Rekomendasi Keputusan Bisnis
          </h2>
          <p className="text-xs text-[#78716C]">
            RWPU menerjemahkan pola transaksi dan stok menjadi tindakan nyata untuk pemilik usaha
          </p>
        </div>

        {insights.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E6E0D4] bg-white p-6 text-center text-xs text-[#78716C]">
            Belum ada insight otomatis karena transaksi atau stok belum terisi. Mulai catat transaksi di Chat &amp; Nota atau muat contoh data Toko PC.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {insights.map((ins) => {
              const style = INSIGHT_STYLE[ins.severity];
              const Icon = style.icon;
              return (
                <div
                  key={ins.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between ${style.wrapper}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${style.labelText}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {style.badgeLabel}
                      </span>
                      <span className="rounded-md bg-[#F3EFE7] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#1C1917]">
                        {ins.impactEstimate}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-[#1C1917]">
                      {ins.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                      {ins.description}
                    </p>

                    <div className="mt-3.5 rounded-lg bg-[#FAF8F4] p-3 border border-[#E6E0D4]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                        Saran Tindakan
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#1C1917]">
                        {ins.recommendation}
                      </p>
                    </div>
                  </div>

                  {ins.actionLabel && ins.targetTab && ins.targetTab !== 'insights' && (
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate(ins.targetTab!)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#292524] transition"
                      >
                        {ins.actionLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Stock Forecast & 1-Click Restock */}
      <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
        <div className="flex items-center gap-3 mb-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F3EFE7] text-[#1B4332]">
            <PackageCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Prediksi Umur Stok Komponen &amp; Fluktuasi Harga Distributor
            </h2>
            <p className="text-xs text-[#78716C]">
              Dihitung dari rata-rata penjualan harian. Klik &quot;Catat Restock&quot; untuk menambah saldo stok komponen ke database.
            </p>
          </div>
        </div>

        {stockForecast.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 p-6 text-center text-xs text-[#78716C]">
            Belum ada data stok komponen di akun ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 tabular-nums">
          {stockForecast.map((row) => {
            const pctBar = Math.min(100, Math.round((row.daysLeft / 7) * 100));
            const statusColor =
              row.status === 'Kritis'
                ? 'bg-[#9A3412]'
                : row.status === 'Menipis'
                  ? 'bg-[#B45309]'
                  : 'bg-[#1B4332]';
            const badgeStyle =
              row.status === 'Kritis'
                ? 'bg-[#FDF4EE] text-[#9A3412] border-[#E7C6B3]'
                : row.status === 'Menipis'
                  ? 'bg-[#FEF7EC] text-[#B45309] border-[#F3D8A8]'
                  : 'bg-[#EDF5F0] text-[#1B4332] border-[#C5DDD0]';

            return (
              <div
                key={row.item.id}
                className="rounded-xl border border-[#E6E0D4] bg-[#FAF8F4]/70 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#1C1917]">{row.item.name}</h3>
                      <p className="text-[11px] text-[#78716C]">
                        Pakai rata-rata: {row.item.dailyUsage} {row.item.unit}/hari
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
                    >
                      {row.status} ({row.daysLeft.toFixed(1)} hr)
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] mb-1.5">
                      <span className="font-semibold text-[#44403C]">
                        Sisa: {row.item.currentStock.toFixed(1)} {row.item.unit}
                      </span>
                      <span
                        className={`font-semibold ${
                          row.item.lastPriceChangePct > 0
                            ? 'text-[#9A3412]'
                            : row.item.lastPriceChangePct < 0
                              ? 'text-[#1B4332]'
                              : 'text-[#78716C]'
                        }`}
                      >
                        Harga pasar:{' '}
                        {row.item.lastPriceChangePct > 0
                          ? `+${row.item.lastPriceChangePct}%`
                          : row.item.lastPriceChangePct < 0
                            ? `${row.item.lastPriceChangePct}%`
                            : 'Stabil'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E6E0D4] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${statusColor}`}
                        style={{ width: `${pctBar}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E6E0D4] flex items-center justify-between gap-2">
                  <div className="text-[11px] text-[#57534E]">
                    Saran beli: <strong className="text-[#1C1917]">+{row.recommendedQty} {row.item.unit}</strong>
                    <div className="text-[#78716C]">
                      Est. {formatRupiah(row.estimatedRestockCost)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRestockItem(
                        row.item.id,
                        row.recommendedQty,
                        row.estimatedRestockCost,
                        row.item.name
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#D6CFC2] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#1B4332] hover:text-[#FAF8F4] hover:border-[#1B4332] transition"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Catat Restock
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};
