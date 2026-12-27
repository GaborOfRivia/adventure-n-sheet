import {describe,it,expect} from "vitest";
import {fogRasterSize,opticalRegions} from "./fogRaster";
import type {Region} from "./battlemapVision";
const triangle=[{x:0,y:0},{x:1,y:0},{x:1,y:1}];
describe("protected fog raster",()=>{
  it("limits the whole raster without changing the map coordinate aspect ratio",()=>{
    expect(fogRasterSize({width:3072,height:1536})).toEqual({width:1536,height:768});
    expect(fogRasterSize({width:100,height:200})).toEqual({width:100,height:200});
    expect(()=>fogRasterSize({width:0,height:100})).toThrow();
  });
  it("keeps optical regions and their intersecting clip, not special non-optical sensing",()=>{
    const r:Region[]=[{sense:"normal",points:triangle,clip:triangle},{sense:"darkvision",points:triangle},{sense:"truesight",points:triangle},{sense:"blindsight",points:triangle},{sense:"tremorsense",points:triangle},{sense:"normal",points:triangle,clip:[]}];
    expect(opticalRegions(r)).toEqual(r.slice(0,3));
  });
});
