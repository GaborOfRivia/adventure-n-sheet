
import type {Dimensions,Point} from "./battlemapMath";
import type {TerrainObject} from "./battlemapTerrain";

export type LightKind="torch"|"lantern"|"campfire"|"magic";
export type MapLight=Point&{id:string;kind:LightKind;name:string;radius:number;intensity:number;color:string;flicker:boolean;enabled:boolean;tokenId?:string};
export type Segment={a:Point;b:Point};
export const LIGHT_PRESETS:Record<LightKind,{name:string;radius:number;color:string;intensity:number;flicker:boolean}>={
  torch:{name:"Fáklya",radius:4,color:"#ffad4d",intensity:.9,flicker:true},
  lantern:{name:"Lámpás",radius:6,color:"#ffd691",intensity:.85,flicker:false},
  campfire:{name:"Tábortűz",radius:5,color:"#ff8138",intensity:.95,flicker:true},
  magic:{name:"Mágikus fény",radius:6,color:"#a6b8ff",intensity:.85,flicker:false},
};
export const MAX_LIGHTS=24;
export function createLight(kind:LightKind,point:Point,grid:number,id:string):MapLight{
  const {name,radius,color,intensity,flicker}=LIGHT_PRESETS[kind];
  return {id,kind,name,x:point.x,y:point.y,radius:radius*grid,color,intensity,flicker,enabled:true};
}
export function normalizeLights(value:unknown):MapLight[]{
  if(!Array.isArray(value))return [];
  const finite=(v:unknown)=>typeof v==="number"&&Number.isFinite(v);
  return value.filter((o):o is MapLight=>!!o&&typeof o.id==="string"&&typeof o.name==="string"&&Object.prototype.hasOwnProperty.call(LIGHT_PRESETS,o.kind)&&[o.x,o.y,o.radius,o.intensity].every(finite)&&typeof o.color==="string"&&/^#[0-9a-f]{6}$/i.test(o.color))
    .slice(0,MAX_LIGHTS).map(o=>({...o,radius:Math.min(3600,Math.max(1,o.radius)),intensity:Math.min(1,Math.max(0,o.intensity)),flicker:!!o.flicker,enabled:o.enabled!==false,tokenId:typeof o.tokenId==="string"?o.tokenId:undefined}));
}
export function resolveLight(light:MapLight,tokens:readonly (Point&{id:string})[]):MapLight{
  const token=tokens.find(t=>t.id===light.tokenId);
  return token?{...light,x:token.x,y:token.y}:light;
}
// The door leaf blocks light only in its current rotated position. Fences are not opaque.
export function lightBlockers(objects:readonly TerrainObject[],size:Dimensions):Segment[]{
  const result:Segment[]=[{a:{x:0,y:0},b:{x:size.width,y:0}},{a:{x:size.width,y:0},b:{x:size.width,y:size.height}},{a:{x:size.width,y:size.height},b:{x:0,y:size.height}},{a:{x:0,y:size.height},b:{x:0,y:0}}];
  for(const o of objects){
    if(o.kind!=="wall"&&o.kind!=="door")continue;
    const a=o.rotation*Math.PI/180,len=o.length*o.scale;
    const half=o.kind==="door"?len*.45:len*.5;
    const p={x:o.x-Math.cos(a)*half,y:o.y-Math.sin(a)*half};
    const dir=o.kind==="door"&&o.open?a+Math.PI/2:a;
    result.push({a:p,b:{x:p.x+Math.cos(dir)*half*2,y:p.y+Math.sin(dir)*half*2}});
  }
  return result;
}
const cross=(a:Point,b:Point)=>a.x*b.y-a.y*b.x;
export function rayDistance(origin:Point,angle:number,segment:Segment):number|null{
  const d={x:Math.cos(angle),y:Math.sin(angle)},s={x:segment.b.x-segment.a.x,y:segment.b.y-segment.a.y},v={x:segment.a.x-origin.x,y:segment.a.y-origin.y};
  const den=cross(d,s);
  if(Math.abs(den)<1e-8)return null;
  const t=cross(v,s)/den,u=cross(v,d)/den;
  return t>1e-5&&u>=-1e-7&&u<=1+1e-7?t:null;
}
export function visibilityPolygon(origin:Point,radius:number,segments:readonly Segment[]):Point[]{
  const nearby=segments.filter(s=>Math.min(s.a.x,s.b.x)<=origin.x+radius&&Math.max(s.a.x,s.b.x)>=origin.x-radius&&Math.min(s.a.y,s.b.y)<=origin.y+radius&&Math.max(s.a.y,s.b.y)>=origin.y-radius);
  const angles=Array.from({length:96},(_,i)=>-Math.PI+i*Math.PI*2/96);
  for(const segment of nearby)for(const p of [segment.a,segment.b]){
    const a=Math.atan2(p.y-origin.y,p.x-origin.x);
    for(const delta of [-.0001,0,.0001]){const angle=a+delta;angles.push(Math.atan2(Math.sin(angle),Math.cos(angle)));}
  }
  return angles.sort((a,b)=>a-b).map(angle=>{
    let distance=radius;
    for(const segment of nearby){const d=rayDistance(origin,angle,segment);if(d!==null)distance=Math.min(distance,d);}
    return {x:origin.x+Math.cos(angle)*distance,y:origin.y+Math.sin(angle)*distance};
  });
}
export function ambientColor(mode:"day"|"dusk"|"night"){return mode==="night"?"#081633":mode==="dusk"?"#8a401c":"#000000";}
