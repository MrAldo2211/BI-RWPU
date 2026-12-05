export async function GET(): Promise<Response> {
  const supabase = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
      (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  );
  const gemini = Boolean(process.env.GEMINI_API_KEY);
  const telegram = Boolean(process.env.TELEGRAM_BOT_TOKEN);
  const whatsapp = Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );

  return Response.json({
    ok: true,
    supabase,
    gemini,
    telegram,
    whatsapp,
    telegramBotUsername: process.env.VITE_TELEGRAM_BOT_USERNAME || 'ronggowarsito_bot',
    whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'rwpu_verify_2026',
    timestamp: new Date().toISOString(),
  });
}
