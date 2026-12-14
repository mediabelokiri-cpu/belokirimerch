import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseServiceRoleEnv } from "@/config/env";

/**
 * Trusted server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import this module into Client Components or expose keys to the browser.
 */
export function createSupabaseAdminClient() {
  const { url, serviceRoleKey } = requireSupabaseServiceRoleEnv();

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
