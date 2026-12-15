import { parseWithGemini } from './_lib/gemini.js';
import { callSupabaseRpc, getWebhookSecret } from './_lib/supabaseRpc.js';

interface TelegramPhoto {
  file_id: string;
  file_size?: number;
}

interface TelegramUpdate {
  message?: {
    message_id: number;
    chat: { id: number | string; first_name?: string; username?: string };
    from?: { first_name?: string; username?: string };
    text?: string;
    caption?: string;
    photo?: TelegramPhoto[];
  };
}

interface BotContextResponse {
  business_id: string;
  business_name: string;
  owner_name: string;
  link_code: string;
  is_demo: boolean;
  products: { slug: string; name: string; selling_price: number; hpp: number; stock_slug: string | null }[];
  stocks: { slug: string; name: string; unit: string; current_stock: number; daily_usage: number }[];
}

interface DailySummaryResponse {
  business_name: string;
  omzet_today: number;
  expense_today: number;
  laba_today: number;
  omzet_14d: number;
  expense_14d: number;
  laba_14d: number;
  personal_14d: number;
  critical_stocks: number;
}

function formatRp(val: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(Math.round(val))}`;
}

async function sendTelegramReply(token: string, chatId: string | number, text: string): Promise<void> {
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
    }),
  });
}

async function fetchTelegramPhotoBase64(token: string, fileId: string): Promise<{ base64: string; mimeType: string } | null> {
  const fileInfoRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`);
  if (!fileInfoRes.ok) return null;

  const fileInfo = (await fileInfoRes.json()) as { ok: boolean; result?: { file_path?: string } };
  const filePath = fileInfo.result?.file_path;
  if (!filePath) return null;

  const fileRes = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`);
  if (!fileRes.ok) return null;

  const arrayBuffer = await fileRes.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  const mimeType = filePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return { base64, mimeType };
}

export async function GET(): Promise<Response> {
  return Response.json({
    ok: true,
    channel: 'telegram',
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
}

export async function POST(request: Request): Promise<Response> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = getWebhookSecret();

  if (!token || !secret) {
    return Response.json({ ok: true, skipped: 'Missing bot config' });
  }

  try {
    const update = (await request.json()) as TelegramUpdate;
    const msg = update.message;
    if (!msg) {
      return Response.json({ ok: true });
    }

    const chatId = String(msg.chat.id);
    const displayName =
      msg.from?.first_name || msg.chat.first_name || msg.from?.username || 'Pemilik UMKM';
    const text = (msg.text || msg.caption || '').trim();

    // 1. /start
    if (text === '/start' || text.startsWith('/start ')) {
      const ctx = await callSupabaseRpc<BotContextResponse>('bot_get_business_context', {
        p_secret: secret,
        p_channel: 'telegram',
        p_external_id: chatId,
      });

      await sendTelegramReply(
        token,
        chatId,
        `Halo <b>${displayName}</b>! 👋 Selamat datang di <b>Ronggo Warsito Pranoto Utomo (RWPU)</b>.\n\n` +
          `Saat ini chat Anda terhubung ke toko: <b>${ctx.business_name}</b> (Kode: <code>${ctx.link_code}</code>)\n\n` +
          `<b>Cara pakai (langsung ketik atau kirim foto nota asli):</b>\n` +
          `• <code>Jual SSD NVMe 1TB 3,3jt</code>\n` +
          `• <code>Kulakan RAM DDR4 16GB 2pcs 3,6jt &amp; bayar wifi 250rb</code>\n` +
          `• <code>Ambil kas buat bensin pribadi 50rb</code>\n` +
          `• Kirim <b>foto nota pembelian komponen PC/laptop asli</b> untuk OCR otomatis\n\n` +
          `<b>Perintah cepat:</b>\n` +
          `/ringkasan — Cek omzet &amp; laba hari ini\n` +
          `/link KODE — Hubungkan ke akun toko Anda di rwpu-bi.vercel.app`
      );
      return Response.json({ ok: true });
    }

    // 2. /link <CODE>
    if (text.toLowerCase().startsWith('/link')) {
      const code = text.split(/\s+/)[1] || '';
      if (!code) {
        await sendTelegramReply(
          token,
          chatId,
          'Format salah. Ketik: <code>/link KODE_USAHA</code> (salin kode toko dari halaman web https://rwpu-bi.vercel.app setelah login).'
        );
        return Response.json({ ok: true });
      }

      const linked = await callSupabaseRpc<{ ok: boolean; business_name?: string; error?: string }>(
        'bot_link_business',
        {
          p_secret: secret,
          p_channel: 'telegram',
          p_external_id: chatId,
          p_link_code: code,
          p_display_name: displayName,
        }
      );

      if (linked.ok) {
        await sendTelegramReply(
          token,
          chatId,
          `✅ Berhasil terhubung ke usaha <b>${linked.business_name}</b>!\nSemua transaksi &amp; foto struk yang Anda kirim dari sini akan muncul real-time di dashboard web.`
        );
      } else {
        await sendTelegramReply(token, chatId, `❌ ${linked.error || 'Kode usaha tidak ditemukan.'}`);
      }
      return Response.json({ ok: true });
    }

    // 3. /ringkasan or /laba
    if (text.toLowerCase() === '/ringkasan' || text.toLowerCase() === '/laba') {
      const sum = await callSupabaseRpc<DailySummaryResponse>('bot_get_daily_summary', {
        p_secret: secret,
        p_channel: 'telegram',
        p_external_id: chatId,
      });

      await sendTelegramReply(
        token,
        chatId,
        `📊 <b>Ringkasan ${sum.business_name}</b>\n\n` +
          `<b>Hari Ini:</b>\n` +
          `• Omzet: ${formatRp(sum.omzet_today)}\n` +
          `• Pengeluaran Usaha: ${formatRp(sum.expense_today)}\n` +
          `• Laba Bersih: <b>${formatRp(sum.laba_today)}</b>\n\n` +
          `<b>14 Hari Terakhir:</b>\n` +
          `• Omzet: ${formatRp(sum.omzet_14d)}\n` +
          `• Laba Usaha: <b>${formatRp(sum.laba_14d)}</b>\n` +
          `• Kas Pribadi Tercampur: ${formatRp(sum.personal_14d)}\n` +
          `• Stok Kritis: ${sum.critical_stocks} item komponen`
      );
      return Response.json({ ok: true });
    }

    // 4. Text or Photo Receipt -> Gemini AI + Supabase Realtime
    const ctx = await callSupabaseRpc<BotContextResponse>('bot_get_business_context', {
      p_secret: secret,
      p_channel: 'telegram',
      p_external_id: chatId,
    });

    let imageBase64: string | undefined;
    let mimeType: string | undefined;
    let attachmentType: string | null = null;
    let strukTitle: string | null = null;

    if (msg.photo && msg.photo.length > 0) {
      const largest = msg.photo[msg.photo.length - 1];
      const photoData = await fetchTelegramPhotoBase64(token, largest.file_id);
      if (photoData) {
        imageBase64 = photoData.base64;
        mimeType = photoData.mimeType;
        attachmentType = 'struk';
        strukTitle = 'Foto Struk Telegram.jpg';
      }
    }

    if (!text && !imageBase64) {
      await sendTelegramReply(
        token,
        chatId,
        'Silakan kirim pesan transaksi (contoh: <code>Jual SSD NVMe 1TB 3,3jt</code>) atau kirim foto nota pembelian komponen PC/laptop.'
      );
      return Response.json({ ok: true });
    }

    const parsed = await parseWithGemini({
      text: text || 'Scan foto struk belanja dari Telegram',
      imageBase64,
      mimeType,
      products: ctx.products,
      stocks: ctx.stocks,
      businessName: ctx.business_name,
    });

    if (parsed.transactions.length > 0) {
      await callSupabaseRpc('bot_ingest_message', {
        p_secret: secret,
        p_channel: 'telegram',
        p_external_id: chatId,
        p_user_text: text || 'Mengirim foto struk belanja via Telegram',
        p_bot_reply: parsed.botReply,
        p_parsed_summary: parsed.parsedSummary,
        p_attachment_type: attachmentType,
        p_struk_title: strukTitle,
        p_transactions: parsed.transactions,
      });

      await sendTelegramReply(
        token,
        chatId,
        `✅ <b>${ctx.business_name}</b>\n${parsed.botReply}\n\n<i>${parsed.parsedSummary}</i>`
      );
    } else {
      await sendTelegramReply(token, chatId, parsed.botReply);
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('webhook-telegram error:', error);
    return Response.json({ ok: true });
  }
}
