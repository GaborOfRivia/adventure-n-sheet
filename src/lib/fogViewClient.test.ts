import {describe,it,expect,vi} from "vitest";
import type {SupabaseClient} from "@supabase/supabase-js";
import {createFogViewClient,FOG_BUCKET} from "./fogViewClient";
const campaign="12345678-1234-4234-8234-123456789abc",session="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",player="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",other="cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const path=campaign+"/"+session+"/"+player+"/"+other;
function setup(row:unknown){
  const views={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),maybeSingle:vi.fn(async()=>({data:row,error:null})),upsert:vi.fn(async()=>({error:null as unknown}))};
  const storage={upload:vi.fn(async()=>({error:null as unknown})),remove:vi.fn(async()=>({error:null})),download:vi.fn(async()=>({data:new Blob(["x"],{type:"image/png"}),error:null}))};
  const client={auth:{getUser:vi.fn(async()=>({data:{user:{id:player,is_anonymous:false}},error:null}))},from:vi.fn(()=>views),storage:{from:vi.fn(()=>storage)}};
  return {api:createFogViewClient(client as unknown as SupabaseClient),client,views,storage};
}
describe("fog views",()=>{
  it("requests only the signed-in player's row and rejects mismatched paths",async()=>{
    const row={campaign_id:campaign,fog_session:session,player_id:player,object_path:path};
    const s=setup(row);
    expect(await s.api.read(campaign)).toEqual({ok:true,data:{path}});
    expect(s.views.eq).toHaveBeenCalledWith("player_id",player);
    s.views.maybeSingle.mockResolvedValueOnce({data:{...row,object_path:campaign+"/"+session+"/"+other+"/"+player},error:null});
    expect((await s.api.read(campaign)).ok).toBe(false);
  });
  it("uploads only PNG before the private reference; cleans up replaced file",async()=>{
    const s=setup({object_path:path}),blob=new Blob(["x"],{type:"image/png"});
    expect(await s.api.publish(campaign,session,player,blob)).toEqual({ok:true,data:null});
    expect(s.client.storage.from).toHaveBeenCalledWith(FOG_BUCKET);
    expect(s.views.upsert).toHaveBeenCalledWith(expect.objectContaining({campaign_id:campaign,player_id:player,fog_session:session,object_path:expect.stringMatching("^"+campaign+"/"+session+"/"+player+"/")}),{onConflict:"campaign_id,player_id"});
    expect(s.storage.upload.mock.invocationCallOrder[0]).toBeLessThan(s.views.upsert.mock.invocationCallOrder[0]);
    expect(s.storage.remove).toHaveBeenCalledWith([path]);
    expect((await s.api.publish(campaign,session,player,new Blob(["x"],{type:"image/jpeg"}))).ok).toBe(false);
    expect(s.storage.upload).toHaveBeenCalledTimes(1);
  });
});
