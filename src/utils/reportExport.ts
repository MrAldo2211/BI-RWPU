import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BiInsight, BusinessProfile, PeriodFilter, Transaction } from '../types';
import {
  KpiSummary,
  KurReadiness,
  ProductPerformance,
} from './biEngine';
import { formatPercent, formatRupiah } from './format';

export function exportProfitLossPdf(params: {
  business: BusinessProfile;
  period: PeriodFilter;
  kpis: KpiSummary;
  products: ProductPerformance[];
  insights: BiInsight[];
  kur: KurReadiness;
}): void {
  const { business, period, kpis, products, insights, kur } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const periodLabel =
    period === '7d'
      ? '7 Hari Terakhir'
      : period === '14d'
        ? '14 Hari Terakhir'
        : 'Seluruh Periode Simulasi';

  // Header Banner
  doc.setFillColor(16, 185, 129); // Emerald 500
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Ronggo Warsito Pranoto Utomo (RWPU) — Laporan Laba-Rugi & Analitik UMKM', 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${business.name} (${business.category}) • ${business.city}`, 14, 21);
  doc.text(`Periode: ${periodLabel} | Pemilik: ${business.ownerName}`, 14, 26);

  // Simulation Notice Banner
  doc.setTextColor(146, 64, 14);
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(14, 34, 182, 9, 2, 2, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    'CATATAN: Laporan ini dihasilkan dari Data Simulasi Prototype RWPU (Tugas Proyek Akhir Business Intelligence).',
    18,
    40
  );

  // Section 1: Ringkasan Laba-Rugi
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Ringkasan Laba-Rugi Usaha', 14, 52);

  autoTable(doc, {
    startY: 55,
    head: [['Pos Keuangan', 'Nilai (IDR)', 'Keterangan']],
    body: [
      ['Total Pendapatan / Omzet', formatRupiah(kpis.totalRevenue), `${kpis.txCount} total transaksi tercatat`],
      ['Total Pengeluaran Usaha', formatRupiah(kpis.businessExpense), 'Bahan baku, gaji, kemasan & operasional'],
      ['Laba Bersih Usaha', formatRupiah(kpis.netProfit), `Margin laba bersih ${formatPercent(kpis.marginPct)}`],
      [
        'Pengeluaran Pribadi (Dipisahkan)',
        formatRupiah(kpis.personalLeakage),
        'Tidak mengurangi laba usaha, dicatat terpisah',
      ],
      ['Skor Kesiapan Modal / KUR', `${kur.score} / 100`, kur.label],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  const afterPnlY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;

  // Section 2: Performa Produk & HPP
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Analisis Margin & HPP Produk', 14, afterPnlY + 10);

  autoTable(doc, {
    startY: afterPnlY + 13,
    head: [['Menu / Produk', 'Terjual', 'Harga Jual', 'HPP', 'Margin %', 'Laba Kotor', 'Status']],
    body: products.map((p) => [
      p.product.name,
      `${p.qtySold}x`,
      formatRupiah(p.product.sellingPrice),
      formatRupiah(p.product.hpp),
      formatPercent(p.marginPct),
      formatRupiah(p.grossProfit),
      p.status,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
  });

  const afterProdY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 185;

  // Section 3: Rekomendasi Bisnis Otomatis
  const startInsightY = afterProdY + 10;
  if (startInsightY < 255) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Rekomendasi Cerdas Business Intelligence', 14, startInsightY);

    autoTable(doc, {
      startY: startInsightY + 3,
      head: [['Temuan Utama', 'Rekomendasi Tindakan', 'Estimasi Dampak']],
      body: insights.slice(0, 4).map((ins) => [ins.title, ins.recommendation, ins.impactEstimate]),
      theme: 'grid',
      headStyles: { fillColor: [51, 65, 85], textColor: 255 },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
    });
  }

  doc.save(`Laporan-RWPU-${period}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportTransactionsCsv(transactions: Transaction[]): void {
  const header = [
    'ID',
    'Tanggal',
    'Waktu',
    'Tipe',
    'Kategori',
    'Deskripsi',
    'Nominal_IDR',
    'Sumber_Input',
    'Pengeluaran_Pribadi_Tercampur',
  ];

  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    tx.time,
    tx.type,
    tx.category,
    `"${tx.description.replace(/"/g, '""')}"`,
    String(tx.amount),
    tx.source,
    tx.isPersonalLeak ? 'Ya' : 'Tidak',
  ]);

  const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Transaksi-Simulasi-RWPU-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
