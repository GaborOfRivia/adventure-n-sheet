import {it,expect} from "vitest";
import {faceSize,sculpt,palette} from "./portraitSculpt";
import {raster,exportModel} from "./miniProjection";
import {miniKeys} from "./miniaturePack";
const pixels=new Uint8ClampedArray(faceSize*faceSize*4);
for(let i=0;i<pixels.length;i+=4)pixels.set([180,80,40,255],i);
it.each(miniKeys)("renders the %s from three directions",kind=>{
  const mesh=sculpt(pixels,kind,palette(pixels),0xd6ac39);
  expect(mesh.every(([a,b,c])=>{
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((n,i)=>n-a[i]);
    return Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-10;
  })).toBe(true);
  expect(mesh.length).toBeGreaterThan(6000);
  const front=raster(mesh,108,176,0);
  expect(front[3]).toBe(0);
  expect(front.filter((v,i)=>i%4===3&&v>0).length).toBeGreaterThan(3000);
  expect(raster(mesh,108,176,Math.PI/2).some((v,i)=>v!==front[i])).toBe(true);
  expect(raster(mesh,108,108,0,true).filter((v,i)=>i%4===3&&v>0).length).toBeGreaterThan(4000);
});
it("builds a binary glTF mesh instead of embedding the source portrait",async()=>{
  const mesh=sculpt(pixels,"guard",0x552233,0x927341);
  const blob=await exportModel(mesh);
  const bytes=await new Promise<ArrayBuffer>((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result as ArrayBuffer);
    reader.onerror=()=>reject(reader.error);reader.readAsArrayBuffer(blob);
  });
  const view=new DataView(bytes);
  expect(view.getUint32(0,true)).toBe(0x46546c67);
  expect(view.getUint32(8,true)).toBe(bytes.byteLength);
  const content=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,view.getUint32(12,true))));
  expect(content.meshes).toHaveLength(1);
  expect(content.images).toBeUndefined();
  expect(content.meshes[0].primitives[0].attributes.COLOR_0).toBeDefined();
});
it("rejects incomplete pixels",()=>expect(()=>sculpt(pixels.slice(4),"mage",0,0)).toThrow());
