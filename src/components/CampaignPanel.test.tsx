// @vitest-environment jsdom
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { cleanup,fireEvent,render,screen,waitFor } from "@testing-library/react";
import { CampaignPanel } from "./CampaignPanel";
const mocks=vi.hoisted(()=>({list:vi.fn(),create:vi.fn(),join:vi.fn(),members:vi.fn(),invite:vi.fn(),revoke:vi.fn(),remove:vi.fn(),leave:vi.fn()}));
vi.mock("@/lib/campaignClient",async(importOriginal)=>({...await importOriginal<typeof import("@/lib/campaignClient")>(),getCampaignClient:()=>mocks}));
const dm={id:"a",name:"Kastély",role:"dm",createdAt:"2026-01-01"};
const player={id:"b",name:"Erdő",role:"player",createdAt:"2026-01-01"};
const code="12345678-1234-1234-1234-123456789abcabcdef01-1234-1234-1234-123456789abc";
beforeEach(()=>{vi.clearAllMocks();mocks.list.mockResolvedValue({ok:true,data:[dm,player]});mocks.members.mockResolvedValue({ok:true,data:[{userId:"owner",role:"dm",displayName:"DM"},{userId:"p",role:"player",displayName:"Kalandor"}]});});
afterEach(cleanup);
describe("campaign panel",()=>{
  it("opens a player campaign through the shared table action",async()=>{
    const open=vi.fn();render(<CampaignPanel onBack={()=>{}} onOpenTable={open}/>);
    fireEvent.click(await screen.findByRole("button",{name:/Erdő/}));
    fireEvent.click(screen.getByRole("button",{name:"Közös játékasztal"}));
    expect(open).toHaveBeenCalledWith(player);
    expect(screen.queryByRole("button",{name:"Meghívó létrehozása"})).toBeNull();
  });
  it("shows campaigns, creates through the backend and selects the new campaign",async()=>{
    render(<CampaignPanel onBack={()=>{}}/>);
    await screen.findByText("Kastély");
    mocks.create.mockResolvedValueOnce({ok:true,data:"c"});
    mocks.list.mockResolvedValueOnce({ok:true,data:[dm,player,{id:"c",name:"Új",role:"dm",createdAt:"2026-01-01"}]});
    fireEvent.change(screen.getByLabelText("Új kampány"),{target:{value:"Új"}});
    fireEvent.click(screen.getByRole("button",{name:"Létrehozás"}));
    await screen.findByRole("heading",{name:"Új"});expect(mocks.create).toHaveBeenCalledWith("Új");
  });
  it("lets a DM issue and revoke a single-use invite and confirms player removal",async()=>{
    render(<CampaignPanel onBack={()=>{}}/>);
    fireEvent.click(await screen.findByRole("button",{name:/Kastély/}));
    await screen.findByText("Kalandor");
    mocks.invite.mockResolvedValueOnce({ok:true,data:{id:"invite",token:code}});
    fireEvent.click(screen.getByRole("button",{name:"Meghívó létrehozása"}));
    expect((await screen.findByLabelText("Egyszer használható meghívókód") as HTMLTextAreaElement).value).toBe(code);
    mocks.revoke.mockResolvedValueOnce({ok:true,data:true});fireEvent.click(screen.getByRole("button",{name:"Visszavonás"}));await waitFor(()=>expect(mocks.revoke).toHaveBeenCalledWith("invite"));
    fireEvent.click(screen.getByRole("button",{name:"Eltávolítás"}));expect(mocks.remove).not.toHaveBeenCalled();
    mocks.remove.mockResolvedValueOnce({ok:true,data:true});fireEvent.click(screen.getByRole("button",{name:"Megerősítés"}));await waitFor(()=>expect(mocks.remove).toHaveBeenCalledWith("a","p"));
  });
  it("never exposes DM actions to player memberships and requires confirmation to leave",async()=>{
    render(<CampaignPanel onBack={()=>{}}/>);
    fireEvent.click(await screen.findByRole("button",{name:/Erdő/}));
    expect(screen.queryByRole("button",{name:"Meghívó létrehozása"})).toBeNull();expect(mocks.members).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Kilépés a kampányból"}));expect(mocks.leave).not.toHaveBeenCalled();
    mocks.leave.mockResolvedValueOnce({ok:true,data:true});mocks.list.mockResolvedValueOnce({ok:true,data:[dm]});
    fireEvent.click(screen.getByRole("button",{name:"Megerősítés"}));await waitFor(()=>expect(mocks.leave).toHaveBeenCalledWith("b"));
  });
});
