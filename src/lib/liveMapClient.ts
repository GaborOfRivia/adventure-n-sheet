import type { SupabaseClient } from "@supabase/supabase-js";
import { getOnlineAuthClient } from "./onlineAuthClient";
import { createLiveTokenArtClient } from "./liveTokenArtClient";
import { parseLiveTokens,type LiveToken } from "./liveTokenProjection";

export const LIVE_MAP_BUCKET="campaign-live-maps";
export const LIVE_MAP_MAX_BYTES=50*1024*1024;
const types=new Set(["image/png","image/jpeg","image/webp","image/gif","video/webm","video/mp4"]);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type LiveMap={path:string;kind:"image"|"video";name:string;tokens:LiveToken[]};
export type LiveMapAsset={blob:Blob;kind:"image"|"video";name:string};
type Result<T>={ok:true;data:T}|{ok:false;message:string};
const fail=(message="Az online térkép nem érhető el. Próbáld újra."):Result<never>=>({ok:false,message});
function parse(campaign:string,data:unknown):LiveMap|null {
  if(data===null)return null;
  if(!data||typeof data!=="object")throw new Error("invalid map");
  const row=data as Record<string,unknown>;
  if(row.campaign_id!==campaign)throw new Error("invalid campaign");
  if(row.object_path===null&&row.media_kind===null&&row.map_name===null)return null;
  if(typeof row.object_path!=="string"||!row.object_path.startsWith(campaign+"/")||!uuid.test(row.object_path.slice(campaign.length+1))||
     (row.media_kind!=="image"&&row.media_kind!=="video")||typeof row.map_name!=="string"||!row.map_name||row.map_name.length>200)throw new Error("invalid map");
  return {path:row.object_path,kind:row.media_kind,name:row.map_name,tokens:parseLiveTokens(row.tokens??[],row.object_path)};
}
export function createLiveMapClient(client:SupabaseClient|null){
  async function readSnapshot(campaign:string):Promise<Result<LiveMap|null>>{
    if(!client||!uuid.test(campaign))return fail();
    try{const {data,error}=await client.from("campaign_live_map").select("campaign_id,object_path,media_kind,map_name,tokens").eq("campaign_id",campaign).maybeSingle();return error?fail():{ok:true,data:parse(campaign,data)};}catch{return fail();}
  }
  async function read(campaign:string):Promise<Result<LiveMap|null>>{
    if(!client||!uuid.test(campaign))return fail();
    try{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError||!auth.user||auth.user.is_anonymous)return fail("Jelentkezz be a közös játékasztalhoz.");
      const membership=await client.from("campaign_members").select("role").eq("campaign_id",campaign).eq("user_id",auth.user.id).maybeSingle();
      if(membership.error||!membership.data)return fail("Nincs hozzáférésed ehhez a kampányhoz.");
      return readSnapshot(campaign);
    }catch{return fail();}
  }
  async function write(campaign:string,map:Omit<LiveMap,"tokens">|null):Promise<Result<null>>{
    if(!client||!uuid.test(campaign))return fail();
    try{
      const {error}=await client.from("campaign_live_map").upsert({campaign_id:campaign,object_path:map?.path??null,media_kind:map?.kind??null,map_name:map?.name??null,fog_session:null,updated_at:new Date().toISOString()},{onConflict:"campaign_id"});
      return error?fail("A térkép megosztása nem sikerült. Csak a játékmester módosíthatja."): {ok:true,data:null};
    }catch{return fail();}
  }
  async function cleanup(path:string){try{await client?.storage.from(LIVE_MAP_BUCKET).remove([path]);}catch{/* Unpublished files cannot be read by players. */}}
  return {
    read,readSnapshot,
    async patchPublished(campaign:string,path:string,patch:(snapshot:LiveToken[])=>LiveToken[]){
      if(!client||!uuid.test(campaign)||!path.startsWith(campaign+"/"))return false;
      try{
        const table=()=>client.from("campaign_live_map");
        const {data,error}=await table().select("tokens,updated_at").eq("campaign_id",campaign).eq("object_path",path).maybeSingle();
        if(error||!data?.updated_at)return false;
        const before=parseLiveTokens(data.tokens,path);
        const tokens=parseLiveTokens(patch(before),path);
        if(JSON.stringify(tokens)===JSON.stringify(before))return true;
        const saved=await table().update({tokens,updated_at:new Date().toISOString()}).eq("campaign_id",campaign).eq("object_path",path).eq("updated_at",data.updated_at).select("campaign_id").maybeSingle();
        return !saved.error&&!!saved.data;
      }catch{return false}
    },
    async syncTokens(campaign:string,path:string,tokens:LiveToken[]):Promise<Result<null>>{
      if(!client||!uuid.test(campaign)||!path.startsWith(campaign+"/")||!uuid.test(path.slice(campaign.length+1)))return fail();
      try{
        const projected=parseLiveTokens(tokens,path);
        const {data,error}=await client.from("campaign_live_map").update({tokens:projected,updated_at:new Date().toISOString()}).eq("campaign_id",campaign).eq("object_path",path).select("campaign_id").maybeSingle();
        return error||!data?fail("A tokenek szinkronizálása szünetel. Ellenőrizd a megosztott térképet."):{ok:true,data:null};
      }catch{return fail();}
    },
    async publish(campaign:string,asset:LiveMapAsset):Promise<Result<{path:string}>>{
      if(!client||!uuid.test(campaign))return fail();
      if(asset.blob.size===0||asset.blob.size>LIVE_MAP_MAX_BYTES||!types.has(asset.blob.type)||!asset.blob.type.startsWith(asset.kind+"/"))return fail("A megosztott térkép PNG, JPG, WebP, GIF, WebM vagy MP4 lehet, legfeljebb 50 MB.");
      const name=asset.name.trim().slice(0,200)||"Térkép";
      const before=await read(campaign);if(!before.ok)return before;
      const path=campaign+"/"+crypto.randomUUID();
      try{
        const upload=await client.storage.from(LIVE_MAP_BUCKET).upload(path,asset.blob,{contentType:asset.blob.type,upsert:false});
        if(upload.error)return fail("A térkép feltöltése nem sikerült.");
        const saved=await write(campaign,{path,kind:asset.kind,name});
        if(!saved.ok){await cleanup(path);return saved;}
        if(before.data){await cleanup(before.data.path);for(const token of before.data.tokens)if(token.art)void createLiveTokenArtClient(client).cleanup(token.art.path);}
        return {ok:true,data:{path}};
      }catch{return fail();}
    },
    async hide(campaign:string):Promise<Result<null>>{
      const before=await read(campaign);if(!before.ok)return before;
      const saved=await write(campaign,null);
      if(saved.ok&&before.data){await cleanup(before.data.path);for(const token of before.data.tokens)if(token.art)void createLiveTokenArtClient(client).cleanup(token.art.path);}
      return saved;
    },
    async download(map:LiveMap):Promise<Result<Blob>>{
      if(!client)return fail();
      try{const {data,error}=await client.storage.from(LIVE_MAP_BUCKET).download(map.path);
        if(error||!data||!types.has(data.type)||!data.type.startsWith(map.kind+"/")||!data.size||data.size>LIVE_MAP_MAX_BYTES)return fail("A megosztott térképfájl nem tölthető be.");
        return {ok:true,data};
      }catch{return fail();}
    },
    subscribe(campaign:string,refresh:()=>void):()=>void{
      if(!client||!uuid.test(campaign))return ()=>{};
      const channel=client.channel("campaign-live-map:"+campaign+":"+crypto.randomUUID())
        .on("postgres_changes",{event:"*",schema:"public",table:"campaign_live_map",filter:"campaign_id=eq."+campaign},()=>refresh())
        .subscribe(status=>{if(status==="SUBSCRIBED")refresh();});
      return ()=>{void client.removeChannel(channel);};
    }
  };
}
export function getLiveMapClient(){return createLiveMapClient(getOnlineAuthClient());}
