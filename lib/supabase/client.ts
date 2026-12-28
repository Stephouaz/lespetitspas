import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "./env";

// Client Supabase pour les composants navigateur ("use client").
// Uniquement pour des lectures protégées par les règles RLS (AGENTS.md, section 9).
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
