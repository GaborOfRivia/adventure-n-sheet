// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnlineAuthClient } from "./onlineAuthClient";
afterEach(() => vi.unstubAllEnvs());
describe("browser auth client", () => {
  it("does not initialize without public configuration", () => {
    vi.stubEnv("VITE_ANS_SUPABASE_URL", "");
    vi.stubEnv("VITE_ANS_SUPABASE_PUBLISHABLE_KEY", "");
    expect(getOnlineAuthClient()).toBeNull();
  });
  it("rejects privileged keys before initializing", () => {
    vi.stubEnv("VITE_ANS_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_ANS_SUPABASE_PUBLISHABLE_KEY", "sb_secret_example");
    expect(getOnlineAuthClient()).toBeNull();
  });
});
