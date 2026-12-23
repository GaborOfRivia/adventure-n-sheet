// @vitest-environment jsdom
import {describe,it,expect} from "vitest";
import {customAsset,customPosition,customPreset,DEFAULT_CUSTOM_PLACEMENT} from "./battlemapCustomVfx";
import {createVfx} from "./battlemapVfx";
describe("custom VTT animation library",()=>{
  it("accepts native animated formats and rejects unsupported files",()=>{
    const gif=customAsset(new File(["gif"],"healing.gif",{type:"image/gif"}),"1")!;
    expect(gif).toMatchObject({id:"custom:1",name:"healing",kind:"image"});
    expect(customAsset(new File(["webm"],"spell.webm",{type:"video/webm"}),"2")?.kind).toBe("video");
    expect(customAsset(new File(["svg"],"spell.svg",{type:"image/svg+xml"}),"3")).toBeNull();
    expect(customAsset(new File([],"empty.gif",{type:"image/gif"}),"4")).toBeNull();
  });
  it("retains map coordinates for fixed and moving media",()=>{
    const asset=customAsset(new File(["gif"],"spell.gif",{type:"image/gif"}),"1")!;
    const p=customPreset(asset,{...DEFAULT_CUSTOM_PLACEMENT,aim:"line"});
    const effect=createVfx(p,{x:10,y:20},{x:110,y:220},70,1,false,100,"one",1);
    expect(customPosition(effect,1600,"line")).toEqual({x:60,y:120});
    expect(customPosition(effect,5000,"line")).toEqual(effect.target);
    expect(customPosition(effect,100,"point")).toEqual(effect.target);
  });
});
