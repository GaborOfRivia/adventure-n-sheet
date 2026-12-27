import {describe,it,expect,vi} from "vitest";
import type {SupabaseClient} from "@supabase/supabase-js";
import {createLiveTokenControlClient} from "./liveTokenControlClient";
const campaign="12345678-1234-4234-8234-123456789abc",path=campaign+"/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",player="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",move="cccccccc-cccc-4ccc-8ccc-cccccccccccc";
function setup(){
  const q={select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),delete:vi.fn().mockReturnThis(),insert:vi.fn(async()=>({error:null as unknown})),maybeSingle:vi.fn(async()=>({data:{id:move} as unknown,error:null})),order:vi.fn(async()=>({data:[],error:null})),then:undefined as unknown};
  // Awaiting a delete filter yields the PostgREST response.
  q.then=(resolve:(v:unknown)=>void)=>resolve({data:[],error:null});
  const client={from:vi.fn(()=>q),auth:{getUser:vi.fn(async()=>({data:{user:{id:player,is_anonymous:false}},error:null}))}};
  return {api:createLiveTokenControlClient(client as unknown as SupabaseClient),q,client};
}
describe("live token controls",()=>{
  it("uses the authenticated player identity and never updates the shared scene",async()=>{
    const s=setup();expect(await s.api.request(campaign,path,"hero",.2,.3)).toEqual({ok:true,data:null});
    expect(s.client.from).toHaveBeenCalledWith("campaign_live_token_moves");
    expect(s.q.insert).toHaveBeenCalledWith({campaign_id:campaign,map_path:path,token_id:"hero",player_id:player,x:.2,y:.3});
    expect((await s.api.request(campaign,path,"hero",2,.3)).ok).toBe(false);
    expect(s.q.insert).toHaveBeenCalledTimes(1);
  });
  it("assigns only the current map and deletes the prior assignment first",async()=>{
    const s=setup();expect((await s.api.assign(campaign,path,"hero",player)).ok).toBe(true);
    expect(s.q.delete).toHaveBeenCalled();
    expect(s.q.eq).toHaveBeenCalledWith("map_path",path);
    expect(s.q.insert).toHaveBeenCalledWith({campaign_id:campaign,map_path:path,token_id:"hero",player_id:player});
    expect(s.q.delete.mock.invocationCallOrder[0]).toBeLessThan(s.q.insert.mock.invocationCallOrder[0]);
  });
  it("claims a command only if the conditional delete actually removed it",async()=>{
    const s=setup();expect(await s.api.consume(campaign,path,move)).toEqual({ok:true,data:true});
    s.q.maybeSingle.mockResolvedValueOnce({data:null,error:null});
    expect(await s.api.consume(campaign,path,move)).toEqual({ok:true,data:false});
    expect(s.q.eq).toHaveBeenCalledWith("id",move);
  });
});
