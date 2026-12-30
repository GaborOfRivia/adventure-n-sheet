import type {SupabaseClient} from "@supabase/supabase-js";
import {getOnlineAuthClient} from "./onlineAuthClient";

export const MEDIA_BUCKET="user-media-library";
export const MEDIA_MAX_BYTES=50*1024*1024;
export const MEDIA_PAGE_SIZE=40;
export const MEDIA_CATEGORIES=["map","token","model","audio","effect"] as const;
export type MediaCategory=typeof MEDIA_CATEGORIES[number];
export type MediaAsset={id:string;name:string;folder:string;category:MediaCategory;mime:string;bytes:number;created_at:string};
export const MEDIA_FIELDS="id,name,folder,category,mime,bytes,created_at";
const visual={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",webm:"video/webm",mp4:"video/mp4"};
const sound={mp3:"audio/mpeg",ogg:"audio/ogg",oga:"audio/ogg",wav:"audio/wav",m4a:"audio/mp4",weba:"audio/webm",webm:"audio/webm"};
const model={glb:"model/gltf-binary"};
export const MEDIA_UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function mediaPath(user:string,id:string){
  if(!MEDIA_UUID.test(user)||!MEDIA_UUID.test(id))throw Error("Érvénytelen médiaazonosító.");
  return user+"/"+id;
}
function formats(category:MediaCategory):Record<string,string>{
  return category==="model"?model:category==="audio"?sound:visual;
}
export function mediaAccept(category:MediaCategory){return Object.keys(formats(category)).map(ext=>"."+ext).join(",");}
export function mediaMime(category:MediaCategory,filename:string,type:string):string|undefined{
  const expected=formats(category)[filename.split(".").pop()?.toLowerCase()??""];
  if(!expected)return undefined;
  if(!type||type==="application/octet-stream"||type===expected||category==="audio"&&(
    type==="audio/x-wav"&&expected==="audio/wav"||type==="application/ogg"&&expected==="audio/ogg"||type==="video/webm"&&expected==="audio/webm"
  ))return expected;
  return undefined;
}
export function createMediaLibraryClient(client:SupabaseClient,user:string){
  if(!MEDIA_UUID.test(user))throw Error("Érvénytelen fiók.");
  const bucket=client.storage.from(MEDIA_BUCKET);
  async function get(id:string):Promise<MediaAsset>{
    mediaPath(user,id);
    const {data,error}=await client.from("user_media_assets").select(MEDIA_FIELDS).eq("user_id",user).eq("id",id).single();
    if(error)throw error;
    return data as MediaAsset;
  }
  return {
    user,get,
    async list(category:MediaCategory|"all",query="",page=0):Promise<MediaAsset[]>{
      let req=client.from("user_media_assets").select(MEDIA_FIELDS).eq("user_id",user);
      if(category!=="all")req=req.eq("category",category);
      const term=query.trim().slice(0,100).replace(/[\\%_]/g,"\\$&");
      if(term)req=req.ilike("search_text","%"+term+"%");
      const {data,error}=await req.order("created_at",{ascending:false}).order("id").range(page*MEDIA_PAGE_SIZE,(page+1)*MEDIA_PAGE_SIZE-1);
      if(error)throw error;
      return data as MediaAsset[];
    },
    async usage():Promise<number>{
      const {data,error}=await client.rpc("user_media_usage");
      if(error)throw error;
      const bytes=Number(data);
      if(!Number.isSafeInteger(bytes)||bytes<0)throw Error("Érvénytelen tárhelyadat.");
      return bytes;
    },
    async upload(file:File,category:MediaCategory,folder=""):Promise<MediaAsset>{
      const name=file.name.trim(),mime=mediaMime(category,name,file.type);
      if(!mime||!name||name.length>200||folder.trim().length>100||file.size<1||file.size>MEDIA_MAX_BYTES)
        throw Error("Érvénytelen fájl. Ellenőrizd a formátumot, nevet és az 50 MB-os fájlméretkorlátot.");
      const id=crypto.randomUUID(),path=mediaPath(user,id);
      const result=await bucket.upload(path,file.type===mime?file:file.slice(0,file.size,mime),{contentType:mime,upsert:false});
      if(result.error)throw result.error;
      try{
        const {data,error}=await client.from("user_media_assets").insert({user_id:user,id,name,folder:folder.trim(),category,mime,bytes:file.size}).select(MEDIA_FIELDS).single();
        if(error)throw error;
        return data as MediaAsset;
      }catch(error){
        // A committed registration is immutable; its cleanup policy denies deletion.
        // On an ambiguous response, recover the existing record before cleanup.
        try{return await get(id);}catch{try{await bucket.remove([path]);}catch{/* Retry cleanup later. */}}
        throw error;
      }
    },
    async download(asset:MediaAsset):Promise<File>{
      const {data,error}=await bucket.download(mediaPath(user,asset.id));
      if(error||!data||data.size!==asset.bytes||data.type!==asset.mime)throw Error("A médiatár fájlja nem tölthető be.");
      return new File([data],asset.name,{type:asset.mime});
    },
    async move(id:string,folder:string){
      mediaPath(user,id);if(folder.trim().length>100)throw Error("Túl hosszú mappanév.");
      const {data,error}=await client.from("user_media_assets").update({folder:folder.trim()}).eq("user_id",user).eq("id",id).select(MEDIA_FIELDS).single();
      if(error)throw error;
      return data as MediaAsset;
    }
  };
}
export type MediaLibraryClient=ReturnType<typeof createMediaLibraryClient>;
export async function connectMediaLibrary(){
  const client=getOnlineAuthClient();if(!client)return null;
  const {data,error}=await client.auth.getSession();if(error)throw error;
  const user=data.session?.user;
  return user&&!user.is_anonymous?createMediaLibraryClient(client,user.id):null;
}
