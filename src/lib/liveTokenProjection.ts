import type { MapToken } from "@/components/battlemapTokens";
import type { Dimensions } from "@/components/battlemapMath";
export const MAX_LIVE_TOKENS=150;
export type LiveToken={id:string;label:string;x:number;y:number;diameter:number};
const bounded=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const finite=(v:unknown):v is number=>typeof v==="number"&&Number.isFinite(v);
export function canShareToken(t:MapToken){return !t.invisible&&!t.illusion;}
export function projectLiveTokens(tokens:readonly MapToken[],chosen:ReadonlySet<string>,size:Dimensions,gridSize:number):LiveToken[]{
  if(!finite(size.width)||!finite(size.height)||size.width<=0||size.height<=0||!finite(gridSize)||gridSize<=0)return [];
  const seen=new Set<string>(),result:LiveToken[]=[];
  for(const t of tokens){
    if(result.length>=MAX_LIVE_TOKENS)break;
    if(!chosen.has(t.id)||!canShareToken(t)||!t.id||t.id.length>128||seen.has(t.id)||!finite(t.x)||!finite(t.y)||!finite(t.scale))continue;
    seen.add(t.id);
    result.push({id:t.id,label:t.name.trim().slice(0,80)||"Token",x:bounded(t.x/size.width,0,1),y:bounded(t.y/size.height,0,1),diameter:bounded(gridSize*t.scale/size.width,.0001,1)});
  }
  return result.sort((a,b)=>a.id.localeCompare(b.id));
}
export function parseLiveTokens(value:unknown):LiveToken[]{
  if(!Array.isArray(value)||value.length>MAX_LIVE_TOKENS)throw new Error("invalid token projection");
  const seen=new Set<string>();
  return value.map(t=>{
    if(!t||typeof t!=="object"||Object.keys(t).length!==5||typeof t.id!=="string"||!t.id||t.id.length>128||seen.has(t.id)||typeof t.label!=="string"||!t.label||t.label.length>80||!finite(t.x)||t.x<0||t.x>1||!finite(t.y)||t.y<0||t.y>1||!finite(t.diameter)||t.diameter<.0001||t.diameter>1)throw new Error("invalid token");
    seen.add(t.id);return {id:t.id,label:t.label,x:t.x,y:t.y,diameter:t.diameter};
  });
}
