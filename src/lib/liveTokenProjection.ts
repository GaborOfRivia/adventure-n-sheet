import {labels} from "@/components/masteryMarks";
export function publicLabel(t:MapToken){
 const marks=Object.keys(labels).filter(id=>t.masteryMarks?.includes(id)).map(id=>labels[id]);
 const suffix=marks.length?" ⟡ "+marks.join(" · "):"";
 return (t.name.trim()||"Token").slice(0,80-suffix.length)+suffix;
}
import type { MapToken } from "@/components/battlemapTokens";
import type { Dimensions } from "@/components/battlemapMath";
export const MAX_LIVE_TOKENS=150;
export type LiveTokenArt={path:string;kind:"image"|"video";style:"portrait"|"topdown";rotation:number};
export type LiveToken={id:string;label:string;x:number;y:number;diameter:number;art?:LiveTokenArt};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export function validArtPath(path:unknown,mapPath?:string):path is string{
  if(typeof path!=="string")return false;const parts=path.split("/");return parts.length===3&&parts.every(p=>uuid.test(p))&&(!mapPath||parts.slice(0,2).join("/")===mapPath);
}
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
    result.push({id:t.id,label:publicLabel(t),x:bounded(t.x/size.width,0,1),y:bounded(t.y/size.height,0,1),diameter:bounded(gridSize*t.scale/size.width,.0001,1)});
  }
  return result.sort((a,b)=>a.id.localeCompare(b.id));
}
export function parseLiveTokens(value:unknown,mapPath?:string):LiveToken[]{
  if(!Array.isArray(value)||value.length>MAX_LIVE_TOKENS)throw new Error("invalid token projection");
  const seen=new Set<string>();
  return value.map(t=>{
    if(!t||typeof t!=="object"||Object.keys(t).length!==(Object.prototype.hasOwnProperty.call(t,"art")?6:5)||typeof t.id!=="string"||!t.id||t.id.length>128||seen.has(t.id)||typeof t.label!=="string"||!t.label||t.label.length>80||!finite(t.x)||t.x<0||t.x>1||!finite(t.y)||t.y<0||t.y>1||!finite(t.diameter)||t.diameter<.0001||t.diameter>1)throw new Error("invalid token");
    seen.add(t.id);const base:LiveToken={id:t.id,label:t.label,x:t.x,y:t.y,diameter:t.diameter};
    if(Object.prototype.hasOwnProperty.call(t,"art")){const a=t.art;if(!a||typeof a!=="object"||Object.keys(a).length!==4||!validArtPath(a.path,mapPath)||(a.kind!=="image"&&a.kind!=="video")||(a.style!=="portrait"&&a.style!=="topdown")||!finite(a.rotation)||a.rotation< -360||a.rotation>360)throw new Error("invalid token art");base.art={path:a.path,kind:a.kind,style:a.style,rotation:a.rotation};}
    return base;
  });
}
