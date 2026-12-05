export type TransactionType = 'pemasukan' | 'pengeluaran';

export type ExpenseCategory =
  | 'Bahan Baku'
  | 'Operasional'
  | 'Gaji Karyawan'
  | 'Kemasan'
  | 'Pribadi (Tercampur)'
  | 'Penjualan';

export type TransactionSource =
  | 'whatsapp-text'
  | 'whatsapp-voice'
  | 'whatsapp-struk'
  | 'telegram-text'
  | 'telegram-struk'
  | 'web-ai'
  | 'web-struk'
  | 'manual';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  type: TransactionType;
  category: ExpenseCategory;
  description: string;
  amount: number;
  productId?: string;
  qty?: number;
  source: TransactionSource;
  isPersonalLeak?: boolean;
}

export interface Product {
  id: string;
  slug?: string;
  name: string;
  category: 'Makanan' | 'Minuman' | 'Snack';
  sellingPrice: number;
  hpp: number;
  stockItemId?: string;
  stockSlug?: string;
  notes?: string;
}

export interface StockItem {
  id: string;
  slug?: string;
  name: string;
  unit: string;
  currentStock: number;
  dailyUsage: number;
  minThreshold: number;
  unitCost: number;
  lastPriceChangePct: number;
}

export interface ChatMessage {
  id: string;
  channel?: 'web' | 'telegram' | 'whatsapp';
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  attachmentType?: 'struk' | 'voice';
  strukTitle?: string;
  parsedSummary?: string;
}

export interface BiInsight {
  id: string;
  severity: 'critical' | 'warning' | 'opportunity' | 'positive';
  title: string;
  description: string;
  recommendation: string;
  impactEstimate: string;
  actionLabel?: string;
  targetTab?: AppTab;
}

export type PeriodFilter = '7d' | '14d' | 'all';

export type AppTab =
  | 'dashboard'
  | 'whatsapp'
  | 'hpp'
  | 'insights'
  | 'reports'
  | 'integrations'
  | 'pricing';

export interface BusinessProfile {
  id?: string;
  name: string;
  ownerName: string;
  category: string;
  city: string;
  outlets: number;
  employees: number;
  whatsappNumber: string;
  plan: string;
  linkCode?: string;
  isDemo?: boolean;
}

export interface ReceiptPreset {
  id: string;
  title: string;
  merchant: string;
  dateLabel: string;
  items: { name: string; qty?: string; subtotal: number }[];
  total: number;
  category: ExpenseCategory;
  stockId?: string;
  stockAddAmount?: number;
}
