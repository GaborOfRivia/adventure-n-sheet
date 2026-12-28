import {floorObject,materials} from "./roomMaterials";
import {sanitizeTerrain} from "./battlemapTerrain";
import { expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { DEFAULT_GRID } from "./battlemapMath";
import { createTerrain } from "./battlemapTerrain";
import { planRoom, roomCorner } from "./battlemapRoom";
import { useTerrain } from "./TerrainWorkspace";

const a={x:0,y:0}, b={x:210,y:140}, size={width:500,height:500};

it("snaps both axes within complete offset cells",()=>{
  const grid={...DEFAULT_GRID,x:10,y:-5};
  expect(roomCorner(a,grid,size)).toEqual({x:10,y:65});
  expect(roomCorner({x:499,y:499},grid,size)).toEqual({x:500,y:485});
  expect(()=>roomCorner(a,{...grid,kind:"hex"},size)).toThrow();
});

it("supports reversed corners and shares a partial wall",()=>{
  const room=planRoom(b,a,70,[]);
  expect(room).toMatchObject({columns:3,rows:2});
  expect(room.walls).toHaveLength(4);
  const next=planRoom({x:210,y:70},{x:350,y:210},70,room.walls);
  expect(next.walls.find(w=>w.x===210)).toMatchObject({length:70,y:175});
  expect(()=>planRoom(a,b,70,room.walls)).toThrow();
});

it("leaves openings clear and rejects incomplete or oversized rooms",()=>{
  const door=createTerrain("door",{x:70,y:0},{x:140,y:0},70,"d")!;
  const top=planRoom(a,b,70,[door]).walls.filter(o=>o.y===0);
  expect(top.map(o=>o.length)).toEqual([70,70]);
  expect(()=>planRoom(a,{x:70,y:0},70,[])).toThrow();
  expect(()=>planRoom(a,b,70,Array(199).fill(door))).toThrow(/200/);
});

it("previews without writing, saves once and undoes only new walls",()=>{
  const save=vi.fn();
  const {result}=renderHook(()=>useTerrain("room-test",DEFAULT_GRID,0,save));
  act(()=>result.current.beginRoom());
  act(()=>result.current.place(a,size));
  act(()=>result.current.place(b,size));
  expect(result.current.preview?.walls).toHaveLength(4);
  expect(save).not.toHaveBeenCalled();
  act(()=>result.current.buildRoom());
  expect(save).toHaveBeenCalledTimes(1);
  expect(result.current.objects).toHaveLength(5);
  const floor=result.current.selected!;
  expect(floor).toMatchObject({kind:"floor",material:"stone",length:210,depth:140,x:0,y:0});
  act(()=>result.current.patch(floor.id,{material:"wood"}));
  expect(sanitizeTerrain(JSON.parse(localStorage.getItem("ans.vtt.terrain.room-test")!))[4].material).toBe("wood");
  act(()=>result.current.undoRoom());
  expect(result.current.objects).toHaveLength(0);
  localStorage.removeItem("ans.vtt.terrain.room-test");
});

it("validates the six finishes and rejects broken floor data",()=>{
  const floor=floorObject(0,0,70,140,70,"grass");
  expect(sanitizeTerrain(Object.keys(materials).map(material=>({...floor,material})))).toHaveLength(6);
  expect(sanitizeTerrain([{...floor,depth:-1},{...floor,material:"unknown"}])).toEqual([]);
});

it("keeps the original art when no finish is chosen",()=>{
  const {result}=renderHook(()=>useTerrain("uncovered",DEFAULT_GRID));
  act(()=>{result.current.beginRoom();result.current.setMaterial("");});
  act(()=>result.current.place(a,size));
  act(()=>result.current.place(b,size));
  act(()=>result.current.buildRoom());
  expect(result.current.objects.map(o=>o.kind)).toEqual(["wall","wall","wall","wall"]);
  localStorage.removeItem("ans.vtt.terrain.uncovered");
});
