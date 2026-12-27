import type {SupabaseClient} from "@supabase/supabase-js";
import {getOnlineAuthClient} from "./onlineAuthClient";
import {LIVE_MAP_BUCKET,createLiveMapClient} from "./liveMapClient";
import {createLiveTokenArtClient} from "./liveTokenArtClient";

export const FOG_BUCKET="campaign-fog-views";
export const FOG_MAX_BYTES=10*1024*1024;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Result<T>={ok:true;data:T}|{ok:false;message:string;superseded?:boolean};
const fail=(message="A védett látótér nem érhető el."):Result<never>=>({ok:false,message});
function validPath(path:unknown,campaign:string,session:string,player:string):path is string{
  const prefix=campaign+"/"+session+"/"+player+"/";
  return typeof path==="string"&&path.startsWith(prefix)&&uuid.test(path.slice(prefix.length));
}
export function createFogViewClient(client:SupabaseClient|null){
  async function cleanup(path:string){try{await client?.storage.from(FOG_BUCKET).remove([path]);}catch{/* Unreferenced files are not accessible to players. */}}
  return {
    async begin(campaign:string):Promise<Result<string>>{
      if(!client||!uuid.test(campaign))return fail();
      try{
        const {data,error}=await client.from("campaign_live_map").select("fog_session").eq("campaign_id",campaign).maybeSingle();
        if(error)return fail();
        if(typeof data?.fog_session==="string"&&uuid.test(data.fog_session))return {ok:true,data:data.fog_session};
        const before=await createLiveMapClient(client).read(campaign);if(!before.ok)return before;
        const session=crypto.randomUUID();
        const saved=await client.from("campaign_live_map").upsert({campaign_id:campaign,object_path:null,media_kind:null,map_name:null,tokens:[],fog_session:session,updated_at:new Date().toISOString()},{onConflict:"campaign_id"});
        if(saved.error)return fail("A teljes térkép elrejtése nem sikerült.");
        if(before.data){try{await client.storage.from(LIVE_MAP_BUCKET).remove([before.data.path]);}catch{/* no longer published */}for(const token of before.data.tokens)if(token.art)void createLiveTokenArtClient(client).cleanup(token.art.path);}
        return {ok:true,data:session};
      }catch{return fail();}
    },
    async publish(campaign:string,session:string,player:string,blob:Blob,expectedPath?:string):Promise<Result<{path:string}>>{
      if(!client||![campaign,session,player].every(id=>uuid.test(id))||blob.type!=="image/png"||!blob.size||blob.size>FOG_MAX_BYTES)return fail("A látótérképet nem sikerült előállítani.");
      if(expectedPath&&!validPath(expectedPath,campaign,session,player))return fail();
      const superseded=():Result<never>=>({ok:false,message:"A látótér megosztása időközben megváltozott.",superseded:true});
      const path=campaign+"/"+session+"/"+player+"/"+crypto.randomUUID();
      try{
        const before=await client.from("campaign_fog_views").select("object_path").eq("campaign_id",campaign).eq("player_id",player).maybeSingle();
        if(before.error)return fail();
        if(expectedPath){
          if(before.data?.object_path!==expectedPath)return superseded();
          const scene=await client.from("campaign_live_map").select("fog_session").eq("campaign_id",campaign).maybeSingle();
          if(scene.error)return fail();if(scene.data?.fog_session!==session)return superseded();
        }
        const upload=await client.storage.from(FOG_BUCKET).upload(path,blob,{contentType:"image/png",upsert:false});
        if(upload.error)return fail("A látótérkép feltöltése nem sikerült.");
        const row={campaign_id:campaign,player_id:player,fog_session:session,object_path:path,updated_at:new Date().toISOString()};
        // A background writer can only replace the exact prior reference it owns.
        // Another DM tab, reassignment, or a mode change cannot be overwritten.
        if(expectedPath){
          const saved=await client.from("campaign_fog_views").update({object_path:path,updated_at:row.updated_at}).eq("campaign_id",campaign).eq("player_id",player).eq("fog_session",session).eq("object_path",expectedPath).select("object_path").maybeSingle();
          if(saved.error||!saved.data){await cleanup(path);return saved.error?fail("A látótér frissítése nem sikerült."):superseded();}
        }else{
          const saved=await client.from("campaign_fog_views").upsert(row,{onConflict:"campaign_id,player_id"});
          if(saved.error){await cleanup(path);return fail("A látótér megosztása nem sikerült.");}
        }
        if(typeof before.data?.object_path==="string"&&before.data.object_path!==path)await cleanup(before.data.object_path);
        return {ok:true,data:{path}};
      }catch{return fail();}
    },
    async read(campaign:string):Promise<Result<{path:string}|null>>{
      if(!client||!uuid.test(campaign))return fail();
      try{
        const {data:auth,error:authError}=await client.auth.getUser();
        const player=auth.user?.id;
        if(authError||!player||auth.user?.is_anonymous)return fail();
        const {data,error}=await client.from("campaign_fog_views").select("campaign_id,fog_session,player_id,object_path").eq("campaign_id",campaign).eq("player_id",player).maybeSingle();
        if(error)return fail();if(!data)return {ok:true,data:null};
        if(data.campaign_id!==campaign||data.player_id!==player||!uuid.test(data.fog_session)||!validPath(data.object_path,campaign,data.fog_session,player))return fail();
        return {ok:true,data:{path:data.object_path}};
      }catch{return fail();}
    },
    async download(path:string):Promise<Result<Blob>>{
      if(!client)return fail();
      try{const {data,error}=await client.storage.from(FOG_BUCKET).download(path);
        return error||!data||data.type!=="image/png"||!data.size||data.size>FOG_MAX_BYTES?fail("A védett látótér nem tölthető be."):{ok:true,data};
      }catch{return fail();}
    },
    subscribe(campaign:string,refresh:()=>void):()=>void{
      if(!client||!uuid.test(campaign))return ()=>{};
      const channel=client.channel("campaign-fog:"+campaign+":"+crypto.randomUUID()).on("postgres_changes",{event:"*",schema:"public",table:"campaign_fog_views",filter:"campaign_id=eq."+campaign},()=>refresh()).subscribe(status=>{if(status==="SUBSCRIBED")refresh();});
      return ()=>{void client.removeChannel(channel);};
    }
  };
}
export function getFogViewClient(){return createFogViewClient(getOnlineAuthClient());}
