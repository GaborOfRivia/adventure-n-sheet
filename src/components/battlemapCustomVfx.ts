
import {mediaKind,type MapMediaKind,type Point} from "./battlemapMath";
import type {VfxPreset,VfxInstance} from "./battlemapVfx";

export type CustomVfxAsset={id:string;name:string;blob:Blob;kind:MapMediaKind};
export type CustomVfxPlacement={orientation:"ground"|"upright";aim:"point"|"line";opacity:number;rotation:number};
export const DEFAULT_CUSTOM_PLACEMENT:CustomVfxPlacement={orientation:"ground",aim:"point",opacity:1,rotation:0};
export const CUSTOM_VFX_MAX_BYTES=20*1024*1024;
export const CUSTOM_VFX_MAX_ASSETS=30;
export const CUSTOM_VFX_ACCEPT="image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4,.png,.jpg,.jpeg,.webp,.gif,.webm,.mp4";

export function customAsset(file:File,id:string):CustomVfxAsset|null{
  const kind=mediaKind(file);
  if(!kind||!file.size||file.size>CUSTOM_VFX_MAX_BYTES)return null;
  return {id:"custom:"+id,name:file.name.replace(/\.[^.]+$/,"").slice(0,80)||"Saját effekt",blob:file,kind};
}
export function customPreset(asset:CustomVfxAsset,options:CustomVfxPlacement):VfxPreset{
  return {id:asset.id,name:asset.name,group:"Saját effektek",shape:"aura",color:"#bc90ff",glow:"#f4dfff",radius:1,duration:3000,aim:options.aim};
}
export function customPosition(e:VfxInstance,now:number,aim:CustomVfxPlacement["aim"]):Point{
  if(aim==="point")return e.target;
  const t=Math.max(0,Math.min(1,(now-e.createdAt)/e.duration));
  return {x:e.source.x+(e.target.x-e.source.x)*t,y:e.source.y+(e.target.y-e.source.y)*t};
}
function db():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("ans-vtt-custom-vfx",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("library");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error("Effect library blocked"));
  });
}
export async function readCustomVfx():Promise<CustomVfxAsset[]>{
  const d=await db();try{return await new Promise((resolve,reject)=>{
    const tx=d.transaction("library","readonly"),req=tx.objectStore("library").get("assets");
    req.onsuccess=()=>resolve(Array.isArray(req.result)?req.result:[]);req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);
  });}finally{d.close();}
}
export async function saveCustomVfx(assets:CustomVfxAsset[]):Promise<void>{
  const d=await db();try{await new Promise<void>((resolve,reject)=>{
    const tx=d.transaction("library","readwrite");tx.objectStore("library").put(assets,"assets");
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{d.close();}
}
