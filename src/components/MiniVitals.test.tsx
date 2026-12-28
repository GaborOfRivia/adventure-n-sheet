// @vitest-environment jsdom
import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {defaultCharacter} from "@/lib/character";
import {LOCAL_KEY,saveCharacter} from "@/lib/storage";
import {MiniBar,MiniVitals,useMiniSheet} from "./MiniVitals";

const id="01234567-abcd-4123-a123-123456789abc";
function Panel(){
  const binding=useMiniSheet();
  return <><MiniVitals binding={binding} id={id}/>
    {binding.sheet?.c.linkedMiniId===id&&<MiniBar sheet={binding.sheet} left={100} top={100} width={50}/>}</>;
}
afterEach(()=>{cleanup();localStorage.removeItem(LOCAL_KEY);});
const saved=()=>JSON.parse(localStorage.getItem(LOCAL_KEY)!);
it("links, handles temporary HP and healing, persists conditions and detaches",()=>{
  saveCharacter({...defaultCharacter(),name:"Őr",hp:{current:2,max:8,temp:1}});
  const ui=render(<Panel/>);
  fireEvent.click(screen.getByText(/Karakterlap hozzárendelése/));
  expect(saved().linkedMiniId).toBe(id);
  expect(screen.getByRole("meter")).toBeTruthy();
  fireEvent.click(screen.getByText("Sebzés"));
  expect(saved().hp).toMatchObject({current:2,temp:0,max:8});
  fireEvent.click(screen.getByText("Sebzés"));
  expect(saved().hp.current).toBe(1);
  fireEvent.click(screen.getByText("Gyógyítás"));
  expect(saved().hp.current).toBe(2);
  fireEvent.click(ui.container.querySelector("button[aria-pressed]")!);
  expect(saved().conditions).toContain("charmed");
  ui.unmount();
  render(<Panel/>);
  expect(screen.getByRole("img")).toBeTruthy();
  fireEvent.click(screen.getByText("Leválasztás"));
  expect(saved().linkedMiniId).toBeUndefined();
  expect(screen.queryByRole("meter")).toBeNull();
});
it("does not overwrite a replaced sheet",()=>{
  saveCharacter({...defaultCharacter(),linkedMiniId:id});
  render(<Panel/>);
  saveCharacter({...defaultCharacter(),name:"Másik"});
  fireEvent.click(screen.getByText("Sebzés"));
  expect(saved().name).toBe("Másik");
  expect(screen.getByRole("alert")).toBeTruthy();
});
