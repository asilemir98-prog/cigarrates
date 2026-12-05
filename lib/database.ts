import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function env(name: string): string | undefined {
  const v = (process.env as Record<string, string | undefined>)[name];
  return v && v.length > 0 ? v : undefined;
}

const url = env('EXPO_PUBLIC_SUPABASE_URL') ?? env('SUPABASE_URL');
const anonKey =
  env('EXPO_PUBLIC_SUPABASE_ANON_KEY') ?? env('SUPABASE_ANON_KEY');

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export async function trySelect<T>(
  run: (client: SupabaseClient) => PromiseLike<any>,
): Promise<{ data: T[] | null; failed: boolean }> {
  if (!supabase) return { data: null, failed: true };
  try {
    const res = await run(supabase);
    if (res?.error) return { data: null, failed: true };
    return { data: (res?.data ?? null) as T[] | null, failed: false };
  } catch {
    return { data: null, failed: true };
  }
}

export async function tryWrite(
  run: (client: SupabaseClient) => PromiseLike<any>,
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const res = await run(supabase);
    return !res?.error;
  } catch {
    return false;
  }
}
