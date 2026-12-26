// @vitest-environment jsdom
import { act } from "react";
import { createRoot,type Root } from "react-dom/client";
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { fireEvent } from "@testing-library/react";
import { PortalLogin } from "./PortalLogin";

const auth=vi.hoisted(()=>({getSession:vi.fn(),onAuthStateChange:vi.fn(),signInWithPassword:vi.fn(),signUp:vi.fn(),resend:vi.fn(),unsubscribe:vi.fn()}));
const client=vi.hoisted(()=>vi.fn());
vi.mock("@/lib/onlineAuthClient",()=>({getOnlineAuthClient:client}));
vi.mock("./PortalCanvas",()=>({PortalCanvas:({active,onArrived}:{active:boolean;onArrived:()=>void})=><button type="button" data-active={String(active)} onClick={onArrived}>Portál jelenet</button>}));
let root:Root,container:HTMLDivElement;
beforeEach(()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);vi.useFakeTimers();
  client.mockReturnValue({auth});auth.getSession.mockResolvedValue({data:{session:null},error:null});
  auth.onAuthStateChange.mockReturnValue({data:{subscription:{unsubscribe:auth.unsubscribe}}});
  container=document.createElement("div");document.body.append(container);root=createRoot(container);
});
afterEach(()=>{act(()=>root.unmount());container.remove();vi.resetAllMocks();vi.useRealTimers();vi.unstubAllGlobals();});
async function mount(){const enter=vi.fn();await act(async()=>root.render(<PortalLogin onEnter={enter}/>));return enter;}
function button(text:string){return [...container.querySelectorAll("button")].find(b=>b.textContent===text)!;}
async function fill(){
  await act(async()=>{fireEvent.change(container.querySelector('input[type=email]')!,{target:{value:"tester@example.invalid"}});fireEvent.change(container.querySelector('input[type=password]')!,{target:{value:"Example-test-1234"}});});
}
async function submit(){await act(async()=>{fireEvent.submit(container.querySelector("form")!);});}
describe("portal login recovery",()=>{
  it("does not bypass missing configuration and gives a visible status",async()=>{
    client.mockReturnValue(null);const enter=await mount();
    expect(container.querySelector<HTMLButtonElement>('button[type=submit]')?.disabled).toBe(true);
    expect(container.querySelector('[role=status]')?.textContent).toContain("nincs konfigurálva");
    await act(async()=>button("Portál jelenet").click());expect(enter).not.toHaveBeenCalled();
  });
  it("enters only with a real session returned by password login, even without an auth callback",async()=>{
    auth.signInWithPassword.mockResolvedValue({data:{session:{user:{id:"test"}}},error:null});
    const enter=await mount();await fill();await submit();
    expect(auth.signInWithPassword).toHaveBeenCalledWith({email:"tester@example.invalid",password:"Example-test-1234"});
    expect(button("Tovább a menübe")).toBeTruthy();
    await act(async()=>button("Tovább a menübe").click());
    expect(enter).toHaveBeenCalledOnce();
  });
  it("supports sign-up confirmation and resending without unlocking the portal",async()=>{
    auth.signUp.mockResolvedValue({data:{session:null},error:null});auth.resend.mockResolvedValue({error:null});
    const enter=await mount();await act(async()=>button("Új fiók létrehozása").click());await fill();await submit();
    expect(auth.signUp).toHaveBeenCalledWith({email:"tester@example.invalid",password:"Example-test-1234",options:{emailRedirectTo:window.location.origin+"/"}});
    expect(container.querySelector('[role=status]')?.textContent).toContain("erősítsd meg");
    expect(button("Tovább a menübe")).toBeFalsy();
    await act(async()=>button("Megerősítő levél újraküldése").click());
    expect(auth.resend).toHaveBeenCalledWith({type:"signup",email:"tester@example.invalid",options:{emailRedirectTo:window.location.origin+"/"}});
    await act(async()=>vi.advanceTimersByTime(6000));expect(enter).not.toHaveBeenCalled();
  });
  it("reports the specific auth error without revealing internal backend detail",async()=>{
    auth.signInWithPassword.mockResolvedValue({data:{session:null},error:{code:"email_not_confirmed",message:"private internal detail"}});
    const enter=await mount();await fill();await submit();
    expect(container.querySelector('[role=status]')?.textContent).toBe("Erősítsd meg az e-mail-címedet.");
    expect(enter).not.toHaveBeenCalled();
  });
});
