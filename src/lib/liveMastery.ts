import {getLiveMapClient} from "./liveMapClient";
import {publicLabel,canShareToken,type LiveToken} from "./liveTokenProjection";
import type {MapToken} from "@/components/battlemapTokens";
import type {Dimensions} from "@/components/battlemapMath";

type Link={key:string;campaign:string;path:string;ids:Set<string>};
let link:Link|undefined;
export function trackLiveBoard(campaign:string,floor?:string,path?:string,markers:LiveToken[]=[]){
 if(floor&&path&&link?.campaign===campaign&&link.path===path&&link.key==="campaign:"+encodeURIComponent(campaign)+":"+encodeURIComponent(floor)){
  link.ids=new Set(markers.map(m=>m.id));
  return;
 }
 link=floor&&path?{campaign,path,key:"campaign:"+encodeURIComponent(campaign)+":"+encodeURIComponent(floor),ids:new Set(markers.map(m=>m.id))}:undefined;
}
export function mergeEffects(snapshot:LiveToken[],changes:MapToken[],ids:Set<string>,size?:Dimensions){
 return snapshot.map(m=>{
  const t=changes.find(x=>x.id===m.id);
  if(!t||!ids.has(m.id)||!canShareToken(t))return m;
  const label=publicLabel(t);
  return size?{...m,label,x:t.x/size.width,y:t.y/size.height}:{...m,label};
 });
}
let queue=Promise.resolve(true);
export function publishEffects(key:string,changes:MapToken[],size?:Dimensions){
 const board=link;
 if(!board||board.key!==key||!changes.some(t=>board.ids.has(t.id)))return Promise.resolve(true);
 queue=queue.catch(()=>false).then(async()=>{
  for(let attempt=0;attempt<3;attempt++){
   if(board!==link)return false;
   if(await getLiveMapClient().patchPublished(board.campaign,board.path,
     snapshot=>board===link?mergeEffects(snapshot,changes,board.ids,size):snapshot))return board===link;
  }
  return false;
 });
 return queue;
}
