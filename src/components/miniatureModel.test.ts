import {it,expect} from "vitest";
import {BoxGeometry,Group,Mesh,MeshStandardMaterial} from "three";
import {miniatureFaces,loadMiniature} from "./miniatureModel";
import {createTerrain,terrainFaces} from "./battlemapTerrain";

it("grounds and centers indexed meshes after applying parent transforms",async()=>{
  const root=new Group();
  root.position.set(6,7,8);
  root.add(new Mesh(new BoxGeometry(2,4,1),new MeshStandardMaterial({color:0xab7634})));
  const faces=await miniatureFaces(root);
  expect(faces).toHaveLength(12);
  const pts=faces.flatMap(f=>f.vertices);
  expect(Math.min(...pts.map(p=>p.z))).toBe(0);
  expect(Math.max(...pts.map(p=>p.z))).toBe(2);
  expect(Math.max(...pts.map(p=>p.x))).toBe(.5);
  expect(faces[0].color).toBe("#ab7634");
  await expect(miniatureFaces(root,10)).rejects.toThrow(/budget/);
  await expect(loadMiniature("/models/../outside.glb")).rejects.toThrow(/path/);
});

it("keeps new hardware on the swinging door leaf",()=>{
  const door=createTerrain("door",{x:0,y:0},{x:70,y:0},70,"door")!;
  const brass=(open:boolean)=>terrainFaces({...door,open}).filter(f=>f.color==="#ffd066");
  const closed=brass(false),opened=brass(true);
  expect(closed.length).toBeGreaterThan(0);
  expect(closed[0].vertices[0].x).toBeGreaterThan(45);
  expect(opened[0].vertices[0].y).toBeGreaterThan(45);
});

it("retains finite geometry for short wall sections and glazing",()=>{
  for(const kind of ["wall","window"] as const){
    const o=createTerrain(kind,{x:0,y:0},{x:70,y:0},70,"seg")!;
    const faces=terrainFaces({...o,length:3});
    expect(faces.flatMap(f=>f.vertices).every(v=>Number.isFinite(v.x+v.y+v.z))).toBe(true);
    if(kind==="window")expect(faces.some(f=>f.color.startsWith("rgba"))).toBe(true);
  }
});
