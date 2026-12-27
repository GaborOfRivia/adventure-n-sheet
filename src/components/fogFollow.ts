import type {Dimensions,Point} from "./battlemapMath";
import type {Region} from "./battlemapVision";
import {opticalRegions,type FogFrame} from "./fogRaster";
import type {FogPresentation} from "./fogScene";

export type FogPlan={revision:string;capture:(previous?:Promise<Blob|undefined>)=>Promise<FogFrame>};
export type FogFollow={player:string;observer:string;floor:string;session:string;path:string;revision:string;digest?:string;retryAt:number;failures:number};

// Exact optical geometry only; unrelated token changes don't trigger another upload.
export function fogRevision(size:Dimensions,regions:readonly Region[],observer?:Point,presentation?:FogPresentation):string{
  return JSON.stringify([size.width,size.height,opticalRegions(regions),observer?[observer.x,observer.y]:null,presentation??null]);
}
export async function fogFrameDigest(blob:Blob):Promise<string|undefined>{
  try{const hash=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");}catch{return undefined;}
}
export function replaceFollow(list:readonly FogFollow[],player:string,next?:FogFollow):FogFollow[]{
  return [...list.filter(b=>b.player!==player),...(next?[next]:[])];
}
export function nextFogUpdate(list:readonly FogFollow[],floor:string|null,now:number,after:string,plan:(observer:string)=>FogPlan|null):{binding:FogFollow;plan:FogPlan}|null{
  if(!floor||!list.length)return null;
  const start=(list.findIndex(b=>b.player===after)+1)%list.length;
  for(let i=0;i<list.length;i++){
    const binding=list[(start+i)%list.length];
    if(binding.floor!==floor||binding.retryAt>now)continue;
    const candidate=plan(binding.observer);
    if(candidate&&candidate.revision!==binding.revision)return {binding,plan:candidate};
  }
  return null;
}
export function sameFogStream(oldPath:string|null,newPath:string):boolean{
  return !!oldPath&&oldPath.split("/").length===4&&newPath.split("/").length===4&&oldPath.split("/").slice(0,3).join("/")===newPath.split("/").slice(0,3).join("/");
}
