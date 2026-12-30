import {readFileSync} from "node:fs";
import {it,expect} from "vitest";
import {decodeMini} from "./importMini";
import {includedNames} from "./builtInMinis";
import {raster} from "./miniProjection";

it.each(includedNames)("loads %s as a coloured, placeable model",async name=>{
  const bytes=readFileSync("public/models/"+name+".glb");
  const mesh=await decodeMini(Uint8Array.from(bytes).buffer);
  expect(mesh.length).toBe(name==="Myna"?34907:36212);
  expect(new Set(mesh.map(t=>t[3])).size).toBeGreaterThan(100);
  for(const top of [true,false]){
    const pixels=raster(mesh,96,top?96:144,0,top);
    expect(pixels.filter((v,i)=>i%4===3&&v>0).length).toBeGreaterThan(500);
  }
},15000);
