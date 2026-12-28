import {it,expect,vi} from "vitest";
import {act,fireEvent,render,renderHook} from "@testing-library/react";
import {DEFAULT_CAMERA,DEFAULT_GRID,projectMapPoint} from "./battlemapMath";
import {buildStroke,wallPath} from "./freehandWalls";
import {useTerrain} from "./TerrainWorkspace";
import {WallSketch} from "./WallSketch";

const size={width:700,height:700};
const a={x:140,y:140},b={x:350,y:140},c={x:350,y:350};
it("smooths hand tremor but retains corners and closes near the start",()=>{
  const path=wallPath([a,{x:235,y:144},b,c,{x:144,y:142}],DEFAULT_GRID,size,false,[]);
  expect(path).toEqual([a,b,c,a]);
  expect(buildStroke(path,70,0)).toHaveLength(3);
  expect(()=>buildStroke(path,70,198)).toThrow(/200/);
});
it("joins walls, supports offset grids and rejects taps",()=>{
  const walls=buildStroke([a,b],70,0);
  expect(wallPath([{x:200,y:143},c],DEFAULT_GRID,size,false,walls)[0]).toEqual({x:200,y:140});
  expect(wallPath([a,b],{...DEFAULT_GRID,x:9},size,true,[])[0].x).toBe(149);
  expect(wallPath([a,a],DEFAULT_GRID,size,false,[])).toEqual([]);
});
it("saves once per stroke and undoes only the newest stroke",()=>{
  const save=vi.fn();
  const {result}=renderHook(()=>useTerrain("sketch-test",DEFAULT_GRID,0,save));
  act(()=>result.current.beginSketch());
  act(()=>result.current.finishStroke([a,b,c]));
  expect(save).toHaveBeenCalledTimes(1);
  act(()=>result.current.finishStroke([c,a]));
  expect(result.current.objects).toHaveLength(3);
  act(()=>result.current.undoStroke());
  expect(result.current.objects).toHaveLength(2);
  expect(result.current.sketch).toBe(true);
  localStorage.removeItem("ans.vtt.terrain.sketch-test");
});
it.each([DEFAULT_CAMERA,{...DEFAULT_CAMERA,mode:"tilted" as const,yaw:25}])("previews, cancels and commits in $mode mode",camera=>{
  const finish=vi.fn(),view={x:15,y:25,scale:1.2};
  const {container}=render(<WallSketch grid={DEFAULT_GRID} size={size} camera={camera} view={view} snap={false} objects={[]} finish={finish}/>);
  const svg=container.querySelector("svg")!;
  function send(type:string,p:typeof a){
    const q=projectMapPoint(p,size,camera);
    const e=new MouseEvent(type,{bubbles:true,clientX:view.x+q.x*view.scale,clientY:view.y+q.y*view.scale});
    Object.defineProperty(e,"pointerId",{value:2});fireEvent(svg,e);
  }
  send("pointerdown",a);send("pointermove",b);
  expect(svg.querySelector("polyline")!.getAttribute("points")).toContain(" ");
  send("pointercancel",b);
  expect(finish).not.toHaveBeenCalled();
  send("pointerdown",a);send("pointermove",b);send("pointerup",c);
  expect(finish).toHaveBeenCalledTimes(1);
  expect(finish.mock.calls[0][0]).toHaveLength(3);
  expect(finish.mock.calls[0][0][2].y).toBeCloseTo(350,0);
});
