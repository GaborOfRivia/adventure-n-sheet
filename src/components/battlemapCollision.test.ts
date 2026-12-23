
import {describe,it,expect} from "vitest";
import {footprintRadius,moveWithCollision,overlapsBarrier,terrainBarriers} from "./battlemapCollision";
import {createTerrain} from "./battlemapTerrain";
const size={width:1000,height:800},grid=70,r=footprintRadius(grid,1);
describe("native VTT collision",()=>{
  it("prevents fast drag tunneling and slides tangentially",()=>{
    const wall=createTerrain("wall",{x:400,y:50},{x:400,y:750},grid,"wall")!;
    const blockers=terrainBarriers([wall]);
    const hit=moveWithCollision({x:100,y:300},{x:900,y:500},r,blockers,size);
    expect(hit.blocked).toBe(true);
    expect(hit.point.x).toBeLessThan(400-r);
    expect(hit.point.y).toBeCloseTo(500,1);
    expect(moveWithCollision({x:900,y:300},{x:100,y:300},r,blockers,size).point.x).toBeGreaterThan(400+r);
  });
  it("permits a standard token through a one-square open doorway and blocks the closed door",()=>{
    const door=createTerrain("door",{x:500,y:365},{x:500,y:435},grid,"door")!;
    const a={x:450,y:400},b={x:550,y:400};
    expect(moveWithCollision(a,b,r,terrainBarriers([door]),size).point.x).toBeLessThan(500);
    expect(moveWithCollision(a,b,r,terrainBarriers([{...door,open:true}]),size).point.x).toBeCloseTo(550);
    expect(overlapsBarrier({x:500,y:400},r,terrainBarriers([door])[0])).toBe(true);
    const leaf=terrainBarriers([{...door,open:true}])[0];
    expect(moveWithCollision({x:460,y:330},{x:460,y:410},r,[leaf],size).blocked).toBe(true);
  });
  it("does not mistake a fence for an opaque light wall and supports bypass",()=>{
    const fence=createTerrain("fence",{x:400,y:100},{x:400,y:700},grid,"fence")!;
    expect(terrainBarriers([fence])[0].opaque).toBe(false);
    expect(moveWithCollision({x:100,y:400},{x:900,y:400},r,terrainBarriers([fence]),size).blocked).toBe(true);
    expect(moveWithCollision({x:100,y:400},{x:900,y:400},r,[],size).point.x).toBe(900);
  });
  it("lets a DM-placed overlapping token escape without moving deeper",()=>{
    const wall=createTerrain("wall",{x:400,y:100},{x:400,y:700},grid,"wall")!;
    const b=terrainBarriers([wall]);
    expect(moveWithCollision({x:395,y:400},{x:300,y:400},r,b,size).point.x).toBe(300);
    expect(moveWithCollision({x:395,y:400},{x:500,y:400},r,b,size).point.x).toBe(395);
  });
});
