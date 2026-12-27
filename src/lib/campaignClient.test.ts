import { describe,expect,it,vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createCampaignClient,normalizeCampaignName,normalizeInviteCode } from "./campaignClient";
vi.mock("./onlineAuthClient",()=>({getOnlineAuthClient:()=>null}));
const code="12345678-1234-1234-1234-123456789abcabcdef01-1234-1234-1234-123456789abc";
function fake(rows:unknown=[],user:unknown={id:"actor",is_anonymous:false}){
  const eq=vi.fn(async()=>({data:rows,error:null})),select=vi.fn(()=>({eq})),from=vi.fn(()=>({select}));
  const rpc=vi.fn(async(_name:string,_args:Record<string,unknown>):Promise<{data:unknown;error:unknown}>=>({data:"campaign",error:null}));
  const client={auth:{getUser:vi.fn(async()=>({data:{user},error:null}))},from,rpc} as unknown as SupabaseClient;
  return {api:createCampaignClient(client),rpc,eq,select,from};
}
describe("campaign client",()=>{
  it("only lists the signed-in user's memberships and maps the role",async()=>{
    const f=fake([{role:"player",campaigns:{id:"2",name:"B",created_at:"2026-01-01"}},{role:"dm",campaigns:{id:"1",name:"A",created_at:"2026-01-01"}}]);
    expect(await f.api.list()).toEqual({ok:true,data:[{id:"1",name:"A",role:"dm",createdAt:"2026-01-01"},{id:"2",name:"B",role:"player",createdAt:"2026-01-01"}]});
    expect(f.from).toHaveBeenCalledWith("campaign_members");expect(f.eq).toHaveBeenCalledWith("user_id","actor");
    const anonymous=fake([],{id:"anon",is_anonymous:true});expect(await anonymous.api.list()).toMatchObject({ok:false});expect(anonymous.from).not.toHaveBeenCalled();
    expect(await createCampaignClient(null).list()).toMatchObject({ok:false});
  });
  it("validates and delegates creation and one-time redemption",async()=>{
    const f=fake();
    expect(normalizeCampaignName("  Kastély  ")).toBe("Kastély");expect(normalizeCampaignName(" ".repeat(120))).toBeNull();
    expect(normalizeInviteCode(" "+code.toUpperCase()+" ")).toBe(code);
    expect(await f.api.create("")).toMatchObject({ok:false});expect(await f.api.join("bad")).toMatchObject({ok:false});expect(f.rpc).not.toHaveBeenCalled();
    expect(await f.api.create("  Kastély ")).toEqual({ok:true,data:"campaign"});expect(f.rpc).toHaveBeenLastCalledWith("create_campaign",{p_name:"Kastély"});
    expect(await f.api.join(code)).toEqual({ok:true,data:"campaign"});expect(f.rpc).toHaveBeenLastCalledWith("redeem_invite",{p_token:code});
  });
  it("uses the existing invite, revoke, membership and leave RPCs",async()=>{
    const f=fake();f.rpc.mockResolvedValueOnce({data:[{invite_id:"invite",token:code}],error:null});
    expect(await f.api.invite("campaign",24)).toEqual({ok:true,data:{id:"invite",token:code}});expect(f.rpc).toHaveBeenLastCalledWith("issue_invite",{p_campaign:"campaign",p_hours:24});
    expect(await f.api.invite("campaign",169)).toMatchObject({ok:false});
    f.rpc.mockResolvedValueOnce({data:[{user_id:"p",role:"player",display_name:null}],error:null});
    expect(await f.api.members("campaign")).toEqual({ok:true,data:[{userId:"p",role:"player",displayName:null}]});
    f.rpc.mockResolvedValueOnce({data:true,error:null});expect(await f.api.revoke("invite")).toEqual({ok:true,data:true});expect(f.rpc).toHaveBeenLastCalledWith("revoke_invite",{p_id:"invite"});
    f.rpc.mockResolvedValueOnce({data:true,error:null});await f.api.remove("campaign","p");expect(f.rpc).toHaveBeenLastCalledWith("remove_campaign_player",{p_campaign:"campaign",p_user:"p"});
    f.rpc.mockResolvedValueOnce({data:true,error:null});await f.api.leave("campaign");expect(f.rpc).toHaveBeenLastCalledWith("leave_campaign",{p_campaign:"campaign"});
  });
  it("does not expose raw backend errors or accept malformed rows",async()=>{
    const f=fake([{role:"admin",campaigns:{id:"x",name:"x"}}]);
    expect(await f.api.list()).toMatchObject({ok:false});
    f.rpc.mockResolvedValueOnce({data:null,error:{code:"42501",message:"private database detail"}});
    const result=await f.api.create("Test");expect(result).toMatchObject({ok:false});expect(JSON.stringify(result)).not.toContain("private database detail");
  });
});
