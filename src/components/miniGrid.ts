import type {Grid,Point,Dimensions} from "./battlemapMath";
import {footprintRadius,moveWithCollision,type Barrier} from "./battlemapCollision";

// Coordinates are in the same unprojected space as the SVG grid.
export function gridPoint(p:Point,grid:Grid,scale=1):Point{
  const {size:s,x,y,kind}=grid;
  if(kind==="none")return {x:p.x,y:p.y};
  if(kind==="square"){
    // Even-sized bases straddle the central intersection.
    const inset=Number.isInteger(scale)&&scale%2===0?0:.5;
    const axis=(v:number,start:number)=>start+s*(Math.round((v-start)/s-inset)+inset);
    return {x:axis(p.x,x),y:axis(p.y,y)};
  }
  const r=s/Math.sqrt(3);
  const nearest=(dx:number,dy:number)=>({
    x:x+dx+Math.round((p.x-x-dx)/s)*s,
    y:y+dy+Math.round((p.y-y-dy)/(3*r))*3*r
  });
  const a=nearest(s/2,r),b=nearest(0,2.5*r);
  const distance=(q:Point)=>Math.hypot(q.x-p.x,q.y-p.y);
  return distance(a)<=distance(b)?a:b;
}
export function moveMini(from:Point,target:Point,grid:Grid,scale:number,snap:boolean,
  walls:readonly Barrier[],size:Dimensions,elevation:number):Point{
  const radius=footprintRadius(grid.size,scale);
  if(!snap||grid.kind==="none")return moveWithCollision(from,target,radius,walls,size,elevation).point;
  const dest=gridPoint(target,grid,scale);
  if(dest.x<radius||dest.y<radius||dest.x>size.width-radius||dest.y>size.height-radius)return {x:from.x,y:from.y};
  const result=moveWithCollision(from,dest,radius,walls,size,elevation);
  return result.blocked?{x:from.x,y:from.y}:dest;
}
