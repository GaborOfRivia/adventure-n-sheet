import {describe,it,expect,vi} from "vitest";
import {fogFrameDigest,fogRevision,nextFogUpdate,replaceFollow,sameFogStream,type FogFollow} from "./fogFollow";
import type {Region} from "./battlemapVision";
const triangle=[{x:0,y:0},{x:8,y:0},{x:0,y:8}];
const optical:Region={sense:"normal",points:triangle};
const size={width:100,height:100};
const binding=(player:string,floor="floor",revision="old"):FogFollow=>({player,observer:"token"+player,floor,session:"session",path:"path"+player,revision,retryAt:0,failures:0});
const capture=async()=>({frame:new Blob(["masked"],{type:"image/png"}),memory:new Blob(["memory"],{type:"image/png"})});
const plan=(observer:string)=>({revision:"new-"+observer,capture});
describe("protected fog following",()=>{
  it("tracks only changes that affect transmitted optical geography",()=>{
    expect(fogRevision(size,[optical])).toBe(fogRevision(size,[optical,{sense:"blindsight",points:triangle}]));
    expect(fogRevision(size,[optical])).not.toBe(fogRevision(size,[{...optical,clip:triangle}]));
    expect(fogRevision(size,[optical])).not.toBe(fogRevision(size,[{...optical,points:triangle.map(p=>({x:p.x+1,y:p.y}))}]));
    expect(fogRevision(size,[],{x:1,y:1})).not.toBe(fogRevision(size,[],{x:2,y:1}));
    const lighting={mode:"night" as const,strength:65,lights:[]},markers=[{x:5,y:5,radius:5,kind:"normal" as const}];
    expect(fogRevision(size,[optical],undefined,{lighting,markers})).not.toBe(fogRevision(size,[optical],undefined,{lighting,markers:[]}));
    expect(fogRevision(size,[optical],undefined,{lighting,markers})).not.toBe(fogRevision(size,[optical],undefined,{lighting:{...lighting,strength:80},markers}));
  });
  it("calculates a PNG content digest for suppressing unchanged publications",async()=>{
    const digest=vi.fn(async()=>new Uint8Array([0,10,255]).buffer);
    vi.stubGlobal("crypto",{subtle:{digest}});
    try{
      const payload={arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer} as Blob;
      expect(await fogFrameDigest(payload)).toBe("000aff");
      expect(digest).toHaveBeenCalledWith("SHA-256",expect.any(ArrayBuffer));
    }finally{vi.unstubAllGlobals();}
  });
  it("rotates among players and computes each observer independently",()=>{
    const list=[binding("a"),binding("b")];
    expect(nextFogUpdate(list,"floor",0,"",plan)?.binding.player).toBe("a");
    expect(nextFogUpdate(list,"floor",0,"a",plan)?.binding.player).toBe("b");
    expect(nextFogUpdate(list,"floor",0,"a",plan)?.plan.revision).toBe("new-tokenb");
  });
  it("skips unchanged, unavailable, delayed or different-floor bindings",()=>{
    const p=vi.fn(plan);
    expect(nextFogUpdate([binding("a","floor","new-tokena"),binding("b","other"),{...binding("c"),retryAt:100}],"floor",10,"",p)).toBeNull();
    expect(p).toHaveBeenCalledTimes(1);expect(p).toHaveBeenCalledWith("tokena");
    expect(nextFogUpdate([binding("a")],"floor",10,"",()=>null)).toBeNull();
  });
  it("replaces a player's explicit assignment instead of adding duplicates",()=>{
    const first=binding("a"),second=binding("b"),replacement={...first,observer:"new"};
    expect(replaceFollow([first,second],"a",replacement)).toEqual([second,replacement]);
    expect(replaceFollow([first,second],"a")).toEqual([second]);
  });
  it("retains a previous image only within the same private stream",()=>{
    expect(sameFogStream("campaign/session/player/a","campaign/session/player/b")).toBe(true);
    expect(sameFogStream("campaign/session/player/a","campaign/session/other/b")).toBe(false);
    expect(sameFogStream("campaign/session/player/a","campaign/new/player/b")).toBe(false);
    expect(sameFogStream("campaign/full-map","campaign/session/player/b")).toBe(false);
  });
});
