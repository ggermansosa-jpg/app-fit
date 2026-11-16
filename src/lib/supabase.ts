import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Limpia espacios, comillas y caracteres invisibles que suelen colarse al copiar y pegar las claves
const clean = (v: string | undefined) => (v ?? "").replace(/[^\x21-\x7e]/g, "").replace(/^["']|["']$/g, "");

const URL = clean(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/+$/, "");
const KEY = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function supabaseConfigured() {
  return Boolean(URL && KEY);
}

export function sb(): SupabaseClient {
  if (!client) {
    client = createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}
