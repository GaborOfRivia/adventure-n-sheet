
import type {Dimensions,Grid,MapMediaKind,Point} from "./battlemapMath";
export type FloorAsset={blob:Blob;name:string;kind:MapMediaKind;id?:string;mediaId?:string|undefined};
export type Floor=FloorAsset&{layers?:import("./floorLayers").FloorLayers;id:string;level:number;label:string;width:number;height:number;offsetX:number;offsetY:number};
export type Cell=Point&{size:number};
export type Portal={id:string;from:string;to:string;entry:Cell;exit:Cell;bidirectional:boolean;name:string};
export type DepthSettings={mode:"ascend"|"fade"|"instant";duration:number;drop:number;blur:number;darkness:number;desaturation:number;showBelow:boolean};
export const DEFAULT_DEPTH:DepthSettings={mode:"ascend",duration:1.2,drop:40,blur:4,darkness:35,desaturation:60,showBelow:true};
export type FloorBook={floors:Floor[];activeId:string;portals:Portal[];depth:DepthSettings};
export const MAX_FLOORS=12;
export const MAX_PORTALS=96;
export const emptyBook=():FloorBook=>({floors:[],activeId:"",portals:[],depth:{...DEFAULT_DEPTH}});
export const mapIdentity=(asset:FloorAsset)=>asset.id??JSON.stringify([asset.name,asset.blob.size,asset.blob.type]);
export const floorLabel=(n:number)=>n===0?"Földszint":n<0?Math.abs(n)+". pinceszint":n+". emelet";
const bounded=(n:unknown,min:number,max:number,fallback:number)=>typeof n==="number"&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
export function normalizeDepth(raw:unknown):DepthSettings{
  const d=raw&&typeof raw==="object"?raw as Partial<DepthSettings>:{};
  return {mode:d.mode==="instant"||d.mode==="fade"?d.mode:"ascend",duration:bounded(d.duration,.2,3,1.2),drop:bounded(d.drop,0,100,40),blur:bounded(d.blur,0,12,4),darkness:bounded(d.darkness,0,100,35),desaturation:bounded(d.desaturation,0,100,60),showBelow:d.showBelow!==false};
}
export function normalizeBook(raw:unknown,legacy?:FloorAsset):FloorBook{
  const data=raw&&typeof raw==="object"?raw as Partial<FloorBook>:{};
  const seen=new Set<string>(),levels=new Set<number>();
  const floors:Floor[]=[];
  if(Array.isArray(data.floors))for(const f of data.floors){
    if(floors.length>=MAX_FLOORS||!f||typeof f.id!=="string"||seen.has(f.id)||!Number.isInteger(f.level)||levels.has(f.level)||!(f.blob instanceof Blob)||(f.kind!=="image"&&f.kind!=="video")||typeof f.name!=="string")continue;
    floors.push({...f,label:typeof f.label==="string"&&f.label.trim()?f.label.slice(0,70):floorLabel(f.level),width:bounded(f.width,0,100000,0),height:bounded(f.height,0,100000,0),offsetX:bounded(f.offsetX,-100000,100000,0),offsetY:bounded(f.offsetY,-100000,100000,0)});
    seen.add(f.id);levels.add(f.level);
  }
  if(!floors.length&&legacy&&legacy.blob instanceof Blob&&(legacy.kind==="image"||legacy.kind==="video")){
    const {blob,name,kind,mediaId}=legacy;const id=mapIdentity(legacy);floors.push({blob,name,kind,mediaId,id,level:0,label:floorLabel(0),width:0,height:0,offsetX:0,offsetY:0});seen.add(id);
  }
  function validCell(c:unknown):c is Cell{
    return !!c&&typeof c==="object"&&["x","y","size"].every(k=>{const v=(c as Record<string,unknown>)[k];return typeof v==="number"&&Number.isFinite(v)&&v>=0;})&&(c as Cell).size>0;
  }
  const portals=Array.isArray(data.portals)?data.portals.filter(p=>p&&typeof p.id==="string"&&typeof p.name==="string"&&p.from!==p.to&&seen.has(p.from)&&seen.has(p.to)&&validCell(p.entry)&&validCell(p.exit)).slice(0,MAX_PORTALS):[];
  return {floors: floors.sort((a,b)=>a.level-b.level),activeId:floors.some(f=>f.id===data.activeId)?data.activeId!:floors[0]?.id??"",portals,depth:normalizeDepth(data.depth)};
}
export function nextLevel(floors:Floor[],direction:1|-1){
  return !floors.length?0:direction===1?Math.max(...floors.map(f=>f.level))+1:Math.min(...floors.map(f=>f.level))-1;
}
export function portalCell(p:Point,grid:Grid,size:Dimensions):Cell{
  const cell=grid.size,clip=(n:number,max:number)=>Math.max(0,Math.min(max,n));
  return {x:clip(Math.floor((p.x-grid.x)/cell)*cell+grid.x+cell/2,size.width),y:clip(Math.floor((p.y-grid.y)/cell)*cell+grid.y+cell/2,size.height),size:cell};
}
export function cellContains(c:Cell,p:Point){return Math.abs(c.x-p.x)<=c.size/2&&Math.abs(c.y-p.y)<=c.size/2;}
export function findPortal(portals:Portal[],floor:string,from:Point,to:Point):{portal:Portal;target:string;point:Point}|null{
  for(const p of portals){
    const direct=p.from===floor,reverse=p.bidirectional&&p.to===floor;
    if(!direct&&!reverse)continue;
    const entry=direct?p.entry:p.exit,exit=direct?p.exit:p.entry;
    if(!cellContains(entry,from)&&cellContains(entry,to))return {portal:p,target:direct?p.to:p.from,point:{x:exit.x,y:exit.y}};
  }
  return null;
}
