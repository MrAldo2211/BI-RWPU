import { askBiAdvisorWithGemini } from './_lib/gemini.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      question: string;
      businessName: string;
      kpis: unknown;
      products: unknown;
      stocks: unknown;
      insights: unknown;
    };

    if (!body.question?.trim()) {
      return Response.json(
        { ok: false, error: 'Pertanyaan tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const result = await askBiAdvisorWithGemini(body);
    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error('api/ai-advisor error:', error);
    return Response.json(
      { ok: false, error: 'Gagal menghubungi Asisten BI.' },
      { status: 500 }
    );
  }
}
