import { describe,expect,it } from "vitest";
import { resolveHostedOnlineAuth } from "./hostedOnlineAuth";
const published="adventurensheet.lovable.app";
describe("Adventure'n'Sheet hosted auth configuration",()=>{
  it("uses the public project configuration on the published and known preview hosts",()=>{
    for(const host of [published,"id-preview--ea1e6cd3-f23d-4466-9ee7-3ef92d163f58.lovable.app"]){
      const config=resolveHostedOnlineAuth({},host);
      expect(config?.url).toBe("https://dshqeryihrxjivualjjd.supabase.co");
      expect(config?.publishableKey).toMatch(/^sb_publishable_/);
    }
  });
  it("never silently connects an unconfigured local or unrelated deployment to production",()=>{
    for(const host of ["localhost","127.0.0.1","other.lovable.app",published+".evil.invalid"])
      expect(resolveHostedOnlineAuth({},host)).toBeNull();
  });
  it("prefers an explicit configuration and fails closed on invalid overrides",()=>{
    const env={VITE_ANS_SUPABASE_URL:"https://example.supabase.co",VITE_ANS_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_example"};
    expect(resolveHostedOnlineAuth(env,published)).toEqual({url:env.VITE_ANS_SUPABASE_URL,publishableKey:env.VITE_ANS_SUPABASE_PUBLISHABLE_KEY});
    expect(resolveHostedOnlineAuth({VITE_ANS_SUPABASE_URL:env.VITE_ANS_SUPABASE_URL},published)).toBeNull();
    expect(resolveHostedOnlineAuth({...env,VITE_ANS_SUPABASE_PUBLISHABLE_KEY:"sb_secret_example"},published)).toBeNull();
  });
});
