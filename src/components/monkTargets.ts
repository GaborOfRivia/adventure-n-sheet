import {tokenDistance} from "./battlemapElevation";
import type {MapToken} from "./battlemapTokens";
import {activeHero} from "@/lib/accountHeroes";

type Row={id:string;name:string;distance:number};
let last:{owner:string;hero:string;source:string;rows:Row[]}|undefined;
export function mapTargets(tokens:MapToken[],source:string,grid:number):Row[]{
  const origin=tokens.find(t=>t.id===source);
  if(!origin)return [];
  return tokens.filter(t=>t.id!==source&&!t.invisible&&!t.illusion).map(t=>({
    id:t.id,name:t.name||"Névtelen",distance:tokenDistance(origin,t,grid).spatial
  })).sort((a,b)=>a.distance-b.distance);
}
export function rememberTargets(tokens:MapToken[],grid:number){
  const hero=activeHero(),source=hero?.sheet.linkedMiniId;
  last=hero&&source?{owner:hero.owner_id,hero:hero.id,source,rows:mapTargets(tokens,source,grid)}:undefined;
}
export function recentTargets(source?:string){
  const hero=activeHero();
  return last&&source&&source===last.source&&hero?.id===last.hero&&hero.owner_id===last.owner?last.rows:[];
}
