import {tokenDistance,tokenElevation} from "./battlemapElevation";
import type {MapToken} from "./battlemapTokens";
import {activeHero} from "@/lib/accountHeroes";

type Row={id:string;name:string;distance:number};
let last:{owner:string;hero:string;source:string;tokens:MapToken[];grid:number;rows:Row[]}|undefined;
export function mapTargets(tokens:MapToken[],source:string,grid:number):Row[]{
  const origin=tokens.find(t=>t.id===source);
  if(!origin)return [];
  return tokens.filter(t=>t.id!==source&&!t.invisible&&!t.illusion).map(t=>({
    id:t.id,name:t.name||"Névtelen",distance:tokenDistance(origin,t,grid).spatial
  })).sort((a,b)=>a.distance-b.distance);
}
export function rememberTargets(tokens:MapToken[],grid:number){
  const hero=activeHero(),source=hero?.sheet.linkedMiniId;
  last=hero&&source?{owner:hero.owner_id,hero:hero.id,source,grid,tokens:tokens.filter(t=>!t.invisible&&!t.illusion),rows:mapTargets(tokens,source,grid)}:undefined;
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
