import { parseWithGemini } from './_lib/gemini.js';
import { callSupabaseRpc, getWebhookSecret } from './_lib/supabaseRpc.js';

interface WhatsAppWebhookPayload {
  entry?: {
    changes?: {
      value?: {
        contacts?: { profile?: { name?: string }; wa_id?: string }[];
        messages?: {
          from: string;
          id: string;
          type: string;
          text?: { body?: string };
          image?: { id: string; mime_type?: string; caption?: string };
        }[];
      };
    }[];
  }[];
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
  laba_14d: number;
  personal_14d: number;
  critical_stocks: number;
}

function formatRp(val: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(Math.round(val))}`;
}

async function sendWhatsAppReply(to: string, body: string): Promise<void> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return;

  await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body },
    }),
  });
}

async function fetchWhatsAppMediaBase64(mediaId: string): Promise<{ base64: string; mimeType: string } | null> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) return null;

  const metaRes = await fetch(`https://graph.facebook.com/v21.0/${mediaId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!metaRes.ok) return null;

  const metaJson = (await metaRes.json()) as { url?: string; mime_type?: string };
  if (!metaJson.url) return null;

  const mediaRes = await fetch(metaJson.url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!mediaRes.ok) return null;

  const buf = await mediaRes.arrayBuffer();
  return {
    base64: Buffer.from(buf).toString('base64'),
    mimeType: metaJson.mime_type || 'image/jpeg',
  };
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || 'rwpu_verify_2026';

  if (mode === 'subscribe' && challenge) {
    if (token === expectedToken) {
      return new Response(challenge, { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }

  return Response.json({
    ok: true,
    channel: 'whatsapp',
    configured: Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
    verifyTokenConfigured: Boolean(expectedToken),
  });
}

export async function POST(request: Request): Promise<Response> {
  const secret = getWebhookSecret();
  if (!secret) {
    return Response.json({ ok: true, skipped: 'Missing webhook secret' });
  }

  try {
    const payload = (await request.json()) as WhatsAppWebhookPayload;
    const value = payload.entry?.[0]?.changes?.[0]?.value;
    const msg = value?.messages?.[0];
    if (!msg) {
      return Response.json({ ok: true });
    }

    const fromPhone = msg.from;
    const senderName = value?.contacts?.[0]?.profile?.name || 'Pemilik UMKM';
    const text = (msg.text?.body || msg.image?.caption || '').trim();

    if (text.toLowerCase().startsWith('/link')) {
      const code = text.split(/\s+/)[1] || '';
      if (!code) {
        await sendWhatsAppReply(
          fromPhone,
          'Format salah. Ketik: /link RWPU-DEMO (ganti dengan kode usaha di aplikasi web Ronggo Warsito Pranoto Utomo).'
        );
        return Response.json({ ok: true });
      }
      const linked = await callSupabaseRpc<{ ok: boolean; business_name?: string; error?: string }>(
        'bot_link_business',
        {
          p_secret: secret,
          p_channel: 'whatsapp',
          p_external_id: fromPhone,
          p_link_code: code,
          p_display_name: senderName,
        }
      );

      await sendWhatsAppReply(
        fromPhone,
        linked.ok
          ? `Berhasil terhubung ke ${linked.business_name}! Semua transaksi & foto struk dari WhatsApp ini otomatis masuk ke dashboard Ronggo Warsito Pranoto Utomo (RWPU).`
          : `Gagal: ${linked.error || 'Kode usaha tidak ditemukan.'}`
      );
      return Response.json({ ok: true });
    }

    if (text.toLowerCase() === '/ringkasan' || text.toLowerCase() === '/laba') {
      const sum = await callSupabaseRpc<DailySummaryResponse>('bot_get_daily_summary', {
        p_secret: secret,
        p_channel: 'whatsapp',
        p_external_id: fromPhone,
      });

      await sendWhatsAppReply(
        fromPhone,
        `*Ringkasan ${sum.business_name}*\n` +
          `• Omzet Hari Ini: ${formatRp(sum.omzet_today)}\n` +
          `• Laba Bersih Hari Ini: ${formatRp(sum.laba_today)}\n` +
          `• Laba 14 Hari: ${formatRp(sum.laba_14d)}\n` +
          `• Kas Pribadi Tercampur: ${formatRp(sum.personal_14d)}\n` +
          `• Stok Kritis: ${sum.critical_stocks} bahan`
      );
      return Response.json({ ok: true });
    }

    const ctx = await callSupabaseRpc<BotContextResponse>('bot_get_business_context', {
      p_secret: secret,
      p_channel: 'whatsapp',
      p_external_id: fromPhone,
    });

    let imageBase64: string | undefined;
    let mimeType: string | undefined;
    let attachmentType: string | null = null;
    let strukTitle: string | null = null;

    if (msg.type === 'image' && msg.image?.id) {
      const media = await fetchWhatsAppMediaBase64(msg.image.id);
      if (media) {
        imageBase64 = media.base64;
        mimeType = media.mimeType;
        attachmentType = 'struk';
        strukTitle = 'Foto Struk WhatsApp.jpg';
      }
    }

    if (!text && !imageBase64) {
      await sendWhatsAppReply(
        fromPhone,
        'Halo! Kirim catatan transaksi (contoh: "Jual 10 kopi susu 180rb") atau foto struk belanja ke bot Ronggo Warsito Pranoto Utomo (RWPU) ini.'
      );
      return Response.json({ ok: true });
    }

    const parsed = await parseWithGemini({
      text: text || 'Scan foto struk belanja dari WhatsApp',
      imageBase64,
      mimeType,
      products: ctx.products,
      stocks: ctx.stocks,
      businessName: ctx.business_name,
    });

    if (parsed.transactions.length > 0) {
      await callSupabaseRpc('bot_ingest_message', {
        p_secret: secret,
        p_channel: 'whatsapp',
        p_external_id: fromPhone,
        p_user_text: text || 'Mengirim foto struk belanja via WhatsApp',
        p_bot_reply: parsed.botReply,
        p_parsed_summary: parsed.parsedSummary,
        p_attachment_type: attachmentType,
        p_struk_title: strukTitle,
        p_transactions: parsed.transactions,
      });

      await sendWhatsAppReply(
        fromPhone,
        `*[${ctx.business_name}]*\n${parsed.botReply}\n_${parsed.parsedSummary}_`
      );
    } else {
      await sendWhatsAppReply(fromPhone, parsed.botReply);
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('webhook-whatsapp error:', error);
    return Response.json({ ok: true });
  }
}
