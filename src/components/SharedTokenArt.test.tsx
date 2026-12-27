// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,renderHook,waitFor} from "@testing-library/react";
import {SharedTokenGraphic,useTokenArtPublisher} from "./SharedTokenArt";
import type {MapToken} from "./battlemapTokens";
import type {LiveToken} from "@/lib/liveTokenProjection";
const mocks=vi.hoisted(()=>({upload:vi.fn(),download:vi.fn(),cleanup:vi.fn()}));
vi.mock("@/lib/liveTokenArtClient",async(importOriginal)=>({...await importOriginal<typeof import("@/lib/liveTokenArtClient")>(),getLiveTokenArtClient:()=>mocks}));
const campaign="12345678-1234-4234-8234-123456789abc",mapPath=campaign+"/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",path=mapPath+"/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const gif={blob:new Blob(["gif"],{type:"image/gif"}),kind:"image" as const,name:"token.gif"};
const marker:LiveToken={id:"hero",label:"Hős",x:.5,y:.6,diameter:.1,art:{path,kind:"image",style:"topdown",rotation:0}};
const token:MapToken={id:"hero",name:"Hős",x:100,y:100,scale:1,rotation:0,style:"topdown",top:gif};
beforeEach(()=>{
  vi.clearAllMocks();mocks.upload.mockResolvedValue({ok:true,data:{path,kind:"image"}});mocks.download.mockResolvedValue({ok:true,data:gif.blob});mocks.cleanup.mockResolvedValue(undefined);
  Object.defineProperty(URL,"createObjectURL",{configurable:true,value:vi.fn(()=>"blob:art")});Object.defineProperty(URL,"revokeObjectURL",{configurable:true,value:vi.fn()});
});
afterEach(cleanup);
describe("shared token art",()=>{
  it("uploads a chosen file once, preserves rotation without uploading again and removes a hidden candidate",async()=>{
    const {result,rerender}=renderHook(({tokens}:{tokens:MapToken[]})=>useTokenArtPublisher(campaign,mapPath,tokens),{initialProps:{tokens:[token]}});
    await waitFor(()=>expect(result.current.artFor(token)?.path).toBe(path));
    const moved={...token,x:700,rotation:45};rerender({tokens:[moved]});
    expect(result.current.artFor(moved)?.rotation).toBe(45);
    expect(mocks.upload).toHaveBeenCalledTimes(1);
    rerender({tokens:[]});await waitFor(()=>expect(mocks.cleanup).toHaveBeenCalledWith(path));
    expect(result.current.artFor(token)).toBeUndefined();
  });
  it("does not redownload a GIF when the token moves or rotates and revokes its object URL on removal",async()=>{
    const {container,rerender,unmount}=render(<SharedTokenGraphic token={marker}/>);
    await waitFor(()=>expect(container.querySelector("img")?.getAttribute("src")).toBe("blob:art"));
    const img=container.querySelector("img")!;fireEvent.load(img);
    rerender(<SharedTokenGraphic token={{...marker,x:.7,art:{...marker.art!,rotation:90}}}/>);
    expect(container.querySelector("img")).toBe(img);
    expect(img.style.transform).toBe("rotate(90deg)");
    expect(mocks.download).toHaveBeenCalledTimes(1);unmount();expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:art");
  });
  it("renders WebM as a muted looping video",async()=>{
    mocks.download.mockResolvedValue({ok:true,data:new Blob(["video"],{type:"video/webm"})});
    const {container}=render(<SharedTokenGraphic token={{...marker,art:{...marker.art!,kind:"video"}}}/>);
    await waitFor(()=>expect(container.querySelector("video")?.getAttribute("src")).toBe("blob:art"));
    const video=container.querySelector("video")!;
    expect(video.muted).toBe(true);expect(video.loop).toBe(true);expect(video.playsInline).toBe(true);
  });
});
