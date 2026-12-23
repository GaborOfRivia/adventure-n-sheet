
import {describe,it,expect} from "vitest";
import {createLight,lightBlockers,normalizeLights,resolveLight,rayDistance,visibilityPolygon} from "./battlemapLighting";
import {createTerrain} from "./battlemapTerrain";
describe("local VTT lights",()=>{
  const size={width:1000,height:800},origin={x:100,y:400};
  it("stops a light ray at the wall and clips the visibility polygon",()=>{
    const wall=createTerrain("wall",{x:200,y:100},{x:200,y:700},70,"wall")!;
    const blockers=lightBlockers([wall],size);
    expect(rayDistance(origin,0,blockers[4])).toBeCloseTo(100);
    const polygon=visibilityPolygon(origin,250,blockers);
    expect(Math.max(...polygon.map(p=>p.x))).toBeLessThanOrEqual(200.001);
  });
  it("lets light through an opened doorway while the rotated leaf still blocks light",()=>{
    const door=createTerrain("door",{x:200,y:300},{x:200,y:500},70,"door")!;
    const closed=lightBlockers([door],size)[4],open=lightBlockers([{...door,open:true}],size)[4];
    expect(rayDistance(origin,0,closed)).toBeCloseTo(100);
    expect(rayDistance(origin,0,open)).toBeNull();
  });
  it("follows a token without mutating saved light coordinates",()=>{
    const light={...createLight("torch",origin,70,"light"),tokenId:"hero"};
    expect(resolveLight(light,[{id:"hero",x:350,y:450}])).toMatchObject({x:350,y:450});
    expect(light.x).toBe(100);expect(resolveLight(light,[])).toEqual(light);
    expect(normalizeLights([light,{kind:"bad"}])).toEqual([light]);
  });
});
