import {it,expect,vi} from "vitest";
import {renderHook,act} from "@testing-library/react";
import {DEFAULT_GRID} from "./battlemapMath";
import {sanitizeTerrain} from "./battlemapTerrain";
import {enclosedFloor,brushStroke,inside,cellFits} from "./roomOutline";
import {useTerrain} from "./TerrainWorkspace";
import {furnish} from "./roomFurnishing";

const shape=(coords:number[][])=>coords.map(([x,y])=>({x:x*70,y:y*70}));
const L=shape([[0,0],[8,0],[8,3],[3,3],[3,8],[0,8],[0,0]]);
const T=shape([[0,0],[9,0],[9,3],[6,3],[6,8],[3,8],[3,3],[0,3],[0,0]]);
it.each([{path:L},{path:T}])("keeps all generated footprints in the room",({path})=>{
  const floor=enclosedFloor(path,70,"wood")!;
  expect(cellFits(floor.outline,490,350,70)).toBe(false);
  for(const type of ["bedroom","dining","storage","hall"] as const){
    const props=furnish(floor,floor.length/70,floor.depth!/70,70,type,0,[]);
    expect(props.length).toBeGreaterThan(0);
    for(const o of props)for(const dx of [-1,1])for(const dy of [-1,1]){
      expect(inside({x:o.x+dx*(o.kind==="table"?55:29),y:o.y+dy*(["bed","rug"].includes(o.kind)?58:29)},floor.outline)).toBe(true);
    }
  }
});
it("handles open, crossing and reversed outlines",()=>{
  expect(enclosedFloor(L.slice(0,-1),70,"wood")).toBeUndefined();
  expect(enclosedFloor([...L].reverse(),70,"stone")?.depth).toBe(560);
  expect(()=>enclosedFloor(shape([[0,0],[3,3],[3,0],[0,3],[0,0]]),70,"wood")).toThrow();
});
it("paints intervening cells and clips at a notch",()=>{
  const floor=enclosedFloor(L,70,"wood")!;
  const paint=brushStroke(floor,[{x:30,y:320},{x:510,y:320}],"grass");
  expect(paint).toEqual({"0,4":"grass","1,4":"grass","2,4":"grass"});
  expect(sanitizeTerrain([{...floor,paint}])[0].paint).toEqual(paint);
  expect(sanitizeTerrain([{...floor,paint:{"1,2":"invalid"}}])).toEqual([]);
});
it("commits once on closing tap and restores erased material on undo",()=>{
  const save=vi.fn();
  const {result}=renderHook(()=>useTerrain("outline-test",DEFAULT_GRID,0,save));
  act(()=>result.current.beginSketch(true));
  for(const p of L)act(()=>result.current.acceptSketch([p]));
  expect(save).toHaveBeenCalledTimes(1);
  expect(result.current.selected?.outline).toHaveLength(6);
  act(()=>result.current.beginBrush("erase"));
  act(()=>result.current.acceptSketch([{x:45,y:52}]));
  expect(result.current.selected?.paint).toEqual({"0,0":"erase"});
  act(()=>result.current.undoPaint());
  expect(result.current.selected?.paint).toEqual({});
  localStorage.removeItem("ans.vtt.terrain.outline-test");
});
