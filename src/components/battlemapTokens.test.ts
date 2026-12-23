// @vitest-environment jsdom

import {describe,it,expect} from "vitest";
import {boundToken,displayedMedia,tokenMedia,tokenProjection,unprojectMapPoint,type MapToken} from "./battlemapTokens";
import {DEFAULT_CAMERA,projectMapPoint} from "./battlemapMath";

describe("native VTT tokens",()=>{
  const size={width:1600,height:1000};
  const token:MapToken={id:"one",name:"Hero",x:300,y:700,scale:1,rotation:45,style:"topdown",top:{name:"top.gif",blob:new Blob(["x"]),kind:"image"},standee:{name:"standee.webm",blob:new Blob(["y"]),kind:"video"}};
  it("uses the correct image for each camera without changing token identity or world position",()=>{
    const tilted={...DEFAULT_CAMERA,mode:"tilted" as const};
    expect(displayedMedia(token,DEFAULT_CAMERA)?.name).toBe("top.gif");
    expect(displayedMedia(token,tilted)?.name).toBe("standee.webm");
    expect(displayedMedia({...token,standee:undefined},tilted)?.name).toBe("top.gif");
    expect(tokenProjection(token,size,tilted).anchor).toEqual(projectMapPoint(token,size,tilted));
    expect(token.x).toBe(300);expect(token.y).toBe(700);
  });
  it("round trips dragging at multiple camera rotations and tilts",()=>{
    for(const yaw of [-180,-55,0,45,90,180])for(const tilt of [20,48,70]){
      const camera={mode:"tilted" as const,yaw,tilt};
      const recovered=unprojectMapPoint(projectMapPoint(token,size,camera),size,camera)!;
      expect(recovered.x).toBeCloseTo(token.x);expect(recovered.y).toBeCloseTo(token.y);
    }
    expect(boundToken({x:-10,y:1800},size)).toEqual({x:0,y:1000});
  });
  it("validates animated token media",()=>{
    expect(tokenMedia(new File(["x"],"figure.gif",{type:"image/gif"}))?.kind).toBe("image");
    expect(tokenMedia(new File(["x"],"figure.webm",{type:"video/webm"}))?.kind).toBe("video");
    expect(tokenMedia(new File(["x"],"figure.svg",{type:"image/svg+xml"}))).toBeNull();
  });
});
