import type { SupabaseClient } from "@supabase/supabase-js";
import {getOnlineAuthClient} from "./onlineAuthClient";
export type TokenOwner={tokenId:string;playerId:string};
export type TokenMove={id:string;tokenId:string;playerId:string;x:number;y:number;createdAt:string};
type Result<T>={ok:true;data:T}|{ok:false;message:string};
const fail=(message="A tokenvezérlés nem érhető el."):Result<never>=>({ok:false,message});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validPath=(campaign:string,path:string)=>uuid.test(campaign)&&path.startsWith(campaign+"/")&&uuid.test(path.slice(campaign.length+1));
const validToken=(id:unknown):id is string=>typeof id==="string"&&id.length>0&&id.length<=128;
const coord=(v:unknown):v is number=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1;
export function createLiveTokenControlClient(client:SupabaseClient|null){
  async function owners(campaign:string,path:string):Promise<Result<TokenOwner[]>>{
    if(!client||!validPath(campaign,path))return fail();
    try{
      const {data,error}=await client.from("campaign_live_token_owners").select("token_id,player_id").eq("campaign_id",campaign).eq("map_path",path);
      if(error||!Array.isArray(data))return fail();
      const parsed=data.map(r=>{if(!validToken(r.token_id)||typeof r.player_id!=="string"||!uuid.test(r.player_id))throw new Error("invalid assignment");return {tokenId:r.token_id,playerId:r.player_id};});
      return {ok:true,data:parsed};
    }catch{return fail();}
  }
  async function moves(campaign:string,path:string):Promise<Result<TokenMove[]>>{
    if(!client||!validPath(campaign,path))return fail();
    try{
      const {data,error}=await client.from("campaign_live_token_moves").select("id,token_id,player_id,x,y,created_at").eq("campaign_id",campaign).eq("map_path",path).order("created_at",{ascending:true});
      if(error||!Array.isArray(data))return fail();
      return {ok:true,data:data.map(r=>{if(typeof r.id!=="string"||!uuid.test(r.id)||!validToken(r.token_id)||typeof r.player_id!=="string"||!uuid.test(r.player_id)||!coord(r.x)||!coord(r.y)||typeof r.created_at!=="string"||!Number.isFinite(Date.parse(r.created_at)))throw new Error("invalid move");return {id:r.id,tokenId:r.token_id,playerId:r.player_id,x:r.x,y:r.y,createdAt:r.created_at};})};
    }catch{return fail();}
  }
  return {
    owners,moves,
    async assign(campaign:string,path:string,tokenId:string,playerId:string|null):Promise<Result<null>>{
      if(!client||!validPath(campaign,path)||!validToken(tokenId)||playerId!==null&&!uuid.test(playerId))return fail();
      try{
        const {error}=await client.from("campaign_live_token_owners").delete().eq("campaign_id",campaign).eq("map_path",path).eq("token_id",tokenId);
        if(error)return fail("A hozzárendelés nem módosítható.");
        if(playerId){
          const added=await client.from("campaign_live_token_owners").insert({campaign_id:campaign,map_path:path,token_id:tokenId,player_id:playerId});
          if(added.error)return fail("A hozzárendelés nem sikerült. Frissítsd a taglistát.");
        }
        return {ok:true,data:null};
      }catch{return fail();}
    },
    async request(campaign:string,path:string,tokenId:string,x:number,y:number):Promise<Result<null>>{
      if(!client||!validPath(campaign,path)||!validToken(tokenId)||!coord(x)||!coord(y))return fail();
      try{
        const {data:auth,error:authError}=await client.auth.getUser();
        if(authError||!auth.user||auth.user.is_anonymous)return fail("Jelentkezz be a mozgatáshoz.");
        const {error}=await client.from("campaign_live_token_moves").insert({campaign_id:campaign,map_path:path,token_id:tokenId,player_id:auth.user.id,x,y});
        if(error)return fail(error.code==="23505"?"A token előző mozgatása még folyamatban van.":"Ezt a tokent nem mozgathatod.");
        return {ok:true,data:null};
      }catch{return fail();}
    },
    async consume(campaign:string,path:string,id:string):Promise<Result<boolean>>{
      if(!client||!validPath(campaign,path)||!uuid.test(id))return fail();
      try{
        const {data,error}=await client.from("campaign_live_token_moves").delete().eq("campaign_id",campaign).eq("map_path",path).eq("id",id).select("id").maybeSingle();
        return error?fail():{ok:true,data:!!data};
      }catch{return fail();}
    },
    subscribe(campaign:string,notify:()=>void):()=>void{
      if(!client||!uuid.test(campaign))return ()=>{};
      const channel=client.channel("campaign-token-moves:"+campaign+":"+crypto.randomUUID()).on("postgres_changes",{event:"INSERT",schema:"public",table:"campaign_live_token_moves",filter:"campaign_id=eq."+campaign},()=>notify()).subscribe(status=>{if(status==="SUBSCRIBED")notify();});
      return ()=>{void client.removeChannel(channel);};
    }
  };
}
export function getLiveTokenControlClient(){return createLiveTokenControlClient(getOnlineAuthClient());}
