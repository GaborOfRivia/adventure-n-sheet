
import {describe,it,expect} from "vitest";
import {createTerrain,sanitizeTerrain,snapTerrain,terrainBounds,terrainFaces,TERRAIN_PRESETS} from "./battlemapTerrain";
import {DEFAULT_CAMERA,DEFAULT_GRID} from "./battlemapMath";
describe("DM terrain objects",()=>{
  const size={width:1000,height:800};
  it("creates every original terrain mesh with finite vertices",()=>{
    for(const p of TERRAIN_PRESETS){
      const o=createTerrain(p.kind,{x:300,y:300},p.line?{x:500,y:400}:null,70,p.kind)!;
      const faces=terrainFaces(o);
      expect(faces.length).toBeGreaterThan(0);
      expect(faces.every(f=>f.vertices.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z)))).toBe(true);
      for(const camera of [DEFAULT_CAMERA,{...DEFAULT_CAMERA,mode:"tilted" as const,yaw:45}]){
        const b=terrainBounds(o,size,camera);expect(b.width).toBeGreaterThan(0);expect(b.height).toBeGreaterThan(0);
      }
    }
  });
  it("stores walls as a shared center, direction, length and editable height",()=>{
    expect(createTerrain("wall",{x:10,y:10},null,70,"a")).toBeNull();
    const o=createTerrain("wall",{x:100,y:100},{x:240,y:100},70,"a")!;
    expect(o).toMatchObject({x:170,y:100,length:140,rotation:0,height:2.4});
    expect(sanitizeTerrain([o,{kind:"bad"}])).toEqual([o]);
    expect(snapTerrain({x:68,y:72},DEFAULT_GRID,size,true)).toEqual({x:70,y:70});
  });
  it("opens a door without moving the doorway",()=>{
    const door=createTerrain("door",{x:100,y:100},{x:170,y:100},70,"a")!;
    expect(terrainFaces(door)).not.toEqual(terrainFaces({...door,open:true}));
    expect(door.open).toBe(false);expect(door.x).toBe(135);
  });
});
