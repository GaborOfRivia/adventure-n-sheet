import type { SupabaseClient } from "@supabase/supabase-js";
import { getOnlineAuthClient } from "./onlineAuthClient";

export type CampaignRole = "dm" | "player";
export type Campaign = { id:string; name:string; role:CampaignRole; createdAt:string };
export type CampaignMember = { userId:string; role:CampaignRole; displayName:string|null };
export type CampaignInvite = { id:string; token:string };
type Result<T> = {ok:true;data:T}|{ok:false;message:string};
const fail=(message:string):Result<never>=>({ok:false,message});
const unavailable="Az online kampánykezelés jelenleg nem érhető el.";
function validRole(value:unknown):value is CampaignRole{return value==="dm"||value==="player";}
function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==="object"&&!Array.isArray(value);}
export function normalizeCampaignName(value:string){const name=value.trim();return name.length>=1&&name.length<=120?name:null;}
export function normalizeInviteCode(value:string){const token=value.trim();return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)?token.toLowerCase():null;}
function parseCampaigns(value:unknown):Campaign[]{
  if(!Array.isArray(value))throw new Error("invalid campaigns");
  return value.map(row=>{
    if(!record(row)||!validRole(row.role)||!record(row.campaigns))throw new Error("invalid campaign");
    const c=row.campaigns;
    if(typeof c.id!=="string"||typeof c.name!=="string"||typeof c.created_at!=="string")throw new Error("invalid campaign");
    return {id:c.id,name:c.name,role:row.role,createdAt:c.created_at};
  }).sort((a,b)=>a.name.localeCompare(b.name,"hu")||a.id.localeCompare(b.id));
}
function parseMembers(value:unknown):CampaignMember[]{
  if(!Array.isArray(value))throw new Error("invalid members");
  return value.map(row=>{
    if(!record(row)||typeof row.user_id!=="string"||!validRole(row.role)||(row.display_name!==null&&typeof row.display_name!=="string"))throw new Error("invalid member");
    return {userId:row.user_id,role:row.role,displayName:row.display_name};
  });
}
function errorMessage(code?:string){switch(code){
  case "42501":return "Ehhez a művelethez nincs jogosultságod. Frissítsd a listát vagy jelentkezz be újra.";
  case "22023":return "A megadott adat érvénytelen, vagy a meghívó már nem használható.";
  case "23505":return "Már tagja vagy ennek a kampánynak.";
  default:return "A kampányművelet nem sikerült. Próbáld újra.";
}}
type RpcName="create_campaign"|"issue_invite"|"redeem_invite"|"revoke_invite"|"list_campaign_members"|"remove_campaign_player"|"leave_campaign";
export function createCampaignClient(client:SupabaseClient|null){
  async function rpc<T>(name:RpcName,args:Record<string,unknown>,parse:(data:unknown)=>T):Promise<Result<T>>{
    if(!client)return fail(unavailable);
    try{const {data,error}=await client.rpc(name,args);return error?fail(errorMessage(error.code)):{ok:true,data:parse(data)};}
    catch{return fail(errorMessage());}
  }
  const id=(data:unknown)=>{if(typeof data!=="string"||!data)throw new Error("invalid id");return data;};
  const bool=(data:unknown)=>{if(typeof data!=="boolean")throw new Error("invalid result");return data;};
  return {
    async list():Promise<Result<Campaign[]>>{
      if(!client)return fail(unavailable);
      try{
        const {data:auth,error:authError}=await client.auth.getUser();
        if(authError||!auth.user||auth.user.is_anonymous)return fail("A kampányok használatához jelentkezz be.");
        const {data,error}=await client.from("campaign_members").select("role,campaigns(id,name,created_at)").eq("user_id",auth.user.id);
        return error?fail(errorMessage(error.code)):{ok:true,data:parseCampaigns(data)};
      }catch{return fail(errorMessage());}
    },
    create(name:string){const p_name=normalizeCampaignName(name);return p_name?rpc("create_campaign",{p_name},id):Promise.resolve(fail("Adj meg 1–120 karakter hosszú kampánynevet."));},
    join(code:string){const p_token=normalizeInviteCode(code);return p_token?rpc("redeem_invite",{p_token},id):Promise.resolve(fail("A meghívókód formátuma érvénytelen."));},
    members(campaign:string){return rpc("list_campaign_members",{p_campaign:campaign},parseMembers);},
    invite(campaign:string,hours:number){if(!Number.isInteger(hours)||hours<1||hours>168)return Promise.resolve(fail("Érvénytelen lejárati idő."));
      return rpc("issue_invite",{p_campaign:campaign,p_hours:hours},data=>{
        if(!Array.isArray(data)||data.length!==1||!record(data[0])||typeof data[0].invite_id!=="string"||typeof data[0].token!=="string")throw new Error("invalid invite");
        return {id:data[0].invite_id,token:data[0].token} as CampaignInvite;
      });},
    revoke(invite:string){return rpc("revoke_invite",{p_id:invite},bool);},
    remove(campaign:string,user:string){return rpc("remove_campaign_player",{p_campaign:campaign,p_user:user},bool);},
    leave(campaign:string){return rpc("leave_campaign",{p_campaign:campaign},bool);},
  };
}
export function getCampaignClient(){return createCampaignClient(getOnlineAuthClient());}
