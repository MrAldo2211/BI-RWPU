import React, { useEffect, useMemo, useState } from 'react';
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
  Sehat: 'bg-[#EDF5F0] text-[#1B4332] border-[#C5DDD0]',
  'Margin Tipis': 'bg-[#FEF7EC] text-[#B45309] border-[#F3D8A8]',
  'Perlu Evaluasi': 'bg-[#FDF4EE] text-[#9A3412] border-[#E7C6B3]',
};

export const ProductHppPage: React.FC<ProductHppPageProps> = ({
  productPerformance,
  onUpdateProduct,
  onAddProduct,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<
    'Semua' | 'Komponen PC' | 'Laptop & Unit' | 'Aksesoris & Jasa'
  >('Semua');
  const [selectedId, setSelectedId] = useState<string>(
    productPerformance.find((p) => p.status !== 'Sehat')?.product.id ??
      productPerformance[0]?.product.id ??
      ''
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<Product['category']>('Komponen PC');
  const [newPrice, setNewPrice] = useState('3300000');
  const [newHpp, setNewHpp] = useState('2800000');

  const selectedPerf = useMemo(
    () => productPerformance.find((p) => p.product.id === selectedId) ?? productPerformance[0],
    [productPerformance, selectedId]
  );

  const [simPrice, setSimPrice] = useState<number>(selectedPerf?.product.sellingPrice ?? 3300000);
  const [simHpp, setSimHpp] = useState<number>(selectedPerf?.product.hpp ?? 2800000);

  useEffect(() => {
    if (selectedPerf) {
      setSimPrice(selectedPerf.product.sellingPrice);
      setSimHpp(selectedPerf.product.hpp);
    }
  }, [selectedPerf?.product.id, selectedPerf?.product.sellingPrice, selectedPerf?.product.hpp]);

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
      sellingPrice: Math.max(10000, Number(newPrice) || 500000),
      hpp: Math.max(5000, Number(newHpp) || 400000),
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

  const basePrice = selectedPerf?.product.sellingPrice ?? 1000000;
  const baseHpp = selectedPerf?.product.hpp ?? 800000;
  const priceStep = basePrice >= 2_000_000 ? 50_000 : basePrice >= 500_000 ? 25_000 : 10_000;
  const hppStep = baseHpp >= 2_000_000 ? 50_000 : baseHpp >= 500_000 ? 25_000 : 10_000;
  const minPriceBound = Math.max(25_000, Math.round((basePrice * 0.6) / priceStep) * priceStep);
  const maxPriceBound = Math.round((basePrice * 1.5) / priceStep) * priceStep;
  const minHppBound = Math.max(10_000, Math.round((baseHpp * 0.6) / hppStep) * hppStep);
  const maxHppBound = Math.round((baseHpp * 1.5) / hppStep) * hppStep;

  const simUnitProfit = simPrice - simHpp;
  const simMarginPct = simPrice > 0 ? (simUnitProfit / simPrice) * 100 : 0;
  const baselineMonthlyQty = Math.max((selectedPerf?.qtySold ?? 3) * 2, 6);
  const monthlyDeltaProfit =
    (simUnitProfit - (selectedPerf?.unitProfit ?? 0)) * baselineMonthlyQty;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 tabular-nums">
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Rata-Rata Margin Produk
            </span>
            <TrendingUp className="h-4 w-4 text-[#1B4332]" />
          </div>
          <p className="font-display mt-2.5 text-2xl font-semibold text-[#1C1917]">
            {formatPercent(avgMargin)}
          </p>
          <p className="mt-1 text-xs text-[#78716C]">Target sehat ritel PC &amp; laptop: minimal 15%</p>
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Margin Persentase Tertinggi
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#1B4332]" />
          </div>
          <p className="font-display mt-2.5 text-lg font-semibold text-[#1C1917] truncate">
            {bestMarginProduct?.product.name ?? '-'}
          </p>
          <p className="mt-1 text-xs text-[#1B4332] font-semibold">
            {bestMarginProduct
              ? `Margin ${formatPercent(bestMarginProduct.marginPct)} (${formatRupiah(bestMarginProduct.unitProfit)}/unit)`
              : 'Belum ada produk di katalog'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E7C6B3] bg-[#FDF4EE] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A3412]">
              Perlu Evaluasi Harga / HPP
            </span>
            <AlertCircle className="h-4 w-4 text-[#9A3412]" />
          </div>
          <p className="font-display mt-2.5 text-2xl font-semibold text-[#7C2D12]">
            {needAttentionCount} Produk
          </p>
          <p className="mt-1 text-xs text-[#9A3412]">
            Margin tertekan kenaikan harga distributor (&lt;15%)
          </p>
        </div>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-[#E6E0D4] bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Tabel Profitabilitas &amp; HPP Per Produk
            </h2>
            <p className="text-xs text-[#78716C]">
              Pilih produk untuk uji simulasi harga atau tambahkan part PC/laptop baru ke database
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Komponen PC', 'Laptop & Unit', 'Aksesoris & Jasa'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'bg-[#F3EFE7] text-[#57534E] hover:bg-[#EAE4D8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Produk
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateProduct}
            className="mb-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 rounded-xl border border-[#DDD6C7] bg-[#FAF8F4] p-3.5"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Misal: SSD NVMe 1TB Gen4"
              className="sm:col-span-2 rounded-lg border border-[#D6CFC2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as Product['category'])}
              className="rounded-lg border border-[#D6CFC2] bg-white px-3 py-2 text-xs text-[#1C1917]"
            >
              <option value="Komponen PC">Komponen PC</option>
              <option value="Laptop & Unit">Laptop &amp; Unit</option>
              <option value="Aksesoris & Jasa">Aksesoris &amp; Jasa</option>
            </select>
            <input
              type="number"
              required
              min={5000}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Harga jual"
              className="rounded-lg border border-[#D6CFC2] bg-white px-3 py-2 text-xs text-[#1C1917] tabular-nums"
            />
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={1000}
                value={newHpp}
                onChange={(e) => setNewHpp(e.target.value)}
                placeholder="HPP / Modal"
                className="w-full rounded-lg border border-[#D6CFC2] bg-white px-3 py-2 text-xs text-[#1C1917] tabular-nums"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326]"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#E6E0D4] bg-[#FAF8F4]/70 p-8 text-center text-xs text-[#78716C]">
            Belum ada produk atau jasa di kategori ini. Klik <strong>+ Tambah Produk</strong> di atas untuk memasukkan katalog komponen PC atau laptop Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[#E6E0D4] text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  <th className="py-3 pr-3">Nama Produk / Jasa</th>
                  <th className="py-3 px-3 text-right">Harga Jual</th>
                  <th className="py-3 px-3 text-right">HPP / Harga Modal</th>
                  <th className="py-3 px-3 text-right">Laba / Unit</th>
                  <th className="py-3 px-3 text-right">Margin</th>
                  <th className="py-3 px-3 text-right">Terjual</th>
                  <th className="py-3 px-3 text-right">Total Laba</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE8DE] text-sm">
                {filtered.map((row) => {
                  const isSelected = selectedPerf?.product.id === row.product.id;
                  return (
                    <tr
                      key={row.product.id}
                      className={`transition ${
                        isSelected ? 'bg-[#EDF5F0]/60' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#1C1917]">{row.product.name}</p>
                        <p className="text-[11px] text-[#78716C]">
                          {row.product.category}
                          {row.product.notes ? ` · ${row.product.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-[#44403C] whitespace-nowrap">
                        {formatRupiah(row.product.sellingPrice)}
                      </td>
                      <td className="py-3 px-3 text-right text-[#78716C] whitespace-nowrap">
                        {formatRupiah(row.product.hpp)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-[#1C1917] whitespace-nowrap">
                        {formatRupiah(row.unitProfit)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold whitespace-nowrap">
                        <span
                          className={
                            row.marginPct >= 15
                              ? 'text-[#1B4332]'
                              : row.marginPct >= 10
                                ? 'text-[#B45309]'
                                : 'text-[#9A3412]'
                          }
                        >
                          {formatPercent(row.marginPct)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-[#57534E] whitespace-nowrap">
                        {row.qtySold}x
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-[#1B4332] whitespace-nowrap">
                        {formatRupiah(row.grossProfit)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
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
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                            isSelected
                              ? 'bg-[#1B4332] text-[#FAF8F4]'
                              : 'bg-[#F3EFE7] text-[#44403C] hover:bg-[#EAE4D8]'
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
        )}
      </div>

      {/* What-If Simulator */}
      {selectedPerf && (
        <div className="rounded-xl border border-[#D6CFC2] bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF5F0] text-[#1B4332]">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                  Simulasi What-If Harga &amp; HPP: {selectedPerf.product.name}
                </h3>
                <p className="text-xs text-[#78716C]">
                  Uji penyesuaian harga jual atau fluktuasi harga distributor untuk melihat proyeksi laba bulanan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateProduct(selectedPerf.product.id, simPrice, simHpp)
              }
              className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#143326] transition"
            >
              Terapkan ke Produk Ini
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4 tabular-nums">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-[#44403C]">Simulasi Harga Jual</span>
                  <span className="font-bold text-[#1B4332]">
                    {formatRupiah(simPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={minPriceBound}
                  max={maxPriceBound}
                  step={priceStep}
                  value={simPrice}
                  onChange={(e) => setSimPrice(Number(e.target.value))}
                  className="w-full accent-[#1B4332]"
                />
                <div className="flex justify-between text-[11px] text-[#78716C]">
                  <span>{formatRupiah(minPriceBound)}</span>
                  <span>Saat ini: {formatRupiah(selectedPerf.product.sellingPrice)}</span>
                  <span>{formatRupiah(maxPriceBound)}</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-[#44403C]">Simulasi HPP / Harga Modal Distributor</span>
                  <span className="font-bold text-[#1C1917]">
                    {formatRupiah(simHpp)}
                  </span>
                </div>
                <input
                  type="range"
                  min={minHppBound}
                  max={maxHppBound}
                  step={hppStep}
                  value={simHpp}
                  onChange={(e) => setSimHpp(Number(e.target.value))}
                  className="w-full accent-[#57534E]"
                />
                <div className="flex justify-between text-[11px] text-[#78716C]">
                  <span>{formatRupiah(minHppBound)}</span>
                  <span>Saat ini: {formatRupiah(selectedPerf.product.hpp)}</span>
                  <span>{formatRupiah(maxHppBound)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center rounded-xl bg-[#FAF8F4] p-4 border border-[#E6E0D4] tabular-nums">
              <div>
                <p className="text-[11px] font-medium text-[#78716C]">Laba Baru / Unit</p>
                <p
                  className={`font-display mt-1 text-lg font-semibold ${
                    simUnitProfit >= 0 ? 'text-[#1C1917]' : 'text-[#9A3412]'
                  }`}
                >
                  {formatRupiah(simUnitProfit)}
                </p>
                <p className="text-[11px] text-[#78716C]">
                  Awal: {formatRupiah(selectedPerf.unitProfit)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#78716C]">Margin Baru</p>
                <p
                  className={`font-display mt-1 text-lg font-semibold ${
                    simMarginPct >= 15
                      ? 'text-[#1B4332]'
                      : simMarginPct >= 10
                        ? 'text-[#B45309]'
                        : 'text-[#9A3412]'
                  }`}
                >
                  {formatPercent(simMarginPct)}
                </p>
                <p className="text-[11px] text-[#78716C]">
                  Awal: {formatPercent(selectedPerf.marginPct)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#78716C]">
                  Proyeksi Dampak / Bulan
                </p>
                <p
                  className={`font-display mt-1 text-lg font-semibold ${
                    monthlyDeltaProfit >= 0 ? 'text-[#1B4332]' : 'text-[#9A3412]'
                  }`}
                >
                  {monthlyDeltaProfit >= 0 ? '+' : ''}
                  {formatRupiah(monthlyDeltaProfit)}
                </p>
                <p className="text-[11px] text-[#78716C]">
                  Asumsi {baselineMonthlyQty} unit/bln
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
