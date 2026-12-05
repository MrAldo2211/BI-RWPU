import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Lightbulb,
  Loader2,
  PackageCheck,
  RefreshCw,
  Send,
  Sparkles,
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
    badge: string;
    badgeLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  critical: {
    wrapper: 'border-rose-200 bg-rose-50/70',
    badge: 'bg-rose-600 text-white',
    badgeLabel: 'Prioritas Kritis',
    icon: AlertOctagon,
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50/70',
    badge: 'bg-amber-500 text-white',
    badgeLabel: 'Perlu Tindakan',
    icon: AlertTriangle,
  },
  opportunity: {
    wrapper: 'border-emerald-200 bg-emerald-50/70',
    badge: 'bg-emerald-600 text-white',
    badgeLabel: 'Peluang Laba',
    icon: TrendingUp,
  },
  positive: {
    wrapper: 'border-sky-200 bg-sky-50/70',
    badge: 'bg-sky-600 text-white',
    badgeLabel: 'Performa Baik',
    icon: Lightbulb,
  },
};

const QUICK_AI_QUESTIONS = [
  'Menu mana yang sebaiknya dinaikkan harganya minggu ini dan berapa?',
  'Bagaimana cara menyelamatkan kas usaha supaya tidak bocor lagi?',
  'Berapa anggaran belanja stok paling mendesak besok pagi?',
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
        'Asisten AI sedang sibuk. Prioritaskan restock bahan berstatus Kritis dan naikkan harga menu dengan margin < 30%.'
      );
    } finally {
      setAskingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive Gemini BI Advisor */}
      <div className="rounded-2xl border border-emerald-300 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-md">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold">
              Tanya Asisten BI (Gemini AI — Berbasis Data Usaha Anda)
            </h2>
            <p className="text-xs text-slate-300">
              Tanyakan apa saja soal laba, harga menu, atau prioritas belanja bahan baku
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_AI_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={askingAi}
              onClick={() => askAdvisor(q)}
              className="rounded-xl border border-slate-600 bg-slate-800/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-emerald-400 hover:text-white transition"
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
          className="mt-3 flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ketik pertanyaan bisnis Anda untuk Gemini AI..."
            className="flex-1 rounded-xl border border-slate-600 bg-slate-950/70 px-3.5 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={askingAi}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400 disabled:opacity-60 transition"
          >
            {askingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Tanya AI
          </button>
        </form>

        {aiAnswer && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-slate-950/60 p-4 text-xs leading-relaxed text-slate-100 whitespace-pre-line">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 mb-1">
              Jawaban Asisten BI LabaKu:
            </span>
            {aiAnswer}
          </div>
        )}
      </div>

      {/* Section 1: Actionable BI Cards */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Rekomendasi Cerdas Business Intelligence (Bahasa Praktis UMKM)
          </h2>
          <p className="text-xs text-slate-500">
            LabaKu menerjemahkan pola transaksi dan stok menjadi keputusan bisnis yang langsung bisa dieksekusi
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.map((ins) => {
            const style = INSIGHT_STYLE[ins.severity];
            const Icon = style.icon;
            return (
              <div
                key={ins.id}
                className={`rounded-2xl border p-5 shadow-xs flex flex-col justify-between ${style.wrapper}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {style.badgeLabel}
                    </span>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-800 border border-slate-200">
                      {ins.impactEstimate}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900">{ins.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                    {ins.description}
                  </p>

                  <div className="mt-3 rounded-xl bg-white/90 p-3 border border-slate-200/80">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Saran Tindakan
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">
                      {ins.recommendation}
                    </p>
                  </div>
                </div>

                {ins.actionLabel && ins.targetTab && ins.targetTab !== 'insights' && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onNavigate(ins.targetTab!)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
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
      </div>

      {/* Section 2: Stock Forecast & 1-Click Restock */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <PackageCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Prediksi Umur Stok Bahan Baku &amp; Fluktuasi Harga
              </h2>
              <p className="text-xs text-slate-500">
                Dihitung dari kecepatan pemakaian harian. Klik "Catat Restock" untuk belanja stok + simpan ke database.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stockForecast.map((row) => {
            const pctBar = Math.min(100, Math.round((row.daysLeft / 7) * 100));
            const statusColor =
              row.status === 'Kritis'
                ? 'bg-rose-500'
                : row.status === 'Menipis'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';
            const badgeStyle =
              row.status === 'Kritis'
                ? 'bg-rose-100 text-rose-700 border-rose-200'
                : row.status === 'Menipis'
                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                  : 'bg-emerald-100 text-emerald-700 border-emerald-200';

            return (
              <div
                key={row.item.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{row.item.name}</h3>
                      <p className="text-[11px] text-slate-500">
                        Pakai rata-rata: {row.item.dailyUsage} {row.item.unit}/hari
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                    >
                      {row.status} ({row.daysLeft.toFixed(1)} hr)
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-700">
                        Sisa: {row.item.currentStock.toFixed(1)} {row.item.unit}
                      </span>
                      <span
                        className={`font-bold ${
                          row.item.lastPriceChangePct > 0
                            ? 'text-rose-600'
                            : row.item.lastPriceChangePct < 0
                              ? 'text-emerald-600'
                              : 'text-slate-500'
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
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${statusColor}`}
                        style={{ width: `${pctBar}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-600">
                    Saran beli: <strong>+{row.recommendedQty} {row.item.unit}</strong>
                    <div className="text-slate-500">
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Catat Restock
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
