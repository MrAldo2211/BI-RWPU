import { parseWithGemini } from './_lib/gemini.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      text?: string;
      imageBase64?: string;
      mimeType?: string;
      products?: {
        slug: string;
        name: string;
        sellingPrice?: number;
        selling_price?: number;
        hpp: number;
        stock_slug?: string | null;
      }[];
      stocks?: { slug: string; name: string; unit: string; currentStock?: number }[];
      businessName?: string;
    };

    const result = await parseWithGemini({
      text: body.text,
      imageBase64: body.imageBase64,
      mimeType: body.mimeType,
      products: body.products,
      stocks: body.stocks,
      businessName: body.businessName,
    });

    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error('api/ai-parse error:', error);
    return Response.json(
      { ok: false, error: 'Gagal memproses pesan transaksi.' },
      { status: 500 }
    );
  }
}
