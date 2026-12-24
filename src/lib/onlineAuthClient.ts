import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readOnlineAuthConfig } from "./onlineAuthConfig";

let client: SupabaseClient | null = null;

/** Browser-only singleton. Local mode and server rendering never create a session. */
export function getOnlineAuthClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  const config = readOnlineAuthConfig(import.meta.env);
  if (!config) return null;
  client ??= createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
  return client;
}
