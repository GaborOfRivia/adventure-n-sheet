import type {Point} from "./battlemapMath";
import type {TerrainObject} from "./battlemapTerrain";
import {floorObject,isMaterial,type Material} from "./roomMaterials";

export type Paint=Record<string,Material|"erase">;
const cross=(a:Point,b:Point,c:Point)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function intersects(a:Point,b:Point,c:Point,d:Point){
  return Math.max(a.x,b.x)>=Math.min(c.x,d.x)&&Math.max(c.x,d.x)>=Math.min(a.x,b.x)
    &&Math.max(a.y,b.y)>=Math.min(c.y,d.y)&&Math.max(c.y,d.y)>=Math.min(a.y,b.y)
    &&cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0;
}
export function inside(p:Point,ring:Point[]){
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
  }
  return hit;
}
export function enclosedFloor(path:Point[],unit:number,material:Material){
  const first=path[0],last=path[path.length-1];
  if(path.length<4||Math.hypot(first.x-last.x,first.y-last.y)>.001)return;
  const outline=path.slice(0,-1);
  let area=0;
  for(let i=0;i<outline.length;i++){
    area+=cross(first,path[i],path[i+1]);
    for(let j=i+2;j<outline.length;j++){
      if(!i&&j===outline.length-1)continue;
      if(intersects(path[i],path[i+1],path[j],path[j+1]))
        throw Error("A körvonal keresztezi önmagát. Rajzold újra metszés nélkül.");
    }
  }
  if(Math.abs(area)<unit*unit*.12)throw Error("Túl keskeny a helyiség.");
  const xs=outline.map(p=>p.x),ys=outline.map(p=>p.y);
  const x=Math.min(...xs),y=Math.min(...ys);
  return {...floorObject(x,y,Math.max(...xs)-x,Math.max(...ys)-y,unit,material),outline};
}

// Keep an inset footprint inside the polygon, including at narrow concave notches.
export function cellFits(ring:Point[],x:number,y:number,u:number){
  if(!inside({x:x+.5*u,y:y+.5*u},ring))return false;
  const a=x+.02*u,b=y+.02*u,c=x+.98*u,d=y+.98*u;
  const corners=[{x:a,y:b},{x:c,y:b},{x:c,y:d},{x:a,y:d}];
  return !ring.some((p,i)=>{
    const q=ring[(i+1)%ring.length];
    if(Math.max(p.x,q.x)<a||Math.min(p.x,q.x)>c||Math.max(p.y,q.y)<b||Math.min(p.y,q.y)>d)return false;
    return (p.x>=a&&p.x<=c&&p.y>=b&&p.y<=d)||corners.some((r,j)=>intersects(p,q,r,corners[(j+1)%4]));
  });
}
export function validFloorExtras(f:TerrainObject){
  return (f.outline===undefined||(Array.isArray(f.outline)&&f.outline.length>=3&&f.outline.length<=200&&
    f.outline.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))))&&
    (f.paint===undefined||!!f.paint&&typeof f.paint==="object"&&!Array.isArray(f.paint)&&Object.keys(f.paint).length<=2048&&
      Object.entries(f.paint).every(([key,v])=>/^\d{1,5},\d{1,5}$/.test(key)&&(v==="erase"||isMaterial(v))));
}
export function brushStroke(f:TerrainObject,path:Point[],fill:Material|"erase"){
  const paint:Paint={...f.paint};
  for(let i=0;i<path.length;i++){
    const a=path[i-1]??path[i],b=path[i];
    const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*3/f.unit));
    for(let j=0;j<=steps;j++){
      const x=a.x+(b.x-a.x)*j/steps,y=a.y+(b.y-a.y)*j/steps;
      if(x<f.x||y<f.y||x>=f.x+f.length||y>=f.y+(f.depth??0)||f.outline&&!inside({x,y},f.outline))continue;
      const key=Math.floor((x-f.x)/f.unit)+","+Math.floor((y-f.y)/f.unit);
      if(fill===f.material)delete paint[key];else paint[key]=fill;
    }
  }
  if(Object.keys(paint).length>2048)throw Error("Egy padlón legfeljebb 2048 mezőt festhetsz át.");
  return paint;
}
