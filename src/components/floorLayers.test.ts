import { beforeEach, expect, it, vi } from "vitest";
import { captureLayers, restoreLayers, normalizeLayers } from "./floorLayers";
import { createTerrain } from "./battlemapTerrain";
import { createLight } from "./battlemapLighting";

beforeEach(()=>localStorage.clear());

it("round trips a cropped scene across devices and clears removed objects",()=>{
  const point={x:10,y:15};
  const door=createTerrain("door",point,{x:80,y:15},70,"door");
  const layers=normalizeLayers({grid:{size:88},terrain:[{...door,open:true}],
    lights:[createLight("magic",point,70,"lamp")],ambient:{mode:"night",strength:40}});
  restoreLayers(localStorage,[{key:"one",layers}]);
  const remote=JSON.parse(JSON.stringify(captureLayers(localStorage,"one","defaults")));
  localStorage.clear();
  restoreLayers(localStorage,[{key:"two",layers:remote}]);
  expect(captureLayers(localStorage,"two","defaults")).toMatchObject({
    grid:{size:88},terrain:[{open:true}],lights:[{id:"lamp"}],ambient:{mode:"night",strength:40}});
  restoreLayers(localStorage,[{key:"two",layers:normalizeLayers({})}]);
  expect(captureLayers(localStorage,"two","defaults").terrain).toEqual([]);
});

it("leaves legacy floors alone and backs up overridden settings",()=>{
  localStorage.setItem("ans.vtt.grid.a",'{"size":55}');
  restoreLayers(localStorage,[{key:"a"}]);
  expect(captureLayers(localStorage,"a","defaults").grid.size).toBe(55);
  restoreLayers(localStorage,[{key:"a",layers:normalizeLayers({grid:{size:80}})}]);
  expect(localStorage.getItem("ans.backup.ans.vtt.grid.a")).toBe('{"size":55}');
});

it("rolls back earlier writes on storage failure",()=>{
  const original=Storage.prototype.setItem;
  const write=vi.spyOn(Storage.prototype,"setItem").mockImplementationOnce((k,v)=>original.call(localStorage,k,v));
  try {
    write.mockImplementationOnce(()=>{throw Error("quota");});
    expect(()=>restoreLayers(localStorage,[{key:"a",layers:normalizeLayers({})}])).toThrow();
    expect(localStorage.getItem("ans.vtt.grid.a")).toBeNull();
  } finally {write.mockRestore();}
});
