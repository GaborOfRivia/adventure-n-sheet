
import { mediaKind, projectMapPoint, type Dimensions, type MapCamera, type MapMediaKind, type Point } from "./battlemapMath";

import {elevationPixels,type ElevationMode} from "./battlemapElevation";
import type {Senses} from "./battlemapVision";

export type TokenMedia = { blob: Blob; name: string; kind: MapMediaKind };
export type MapToken = Point & { masteryTimers?:{id:string;by:string;phase:'start'|'end'}[]; masteryMarks?:string[]; snapToGrid?:boolean; glb?:import("./builtInMinis").Source; encounter?:import("../lib/hunter").EncounterFacts; model?:import("./portraitSculpt").Triangle[];ring?:string;category?:"Hős"|"NPC"|"Szörny";hero?:import("./tabletopHeroes").Hero; id: string; name: string; style: "portrait" | "topdown"; scale: number; rotation: number; top?: TokenMedia; standee?: TokenMedia; senses?:Senses; invisible?:boolean; illusion?:boolean; grounded?:boolean; elevation?:number; movementMode?:ElevationMode };
export const MAX_TOKEN_BYTES = 20 * 1024 * 1024;
export const TOKEN_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4,.png,.jpg,.jpeg,.webp,.gif,.webm,.mp4";

export function tokenMedia(file: File): TokenMedia | null {
  const kind = mediaKind(file);
  return kind && file.size > 0 && file.size <= MAX_TOKEN_BYTES ? {blob:file,name:file.name,kind} : null;
}
export function displayedMedia(token: MapToken, camera: MapCamera) {
  return camera.mode === "tilted" ? token.standee ?? token.top : token.top ?? token.standee;
}
export function boundToken(point: Point, size: Dimensions): Point {
  return {x:Math.min(size.width,Math.max(0,point.x)),y:Math.min(size.height,Math.max(0,point.y))};
}
// Inverse of the same perspective projection used by the map plane.
export function unprojectMapPoint(point: Point, size: Dimensions, camera: MapCamera,z=0): Point | null {
  if(camera.mode==="top") return point;
  const yaw=camera.yaw*Math.PI/180, tilt=camera.tilt*Math.PI/180;
  const d=Math.max(size.width,size.height)*2;
  const x=point.x-size.width/2,y=point.y-size.height/2;
  const denominator=d*Math.cos(tilt)+y*Math.sin(tilt);
  if(denominator<=1e-6) return null;
  const ry=(y*(d-z*Math.cos(tilt))+d*z*Math.sin(tilt))/denominator, rx=x*(d-ry*Math.sin(tilt)-z*Math.cos(tilt))/d;
  return {x:size.width/2+rx*Math.cos(yaw)+ry*Math.sin(yaw),y:size.height/2-rx*Math.sin(yaw)+ry*Math.cos(yaw)};
}
export function tokenProjection(token: MapToken,size: Dimensions,camera: MapCamera,grid=70) {
  const groundAnchor=projectMapPoint({x:token.x,y:token.y},size,camera);
  if(camera.mode==="top")return {anchor:groundAnchor,depth:1,groundAnchor,groundDepth:1,z:0};
  const a=camera.yaw*Math.PI/180,t=camera.tilt*Math.PI/180,d=Math.max(size.width,size.height)*2;
  const x=token.x-size.width/2,y=token.y-size.height/2;
  const rx=x*Math.cos(a)-y*Math.sin(a),ry=x*Math.sin(a)+y*Math.cos(a);
  // Cap visual height before the perspective plane; stored height remains exact.
  const z=Math.min(elevationPixels(token,grid),d*.3);
  const groundDepth=d/(d-ry*Math.sin(t)),depth=d/(d-ry*Math.sin(t)-z*Math.cos(t));
  const anchor={x:size.width/2+rx*depth,y:size.height/2+(ry*Math.cos(t)-z*Math.sin(t))*depth};
  return {anchor,depth,groundAnchor,groundDepth,z};
}

function openTokens(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("ans-vtt-tokens",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("tokens");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error("A tokentár blokkolva van."));
  });
}
export async function readTokens(key:string):Promise<MapToken[]> {
  const db=await openTokens();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction("tokens","readonly"),req=tx.objectStore("tokens").get(key);
    req.onsuccess=()=>resolve(Array.isArray(req.result)?req.result:[]);
    req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
export async function saveTokens(key:string,tokens:MapToken[]):Promise<void>{
  const db=await openTokens();
  try{await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction("tokens","readwrite");tx.objectStore("tokens").put(tokens,key);
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}

/** Move a token identity and its media in a single IndexedDB transaction. */
export async function transferStoredToken(source:string,destination:string,sourceTokens:MapToken[],token:MapToken):Promise<void>{
  if(source===destination)throw new Error("Azonos emelet.");
  const db=await openTokens();
  try{await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction("tokens","readwrite"),store=tx.objectStore("tokens"),req=store.get(destination);
    req.onsuccess=()=>{
      const tokens:MapToken[]=Array.isArray(req.result)?req.result:[];
      store.put(sourceTokens.filter(t=>t.id!==token.id),source);
      store.put([...tokens.filter(t=>t.id!==token.id),token],destination);
    };
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    req.onerror=()=>reject(req.error);
  });}finally{db.close();}
}

export async function editStoredTarget(key:string,edit:(tokens:MapToken[])=>MapToken|undefined){
 const db=await openTokens();
 try{return await new Promise<MapToken|undefined>((resolve,reject)=>{
  const tx=db.transaction("tokens","readwrite"),store=tx.objectStore("tokens"),req=store.get(key);
  let result:MapToken|undefined;
  req.onsuccess=()=>{
   const tokens:MapToken[]=Array.isArray(req.result)?req.result:[];
   const next=edit(tokens);
   if(!next)return;
   result=next;
   store.put(tokens.map(t=>t.id===next.id?next:t),key);
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=()=>reject(tx.error);
 });}finally{db.close()}
}

export async function tickStoredTokens(key:string,update:(t:MapToken)=>MapToken){
 const db=await openTokens();
 try{await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction("tokens","readwrite"),store=tx.objectStore("tokens"),req=store.get(key);
  req.onsuccess=()=>{
   if(!Array.isArray(req.result))return;
   const tokens:MapToken[]=req.result,next=tokens.map(update);
   if(next.some((t,i)=>t!==tokens[i]))store.put(next,key);
  };
  tx.oncomplete=()=>resolve();
  tx.onabort=()=>reject(tx.error);
 });}finally{db.close()}
}
