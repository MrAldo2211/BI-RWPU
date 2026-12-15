import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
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

export const DEMO_BUSINESS_UUID = '00000000-0000-4000-8000-000000000001';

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

export function useRwpuStore(onNotify: (msg: string) => void) {
  const [session, setSession] = useState<Session | null>(null);
  const [business, setBusiness] = useState<BusinessProfile>({
    ...BUSINESS_PROFILE,
    id: DEMO_BUSINESS_UUID,
    linkCode: 'RWPU-DEMO',
    isDemo: true,
  });
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [stocks, setStocks] = useState<StockItem[]>(INITIAL_STOCKS);
  const [transactions, setTransactions] = useState<Transaction[]>(createInitialTransactions);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [loadingCloud, setLoadingCloud] = useState<boolean>(isSupabaseConfigured);
  const [realtimeConnected, setRealtimeConnected] = useState<boolean>(false);
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);

  const loadBusinessWorkspace = useCallback(async (targetUserId?: string | null) => {
    if (!supabase) {
      setLoadingCloud(false);
      return;
    }

    setLoadingCloud(true);
    try {
      let bizRow: Record<string, unknown> | null = null;

      if (targetUserId) {
        const { data } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', targetUserId)
          .limit(1)
          .maybeSingle();
        if (data) bizRow = data as Record<string, unknown>;
      }

      if (!bizRow) {
        const { data } = await supabase
          .from('businesses')
          .select('*')
          .eq('id', DEMO_BUSINESS_UUID)
          .maybeSingle();
        if (data) bizRow = data as Record<string, unknown>;
      }

      if (!bizRow) {
        setLoadingCloud(false);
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
        whatsappNumber: String(bizRow.whatsapp_number ?? ''),
        plan: String(bizRow.plan ?? 'Paket Juragan (Rp29.000/bln)'),
        linkCode: String(bizRow.link_code ?? 'RWPU-DEMO'),
        isDemo: Boolean(bizRow.is_demo),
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

      if (prodRes.data) {
        setProducts(
          prodRes.data.map((p: Record<string, unknown>) => ({
            id: String(p.id),
            slug: String(p.slug),
            name: String(p.name),
            category: (p.category as Product['category']) || 'Makanan',
            sellingPrice: Number(p.selling_price),
            hpp: Number(p.hpp),
            stockSlug: p.stock_slug ? String(p.stock_slug) : undefined,
            notes: p.notes ? String(p.notes) : undefined,
          }))
        );
      }

      if (stockRes.data) {
        setStocks(
          stockRes.data.map((s: Record<string, unknown>) => ({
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
      }

      if (txRes.data) {
        setTransactions(
          txRes.data.map((t: Record<string, unknown>) => ({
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
      }

      if (msgRes.data) {
        setMessages(
          msgRes.data.map((m: Record<string, unknown>) => ({
            id: String(m.id),
            channel: (m.channel as ChatMessage['channel']) || 'web',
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
      }
    } catch (err) {
      console.error('loadBusinessWorkspace error:', err);
    } finally {
      setLoadingCloud(false);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    if (!supabase) {
      setLoadingCloud(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      loadBusinessWorkspace(data.session?.user?.id ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadBusinessWorkspace(nextSession?.user?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, [loadBusinessWorkspace]);

  // Supabase Realtime subscription
  useEffect(() => {
    if (!supabase || !business.id) return;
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
          if (mapped.source.startsWith('telegram') || mapped.source.startsWith('whatsapp')) {
            onNotify(
              `Masuk Real-Time dari ${mapped.source.startsWith('telegram') ? 'Telegram' : 'WhatsApp'}: ${mapped.description} (${formatRupiah(mapped.amount)})`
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
            channel: (row.channel as ChatMessage['channel']) || 'web',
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
  }, [business.id, onNotify]);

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
    const bizId = business.id || DEMO_BUSINESS_UUID;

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
              ? -((item.qty ?? 1) * 0.08)
              : Number(item.stock_delta || 0);
          if (delta === 0) continue;
          const nextVal = Math.max(0.1, Number((st.currentStock + delta).toFixed(2)));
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
    source: 'whatsapp-text' | 'whatsapp-voice' | 'web-ai' = 'web-ai'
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
            source: source === 'whatsapp-voice' ? 'whatsapp-voice' : 'web-ai',
            attachmentType: source === 'whatsapp-voice' ? 'voice' : undefined,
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

    const fallback = parseWhatsAppMessage(
      text,
      products,
      source === 'whatsapp-voice' ? 'whatsapp-voice' : 'whatsapp-text'
    );
    if (!fallback.transaction) {
      await persistParsedResult({
        userText: text,
        botReply: fallback.botReply,
        parsedSummary: '',
        items: [],
        source: 'web-ai',
        attachmentType: source === 'whatsapp-voice' ? 'voice' : undefined,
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
      attachmentType: source === 'whatsapp-voice' ? 'voice' : undefined,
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
          text: caption || `Scan foto struk belanja (${file.name})`,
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

      if (!res.ok) throw new Error('Gagal memindai foto struk');
      const data = (await res.json()) as AiParseApiResponse;
      if (!data.transactions || data.transactions.length === 0) {
        throw new Error('Struk tidak terbaca');
      }

      await persistParsedResult({
        userText: caption || `Mengirim foto struk asli: ${file.name}`,
        botReply: data.botReply || 'Foto struk berhasil dipindai oleh Gemini Vision AI.',
        parsedSummary: data.parsedSummary || 'OCR Struk Asli berhasil',
        items: data.transactions,
        source: 'web-struk',
        attachmentType: 'struk',
        strukTitle: file.name,
      });
      onNotify(`Scan Struk AI berhasil: ${data.parsedSummary}`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal membaca foto struk. Coba foto yang lebih jelas.'
      );
    } finally {
      setIsAiProcessing(false);
    }
  };

  const sendPresetReceipt = async (receipt: ReceiptPreset) => {
    const linkedStock = stocks.find((s) => s.slug === receipt.stockId || s.id === receipt.stockId);
    await persistParsedResult({
      userText: `Mengirim foto ${receipt.title} — Total ${formatRupiah(receipt.total)}`,
      botReply: `OCR Struk berhasil! ${receipt.items.length} item dari ${receipt.merchant} senilai ${formatRupiah(receipt.total)} masuk kategori ${receipt.category} & saldo stok diperbarui.`,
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
      source: 'whatsapp-struk',
      attachmentType: 'struk',
      strukTitle: `${receipt.title}.jpg`,
    });
    onNotify(`Foto struk dipindai: ${formatRupiah(receipt.total)}`);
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
    const bizId = business.id || DEMO_BUSINESS_UUID;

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
      setProducts((prev) => [
        ...prev,
        { id: slug, slug, ...input },
      ]);
    }
    onNotify(`Menu "${input.name}" berhasil ditambahkan.`);
  };

  const restockItem = async (
    stockId: string,
    addQty: number,
    cost: number,
    itemName: string
  ) => {
    const target = stocks.find((s) => s.id === stockId);
    const nextQty = target ? Number((target.currentStock + addQty).toFixed(2)) : addQty;
    const bizId = business.id || DEMO_BUSINESS_UUID;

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
          category: 'Bahan Baku',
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
            category: 'Bahan Baku',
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

  const resetDemoData = async () => {
    if (supabase && business.isDemo) {
      setLoadingCloud(true);
      await supabase.rpc('seed_demo_business');
      await loadBusinessWorkspace(null);
      onNotify('Data simulasi cloud direset ke kondisi awal demo.');
      return;
    }
    setTransactions(createInitialTransactions());
    setProducts(INITIAL_PRODUCTS);
    setStocks(INITIAL_STOCKS);
    setMessages(INITIAL_CHAT_MESSAGES);
    onNotify('Data simulasi lokal direset.');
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
    });
    if (error) throw error;

    if (!data.session) {
      return { needsEmailConfirmation: true };
    }

    const { error: rpcErr } = await supabase.rpc('create_user_business', {
      p_name: params.businessName,
      p_owner_name: params.ownerName,
      p_category: params.category,
      p_city: params.city,
    });
    if (rpcErr) throw rpcErr;

    await loadBusinessWorkspace(data.user?.id ?? null);
    onNotify(`Usaha "${params.businessName}" berhasil dibuat!`);
    return { needsEmailConfirmation: false };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onNotify('Anda keluar ke Mode Demo Simulasi.');
  };

  return {
    session,
    business,
    products,
    stocks,
    transactions,
    messages,
    loadingCloud,
    realtimeConnected,
    isAiProcessing,
    sendWebChatMessage,
    uploadRealReceiptPhoto,
    sendPresetReceipt,
    updateProductPriceHpp,
    addNewProduct,
    restockItem,
    resetDemoData,
    signInWithEmail,
    signUpWithBusiness,
    signOut,
  };
}
