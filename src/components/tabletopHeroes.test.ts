import {it,expect} from "vitest";
import {defaultHero,heroMesh} from "./tabletopHeroes";
import {raster} from "./miniProjection";

it.each(["bull","raven"] as const)("grounds the %s on a round base and rotates geometry with the camera",kind=>{
  const faces=heroMesh(defaultHero(kind));
  expect(faces.length).toBeGreaterThan(8000);
  const pts=faces.flatMap(([a,b,c])=>[a,b,c]);
  expect(pts.every(p=>p.every(Number.isFinite))).toBe(true);
  expect(Math.min(...pts.map(p=>p[1]))).toBeCloseTo(0);
  expect(Math.max(...pts.map(p=>p[1]))).toBeGreaterThan(2.7);
  const base=pts.filter(p=>p[1]===0);
  expect(base.some(p=>p[0]>.87)).toBe(true);
  expect(base.some(p=>p[2]<-.87)).toBe(true);
  const front=raster(faces,110,211,0,false,.53);
  const side=raster(faces,110,211,Math.PI/2,false,.53);
  const back=raster(faces,110,211,Math.PI,false,.53);
  for(const view of [front,side,back]){
    expect(view[4*(150*110+55)+3]).toBe(255);
    expect(view[3]).toBe(0);
  }
  expect(front.some((v,i)=>side[i]!==v)).toBe(true);
  expect(front.some((v,i)=>back[i]!==v)).toBe(true);
});
