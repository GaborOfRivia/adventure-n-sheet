
import type {Dimensions,Point} from "./battlemapMath";
import {tokenGrounded} from "./battlemapElevation";
import type {MapToken} from "./battlemapTokens";
import {lightBlockers,resolveLight,visibilityPolygon,type MapLight} from "./battlemapLighting";
import type {TerrainObject} from "./battlemapTerrain";

export const SENSES=[["normal","Normál látás"],["darkvision","Sötétlátás"],["blindsight","Vaklátás"],["truesight","Igazlátás"],["tremorsense","Rezgésérzékelés"]] as const;
export type Sense=typeof SENSES[number][0];
export type Senses=Record<Sense,number>;
export function normalizeSenses(raw:unknown):Senses {
  const values=raw&&typeof raw==="object"?raw as Partial<Senses>:{};
  return Object.fromEntries(SENSES.map(([key])=>{const n=values[key];return [key,typeof n==="number"&&Number.isFinite(n)?Math.min(600,Math.max(0,n)):key==="normal"?120:0];})) as Senses;
}
export type Region={points:Point[];clip?:Point[];sense:Sense};
export type Detection="normal"|"blindsight"|"truesight"|"tremorsense";
export type Vision={regions:Region[];special:Point[][];detections:Map<string,Detection>};
export function inside(point:Point,polygon:readonly Point[]):boolean {
  let yes=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i],b=polygon[j];
    if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)yes=!yes;
  }
  return yes;
}
export function inRegion(p:Point,r:Region){return inside(p,r.points)&&(!r.clip||inside(p,r.clip));}
export function computeVision(observer:MapToken,tokens:MapToken[],terrain:TerrainObject[],lights:MapLight[],size:Dimensions,grid:number,mode:"day"|"dusk"|"night"):Vision{
  const senses=normalizeSenses(observer.senses),blockers=lightBlockers(terrain,size);
  const px=(feet:number)=>feet/5*grid;
  const polygon=(sense:Sense)=>senses[sense]>0?visibilityPolygon(observer,px(senses[sense]),blockers):[];
  const normal=polygon("normal"),dark=polygon("darkvision"),blind=polygon("blindsight"),trueSight=polygon("truesight");
  const regions:Region[]=[];
  if(normal.length){
    if(mode!=="night")regions.push({points:normal,sense:"normal"});
    else for(const light of lights.filter(l=>l.enabled&&l.intensity>0)){
      const l=resolveLight(light,tokens);
      if(Math.hypot(l.x-observer.x,l.y-observer.y)>l.radius+px(senses.normal))continue;
      regions.push({points:normal,clip:visibilityPolygon(l,l.radius,blockers),sense:"normal"});
    }
  }
  for(const [sense,points] of [["darkvision",dark],["blindsight",blind],["truesight",trueSight]] as const)if(points.length)regions.push({points,sense});
  const detections=new Map<string,Detection>();
  for(const t of tokens){
    if(t.id===observer.id){detections.set(t.id,"normal");continue;}
    const within=(poly:Point[])=>poly.length>0&&inside(t,poly);
    if(within(trueSight)&&(t.invisible||t.illusion)){detections.set(t.id,"truesight");continue;}
    if(within(blind)&&t.invisible){detections.set(t.id,"blindsight");continue;}
    if(!t.invisible&&regions.some(r=>inRegion(t,r))){detections.set(t.id,"normal");continue;}
    if(within(blind)){detections.set(t.id,"blindsight");continue;}
    if(tokenGrounded(observer)&&tokenGrounded(t)&&!t.illusion&&senses.tremorsense>0&&Math.hypot(t.x-observer.x,t.y-observer.y)<=px(senses.tremorsense))detections.set(t.id,"tremorsense");
  }
  return {regions,special:[dark,blind,trueSight].filter(p=>p.length>0),detections};
}
export const MEMORY_GRID=48;
export function explore(previous:readonly number[],regions:Region[],size:Dimensions):number[]{
  const seen=new Set(previous);
  // Coarse persistent grid for exploration, independent of resolution and camera.
  for(let y=0;y<MEMORY_GRID;y++)for(let x=0;x<MEMORY_GRID;x++){
    const id=y*MEMORY_GRID+x;
    if(!seen.has(id)&&regions.some(r=>inRegion({x:(x+.5)*size.width/MEMORY_GRID,y:(y+.5)*size.height/MEMORY_GRID},r)))seen.add(id);
  }
  return seen.size===previous.length?previous as number[]:[...seen].sort((a,b)=>a-b);
}
export function normalizeMemory(raw:unknown):number[]{return Array.isArray(raw)?[...new Set(raw.filter(n=>Number.isInteger(n)&&n>=0&&n<MEMORY_GRID**2))]:[];}

// Apply only to the current observer. Never write class bonuses into map data.
export function pactObserver(t:MapToken,hero?:{linkedMiniId?:string;prayers?:string[];thirdEye?:string;subclasses?:Record<string,string>;classLevels?:{classId:string;level:number}[]}):MapToken{
  if(!hero?.linkedMiniId||hero.linkedMiniId!==t.id)return t;
  const devil=hero.prayers?.includes("devil"),witch=hero.prayers?.includes("witch");
  const darkEye=hero.thirdEye==="dark"&&hero.subclasses?.wizard==="diviner"&&hero.classLevels?.some(c=>c.classId==="wizard"&&c.level>=10);
  if(!devil&&!witch&&!darkEye)return t;
  const senses=normalizeSenses(t.senses);
  if(devil||darkEye)senses.darkvision=Math.max(120,senses.darkvision);
  if(witch)senses.truesight=Math.max(60,senses.truesight);
  return {...t,senses};
}
