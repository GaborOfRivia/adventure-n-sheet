import {it,expect,vi} from "vitest";
import {act,renderHook} from "@testing-library/react";
import {outdoorStroke,outdoorTools,type Outdoor} from "./outdoorBrush";
import {sanitizeTerrain} from "./battlemapTerrain";
import {useTerrain} from "./TerrainWorkspace";
import {DEFAULT_GRID} from "./battlemapMath";
import {paintLandscape} from "./LandscapeLayer";

const path=[{x:70,y:70},{x:350,y:80},{x:310,y:420},{x:130,y:380}];
const size={width:500,height:500};
it.each(Object.keys(outdoorTools) as Outdoor[])("stores and restores %s",kind=>{
  const items=outdoorStroke(kind,path,70,2,size,[],()=>.25);
  expect(items.length).toBeGreaterThan(0);
  expect(sanitizeTerrain(JSON.parse(JSON.stringify(items)))).toEqual(items);
  expect(items.every(o=>o.x>=0&&o.y>=0&&o.x<=500&&o.y<=500)).toBe(true);
});
it("draws moving river streaks under fixed decking",()=>{
  const river=outdoorStroke("river",path,70,2,size,[]);
  const bridge=outdoorStroke("bridge",path,70,1,size,[]);
  const ctx=new Proxy({} as CanvasRenderingContext2D,{get:(obj,key)=>Reflect.get(obj,key)??vi.fn()});
  paintLandscape(ctx,[...bridge,...river],2);
  expect(ctx.lineDashOffset).toBe(-140);
  expect(bridge[0].outline).toEqual([path[0],path[3]]);
});
it("rejects a flat lake and malformed features",()=>{
  expect(()=>outdoorStroke("lake",path.slice(0,2),70,1,size,[])).toThrow();
  const [road]=outdoorStroke("road",path,70,1,size,[]);
  expect(sanitizeTerrain([{...road,outline:[null,null]}])).toEqual([]);
});
it("saves and undoes a whole cluster",()=>{
  const save=vi.fn();
  const {result}=renderHook(()=>useTerrain("outdoor-test",DEFAULT_GRID,0,save));
  act(()=>result.current.beginOutdoor());
  act(()=>result.current.acceptSketch(path,size));
  expect(result.current.objects.length).toBeGreaterThan(1);
  expect(save).toHaveBeenCalledTimes(1);
  act(()=>result.current.undoStroke());
  expect(result.current.objects).toEqual([]);
  localStorage.removeItem("ans.vtt.terrain.outdoor-test");
});
