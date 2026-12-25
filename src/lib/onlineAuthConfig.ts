export const ONLINE_AUTH_TAGLINE = "A kaland itt kezdődik";
export type OnlineAuthConfig = { url: string; publishableKey: string };
/** Browser configuration only. Never accept privileged credentials. */
export function readOnlineAuthConfig(env: Record<string, unknown>): OnlineAuthConfig | null {
  const url = env.VITE_ANS_SUPABASE_URL;
  const key = env.VITE_ANS_SUPABASE_PUBLISHABLE_KEY;
  if (typeof url !== "string" || typeof key !== "string" || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".supabase.co") || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== "/") return null;
    return { url: parsed.origin, publishableKey: key };
  } catch { return null; }
}
