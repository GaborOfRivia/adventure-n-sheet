// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdventureEntrance } from "./AdventureEntrance";
const auth=vi.hoisted(()=>({getSession:vi.fn(),onAuthStateChange:vi.fn(),signInWithPassword:vi.fn(),unsubscribe:vi.fn()}));
vi.mock("@/lib/onlineAuthClient",()=>({getOnlineAuthClient:()=>({auth})}));
vi.mock("./PortalCanvas",()=>({PortalCanvas:({active}:{active:boolean})=><div data-active={String(active)}/>}));
let container:HTMLDivElement;let root:Root;
beforeEach(()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  vi.useFakeTimers();
  auth.getSession.mockResolvedValue({data:{session:null}});
  auth.onAuthStateChange.mockReturnValue({data:{subscription:{unsubscribe:auth.unsubscribe}}});
  container=document.createElement("div");document.body.append(container);root=createRoot(container);
});
afterEach(()=>{
  act(()=>root.unmount());container.remove();
  for(const key of ["campaign","encounter","rules","loot","journal"])localStorage.removeItem("ans.dm."+key);
  vi.clearAllMocks();vi.useRealTimers();vi.unstubAllGlobals();
});
async function mount(onSelect=vi.fn(),initiallyEntered=false){
  await act(async()=>root.render(<AdventureEntrance onSelect={onSelect} initiallyEntered={initiallyEntered}/>));
  return onSelect;
}
function click(selector:string){const button=container.querySelector<HTMLButtonElement>(selector);expect(button).not.toBeNull();act(()=>button!.click());}
describe("Authenticated portal entrance",()=>{
  it("keeps the portal closed without a session",async()=>{
    await mount();expect(container.querySelector("[data-active]")?.getAttribute("data-active")).toBe("false");
    expect(container.querySelector("form")).not.toBeNull();
    act(()=>vi.advanceTimersByTime(10000));
    expect(container.querySelector(".ans-dm-hall")).toBeNull();
  });
  it("activates only after a session and enters after transition fallback",async()=>{
    auth.getSession.mockResolvedValue({data:{session:{user:{id:"test"}}}});
    await mount();expect(container.querySelector("[data-active]")?.getAttribute("data-active")).toBe("true");
    act(()=>vi.advanceTimersByTime(3500));expect(container.querySelector(".ans-dm-hall")).not.toBeNull();
  });
  it("reacts to auth session changes",async()=>{
    await mount();const callback=auth.onAuthStateChange.mock.calls[0][0];
    act(()=>callback("SIGNED_IN",{user:{id:"test"}}));
    expect(container.querySelector("[data-active]")?.getAttribute("data-active")).toBe("true");
    act(()=>callback("SIGNED_OUT",null));act(()=>vi.advanceTimersByTime(4000));
    expect(container.querySelector(".ans-dm-hall")).toBeNull();
  });
  it("restores independent room notes",async()=>{
    localStorage.setItem("ans.dm.campaign","Első kampány");localStorage.setItem("ans.dm.encounter","Őrség");
    await mount(vi.fn(),true);expect(container.querySelector("textarea")?.value).toBe("Első kampány");
    click(".ans-dm-tools button:last-child");expect(container.querySelector("textarea")?.value).toBe("Őrség");
  });
  it("preserves loot and map tools",async()=>{
    localStorage.setItem("ans.dm.loot","Aranykulcs");await mount(vi.fn(),true);
    const loot=[...container.querySelectorAll<HTMLButtonElement>(".ans-dm-tools button")].find(b=>b.textContent==="Kincsesláda")!;
    act(()=>loot.click());expect(container.querySelector("textarea")?.value).toBe("Aranykulcs");
    expect(container.querySelectorAll(".ans-dm-actions button")).toHaveLength(2);
  });
  it("opens character sheet from player seat",async()=>{
    const select=await mount(vi.fn(),true);
    click('nav[aria-label="Játékos helye"] button:first-child');
    click('nav[aria-label="Játékos helye"] button:nth-child(2)');
    expect(select).toHaveBeenCalledWith("overview");
  });
});
