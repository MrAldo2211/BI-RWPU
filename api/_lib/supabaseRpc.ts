export async function callSupabaseRpc<T>(
  fnName: string,
  args: Record<string, unknown>
): Promise<T> {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Supabase env vars missing');
  }

  const res = await fetch(`${url}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(args),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase RPC ${fnName} failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as T;
}

export function getWebhookSecret(): string {
  return process.env.RWPU_WEBHOOK_SECRET || process.env.LABAKU_WEBHOOK_SECRET || '';
}
