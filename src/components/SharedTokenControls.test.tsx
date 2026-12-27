// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,renderHook,screen,waitFor,act} from "@testing-library/react";
import {TokenAssignmentControls,useDMTokenMoves,usePlayerTokenControls} from "./SharedTokenControls";
const mocks=vi.hoisted(()=>({owners:vi.fn(),moves:vi.fn(),assign:vi.fn(),request:vi.fn(),consume:vi.fn(),subscribe:vi.fn(),members:vi.fn()}));
vi.mock("@/lib/liveTokenControlClient",()=>({getLiveTokenControlClient:()=>mocks}));
vi.mock("@/lib/campaignClient",()=>({getCampaignClient:()=>mocks}));
const campaign="c",path="path",player="p",token={id:"hero",label:"Hős",x:.1,y:.2,diameter:.05};
const command={id:"r",tokenId:"hero",playerId:player,x:.7,y:.3,createdAt:new Date().toISOString()};
beforeEach(()=>{vi.clearAllMocks();mocks.members.mockResolvedValue({ok:true,data:[{userId:player,role:"player",displayName:"Kalandor"}]});mocks.owners.mockResolvedValue({ok:true,data:[]});mocks.moves.mockResolvedValue({ok:true,data:[]});mocks.assign.mockResolvedValue({ok:true,data:null});mocks.request.mockResolvedValue({ok:true,data:null});mocks.consume.mockResolvedValue({ok:true,data:true});mocks.subscribe.mockReturnValue(()=>{});});
afterEach(cleanup);
describe("token ownership controls",()=>{
  it("lets a DM select a campaign player",async()=>{
    render(<TokenAssignmentControls campaign={campaign} path={path} tokens={[token]}/>);
    await screen.findByRole("option",{name:"Kalandor"});
    fireEvent.change(screen.getByRole("combobox",{name:"Hős irányítója"}),{target:{value:player}});
    await waitFor(()=>expect(mocks.assign).toHaveBeenCalledWith(campaign,path,"hero",player));
  });
  it("automatically applies only a claimed visible command",async()=>{
    mocks.moves.mockResolvedValue({ok:true,data:[command,{...command,id:"lost",tokenId:"hidden"}]});
    mocks.consume.mockResolvedValueOnce({ok:true,data:true}).mockResolvedValueOnce({ok:true,data:false});
    const apply=vi.fn();renderHook(()=>useDMTokenMoves(campaign,path,true,[token],apply));
    await waitFor(()=>expect(apply).toHaveBeenCalledWith("hero",.7,.3));
    expect(apply).toHaveBeenCalledTimes(1);
  });
  it("only requests moves for assigned tokens",async()=>{
    mocks.owners.mockResolvedValue({ok:true,data:[{tokenId:"hero",playerId:player}]});
    const {result}=renderHook(()=>usePlayerTokenControls(campaign,path));
    await waitFor(()=>expect(result.current.owned.has("hero")).toBe(true));
    await act(async()=>result.current.request("hidden",.4,.4));expect(mocks.request).not.toHaveBeenCalled();
    await act(async()=>result.current.request("hero",.6,.4));expect(mocks.request).toHaveBeenCalledWith(campaign,path,"hero",.6,.4);
  });
});
