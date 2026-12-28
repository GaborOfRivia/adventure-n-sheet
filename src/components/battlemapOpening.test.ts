import { expect, it } from "vitest";
import { cutOpening } from "./battlemapOpening";
import { createTerrain, sanitizeTerrain, terrainFaces } from "./battlemapTerrain";
import { footprintRadius, moveWithCollision, terrainBarriers } from "./battlemapCollision";
import { lightBlockers, rayDistance } from "./battlemapLighting";
import { planRoom } from "./battlemapRoom";

const a={x:70,y:140}, b={x:280,y:140}, center={x:175,y:140};
const wall=createTerrain("wall",a,b,70,"w")!;
const size={width:400,height:400}, from={x:175,y:70}, to={x:175,y:210};

it.each([
  ["window",false,true,false],
  ["door",false,true,true],
  ["door",true,false,false],
] as const)("checks movement and light through %s open=%s",(kind,open,blocked,opaque)=>{
  const cut=cutOpening([wall],center,kind,70);
  const items=sanitizeTerrain(cut.objects.map(o=>o.kind===kind?{...o,open}:o));
  expect(items).toHaveLength(3);
  expect(terrainFaces(items[0]).length).toBeGreaterThan(0);
  expect(moveWithCollision(from,to,footprintRadius(70,1),terrainBarriers(items),size).blocked).toBe(blocked);
  expect(lightBlockers(items,size).some(s=>(rayDistance(from,Math.PI/2,s)??Infinity)<140)).toBe(opaque);
  expect(planRoom(a,{x:b.x,y:280},70,items).walls).toHaveLength(3);
});

it("keeps the original span and height on rotated scaled walls",()=>{
  const cut=cutOpening([{...wall,rotation:90,scale:2,height:3}],{x:178,y:180},"window",70);
  expect(cut.opening).toMatchObject({rotation:90,height:3,y:175});
  expect(cut.parts.reduce((n,o)=>n+o.length*o.scale,0)).toBe(420);
});

it("leaves no stub at an endpoint and rejects invalid cuts atomically",()=>{
  expect(cutOpening([wall],a,"door",70).objects).toHaveLength(2);
  expect(()=>cutOpening([wall],from,"window",70)).toThrow();
  expect(()=>cutOpening([wall],center,"door",300)).toThrow();
  const full=Array.from({length:200},(_,i)=>({...wall,id:String(i)}));
  expect(()=>cutOpening(full,center,"door",70)).toThrow(/200/);
  expect(full).toHaveLength(200);
});
