import { describe, expect, it } from "vitest";
import { readOnlineAuthConfig, ONLINE_AUTH_TAGLINE } from "./onlineAuthConfig";
const env = { VITE_ANS_SUPABASE_URL: "https://example.supabase.co", VITE_ANS_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example" };
describe("online auth configuration", () => {
  it("preserves local mode without configuration", () => expect(readOnlineAuthConfig({})).toBeNull());
  it("accepts public configuration", () => expect(readOnlineAuthConfig(env)).toEqual({url: env.VITE_ANS_SUPABASE_URL, publishableKey: env.VITE_ANS_SUPABASE_PUBLISHABLE_KEY}));
  it("rejects privileged keys", () => expect(readOnlineAuthConfig({...env,VITE_ANS_SUPABASE_PUBLISHABLE_KEY:"sb_secret_example"})).toBeNull());
  it("rejects unsafe URLs", () => {
    for (const url of ["http://example.supabase.co","https://example.supabase.co.evil.invalid","https://example.supabase.co/path"]) expect(readOnlineAuthConfig({...env,VITE_ANS_SUPABASE_URL:url})).toBeNull();
  });
  it("uses the approved tagline", () => expect(ONLINE_AUTH_TAGLINE).toBe("A kaland itt kezdődik"));
});
