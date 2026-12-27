// @vitest-environment jsdom
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { cleanup,fireEvent,render,screen,waitFor,act } from "@testing-library/react";
import { LiveMapControls,SharedMap } from "./SharedMap";
import type { MapToken } from "./battlemapTokens";
const mocks=vi.hoisted(()=>({publish:vi.fn(),hide:vi.fn(),syncTokens:vi.fn(),read:vi.fn(),readSnapshot:vi.fn(),download:vi.fn(),subscribe:vi.fn()}));
vi.mock("@/lib/liveMapClient",()=>({getLiveMapClient:()=>mocks}));
const campaign="12345678-1234-4234-8234-123456789abc",path=campaign+"/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const token:MapToken={id:"hero",name:"Hős",x:100,y:100,scale:1,rotation:0,style:"topdown"};
const asset={blob:new Blob(["x"],{type:"image/png"}),kind:"image" as const,name:"map.png"};
const props={campaign,asset,floor:"floor-a",size:{width:1000,height:500},gridSize:50,ready:true};
beforeEach(()=>{
  vi.clearAllMocks();mocks.publish.mockResolvedValue({ok:true,data:{path}});mocks.hide.mockResolvedValue({ok:true,data:null});mocks.syncTokens.mockResolvedValue({ok:true,data:null});
  mocks.subscribe.mockReturnValue(()=>{});mocks.download.mockResolvedValue({ok:true,data:asset.blob});
  Object.defineProperty(URL,"createObjectURL",{configurable:true,value:vi.fn(()=>"blob:shared")});
  Object.defineProperty(URL,"revokeObjectURL",{configurable:true,value:vi.fn()});
});
afterEach(cleanup);
describe("shared map token synchronization",()=>{
  it("only sends selected tokens and follows their movements until hidden or the floor changes",async()=>{
    const {rerender}=render(<LiveMapControls {...props} tokens={[token,{...token,id:"secret",name:"Titkos",invisible:true}]}/>);
    fireEvent.click(screen.getByRole("button",{name:"Közös térkép"}));
    fireEvent.click(screen.getByRole("button",{name:"Aktív térkép megosztása"}));
    const checkbox=await screen.findByRole("checkbox",{name:"Hős"});
    expect(mocks.syncTokens).not.toHaveBeenCalled();
    expect((screen.getByRole("checkbox",{name:/Titkos/}) as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(checkbox);
    await waitFor(()=>expect(mocks.syncTokens).toHaveBeenLastCalledWith(campaign,path,[{id:"hero",label:"Hős",x:.1,y:.2,diameter:.05}]));
    rerender(<LiveMapControls {...props} tokens={[{...token,x:700}]}/>);
    await waitFor(()=>expect(mocks.syncTokens).toHaveBeenLastCalledWith(campaign,path,[{id:"hero",label:"Hős",x:.7,y:.2,diameter:.05}]));
    rerender(<LiveMapControls {...props} tokens={[{...token,invisible:true}]}/>);
    await waitFor(()=>expect(mocks.syncTokens).toHaveBeenLastCalledWith(campaign,path,[]));
    rerender(<LiveMapControls {...props} floor="floor-b" tokens={[token]}/>);
    expect(screen.queryByRole("checkbox",{name:"Hős"})).toBeNull();
  });
  it("refreshes public token positions without downloading the map again",async()=>{
    const marker={id:"hero",label:"Hős",x:.2,y:.4,diameter:.05};
    const scene={path,kind:"image",name:"Map",tokens:[marker]};
    mocks.read.mockResolvedValue({ok:true,data:scene});mocks.readSnapshot.mockResolvedValue({ok:true,data:scene});
    const {container}=render(<SharedMap campaign={{id:campaign,name:"Kampány"}} onBack={()=>{}}/>);
    const img=await screen.findByAltText("Map") as HTMLImageElement;
    const stage=container.querySelector(".ans-shared-map-stage")!;
    Object.defineProperty(stage,"clientWidth",{configurable:true,value:800});Object.defineProperty(stage,"clientHeight",{configurable:true,value:500});
    Object.defineProperty(img,"naturalWidth",{configurable:true,value:1000});Object.defineProperty(img,"naturalHeight",{configurable:true,value:500});
    fireEvent(window,new Event("resize"));fireEvent.load(img);
    const first=await screen.findByRole("img",{name:"Hős"});
    expect(first.style.left).toBe("20%");
    mocks.readSnapshot.mockResolvedValue({ok:true,data:{...scene,tokens:[{...marker,x:.7}]}});
    const refresh=mocks.subscribe.mock.calls[0][1];await act(async()=>refresh());
    await waitFor(()=>expect(screen.getByRole("img",{name:"Hős"}).style.left).toBe("70%"));
    expect(mocks.download).toHaveBeenCalledTimes(1);
    mocks.readSnapshot.mockResolvedValue({ok:true,data:null});await act(async()=>refresh());
    await waitFor(()=>expect(screen.queryByRole("img",{name:"Hős"})).toBeNull());
  });
});
