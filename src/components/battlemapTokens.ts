
import { mediaKind, projectMapPoint, type Dimensions, type MapCamera, type MapMediaKind, type Point } from "./battlemapMath";

import type {Senses} from "./battlemapVision";

export type TokenMedia = { blob: Blob; name: string; kind: MapMediaKind };
export type MapToken = Point & { id: string; name: string; style: "portrait" | "topdown"; scale: number; rotation: number; top?: TokenMedia; standee?: TokenMedia; senses?:Senses; invisible?:boolean; illusion?:boolean; grounded?:boolean };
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
export function unprojectMapPoint(point: Point, size: Dimensions, camera: MapCamera): Point | null {
  if(camera.mode==="top") return point;
  const yaw=camera.yaw*Math.PI/180, tilt=camera.tilt*Math.PI/180;
  const d=Math.max(size.width,size.height)*2;
  const x=point.x-size.width/2,y=point.y-size.height/2;
  const denominator=d*Math.cos(tilt)+y*Math.sin(tilt);
  if(denominator<=1e-6) return null;
  const ry=y*d/denominator, rx=x*(d-ry*Math.sin(tilt))/d;
  return {x:size.width/2+rx*Math.cos(yaw)+ry*Math.sin(yaw),y:size.height/2-rx*Math.sin(yaw)+ry*Math.cos(yaw)};
}
export function tokenProjection(token: MapToken,size: Dimensions,camera: MapCamera) {
  const anchor=projectMapPoint(token,size,camera);
  const a=camera.yaw*Math.PI/180, t=camera.tilt*Math.PI/180;
  const d=Math.max(size.width,size.height)*2;
  const y=(token.x-size.width/2)*Math.sin(a)+(token.y-size.height/2)*Math.cos(a);
  return {anchor,depth:camera.mode==="top"?1:d/(d-y*Math.sin(t))};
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
