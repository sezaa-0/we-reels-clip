import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "./env";

/**
 * Service-role Supabase client for trusted server jobs (cron, webhooks).
 * Bypasses RLS — never expose this client or key to the browser.
 */
export function createServiceClient() {
  const { url } = getSupabaseEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY for server admin client.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
