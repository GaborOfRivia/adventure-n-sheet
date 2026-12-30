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

import {createHash} from "node:crypto";
it.each(includedNames)("keeps %s byte-identical to the uploaded GLB",name=>{
 const file=readFileSync("public/models/original/"+(name==="Myna"?"Myna-v2":"Mivera")+".glb");
 expect(createHash("sha256").update(file).digest("hex")).toBe(name==="Myna"
   ?"26495fe02b6efc3cdc575319d66ac5e8c359d51de0bd6cd25a24ef1f0946de8c"
   :"5504d5fc3974f8b6b2fe9e0e3add2da53b19a5f5217c832cf2d7448a883ded22");
});
