import type {SupabaseClient} from "@supabase/supabase-js";
import {getOnlineAuthClient} from "./onlineAuthClient";
import {validArtPath,type LiveTokenArt} from "./liveTokenProjection";
import type {TokenMedia} from "@/components/battlemapTokens";
export const LIVE_TOKEN_ART_BUCKET="campaign-live-token-art";
export const LIVE_TOKEN_ART_MAX_BYTES=20*1024*1024;
type Result<T>={ok:true;data:T}|{ok:false;message:string};
export type ArtReference=Pick<LiveTokenArt,"path"|"kind">;
const fail=(message="A tokengrafika nem elérhető."):Result<never>=>({ok:false,message});
const types=new Set(["image/png","image/jpeg","image/webp","image/gif","video/webm","video/mp4"]);
const extensions:Record<string,string>={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",webm:"video/webm",mp4:"video/mp4"};
export function tokenArtMime(media:TokenMedia):string|null{
  const actual=media.blob.type.toLowerCase(),type=actual===""||actual==="application/octet-stream"?extensions[media.name.split(".").pop()?.toLowerCase()??""]:actual;
  return type&&types.has(type)&&type.startsWith(media.kind+"/")&&media.blob.size>0&&media.blob.size<=LIVE_TOKEN_ART_MAX_BYTES?type:null;
}
export function createLiveTokenArtClient(client:SupabaseClient|null){
  return {
    async upload(campaign:string,mapPath:string,media:TokenMedia):Promise<Result<ArtReference>>{
      if(!client)return fail();
      const type=tokenArtMime(media);
      if(!type)return fail("A tokengrafika formátuma nem támogatott, vagy nagyobb 20 MB-nál.");
      if(!mapPath.startsWith(campaign+"/"))return fail();
      const path=mapPath+"/"+crypto.randomUUID();
      if(!validArtPath(path,mapPath))return fail();
      try{
        const {error}=await client.storage.from(LIVE_TOKEN_ART_BUCKET).upload(path,media.blob,{contentType:type,upsert:false});
        return error?fail("A tokengrafika feltöltése nem sikerült."):{ok:true,data:{path,kind:media.kind}};
      }catch{return fail();}
    },
    async download(art:ArtReference):Promise<Result<Blob>>{
      if(!client||!validArtPath(art.path))return fail();
      try{const {data,error}=await client.storage.from(LIVE_TOKEN_ART_BUCKET).download(art.path);
        return error||!data||!types.has(data.type)||!data.type.startsWith(art.kind+"/")||!data.size||data.size>LIVE_TOKEN_ART_MAX_BYTES?fail():{ok:true,data};
      }catch{return fail();}
    },
    async cleanup(path:string):Promise<void>{
      if(!client||!validArtPath(path))return;
      try{await client.storage.from(LIVE_TOKEN_ART_BUCKET).remove([path]);}catch{/* RLS protects any still-referenced asset. */}
    }
  };
}
export function getLiveTokenArtClient(){return createLiveTokenArtClient(getOnlineAuthClient());}
