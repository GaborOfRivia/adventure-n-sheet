import {publishEffects} from "@/lib/liveMastery";
import {pushMini,tickMarks,type Field} from "./masteryMotion";
import {tokenDistance,tokenElevation} from "./battlemapElevation";
import {tickStoredTokens,editStoredTarget,type MapToken} from "./battlemapTokens";
import {activeHero} from "@/lib/accountHeroes";

type Row={id:string;name:string;distance:number};
let last:{field?:Field;key?:string;selection?:string;owner:string;hero:string;source:string;tokens:MapToken[];grid:number;rows:Row[]}|undefined;
export function mapTargets(tokens:MapToken[],source:string,grid:number):Row[]{
  const origin=tokens.find(t=>t.id===source);
  if(!origin)return [];
  return tokens.filter(t=>t.id!==source&&!t.invisible&&!t.illusion).map(t=>({
    id:t.id,name:t.name||"Névtelen",distance:tokenDistance(origin,t,grid).spatial
  })).sort((a,b)=>a.distance-b.distance);
}
export function rememberTargets(tokens:MapToken[],grid:number,key?:string,selection?:string,field?:Field){
  const hero=activeHero(),source=hero?.sheet.linkedMiniId;
  last=hero&&source?{key,selection,field,owner:hero.owner_id,hero:hero.id,source,grid,tokens:tokens.filter(t=>!t.invisible&&!t.illusion),rows:mapTargets(tokens,source,grid)}:undefined;
}
export function recentTargets(source?:string){
  const hero=activeHero();
  return last&&source&&source===last.source&&hero?.id===last.hero&&hero.owner_id===last.owner?last.rows:[];
}

export function targetSeparation(source:string|undefined,a:string,b:string){
  const visible=recentTargets(source);
  if(!last||!visible.some(t=>t.id===a)||!visible.some(t=>t.id===b))return undefined;
  const first=last.tokens.find(t=>t.id===a),second=last.tokens.find(t=>t.id===b);
  return first&&second?tokenDistance(first,second,last.grid).spatial:undefined;
}

export function encounterFor(source:string|undefined,id:string|undefined){
  if(!id||!recentTargets(source).some(t=>t.id===id))return;
  return last?.tokens.find(t=>t.id===id)?.encounter;
}

export function eagleTargets(source?:string){
 const visible=recentTargets(source),map=last;
 const origin=map?.tokens.find(t=>t.id===source);
 if(!origin||!map)return [];
 return visible.flatMap(row=>{
  const t=map.tokens.find(x=>x.id===row.id);
  if(!t)return [];
  const feet=5/Math.max(1,map.grid);
  return [{...row,x:(t.x-origin.x)*feet,y:(t.y-origin.y)*feet,z:tokenElevation(t)-tokenElevation(origin)}];
 });
}

export function masteryMap(source?:string){
 const rows=recentTargets(source);
 return last?.key&&rows.length?{key:last.key,rows,selection:rows.find(r=>r.id===last?.selection)?.id}:undefined;
}
export async function applyOnMap(source:string|undefined,key:string,id:string,edit:(t:MapToken)=>MapToken|undefined,action?:string,feet?:number){
 const map=last;
 const row=masteryMap(source)?.rows.find(r=>r.id===id);
 if(!row||!map||map.key!==key)return;
 const result=await editStoredTarget(key,tokens=>{
  if(last!==map||!recentTargets(source).some(t=>t.id===id)||!tokens.some(t=>t.id===source))return;
  const target=tokens.find(t=>t.id===id);
  if(!target||target.invisible||target.illusion||(target.name||"Névtelen")!==row.name)return;
  if(action==="push")return pushMini(tokens,map.source,target,feet??0,map.grid,map.field);
  const next=edit(target);
  if(!next||!action||!["vex","slow","numb","sap"].includes(action))return next;
  return {...next,masteryTimers:[...next.masteryTimers??[],{id:action,by:actor(map),phase:"start" as const}]};
 });
 if(result&&last===map){
  map.tokens=map.tokens.map(t=>t.id===id?result:t);
  if(action==="push")map.rows=mapTargets(map.tokens,map.source,map.grid);
 }
 if(result&&action&&action!=="graze"&&!await publishEffects(key,[result],action==="push"?map.field?.size:undefined))throw Error("live-sync");
 return result;
}

const actor=(m:{owner:string;hero:string;source:string})=>JSON.stringify([m.owner,m.hero,m.source]);
export async function masteryTurn(source:string|undefined,phase:"start"|"end"){
 const map=last,hero=activeHero();
 if(!map?.key||!source||source!==map.source||hero?.id!==map.hero||hero.owner_id!==map.owner)return;
 const by=actor(map);
 const changed:MapToken[]=[];
 await tickStoredTokens(map.key,t=>{
  const next=tickMarks(t,by,phase);
  if(next!==t)changed.push(next);
  return next;
 });
 if(changed.length&&!await publishEffects(map.key,changed))throw Error("live-sync");
}
