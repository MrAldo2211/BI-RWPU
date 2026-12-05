import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { Product } from '../types';
import { ProductPerformance } from '../utils/biEngine';
import { formatPercent, formatRupiah } from '../utils/format';

interface ProductHppPageProps {
  productPerformance: ProductPerformance[];
  onUpdateProduct: (productId: string, newSellingPrice: number, newHpp: number) => void;
  onAddProduct: (input: {
    name: string;
    category: Product['category'];
    sellingPrice: number;
    hpp: number;
    notes?: string;
  }) => void;
}

const STATUS_STYLE: Record<ProductPerformance['status'], string> = {
  Sehat: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Margin Tipis': 'bg-amber-50 text-amber-800 border-amber-200',
  'Perlu Evaluasi': 'bg-rose-50 text-rose-700 border-rose-200',
};

export const ProductHppPage: React.FC<ProductHppPageProps> = ({
  productPerformance,
  onUpdateProduct,
  onAddProduct,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | 'Makanan' | 'Minuman' | 'Snack'>(
    'Semua'
  );
  const [selectedId, setSelectedId] = useState<string>(
    productPerformance.find((p) => p.status !== 'Sehat')?.product.id ??
      productPerformance[0]?.product.id ??
      ''
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<Product['category']>('Makanan');
  const [newPrice, setNewPrice] = useState('18000');
  const [newHpp, setNewHpp] = useState('9500');

  const selectedPerf = useMemo(
    () => productPerformance.find((p) => p.product.id === selectedId) ?? productPerformance[0],
    [productPerformance, selectedId]
  );

  const [simPrice, setSimPrice] = useState<number>(selectedPerf?.product.sellingPrice ?? 18000);
  const [simHpp, setSimHpp] = useState<number>(selectedPerf?.product.hpp ?? 10000);

  const handleSelectForSim = (perf: ProductPerformance) => {
    setSelectedId(perf.product.id);
    setSimPrice(perf.product.sellingPrice);
    setSimHpp(perf.product.hpp);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddProduct({
      name: newName.trim(),
      category: newCat,
      sellingPrice: Math.max(1000, Number(newPrice) || 15000),
      hpp: Math.max(500, Number(newHpp) || 8000),
      notes: 'Ditambahkan langsung dari dashboard',
    });
    setNewName('');
    setShowAddForm(false);
  };

  const filtered = useMemo(() => {
    if (categoryFilter === 'Semua') return productPerformance;
    return productPerformance.filter((p) => p.product.category === categoryFilter);
  }, [productPerformance, categoryFilter]);

  const avgMargin = useMemo(() => {
    if (productPerformance.length === 0) return 0;
    return (
      productPerformance.reduce((sum, p) => sum + p.marginPct, 0) / productPerformance.length
    );
  }, [productPerformance]);

  const needAttentionCount = productPerformance.filter((p) => p.status !== 'Sehat').length;
  const bestMarginProduct = [...productPerformance].sort((a, b) => b.marginPct - a.marginPct)[0];

  const simUnitProfit = simPrice - simHpp;
  const simMarginPct = simPrice > 0 ? (simUnitProfit / simPrice) * 100 : 0;
  const baselineMonthlyQty = Math.max((selectedPerf?.qtySold ?? 15) * 2, 30);
  const monthlyDeltaProfit =
    (simUnitProfit - (selectedPerf?.unitProfit ?? 0)) * baselineMonthlyQty;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rata-Rata Margin Menu</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatPercent(avgMargin)}</p>
          <p className="mt-1 text-xs text-slate-500">Target ideal UMKM kuliner: minimal 38%</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Margin Persentase Tertinggi</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900 truncate">
            {bestMarginProduct?.product.name ?? '-'}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-semibold">
            Margin {formatPercent(bestMarginProduct?.marginPct ?? 0)} ({formatRupiah(bestMarginProduct?.unitProfit ?? 0)}/porsi)
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Menu Perlu Evaluasi Harga/HPP</span>
            <AlertCircle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-900">{needAttentionCount} Menu</p>
          <p className="mt-1 text-xs text-amber-800">
            Margin tergerus kenaikan bahan baku (&lt;38%)
          </p>
        </div>
      </div>

      {/* Product Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tabel Profitabilitas &amp; HPP Per Menu
            </h2>
            <p className="text-xs text-slate-500">
              Klik "Simulasi" untuk menguji harga atau "+ Tambah Menu" untuk menambah katalog ke database
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Makanan', 'Minuman', 'Snack'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Menu
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateProduct}
            className="mb-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama menu baru..."
              className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as Product['category'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="Makanan">Makanan</option>
              <option value="Minuman">Minuman</option>
              <option value="Snack">Snack</option>
            </select>
            <input
              type="number"
              required
              min={1000}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Harga jual"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={500}
                value={newHpp}
                onChange={(e) => setNewHpp(e.target.value)}
                placeholder="HPP"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-3">Nama Menu</th>
                <th className="py-3 px-3 text-right">Harga Jual</th>
                <th className="py-3 px-3 text-right">HPP / Modal</th>
                <th className="py-3 px-3 text-right">Laba / Unit</th>
                <th className="py-3 px-3 text-right">Margin</th>
                <th className="py-3 px-3 text-right">Terjual</th>
                <th className="py-3 px-3 text-right">Total Laba</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((row) => {
                const isSelected = selectedPerf?.product.id === row.product.id;
                return (
                  <tr
                    key={row.product.id}
                    className={`transition ${
                      isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pr-3">
                      <p className="font-bold text-slate-900">{row.product.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {row.product.category}
                        {row.product.notes ? ` • ${row.product.notes}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-800 whitespace-nowrap">
                      {formatRupiah(row.product.sellingPrice)}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 whitespace-nowrap">
                      {formatRupiah(row.product.hpp)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(row.unitProfit)}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold whitespace-nowrap">
                      <span
                        className={
                          row.marginPct >= 38
                            ? 'text-emerald-600'
                            : row.marginPct >= 25
                              ? 'text-amber-600'
                              : 'text-rose-600'
                        }
                      >
                        {formatPercent(row.marginPct)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700 whitespace-nowrap">
                      {row.qtySold}x
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">
                      {formatRupiah(row.grossProfit)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          STATUS_STYLE[row.status]
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSelectForSim(row)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          isSelected
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Simulasi
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* What-If Simulator */}
      {selectedPerf && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <SlidersHorizontal className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Simulasi What-If Harga &amp; HPP: {selectedPerf.product.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Geser harga jual atau HPP untuk melihat dampak ke margin dan proyeksi laba bulanan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateProduct(selectedPerf.product.id, simPrice, simHpp)
              }
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
            >
              Terapkan ke Produk Ini
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700">Simulasi Harga Jual</span>
                  <span className="font-extrabold text-emerald-700">
                    {formatRupiah(simPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={45000}
                  step={500}
                  value={simPrice}
                  onChange={(e) => setSimPrice(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Rp5.000</span>
                  <span>Saat ini: {formatRupiah(selectedPerf.product.sellingPrice)}</span>
                  <span>Rp45.000</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700">Simulasi HPP / Biaya Bahan Per Porsi</span>
                  <span className="font-extrabold text-slate-900">
                    {formatRupiah(simHpp)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1500}
                  max={30000}
                  step={200}
                  value={simHpp}
                  onChange={(e) => setSimHpp(Number(e.target.value))}
                  className="w-full accent-slate-700"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Rp1.500</span>
                  <span>Saat ini: {formatRupiah(selectedPerf.product.hpp)}</span>
                  <span>Rp30.000</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center rounded-xl bg-slate-50 p-4 border border-slate-200">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Laba Baru / Unit</p>
                <p
                  className={`mt-1 text-lg font-extrabold ${
                    simUnitProfit >= 0 ? 'text-slate-900' : 'text-rose-600'
                  }`}
                >
                  {formatRupiah(simUnitProfit)}
                </p>
                <p className="text-[11px] text-slate-400">
                  Awal: {formatRupiah(selectedPerf.unitProfit)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Margin Baru</p>
                <p
                  className={`mt-1 text-lg font-extrabold ${
                    simMarginPct >= 38
                      ? 'text-emerald-600'
                      : simMarginPct >= 25
                        ? 'text-amber-600'
                        : 'text-rose-600'
                  }`}
                >
                  {formatPercent(simMarginPct)}
                </p>
                <p className="text-[11px] text-slate-400">
                  Awal: {formatPercent(selectedPerf.marginPct)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Proyeksi Dampak / Bulan
                </p>
                <p
                  className={`mt-1 text-lg font-extrabold ${
                    monthlyDeltaProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {monthlyDeltaProfit >= 0 ? '+' : ''}
                  {formatRupiah(monthlyDeltaProfit)}
                </p>
                <p className="text-[11px] text-slate-400">
                  Asumsi {baselineMonthlyQty} porsi/bln
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
