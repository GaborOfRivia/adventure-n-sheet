import {it,expect,vi} from "vitest";
import {act,renderHook} from "@testing-library/react";
import {DEFAULT_GRID} from "./battlemapMath";
import {createTerrain,terrainFaces,sanitizeTerrain} from "./battlemapTerrain";
import {useTerrain} from "./TerrainWorkspace";
import {furnish,roomTypes,type RoomType} from "./roomFurnishing";

const a={x:0,y:0}, size={width:700,height:700};
it.each(Object.keys(roomTypes) as RoomType[])("renders and persists %s with a clear aisle",type=>{
  const items=furnish(a,10,10,70,type,0,[]);
  expect(items.length).toBeGreaterThanOrEqual(3);
  expect(sanitizeTerrain(items)).toHaveLength(items.length);
  for(const item of items){
    expect(terrainFaces(item).length).toBeGreaterThan(0);
    expect(item.x<350||item.x>420).toBe(true);
  }
});
it("reserves door access, window space and existing props",()=>{
  const existing=[createTerrain("door",{x:0,y:140},{x:0,y:210},70,"d")!,
    createTerrain("window",{x:70,y:0},{x:140,y:0},70,"w")!,
    createTerrain("crate",{x:315,y:315},null,70,"c")!];
  for(let seed=0;seed<12;seed++){
    const items=furnish(a,6,6,70,"storage",seed,existing);
    expect(items.some(o=>o.y===175&&o.x<280||o.x===105&&o.y===35||o.x===315&&o.y===315)).toBe(false);
  }
  expect(furnish(a,1,1,70,"hall",0,[])).toEqual([]);
  expect(furnish(a,10,10,70,"hall",0,Array(200).fill(existing[2]))).toEqual([]);
});
it("rerolls a preview without saving and keeps moved furniture on rebuild",()=>{
  const save=vi.fn();
  const {result}=renderHook(()=>useTerrain("furnish-test",DEFAULT_GRID,0,save));
  act(()=>{result.current.beginRoom();result.current.setPurpose("dining");});
  act(()=>result.current.place(a,size));
  act(()=>result.current.place({x:560,y:560},size));
  const coords=()=>result.current.furniture.map(o=>[o.x,o.y]);
  const first=coords();
  act(()=>result.current.regenerate());
  expect(coords()).not.toEqual(first);
  expect(save).not.toHaveBeenCalled();
  act(()=>result.current.buildRoom());
  const lamp=result.current.objects.find(o=>o.kind==="lamp")!;
  const chair=result.current.objects.find(o=>o.kind==="chair")!;
  act(()=>result.current.patch(chair.id,{x:35,y:35}));
  act(()=>result.current.regenerate());
  expect(result.current.objects.find(o=>o.id===chair.id)).toMatchObject({x:35,y:35});
  expect(result.current.objects.some(o=>o.id===lamp.id)).toBe(false);
  act(()=>result.current.undoRoom());
  expect(result.current.objects).toHaveLength(0);
  localStorage.removeItem("ans.vtt.terrain.furnish-test");
});
