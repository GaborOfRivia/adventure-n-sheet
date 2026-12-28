import {it,expect} from "vitest";
import {miniGroup} from "./MiniPlacement";
import {decodeMini} from "./importMini";
import {template} from "./MiniShelf";
import type {MapToken} from "./battlemapTokens";

const unit:MapToken={id:"a",name:"Goblin",scale:1,style:"topdown",rotation:0,x:150,y:150,ring:"#abcdef",invisible:true};
it("copies appearance without combat flags and places numbered groups",()=>{
  const mini=template(unit);
  expect(mini.invisible).toBeUndefined();
  expect(mini.ring).toBe(unit.ring);
  const copies=miniGroup(unit,4,{width:500,height:500},50,[{...unit,x:100,y:100,name:"Goblin 1"}],[]);
  expect(copies.map(t=>t.name)).toEqual(["Goblin 2","Goblin 3","Goblin 4","Goblin 5"]);
  expect(new Set(copies.map(t=>t.id)).size).toBe(4);
  expect(copies.some(t=>t.x===100&&t.y===100)).toBe(false);
  expect(miniGroup(unit,3,{width:500,height:500},50,[unit],[])).toEqual([]);
});
it("reads a self-contained triangular GLB and refuses invalid input",async()=>{
  await expect(decodeMini(new ArrayBuffer(23))).rejects.toThrow();
  const raw=JSON.stringify({asset:{version:"2.0"},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:"VEC3",min:[0,0,0],max:[1,1,0]}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0}],scenes:[{nodes:[0]}],scene:0});
  const json=new TextEncoder().encode(raw.padEnd(Math.ceil(raw.length/4)*4));
  const b=new ArrayBuffer(64+json.length);
  new Uint32Array(b,0,5).set([0x46546c67,2,b.byteLength,json.length,0x4e4f534a]);
  new Uint8Array(b,20).set(json);
  new Uint32Array(b,20+json.length,2).set([36,0x004e4942]);
  new Float32Array(b,28+json.length).set([0,0,0,1,0,0,0,1,0]);
  expect(await decodeMini(b)).toHaveLength(1);
});
