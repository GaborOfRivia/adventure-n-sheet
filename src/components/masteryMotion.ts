import type {MapToken} from "./battlemapTokens";
import {footprintRadius,moveWithCollision,type Barrier} from "./battlemapCollision";
import {elevationPixels} from "./battlemapElevation";
import type {Dimensions} from "./battlemapMath";

export type Field={size:Dimensions;barriers:Barrier[]};
export function pushMini(tokens:MapToken[],source:string,t:MapToken,feet:number,grid:number,field?:Field){
 const a=tokens.find(x=>x.id===source);
 if(!field||!a||a.id===t.id||t.illusion||t.invisible||!(feet>0&&feet<=10&&grid>0))return;
 const z=elevationPixels(t,grid);
 if(z!==elevationPixels(a,grid))return;
 const dx=t.x-a.x,dy=t.y-a.y,len=Math.hypot(dx,dy);
 if(!len)return;
 const k=feet*grid/(5*len),x=t.x+dx*k,y=t.y+dy*k;
 const radius=footprintRadius(grid,t.scale);
 if(x<radius||y<radius||x>field.size.width-radius||y>field.size.height-radius)return;
 if(moveWithCollision(t,{x,y},radius,field.barriers,field.size,z).blocked)return;
 for(const other of tokens){
  if(other.id===t.id||other.id===source||other.illusion||elevationPixels(other,grid)!==z)continue;
  const u=Math.max(0,Math.min(k,((other.x-t.x)*dx+(other.y-t.y)*dy)/(len*len)));
  if(Math.hypot(t.x+dx*u-other.x,t.y+dy*u-other.y)<grid*(other.scale+t.scale)/2-1e-6)return;
 }
 return {...t,x,y};
}
export function tickMarks(t:MapToken,by:string,phase:"start"|"end"){
 const timers=t.masteryTimers;
 if(!timers?.some(m=>m.by===by&&m.phase===phase))return t;
 const keep=timers.filter(m=>m.by!==by||m.phase!==phase);
 const expired=timers.filter(m=>m.by===by&&m.phase===phase);
 if(phase==="start"&&expired.some(m=>m.id==="vex"))keep.push({by,id:"vex",phase:"end"});
 return {...t,masteryTimers:keep,masteryMarks:t.masteryMarks?.filter(id=>!expired.some(m=>m.id===id)||keep.some(m=>m.id===id))};
}
