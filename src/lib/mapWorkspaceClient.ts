import type {SupabaseClient} from "@supabase/supabase-js";
import {getOnlineAuthClient} from "./onlineAuthClient";
import {MAX_FLOORS,normalizeBook,type Floor,type FloorBook} from "../components/battlemapFloors";
import {createMediaLibraryClient,MEDIA_BUCKET,mediaPath,MEDIA_UUID} from "./mediaLibraryClient";
import type {StoredMap} from "../components/battlemapStorage";

export const WORKSPACE_MAP_BUCKET="user-workspace-maps";
export const WORKSPACE_MAP_MAX_BYTES=50*1024*1024;
const TABLE="user_map_workspaces";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const mimes:Record<string,string>={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",webm:"video/webm",mp4:"video/mp4"};
const allowed=new Set(Object.values(mimes));
type RemoteFloor=Omit<Floor,"blob">&{path:string;bytes:number;mime:string};
type Manifest=Omit<FloorBook,"floors">&{floors:RemoteFloor[]};
export type MapSnapshot={revision:string;manifest:Manifest};
export class WorkspaceMapConflict extends Error {}
export class WorkspaceMapSizeError extends Error {}

function mimeFor(floor:Floor){
  if(allowed.has(floor.blob.type))return floor.blob.type;
  return !floor.blob.type||floor.blob.type==="application/octet-stream"?mimes[floor.name.split(".").pop()?.toLowerCase()??""]:undefined;
}
function parseManifest(value:unknown,prefix:string,user:string):Manifest{
  if(!value||typeof value!=="object")throw Error("Invalid workspace");
  const raw=value as Partial<Manifest>;
  if(!Array.isArray(raw.floors)||!raw.floors.length||raw.floors.length>MAX_FLOORS||typeof raw.activeId!=="string")throw Error("Invalid workspace floors");
  const seen=new Set<string>(),paths=new Set<string>();
  for(const f of raw.floors){
    if(!f||typeof f.id!=="string"||seen.has(f.id)||typeof f.name!=="string"||typeof f.path!=="string"||
       (f.mediaId===undefined?(paths.has(f.path)||!f.path.startsWith(prefix)||!uuid.test(f.path.slice(prefix.length))):(typeof f.mediaId!=="string"||!MEDIA_UUID.test(f.mediaId)||f.path!==mediaPath(user,f.mediaId)))||
       !allowed.has(f.mime)||!f.mime.startsWith(f.kind+"/")||!Number.isInteger(f.bytes)||f.bytes<1||f.bytes>WORKSPACE_MAP_MAX_BYTES||!Number.isInteger(f.level))throw Error("Invalid workspace asset");
    seen.add(f.id);if(!f.mediaId)paths.add(f.path);
  }
  if(!seen.has(raw.activeId))throw Error("Invalid active floor");
  return raw as Manifest;
}
export function createMapWorkspaceClient(client:SupabaseClient,user:string,scope:string){
  if(!uuid.test(user)||!(scope==="personal"||uuid.test(scope)))throw Error("Invalid workspace scope");
  const prefix=user+"/"+scope+"/",bucket=client.storage.from(WORKSPACE_MAP_BUCKET);
  const media=createMediaLibraryClient(client,user),mediaBucket=client.storage.from(MEDIA_BUCKET);
  async function cleanup(paths:string[]){if(paths.length)try{await bucket.remove(paths);}catch{/* Unreferenced immutable assets can be removed later. */}}
  return {
    user,scope,
    async read():Promise<MapSnapshot|null>{
      const {data,error}=await client.from(TABLE).select("user_id,workspace_key,revision,manifest").eq("user_id",user).eq("workspace_key",scope).maybeSingle();
      if(error)throw error;
      if(!data)return null;
      if(data.user_id!==user||data.workspace_key!==scope||!uuid.test(data.revision))throw Error("Invalid workspace identity");
      return {revision:data.revision,manifest:parseManifest(data.manifest,prefix,user)};
    },
    async materialize(snapshot:MapSnapshot,cached?:StoredMap,previous?:MapSnapshot|null):Promise<StoredMap>{
      const saved=normalizeBook(cached?.book,cached);
      const floors:Floor[]=[];
      for(const meta of snapshot.manifest.floors){
        const {path,bytes,mime,...floor}=meta;
        const old=previous?.manifest.floors.find(f=>f.id===floor.id&&f.path===path&&f.mediaId===floor.mediaId);
        const local=cached&&!cached.cloudDirty&&(cached.cloudRevision===snapshot.revision||old)?saved.floors.find(f=>f.id===floor.id&&f.blob.size===bytes&&mimeFor(f)===mime):undefined;
        let blob=local?.blob;
        if(!blob){
          const {data,error}=await (floor.mediaId?mediaBucket:bucket).download(path);
          if(error||!data||data.size!==bytes||data.type!==mime)throw Error("A felhőben lévő térképfájl nem tölthető be.");
          blob=data;
        }
        floors.push({...floor,blob});
      }
      const book=normalizeBook({...snapshot.manifest,floors});
      if(book.floors.length!==snapshot.manifest.floors.length||book.activeId!==snapshot.manifest.activeId)throw Error("Invalid workspace floor book");
      const active=book.floors.find(f=>f.id===book.activeId)!;
      return {...active,book,cloudRevision:snapshot.revision,cloudDirty:false};
    },
    async save(map:StoredMap,base:MapSnapshot|null,reuse=true):Promise<MapSnapshot>{
      const book=normalizeBook(map.book,map);
      if(!book.floors.length)throw Error("Empty workspace");
      const validated=book.floors.map(f=>{
        const mime=mimeFor(f);
        if(!mime||!mime.startsWith(f.kind+"/")||!f.blob.size||f.blob.size>WORKSPACE_MAP_MAX_BYTES)throw new WorkspaceMapSizeError("A felhőtárban egy térképfájl legfeljebb 50 MB lehet, támogatott PNG, JPG, WebP, GIF, WebM vagy MP4 formátumban.");
        return {f,mime};
      });
      const uploaded:string[]=[],floors:RemoteFloor[]=[];
      try{
        for(const {f,mime} of validated){
          const {blob,...meta}=f;
          if(f.mediaId){
            // The account-wide asset is immutable and already uploaded. Validate
            // against its registered metadata before persisting a reference.
            const item=await media.get(f.mediaId);
            if(item.category!=="map"||item.bytes!==blob.size||item.mime!==mime)throw Error("Érvénytelen médiatár-hivatkozás.");
            floors.push({...meta,path:mediaPath(user,item.id),bytes:item.bytes,mime:item.mime});
            continue;
          }
          const previous=reuse?base?.manifest.floors.find(x=>!x.mediaId&&x.id===f.id&&x.bytes===blob.size&&x.mime===mime):undefined;
          const path=previous?.path??prefix+crypto.randomUUID();
          if(!previous){
            const result=await bucket.upload(path,blob.type===mime?blob:blob.slice(0,blob.size,mime),{contentType:mime,upsert:false});
            if(result.error?.code==="23514"&&result.error.message?.includes("manifest"))
          throw new WorkspaceMapSizeError("A térképrétegek és az emeletek leírása meghaladja a 256 KiB-os felhőkorlátot. A helyi példány megmarad.");
        if(result.error)throw result.error;
            uploaded.push(path);
          }
          floors.push({...meta,path,bytes:blob.size,mime});
        }
        const manifest:Manifest={activeId:book.activeId,portals:book.portals,depth:book.depth,floors};
        const revision=crypto.randomUUID();
        const result=base
          ?await client.from(TABLE).update({revision,manifest}).eq("user_id",user).eq("workspace_key",scope).eq("revision",base.revision).select("revision").maybeSingle()
          :await client.from(TABLE).insert({user_id:user,workspace_key:scope,revision,manifest}).select("revision").single();
        if(result.error?.code==="23505"||!result.error&&result.data?.revision!==revision)throw new WorkspaceMapConflict();
        if(result.error)throw result.error;
        // A previous file can no longer be deleted if any committed manifest still references it.
        void cleanup((base?.manifest.floors??[]).filter(f=>!f.mediaId).map(f=>f.path).filter(path=>!floors.some(f=>f.path===path)));
        return {revision,manifest};
      }catch(error){await cleanup(uploaded);throw error;}
    },
    subscribe(refresh:()=>void){
      const channel=client.channel("private-workspace:"+user+":"+scope+":"+crypto.randomUUID())
        .on("postgres_changes",{event:"*",schema:"public",table:TABLE,filter:"user_id=eq."+user},payload=>{
          const row=payload.new as {workspace_key?:string};if(row.workspace_key===scope)refresh();
        }).subscribe(status=>{if(status==="SUBSCRIBED")refresh();});
      return ()=>{void client.removeChannel(channel);};
    }
  };
}
export type MapWorkspaceClient=ReturnType<typeof createMapWorkspaceClient>;
/** A local session identifies its cache; all cloud access is authorized separately by RLS. */
export async function connectMapWorkspace(campaign?:string):Promise<MapWorkspaceClient|null>{
  const client=getOnlineAuthClient();
  if(!client)return null;
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  const user=data.session?.user;
  return user&&!user.is_anonymous?createMapWorkspaceClient(client,user.id,campaign??"personal"):null;
}
