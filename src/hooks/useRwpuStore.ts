import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  BUSINESS_PROFILE,
  createInitialTransactions,
  INITIAL_CHAT_MESSAGES,
  INITIAL_PRODUCTS,
  INITIAL_STOCKS,
} from '../data/simulationData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  BusinessProfile,
  ChatMessage,
  Product,
  ReceiptPreset,
  StockItem,
  Transaction,
} from '../types';
import { formatRupiah, getCurrentTimeHm, getTodayIso } from '../utils/format';
import { parseWhatsAppMessage } from '../utils/waParser';

const EMPTY_BUSINESS: BusinessProfile = {
  ...BUSINESS_PROFILE,
  name: 'Toko Baru RWPU',
  ownerName: 'Pemilik Toko',
  linkCode: '',
  isDemo: false,
};

function generateLinkCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `RWPU-${suffix}`;
}

interface ParsedApiItem {
  type: 'pemasukan' | 'pengeluaran';
  category: Transaction['category'];
  description: string;
  amount: number;
  product_slug: string | null;
  qty: number | null;
  is_personal_leak: boolean;
  stock_slug: string | null;
  stock_delta: number;
}

interface AiParseApiResponse {
  ok: boolean;
  usedAi?: boolean;
  transactions?: ParsedApiItem[];
  botReply?: string;
  parsedSummary?: string;
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membuka file'));
    reader.readAsDataURL(file);
  });
}

function buildWelcomeMessage(ownerName: string, businessName: string, linkCode: string): string {
  return `Selamat datang ${ownerName}! Toko "${businessName}" sudah aktif dengan pembukuan bersih. Hubungkan Bot Telegram dengan mengetik /link ${linkCode}, lalu langsung kirim foto nota pembelian part PC asli atau ketik transaksi harian Anda.`;
}

export function useRwpuStore(onNotify: (msg: string) => void) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isSupabaseConfigured);
  const [business, setBusiness] = useState<BusinessProfile>(EMPTY_BUSINESS);
  const [products, setProducts] = useState<Product[]>([]);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingCloud, setLoadingCloud] = useState<boolean>(isSupabaseConfigured);
  const [realtimeConnected, setRealtimeConnected] = useState<boolean>(false);
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);
  const [isSeedingData, setIsSeedingData] = useState<boolean>(false);
  const ensuringBusinessRef = useRef<Map<string, Promise<Record<string, unknown> | null>>>(
    new Map()
  );

  const ensureUserBusiness = useCallback(
    async (
      user: User,
      overrides?: {
        businessName?: string;
        ownerName?: string;
        category?: string;
        city?: string;
      }
    ): Promise<Record<string, unknown> | null> => {
      if (!supabase) return null;

      const inFlight = ensuringBusinessRef.current.get(user.id);
      if (inFlight) {
        return inFlight;
      }

      const task = (async (): Promise<Record<string, unknown> | null> => {
        if (!supabase) return null;

        const { data: existing } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', user.id)
          .limit(1)
          .maybeSingle();

        if (existing) {
          return existing as Record<string, unknown>;
        }

        const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
        const businessName =
          overrides?.businessName?.trim() ||
          (typeof meta.business_name === 'string' && meta.business_name.trim()) ||
          'Toko Komputer Saya';
        const ownerName =
          overrides?.ownerName?.trim() ||
          (typeof meta.owner_name === 'string' && meta.owner_name.trim()) ||
          user.email?.split('@')[0] ||
          'Pemilik Toko';
        const category =
          overrides?.category?.trim() ||
          (typeof meta.category === 'string' && meta.category.trim()) ||
          'Toko Komponen PC & Laptop';
        const city =
          overrides?.city?.trim() ||
          (typeof meta.city === 'string' && meta.city.trim()) ||
          'Indonesia';
        const linkCode = generateLinkCode();

        const { data: created, error: insertErr } = await supabase
          .from('businesses')
          .insert({
            owner_id: user.id,
            name: businessName,
            owner_name: ownerName,
            category,
            city,
            outlets: 1,
            employees: 2,
            whatsapp_number: '',
            plan: 'Paket Juragan (Rp29.000/bln)',
            link_code: linkCode,
            is_demo: false,
          })
          .select()
          .single();

        if (insertErr || !created) {
          throw new Error(insertErr?.message || 'Gagal membuat profil toko di database.');
        }

        await supabase.from('chat_messages').insert({
          business_id: created.id,
          channel: 'web',
          sender: 'bot',
          text: buildWelcomeMessage(ownerName, businessName, linkCode),
          timestamp_label: getCurrentTimeHm(),
        });

        return created as Record<string, unknown>;
      })();

      ensuringBusinessRef.current.set(user.id, task);
      try {
        return await task;
      } finally {
        ensuringBusinessRef.current.delete(user.id);
      }
    },
    []
  );

  const loadBusinessWorkspace = useCallback(
    async (targetUserId?: string | null, userObj?: User | null) => {
      if (!supabase || !targetUserId) {
        setBusiness(EMPTY_BUSINESS);
        setProducts([]);
        setStocks([]);
        setTransactions([]);
        setMessages([]);
        setLoadingCloud(false);
        return;
      }

      setLoadingCloud(true);
      try {
        let bizRow: Record<string, unknown> | null = null;

        const { data } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', targetUserId)
          .limit(1)
          .maybeSingle();

        if (data) {
          bizRow = data as Record<string, unknown>;
        } else if (userObj) {
          bizRow = await ensureUserBusiness(userObj);
        }

        if (!bizRow) {
          setBusiness(EMPTY_BUSINESS);
          setProducts([]);
          setStocks([]);
          setTransactions([]);
          setMessages([]);
          return;
        }

        const bizId = String(bizRow.id);
        setBusiness({
          id: bizId,
          name: String(bizRow.name),
          ownerName: String(bizRow.owner_name),
          category: String(bizRow.category),
          city: String(bizRow.city),
          outlets: Number(bizRow.outlets ?? 1),
          employees: Number(bizRow.employees ?? 2),
          plan: String(bizRow.plan ?? 'Paket Juragan (Rp29.000/bln)'),
          linkCode: String(bizRow.link_code ?? ''),
          isDemo: false,
        });

        const [prodRes, stockRes, txRes, msgRes] = await Promise.all([
          supabase.from('products').select('*').eq('business_id', bizId).order('created_at', { ascending: true }),
          supabase.from('stocks').select('*').eq('business_id', bizId).order('created_at', { ascending: true }),
          supabase
            .from('transactions')
            .select('*')
            .eq('business_id', bizId)
            .order('tx_date', { ascending: false })
            .order('tx_time', { ascending: false })
            .order('created_at', { ascending: false }),
          supabase
            .from('chat_messages')
            .select('*')
            .eq('business_id', bizId)
            .order('created_at', { ascending: true }),
        ]);

        setProducts(
          (prodRes.data ?? []).map((p: Record<string, unknown>) => ({
            id: String(p.id),
            slug: String(p.slug),
            name: String(p.name),
            category: (p.category as Product['category']) || 'Komponen PC',
            sellingPrice: Number(p.selling_price),
            hpp: Number(p.hpp),
            stockSlug: p.stock_slug ? String(p.stock_slug) : undefined,
            notes: p.notes ? String(p.notes) : undefined,
          }))
        );

        setStocks(
          (stockRes.data ?? []).map((s: Record<string, unknown>) => ({
            id: String(s.id),
            slug: String(s.slug),
            name: String(s.name),
            unit: String(s.unit),
            currentStock: Number(s.current_stock),
            dailyUsage: Number(s.daily_usage),
            minThreshold: Number(s.min_threshold),
            unitCost: Number(s.unit_cost),
            lastPriceChangePct: Number(s.last_price_change_pct ?? 0),
          }))
        );

        setTransactions(
          (txRes.data ?? []).map((t: Record<string, unknown>) => ({
            id: String(t.id),
            date: String(t.tx_date),
            time: String(t.tx_time),
            type: (t.type as Transaction['type']) || 'pemasukan',
            category: (t.category as Transaction['category']) || 'Penjualan',
            description: String(t.description),
            amount: Number(t.amount),
            productId: t.product_id ? String(t.product_id) : undefined,
            qty: t.qty ? Number(t.qty) : undefined,
            source: (t.source as Transaction['source']) || 'manual',
            isPersonalLeak: Boolean(t.is_personal_leak),
          }))
        );

        setMessages(
          (msgRes.data ?? []).map((m: Record<string, unknown>) => ({
            id: String(m.id),
            channel: m.channel === 'telegram' ? 'telegram' : 'web',
            sender: (m.sender as ChatMessage['sender']) || 'bot',
            text: String(m.text),
            timestamp: String(m.timestamp_label),
            attachmentType: m.attachment_type
              ? (m.attachment_type as ChatMessage['attachmentType'])
              : undefined,
            strukTitle: m.struk_title ? String(m.struk_title) : undefined,
            parsedSummary: m.parsed_summary ? String(m.parsed_summary) : undefined,
          }))
        );
      } catch (err) {
        console.error('loadBusinessWorkspace error:', err);
        onNotify(err instanceof Error ? err.message : 'Gagal memuat workspace toko.');
      } finally {
        setLoadingCloud(false);
      }
    },
    [ensureUserBusiness, onNotify]
  );

  // Auth listener
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setLoadingCloud(false);
      return;
    }

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const authError =
      hashParams.get('error_description') ||
      searchParams.get('error_description') ||
      hashParams.get('error') ||
      searchParams.get('error');

    if (authError) {
      onNotify(
        'Link konfirmasi tidak valid atau sudah kedaluwarsa. Silakan daftar ulang atau coba masuk.'
      );
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const authType = hashParams.get('type') || searchParams.get('type');
    const isSignupConfirmation = authType === 'signup' || authType === 'email';
    let notifiedConfirm = false;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
      loadBusinessWorkspace(data.session?.user?.id ?? null, data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
      loadBusinessWorkspace(nextSession?.user?.id ?? null, nextSession?.user ?? null);

      if (event === 'SIGNED_IN' && nextSession) {
        if (isSignupConfirmation && !notifiedConfirm) {
          notifiedConfirm = true;
          onNotify('Email berhasil dikonfirmasi! Selamat datang di RWPU.');
        }
        if (window.location.hash || searchParams.has('code')) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [loadBusinessWorkspace, onNotify]);

  // Supabase Realtime subscription
  useEffect(() => {
    if (!supabase || !business.id || !session) {
      setRealtimeConnected(false);
      return;
    }
    const bizId = business.id;

    const channel = supabase
      .channel(`rwpu-live-${bizId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'transactions', filter: `business_id=eq.${bizId}` },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const mapped: Transaction = {
            id: String(row.id),
            date: String(row.tx_date),
            time: String(row.tx_time),
            type: (row.type as Transaction['type']) || 'pemasukan',
            category: (row.category as Transaction['category']) || 'Penjualan',
            description: String(row.description),
            amount: Number(row.amount),
            productId: row.product_id ? String(row.product_id) : undefined,
            qty: row.qty ? Number(row.qty) : undefined,
            source: (row.source as Transaction['source']) || 'manual',
            isPersonalLeak: Boolean(row.is_personal_leak),
          };
          setTransactions((prev) =>
            prev.some((t) => t.id === mapped.id) ? prev : [mapped, ...prev]
          );
          if (mapped.source.startsWith('telegram')) {
            onNotify(
              `Masuk Real-Time dari Telegram: ${mapped.description} (${formatRupiah(mapped.amount)})`
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `business_id=eq.${bizId}` },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const mapped: ChatMessage = {
            id: String(row.id),
            channel: row.channel === 'telegram' ? 'telegram' : 'web',
            sender: (row.sender as ChatMessage['sender']) || 'bot',
            text: String(row.text),
            timestamp: String(row.timestamp_label),
            attachmentType: row.attachment_type
              ? (row.attachment_type as ChatMessage['attachmentType'])
              : undefined,
            strukTitle: row.struk_title ? String(row.struk_title) : undefined,
            parsedSummary: row.parsed_summary ? String(row.parsed_summary) : undefined,
          };
          setMessages((prev) =>
            prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped]
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'stocks', filter: `business_id=eq.${bizId}` },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const s = payload.new as Record<string, unknown>;
            const mapped: StockItem = {
              id: String(s.id),
              slug: String(s.slug),
              name: String(s.name),
              unit: String(s.unit),
              currentStock: Number(s.current_stock),
              dailyUsage: Number(s.daily_usage),
              minThreshold: Number(s.min_threshold),
              unitCost: Number(s.unit_cost),
              lastPriceChangePct: Number(s.last_price_change_pct ?? 0),
            };
            setStocks((prev) => {
              const exists = prev.some((x) => x.id === mapped.id);
              return exists
                ? prev.map((x) => (x.id === mapped.id ? mapped : x))
                : [...prev, mapped];
            });
          }
        }
      )
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [business.id, session, onNotify]);

  const persistParsedResult = async (params: {
    userText: string;
    botReply: string;
    parsedSummary: string;
    items: ParsedApiItem[];
    source: Transaction['source'];
    attachmentType?: 'struk' | 'voice';
    strukTitle?: string;
  }) => {
    const nowDate = getTodayIso();
    const nowTime = getCurrentTimeHm();
    const bizId = business.id;
    if (!bizId) return;

    if (supabase) {
      const { data: msgRows } = await supabase
        .from('chat_messages')
        .insert([
          {
            business_id: bizId,
            channel: 'web',
            sender: 'user',
            text: params.userText,
            timestamp_label: nowTime,
            attachment_type: params.attachmentType ?? null,
            struk_title: params.strukTitle ?? null,
          },
          {
            business_id: bizId,
            channel: 'web',
            sender: 'bot',
            text: params.botReply,
            timestamp_label: nowTime,
            parsed_summary: params.parsedSummary || null,
          },
        ])
        .select();

      if (msgRows) {
        const mappedMsgs: ChatMessage[] = msgRows.map((m: Record<string, unknown>) => ({
          id: String(m.id),
          channel: 'web',
          sender: m.sender as ChatMessage['sender'],
          text: String(m.text),
          timestamp: String(m.timestamp_label),
          attachmentType: m.attachment_type
            ? (m.attachment_type as ChatMessage['attachmentType'])
            : undefined,
          strukTitle: m.struk_title ? String(m.struk_title) : undefined,
          parsedSummary: m.parsed_summary ? String(m.parsed_summary) : undefined,
        }));
        setMessages((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...prev, ...mappedMsgs.filter((m) => !ids.has(m.id))];
        });
      }

      if (params.items.length > 0) {
        const txPayloads = params.items.map((item) => {
          const prod = item.product_slug
            ? products.find((p) => p.slug === item.product_slug || p.id === item.product_slug)
            : undefined;
          return {
            business_id: bizId,
            tx_date: nowDate,
            tx_time: nowTime,
            type: item.type,
            category: item.category,
            description: item.description,
            amount: item.amount,
            product_id: prod?.id ?? null,
            qty: item.qty ?? null,
            source: params.source,
            is_personal_leak: item.is_personal_leak,
          };
        });

        const { data: insertedTxs } = await supabase
          .from('transactions')
          .insert(txPayloads)
          .select();

        if (insertedTxs) {
          const mappedTxs: Transaction[] = insertedTxs.map((t: Record<string, unknown>) => ({
            id: String(t.id),
            date: String(t.tx_date),
            time: String(t.tx_time),
            type: t.type as Transaction['type'],
            category: t.category as Transaction['category'],
            description: String(t.description),
            amount: Number(t.amount),
            productId: t.product_id ? String(t.product_id) : undefined,
            qty: t.qty ? Number(t.qty) : undefined,
            source: t.source as Transaction['source'],
            isPersonalLeak: Boolean(t.is_personal_leak),
          }));
          setTransactions((prev) => {
            const ids = new Set(prev.map((x) => x.id));
            return [...mappedTxs.filter((x) => !ids.has(x.id)), ...prev];
          });
        }

        // Update stocks in Supabase
        for (const item of params.items) {
          const prod = item.product_slug
            ? products.find((p) => p.slug === item.product_slug || p.id === item.product_slug)
            : undefined;
          const targetSlug = prod?.stockSlug || item.stock_slug;
          if (!targetSlug) continue;
          const st = stocks.find((s) => s.slug === targetSlug || s.id === targetSlug);
          if (!st) continue;
          const delta =
            item.type === 'pemasukan'
              ? -(item.qty ?? 1)
              : Number(item.stock_delta || 0);
          if (delta === 0) continue;
          const nextVal = Math.max(0, Number((st.currentStock + delta).toFixed(2)));
          await supabase.from('stocks').update({ current_stock: nextVal }).eq('id', st.id);
        }
      }
      return;
    }

    // Offline local fallback
    const uMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      channel: 'web',
      sender: 'user',
      text: params.userText,
      timestamp: nowTime,
      attachmentType: params.attachmentType,
      strukTitle: params.strukTitle,
    };
    const bMsg: ChatMessage = {
      id: `msg-b-${Date.now() + 1}`,
      channel: 'web',
      sender: 'bot',
      text: params.botReply,
      timestamp: nowTime,
      parsedSummary: params.parsedSummary || undefined,
    };
    setMessages((prev) => [...prev, uMsg, bMsg]);
    if (params.items.length > 0) {
      const localTxs: Transaction[] = params.items.map((it, idx) => ({
        id: `tx-local-${Date.now()}-${idx}`,
        date: nowDate,
        time: nowTime,
        type: it.type,
        category: it.category,
        description: it.description,
        amount: it.amount,
        productId: it.product_slug ?? undefined,
        qty: it.qty ?? undefined,
        source: params.source,
        isPersonalLeak: it.is_personal_leak,
      }));
      setTransactions((prev) => [...localTxs, ...prev]);
    }
  };

  const sendWebChatMessage = async (
    text: string,
    attachmentType?: 'voice'
  ) => {
    setIsAiProcessing(true);
    try {
      const res = await fetch('/api/ai-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          businessName: business.name,
          products: products.map((p) => ({
            slug: p.slug || p.id,
            name: p.name,
            sellingPrice: p.sellingPrice,
            hpp: p.hpp,
            stock_slug: p.stockSlug ?? null,
          })),
          stocks: stocks.map((s) => ({
            slug: s.slug || s.id,
            name: s.name,
            unit: s.unit,
            currentStock: s.currentStock,
          })),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as AiParseApiResponse;
        if (data.ok && Array.isArray(data.transactions)) {
          const items = data.transactions;
          const summary =
            data.parsedSummary ||
            (items.length > 0 ? `${items.length} transaksi tercatat` : '');
          await persistParsedResult({
            userText: text,
            botReply: data.botReply || 'Pesan diterima oleh asisten RWPU.',
            parsedSummary: summary,
            items,
            source: 'web-ai',
            attachmentType,
          });
          if (items.length > 0) {
            onNotify(`${data.usedAi ? 'Gemini AI' : 'Parser'}: ${summary}`);
          } else {
            onNotify('Pesan dibalas (tidak dicatat sebagai transaksi).');
          }
          return;
        }
      }
    } catch {
      // Fallback to local deterministic parser
    } finally {
      setIsAiProcessing(false);
    }

    const fallback = parseWhatsAppMessage(text, products, 'web-ai');
    if (!fallback.transaction) {
      await persistParsedResult({
        userText: text,
        botReply: fallback.botReply,
        parsedSummary: '',
        items: [],
        source: 'web-ai',
        attachmentType,
      });
      onNotify('Tidak dicatat (bukan transaksi / belum ada nominal).');
      return;
    }

    await persistParsedResult({
      userText: text,
      botReply: fallback.botReply,
      parsedSummary: fallback.parsedSummary,
      items: [
        {
          type: fallback.transaction.type,
          category: fallback.transaction.category,
          description: fallback.transaction.description,
          amount: fallback.transaction.amount,
          product_slug: fallback.transaction.productId ?? null,
          qty: fallback.transaction.qty ?? null,
          is_personal_leak: Boolean(fallback.transaction.isPersonalLeak),
          stock_slug: null,
          stock_delta: 0,
        },
      ],
      source: 'web-ai',
      attachmentType,
    });
    onNotify(fallback.parsedSummary);
  };

  const uploadRealReceiptPhoto = async (file: File, caption = '') => {
    setIsAiProcessing(true);
    try {
      const { base64, mimeType } = await compressImageToBase64(file);
      const res = await fetch('/api/ai-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: caption || `Scan foto nota pembelian asli (${file.name})`,
          imageBase64: base64,
          mimeType,
          businessName: business.name,
          products: products.map((p) => ({
            slug: p.slug || p.id,
            name: p.name,
            sellingPrice: p.sellingPrice,
            hpp: p.hpp,
            stock_slug: p.stockSlug ?? null,
          })),
          stocks: stocks.map((s) => ({
            slug: s.slug || s.id,
            name: s.name,
            unit: s.unit,
            currentStock: s.currentStock,
          })),
        }),
      });

      if (!res.ok) throw new Error('Gagal memindai foto nota');
      const data = (await res.json()) as AiParseApiResponse;
      if (!data.transactions || data.transactions.length === 0) {
        throw new Error(data.botReply || 'Nota tidak terbaca atau nominal tidak ditemukan.');
      }

      await persistParsedResult({
        userText: caption || `Mengirim foto nota asli: ${file.name}`,
        botReply: data.botReply || 'Foto nota berhasil dipindai oleh Gemini Vision AI.',
        parsedSummary: data.parsedSummary || 'OCR Nota Asli berhasil',
        items: data.transactions,
        source: 'web-struk',
        attachmentType: 'struk',
        strukTitle: file.name,
      });
      onNotify(`Scan Nota AI berhasil: ${data.parsedSummary}`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal membaca foto nota. Coba foto yang lebih jelas.'
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const sendPresetReceipt = async (receipt: ReceiptPreset) => {
    const linkedStock = stocks.find((s) => s.slug === receipt.stockId || s.id === receipt.stockId);
    await persistParsedResult({
      userText: `Mengirim contoh ${receipt.title} — Total ${formatRupiah(receipt.total)}`,
      botReply: `OCR Nota berhasil! ${receipt.items.length} item dari ${receipt.merchant} senilai ${formatRupiah(receipt.total)} masuk kategori ${receipt.category} & saldo stok diperbarui.`,
      parsedSummary: `PENGELUARAN • ${receipt.category} • ${formatRupiah(receipt.total)}`,
      items: [
        {
          type: 'pengeluaran',
          category: receipt.category,
          description: `${receipt.title} (${receipt.merchant})`,
          amount: receipt.total,
          product_slug: null,
          qty: null,
          is_personal_leak: false,
          stock_slug: linkedStock?.slug ?? null,
          stock_delta: receipt.stockAddAmount ?? 0,
        },
      ],
      source: 'web-struk',
      attachmentType: 'struk',
      strukTitle: `${receipt.title}.jpg`,
    });
    onNotify(`Nota dipindai: ${formatRupiah(receipt.total)}`);
  };

  const updateProductPriceHpp = async (
    productId: string,
    newSellingPrice: number,
    newHpp: number
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, sellingPrice: newSellingPrice, hpp: newHpp } : p
      )
    );
    if (supabase) {
      await supabase
        .from('products')
        .update({ selling_price: newSellingPrice, hpp: newHpp })
        .eq('id', productId);
    }
    onNotify('Perubahan harga & HPP disimpan ke database.');
  };

  const addNewProduct = async (input: {
    name: string;
    category: Product['category'];
    sellingPrice: number;
    hpp: number;
    notes?: string;
  }) => {
    const slug = `prod-${Date.now()}`;
    const bizId = business.id;
    if (!bizId) return;

    if (supabase) {
      const { data, error } = await supabase
        .from('products')
        .insert({
          business_id: bizId,
          slug,
          name: input.name,
          category: input.category,
          selling_price: input.sellingPrice,
          hpp: input.hpp,
          notes: input.notes ?? null,
        })
        .select()
        .single();
      if (error) {
        onNotify(`Gagal menambah produk: ${error.message}`);
        return;
      }
      if (data) {
        setProducts((prev) => [
          ...prev,
          {
            id: String(data.id),
            slug: String(data.slug),
            name: String(data.name),
            category: data.category as Product['category'],
            sellingPrice: Number(data.selling_price),
            hpp: Number(data.hpp),
            notes: data.notes ? String(data.notes) : undefined,
          },
        ]);
      }
    } else {
      setProducts((prev) => [...prev, { id: slug, slug, ...input }]);
    }
    onNotify(`Produk "${input.name}" berhasil ditambahkan.`);
  };

  const restockItem = async (
    stockId: string,
    addQty: number,
    cost: number,
    itemName: string
  ) => {
    const target = stocks.find((s) => s.id === stockId);
    const nextQty = target ? Number((target.currentStock + addQty).toFixed(2)) : addQty;
    const bizId = business.id;
    if (!bizId) return;

    setStocks((prev) =>
      prev.map((s) => (s.id === stockId ? { ...s, currentStock: nextQty } : s))
    );

    if (supabase) {
      await supabase.from('stocks').update({ current_stock: nextQty }).eq('id', stockId);
      const { data } = await supabase
        .from('transactions')
        .insert({
          business_id: bizId,
          tx_date: getTodayIso(),
          tx_time: getCurrentTimeHm(),
          type: 'pengeluaran',
          category: 'Kulakan Komponen',
          description: `Restock ${itemName} (+${addQty})`,
          amount: cost,
          source: 'manual',
          is_personal_leak: false,
        })
        .select()
        .single();

      if (data) {
        setTransactions((prev) => [
          {
            id: String(data.id),
            date: String(data.tx_date),
            time: String(data.tx_time),
            type: 'pengeluaran',
            category: 'Kulakan Komponen',
            description: String(data.description),
            amount: Number(data.amount),
            source: 'manual',
          },
          ...prev,
        ]);
      }
    }
    onNotify(`Restock ${itemName} dicatat (${formatRupiah(cost)}).`);
  };

  const seedSamplePcStoreData = async () => {
    if (!supabase || !business.id || !session?.user?.id) return;
    setIsSeedingData(true);
    const bizId = business.id;

    try {
      await Promise.all([
        supabase.from('transactions').delete().eq('business_id', bizId),
        supabase.from('chat_messages').delete().eq('business_id', bizId),
        supabase.from('products').delete().eq('business_id', bizId),
        supabase.from('stocks').delete().eq('business_id', bizId),
      ]);

      const { error: stkErr } = await supabase.from('stocks').insert(
        INITIAL_STOCKS.map((s) => ({
          business_id: bizId,
          slug: s.id,
          name: s.name,
          unit: s.unit,
          current_stock: s.currentStock,
          daily_usage: s.dailyUsage,
          min_threshold: s.minThreshold,
          unit_cost: s.unitCost,
          last_price_change_pct: s.lastPriceChangePct,
        }))
      );
      if (stkErr) throw stkErr;

      const { data: insertedProds, error: prodErr } = await supabase
        .from('products')
        .insert(
          INITIAL_PRODUCTS.map((p) => ({
            business_id: bizId,
            slug: p.id,
            name: p.name,
            category: p.category,
            selling_price: p.sellingPrice,
            hpp: p.hpp,
            stock_slug: p.stockItemId ?? null,
            notes: p.notes ?? null,
          }))
        )
        .select('id, slug');
      if (prodErr) throw prodErr;

      const prodIdBySlug = new Map<string, string>();
      for (const row of insertedProds ?? []) {
        prodIdBySlug.set(String(row.slug), String(row.id));
      }

      const sampleTxs = createInitialTransactions();
      const { error: txErr } = await supabase.from('transactions').insert(
        sampleTxs.map((tx) => ({
          business_id: bizId,
          tx_date: tx.date,
          tx_time: tx.time,
          type: tx.type,
          category: tx.category,
          description: tx.description,
          amount: tx.amount,
          product_id: tx.productId ? prodIdBySlug.get(tx.productId) ?? null : null,
          qty: tx.qty ?? null,
          source: tx.source,
          is_personal_leak: Boolean(tx.isPersonalLeak),
        }))
      );
      if (txErr) throw txErr;

      const { error: msgErr } = await supabase.from('chat_messages').insert(
        INITIAL_CHAT_MESSAGES.map((m) => ({
          business_id: bizId,
          channel: m.channel ?? 'web',
          sender: m.sender,
          text: m.text,
          timestamp_label: m.timestamp,
          parsed_summary: m.parsedSummary ?? null,
        }))
      );
      if (msgErr) throw msgErr;

      await loadBusinessWorkspace(session.user.id, session.user);
      onNotify('Contoh data Toko PC & Laptop 14 hari berhasil dimuat!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memuat contoh data toko.');
    } finally {
      setIsSeedingData(false);
    }
  };

  const clearBusinessData = async () => {
    if (!supabase || !business.id || !session?.user?.id) return;
    setIsSeedingData(true);
    const bizId = business.id;

    try {
      await Promise.all([
        supabase.from('transactions').delete().eq('business_id', bizId),
        supabase.from('chat_messages').delete().eq('business_id', bizId),
        supabase.from('products').delete().eq('business_id', bizId),
        supabase.from('stocks').delete().eq('business_id', bizId),
      ]);

      await supabase.from('chat_messages').insert({
        business_id: bizId,
        channel: 'web',
        sender: 'bot',
        text: buildWelcomeMessage(business.ownerName, business.name, business.linkCode || ''),
        timestamp_label: getCurrentTimeHm(),
      });

      await loadBusinessWorkspace(session.user.id, session.user);
      onNotify('Semua data usaha berhasil dikosongkan.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengosongkan data usaha.');
    } finally {
      setIsSeedingData(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase belum terkonfigurasi');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    onNotify('Berhasil masuk ke akun RWPU.');
  };

  const signUpWithBusiness = async (params: {
    email: string;
    password: string;
    businessName: string;
    ownerName: string;
    category: string;
    city: string;
  }) => {
    if (!supabase) throw new Error('Supabase belum terkonfigurasi');
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          business_name: params.businessName,
          owner_name: params.ownerName,
          category: params.category,
          city: params.city,
        },
      },
    });
    if (error) throw error;

    if (!data.session || !data.user) {
      return { needsEmailConfirmation: true };
    }

    await ensureUserBusiness(data.user, {
      businessName: params.businessName,
      ownerName: params.ownerName,
      category: params.category,
      city: params.city,
    });

    await loadBusinessWorkspace(data.user.id, data.user);
    onNotify(`Toko "${params.businessName}" berhasil dibuat! Mulai catat dari nol.`);
    return { needsEmailConfirmation: false };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onNotify('Anda telah keluar dari akun RWPU.');
  };

  return {
    session,
    authReady,
    business,
    products,
    stocks,
    transactions,
    messages,
    loadingCloud,
    realtimeConnected,
    isAiProcessing,
    isSeedingData,
    sendWebChatMessage,
    uploadRealReceiptPhoto,
    sendPresetReceipt,
    updateProductPriceHpp,
    addNewProduct,
    restockItem,
    seedSamplePcStoreData,
    clearBusinessData,
    signInWithEmail,
    signUpWithBusiness,
    signOut,
  };
}
