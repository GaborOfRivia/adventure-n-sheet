import {describe,it,expect,vi} from "vitest";
import {fogRasterSize,opticalRegions,renderFogFrame} from "./fogRaster";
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

function mockCanvases(){
  const canvases:Array<{width:number;height:number;ctx:Record<string,unknown>;log:Array<[string,...unknown[]]>;encoded:Blob;getContext:ReturnType<typeof vi.fn>;toBlob:ReturnType<typeof vi.fn>}>=[];
  const createElement=vi.fn(()=>{
    const log:Array<[string,...unknown[]]>=[],ctx:Record<string,unknown>={};
    for(const action of ["scale","beginPath","moveTo","lineTo","closePath","clip","save","fillRect","drawImage","restore","arc","fill","stroke","setTransform"]){
      ctx[action]=vi.fn((...args:unknown[])=>{log.push([action,...args]);});
    }
    ctx.createRadialGradient=vi.fn(()=>({addColorStop:vi.fn()}));
    Object.defineProperty(ctx,"globalCompositeOperation",{set(value){log.push(["composite",value]);}});
    const encoded=new Blob(["canvas-"+canvases.length],{type:"image/png"});
    const canvas={width:0,height:0,ctx,log,encoded,getContext:vi.fn(()=>ctx),toBlob:vi.fn((done:(blob:Blob)=>void)=>done(encoded))};
    canvases.push(canvas);return canvas;
  });
  vi.stubGlobal("document",{createElement});
  return canvases;
}
describe("fog exploration compositor",()=>{
  it("only samples the live source inside clipped current regions; history never stores a marker",async()=>{
    const canvases=mockCanvases();
    const remembered={width:100,height:100,close:vi.fn()};
    vi.stubGlobal("createImageBitmap",vi.fn(async()=>remembered));
    try{
      const source={} as HTMLImageElement;
      const previous=new Blob(["past"],{type:"image/png"});
      let resolveHistory:(b:Blob)=>void=()=>{};
      const pending=new Promise<Blob>(resolve=>{resolveHistory=resolve;});
      const resultPromise=renderFogFrame(source,{width:100,height:100},[{sense:"normal",points:triangle,clip:triangle}],{x:2,y:3},pending);
      // Source snapshot is captured before waiting for local memory.
      expect(canvases[0].log.map(x=>x[0])).toEqual(["scale","save","beginPath","moveTo","lineTo","lineTo","closePath","clip","beginPath","moveTo","lineTo","lineTo","closePath","clip","fillRect","drawImage","restore"]);
      expect(canvases[0].log.find(x=>x[0]==="drawImage")?.[1]).toBe(source);
      resolveHistory(previous);
      const result=await resultPromise;
      expect(result.frame).toBe(canvases[2].encoded);
      expect(result.memory).toBe(canvases[1].encoded);
      expect(canvases[1].log.filter(x=>x[0]==="drawImage").map(x=>x[1])).toEqual([remembered,canvases[0]]);
      expect(canvases[1].log.some(x=>x[0]==="arc")).toBe(false);
      expect(canvases[2].log.some(x=>x[0]==="arc")).toBe(true);
      expect(canvases[2].log.filter(x=>x[0]==="drawImage").map(x=>x[1])).toEqual([canvases[1],canvases[0]]);
      expect(canvases[2].log.map(x=>x[0]).slice(0,3)).toEqual(["drawImage","fillRect","drawImage"]);
      expect(remembered.close).toHaveBeenCalled();
    }finally{vi.unstubAllGlobals();}
  });
  it("does not sample the source in darkness or restore differently sized history",async()=>{
    const canvases=mockCanvases();
    const remembered={width:9,height:9,close:vi.fn()};
    vi.stubGlobal("createImageBitmap",vi.fn(async()=>remembered));
    try{
      await renderFogFrame({} as HTMLImageElement,{width:100,height:100},[{sense:"blindsight",points:triangle}],undefined,Promise.resolve(new Blob(["past"],{type:"image/png"})));
      expect(canvases[0].log.some(x=>x[0]==="drawImage")).toBe(false);
      expect(canvases[1].log.filter(x=>x[0]==="drawImage").map(x=>x[1])).toEqual([canvases[0]]);
      expect(remembered.close).toHaveBeenCalled();
    }finally{vi.unstubAllGlobals();}
  });
});

describe("protected lighting and token compositor",()=>{
  it("masks the complete lighting overlay to current optical pixels; draws tokens only after memory is assembled",async()=>{
    const canvases=mockCanvases();
    try{
      const source={} as HTMLImageElement;
      const result=await renderFogFrame(source,{width:100,height:100},[{sense:"normal",points:triangle}],undefined,Promise.resolve(undefined),{
        lighting:{mode:"night",strength:65,lights:[{x:1,y:1,radius:20,intensity:.8,color:"#ffad4d",points:triangle}]},
        markers:[{x:5,y:5,radius:5,kind:"normal"},{x:50,y:50,radius:8,kind:"tremorsense"}]
      });
      const [current,shade,memory,frame]=canvases;
      const cut=shade.log.findIndex(x=>x[0]==="composite"&&x[1]==="destination-in");
      expect(cut).toBeGreaterThan(-1);
      expect(shade.log[cut+1]).toEqual(["drawImage",current,0,0]);
      expect(current.log.filter(x=>x[0]==="drawImage").map(x=>x[1])).toEqual([source,shade]);
      expect(memory.log.filter(x=>x[0]==="drawImage").map(x=>x[1])).toEqual([current]);
      expect(memory.log.some(x=>x[0]==="arc")).toBe(false);
      expect(frame.log.filter(x=>x[0]==="arc")).toHaveLength(3);
      expect(result.memory).toBe(memory.encoded);expect(result.frame).toBe(frame.encoded);
    }finally{vi.unstubAllGlobals();}
  });
});
