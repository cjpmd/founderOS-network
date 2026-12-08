import "server-only";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { supabaseConfigured, supabaseEnv } from "./env";

/**
 * Anonymous client for public data (events, published stories). No session,
 * so row-level security only returns what anyone may see. Returns null when
 * Supabase isn't configured, so public pages still render.
 */
export async function createPublicClient(): Promise<SupabaseClient | null> {
  await connection();
  if (!supabaseConfigured()) return null;
  const { url, key } = supabaseEnv();
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
