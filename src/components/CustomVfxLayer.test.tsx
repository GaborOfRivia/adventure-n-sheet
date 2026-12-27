// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {describe,it,expect,vi} from "vitest";
import {CustomVfxLayer} from "./CustomVfxLayer";
import {customAsset,customPreset,DEFAULT_CUSTOM_PLACEMENT} from "./battlemapCustomVfx";
import {DEFAULT_CAMERA} from "./battlemapMath";
import {createVfx} from "./battlemapVfx";

describe("custom effect media rendering",()=>{
  it("uses native looping WebM, preserves the element across camera switches and releases the URL",async()=>{
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
    const create=vi.fn(()=>"blob:effect"),revoke=vi.fn();
    Object.defineProperty(URL,"createObjectURL",{configurable:true,value:create});
    Object.defineProperty(URL,"revokeObjectURL",{configurable:true,value:revoke});
    const div=document.createElement("div");document.body.append(div);const root=createRoot(div);
    const asset=customAsset(new File(["webm"],"spell.webm",{type:"video/webm"}),"x")!;
    const options=DEFAULT_CUSTOM_PLACEMENT;
    const instance={...createVfx(customPreset(asset,options),{x:100,y:100},{x:100,y:100},70,1,true,performance.now(),"e",1),custom:{asset,options}};
    const props={instances:[instance],size:{width:1000,height:800},view:{x:0,y:0,scale:1}};
    try{
      await act(async()=>root.render(<CustomVfxLayer {...props} camera={DEFAULT_CAMERA}/>));
      const video=div.querySelector("video")!;
      expect(video).not.toBeNull();expect(video.loop).toBe(true);expect(video.muted).toBe(true);expect(video.playsInline).toBe(true);
      await act(async()=>root.render(<CustomVfxLayer {...props} camera={{...DEFAULT_CAMERA,mode:"tilted"}}/>));
      expect(div.querySelector("video")).toBe(video);
      expect(div.querySelector(".ans-custom-vfx-plane")?.getAttribute("style")).toContain("matrix3d(");
      await act(async()=>root.render(<CustomVfxLayer {...props} instances={[]} camera={DEFAULT_CAMERA}/>));
      expect(div.querySelector("video")).toBeNull();expect(revoke).toHaveBeenCalledWith("blob:effect");
    }finally{act(()=>root.unmount());div.remove();vi.unstubAllGlobals();}
  });
});
