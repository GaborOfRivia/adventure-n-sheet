import { describe,expect,it } from "vitest";
import { mediaKind,zoomAt,fitView,normalizeGrid } from "./battlemapMath";
describe("battlemap media",()=>{
  it("supports GIF and WebM and falls back to extension if MIME is missing",()=>{
    expect(mediaKind({name:"forest.gif",type:"image/gif"})).toBe("image");
    expect(mediaKind({name:"water.webm",type:"video/webm"})).toBe("video");
    expect(mediaKind({name:"WATER.WEBM",type:""})).toBe("video");
    expect(mediaKind({name:"map.svg",type:"image/svg+xml"})).toBeNull();
    expect(mediaKind({name:"map.gif",type:"text/html"})).toBeNull();
  });
  it("keeps the map coordinate under the zoom anchor",()=>{
    const result=zoomAt({x:10,y:20,scale:1},2,{x:110,y:120});
    expect(result).toEqual({x:-90,y:-80,scale:2});
    expect(zoomAt({x:10,y:20,scale:1},2,{x:110,y:120},{x:120,y:130})).toEqual({x:-80,y:-70,scale:2});
  });
  it("fits and centers the media",()=>{
    expect(fitView({width:1000,height:500},{width:1000,height:1000})).toEqual({x:265,y:15,scale:.47});
  });
  it("sanitizes grid settings",()=>{
    expect(normalizeGrid({kind:"hex",size:500,opacity:-1,x:500,y:-500})).toEqual({kind:"hex",size:300,opacity:0,x:300,y:-300});
  });
});
