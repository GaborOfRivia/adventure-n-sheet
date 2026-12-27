import { describe,it,expect,vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createLiveMapClient,LIVE_MAP_BUCKET } from "./liveMapClient";
const campaign="12345678-1234-4234-8234-123456789abc";
const oldPath=campaign+"/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
function setup(row:unknown=null){
  const membership={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),maybeSingle:vi.fn(async()=>({data:{role:"dm"},error:null}))};
  const scene={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),maybeSingle:vi.fn(async()=>({data:row,error:null})),upsert:vi.fn(async()=>({error:null as unknown})),update:vi.fn().mockReturnThis()};
  const storage={upload:vi.fn(async()=>({error:null as unknown})),remove:vi.fn(async()=>({error:null})),download:vi.fn(async()=>({data:new Blob(["x"],{type:"image/png"}),error:null}))};
  const from=vi.fn((table:string)=>table==="campaign_members"?membership:scene);
  const channel={on:vi.fn().mockReturnThis(),subscribe:vi.fn().mockReturnThis()};
  const client={auth:{getUser:vi.fn(async()=>({data:{user:{id:"user",is_anonymous:false}},error:null}))},from,storage:{from:vi.fn(()=>storage)},channel:vi.fn(()=>channel),removeChannel:vi.fn()};
  return {api:createLiveMapClient(client as unknown as SupabaseClient),client,membership,scene,storage,channel};
}
const asset={blob:new Blob(["image"],{type:"image/png"}),name:"map.png",kind:"image" as const};
describe("campaign live map",()=>{
  it("only exposes the current campaign's validated published map",async()=>{
    const s=setup({campaign_id:campaign,object_path:oldPath,media_kind:"image",map_name:"Map"});
    expect(await s.api.read(campaign)).toEqual({ok:true,data:{path:oldPath,kind:"image",name:"Map",tokens:[]}});
    expect(s.membership.eq).toHaveBeenCalledWith("campaign_id",campaign);
    expect(s.membership.eq).toHaveBeenCalledWith("user_id","user");
    s.scene.maybeSingle.mockResolvedValueOnce({data:{campaign_id:campaign,object_path:"other/"+oldPath,media_kind:"image",map_name:"Bad"},error:null});
    expect((await s.api.read(campaign)).ok).toBe(false);
  });
  it("uploads first, publishes only metadata and cleans up old assets afterwards",async()=>{
    const s=setup({campaign_id:campaign,object_path:oldPath,media_kind:"image",map_name:"Map"});
    expect(await s.api.publish(campaign,asset)).toEqual({ok:true,data:{path:expect.stringMatching(new RegExp("^"+campaign+"/"))}});
    expect(s.client.storage.from).toHaveBeenCalledWith(LIVE_MAP_BUCKET);
    expect(s.storage.upload).toHaveBeenCalledWith(expect.stringMatching(new RegExp("^"+campaign+"/")),asset.blob,{contentType:"image/png",upsert:false});
    expect(s.scene.upsert).toHaveBeenCalledWith(expect.objectContaining({campaign_id:campaign,media_kind:"image",map_name:"map.png"}),{onConflict:"campaign_id"});
    expect(s.storage.upload.mock.invocationCallOrder[0]).toBeLessThan(s.scene.upsert.mock.invocationCallOrder[0]);
    expect(s.storage.remove).toHaveBeenCalledWith([oldPath]);
  });
  it("never publishes when upload fails or the media is unsupported",async()=>{
    const s=setup();s.storage.upload.mockResolvedValueOnce({error:{message:"denied"}});
    expect((await s.api.publish(campaign,asset)).ok).toBe(false);
    expect(s.scene.upsert).not.toHaveBeenCalled();
    expect((await s.api.publish(campaign,{...asset,blob:new Blob(["x"],{type:"image/svg+xml"})})).ok).toBe(false);
    expect(s.storage.upload).toHaveBeenCalledTimes(1);
  });
  it("hides via a nullable snapshot, without deleting the shared row",async()=>{
    const s=setup({campaign_id:campaign,object_path:oldPath,media_kind:"image",map_name:"Map"});
    expect((await s.api.hide(campaign)).ok).toBe(true);
    expect(s.scene.upsert).toHaveBeenCalledWith(expect.objectContaining({campaign_id:campaign,object_path:null,media_kind:null,map_name:null}),{onConflict:"campaign_id"});
  });
  it("updates tokens only on the exact active published map path",async()=>{
    const s=setup();s.scene.maybeSingle.mockResolvedValueOnce({data:{campaign_id:campaign},error:null});
    const tokens=[{id:"hero",label:"Hős",x:.5,y:.25,diameter:.05}];
    expect(await s.api.syncTokens(campaign,oldPath,tokens)).toEqual({ok:true,data:null});
    expect(s.scene.update).toHaveBeenCalledWith(expect.objectContaining({tokens}));
    expect(s.scene.eq).toHaveBeenCalledWith("campaign_id",campaign);expect(s.scene.eq).toHaveBeenCalledWith("object_path",oldPath);
    expect((await s.api.syncTokens(campaign,oldPath,tokens)).ok).toBe(false);
    expect((await s.api.syncTokens(campaign,"wrong/path",tokens)).ok).toBe(false);
    expect(s.scene.update).toHaveBeenCalledTimes(2);
  });
  it("filters change notifications by campaign and removes the subscription",()=>{
    const s=setup();const refresh=vi.fn();const stop=s.api.subscribe(campaign,refresh);
    expect(s.channel.on).toHaveBeenCalledWith("postgres_changes",{event:"*",schema:"public",table:"campaign_live_map",filter:"campaign_id=eq."+campaign},expect.any(Function));
    stop();expect(s.client.removeChannel).toHaveBeenCalledWith(s.channel);
  });
});
