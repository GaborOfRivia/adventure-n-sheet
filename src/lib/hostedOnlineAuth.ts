import { readOnlineAuthConfig, type OnlineAuthConfig } from "./onlineAuthConfig";

// Browser-publishable project identifier and key, not a secret or service-role key.
// Keep explicit VITE_ANS_SUPABASE_* values as the override for custom deployments.
const hostedProject = {
  VITE_ANS_SUPABASE_URL: "https://dshqeryihrxjivualjjd.supabase.co",
  VITE_ANS_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_Q-O78LBradjLpck2uXeJNg_S1D2cTzh",
};
const hostedNames = new Set([
  "adventurensheet.lovable.app",
  "id-preview--ea1e6cd3-f23d-4466-9ee7-3ef92d163f58.lovable.app",
]);

export function resolveHostedOnlineAuth(env: Record<string, unknown>, hostname: string): OnlineAuthConfig | null {
  // A partial, invalid, or privileged override must fail closed instead of silently
  // connecting to a different project, and local/test builds must not reach production.
  if (env["VITE_ANS_SUPABASE_URL"] !== undefined || env["VITE_ANS_SUPABASE_PUBLISHABLE_KEY"] !== undefined)
    return readOnlineAuthConfig(env);
  return hostedNames.has(hostname) ? readOnlineAuthConfig(hostedProject) : null;
}
