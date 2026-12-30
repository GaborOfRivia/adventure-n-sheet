import {it,expect} from "vitest";
import {gridPoint,moveMini} from "./miniGrid";
import {DEFAULT_GRID} from "./battlemapMath";
import {miniGroup} from "./MiniPlacement";

const grid={...DEFAULT_GRID,x:9,y:-4};
const size={width:700,height:700};
it("centres on offset squares and centres even footprints over intersections",()=>{
 expect(gridPoint({x:61,y:111},grid)).toEqual({x:44,y:101});
 expect(gridPoint({x:61,y:111},grid,2)).toEqual({x:79,y:136});
});
it("matches both staggered rows of the SVG hex pattern",()=>{
 const hex={...grid,kind:"hex" as const};
 const r=70/Math.sqrt(3);
 expect(gridPoint({x:42,y:40},hex)).toEqual({x:44,y:r-4});
 expect(gridPoint({x:78,y:97},hex)).toEqual({x:79,y:2.5*r-4});
});
it("never snaps through a wall or outside the map, and supports free movement",()=>{
 const start={x:44,y:31},target={x:112,y:40};
 const wall={id:"door",a:{x:79,y:0},b:{x:79,y:250},opaque:true,radius:1,height:40};
 expect(moveMini(start,target,grid,1,true,[wall],size,0)).toEqual(start);
 expect(moveMini(start,target,grid,1,true,[wall],size,50)).toEqual({x:114,y:31});
 expect(moveMini(start,{x:-20,y:31},grid,1,true,[],size,0)).toEqual(start);
 expect(moveMini(start,target,grid,1,false,[],size,0)).toEqual(target);
 expect(moveMini(start,target,{...grid,kind:"none"},1,true,[],size,0)).toEqual(target);
});
it("keeps copies aligned and records opt-out",()=>{
 const t={id:"a",x:300,y:299,name:"Mini",rotation:0,scale:1,style:"topdown" as const};
 const copies=miniGroup(t,4,size,70,[],[],grid);
 expect(copies).toHaveLength(4);
 for(const item of copies)expect(item).toMatchObject({...gridPoint(item,grid),snapToGrid:true});
 expect(miniGroup({...t,snapToGrid:false},1,size,70,[],[],grid)[0]).toMatchObject({x:300,y:299,snapToGrid:false});
});