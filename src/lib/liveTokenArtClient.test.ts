import {describe,it,expect,vi} from "vitest";
import type {SupabaseClient} from "@supabase/supabase-js";
import {createLiveTokenArtClient,LIVE_TOKEN_ART_BUCKET,tokenArtMime} from "./liveTokenArtClient";
import {parseLiveTokens} from "./liveTokenProjection";
const campaign="12345678-1234-4234-8234-123456789abc",mapPath=campaign+"/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",path=mapPath+"/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const gif={blob:new Blob(["gif"],{type:"image/gif"}),kind:"image" as const,name:"token.gif"};
const webm={blob:new Blob(["webm"],{type:"video/webm"}),kind:"video" as const,name:"token.webm"};
function setup(){
  const storage={upload:vi.fn(async()=>({error:null})),download:vi.fn(async()=>({data:webm.blob,error:null})),remove:vi.fn(async()=>({error:null}))};
  const client={storage:{from:vi.fn(()=>storage)}};
  return {api:createLiveTokenArtClient(client as unknown as SupabaseClient),storage,client};
}
describe("private token artwork",()=>{
  it("keeps animated formats and uploads to a map-scoped private path",async()=>{
    const s=setup();const result=await s.api.upload(campaign,mapPath,gif);
    expect(result.ok).toBe(true);
    if(result.ok){expect(result.data.path).toMatch(new RegExp("^"+mapPath+"/"));expect(result.data.kind).toBe("image");}
    expect(s.client.storage.from).toHaveBeenCalledWith(LIVE_TOKEN_ART_BUCKET);
    expect(s.storage.upload).toHaveBeenCalledWith(expect.stringMatching(new RegExp("^"+mapPath+"/")),gif.blob,{contentType:"image/gif",upsert:false});
    expect(await s.api.download({path,kind:"video"})).toEqual({ok:true,data:webm.blob});
    expect(tokenArtMime({...webm,blob:new Blob(["video"])})).toBe("video/webm");
  });
  it("rejects cross-campaign paths, bad MIME and mismatched downloaded media",async()=>{
    const s=setup();expect((await s.api.upload("other",mapPath,gif)).ok).toBe(false);
    expect((await s.api.upload(campaign,mapPath,{...gif,blob:new Blob(["svg"],{type:"image/svg+xml"})})).ok).toBe(false);
    expect((await s.api.download({path,kind:"image"})).ok).toBe(false);
    expect(s.storage.upload).not.toHaveBeenCalled();
  });
  it("only accepts public art fields pointing to the current map",()=>{
    const marker={id:"hero",label:"Hős",x:.5,y:.6,diameter:.1,art:{path,kind:"video",style:"topdown",rotation:45}};
    expect(parseLiveTokens([marker],mapPath)).toEqual([marker]);
    expect(()=>parseLiveTokens([marker],"other")).toThrow();
    expect(()=>parseLiveTokens([{...marker,art:{...marker.art,secret:"no"}}],mapPath)).toThrow();
  });
});
