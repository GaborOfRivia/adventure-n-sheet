// @vitest-environment jsdom
import {it,expect,vi,afterEach} from "vitest";
import {render,cleanup,screen,fireEvent,waitFor} from "@testing-library/react";
import {HeroHall} from "./HeroHall";
import {activeHero,chooseHero,startCharacterEditor,syncHero,writeHero} from "@/lib/accountHeroes";
import {defaultCharacter} from "@/lib/character";
const db=vi.hoisted(()=>({
  auth:{getSession:async()=>({data:{session:{user:{id:"owner"}}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
  from:vi.fn().mockReturnThis(),select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),
  order:vi.fn(),insert:vi.fn().mockReturnThis(),delete:vi.fn().mockReturnThis(),single:vi.fn(),
  update:vi.fn().mockReturnThis(),maybeSingle:vi.fn()
}));
vi.mock("@/lib/onlineAuthClient",()=>({getOnlineAuthClient:()=>db}));
const row={id:"hero",owner_id:"owner",revision:1,sheet:{...defaultCharacter(),name:"Rúna"}};
afterEach(()=>{cleanup();vi.restoreAllMocks();chooseHero(null);vi.clearAllMocks();});
it("creates from an empty roster and starts the editor once",async()=>{
  db.order.mockResolvedValue({data:[]});
  db.single.mockResolvedValue({data:row});
  const open=vi.fn();
  render(<HeroHall open={open} close={vi.fn()}/>);
  fireEvent.click(await screen.findByText("Új karakter"));
  fireEvent.change(screen.getByLabelText("Karakter neve"),{target:{value:"Rúna"}});
  fireEvent.click(screen.getByText("Létrehozás és szerkesztés"));
  await waitFor(()=>expect(open).toHaveBeenCalledOnce());
  expect(db.eq).toHaveBeenCalledWith("owner_id","owner");
  expect(activeHero()?.id).toBe("hero");
  expect(startCharacterEditor()).toBe(true);
  expect(startCharacterEditor()).toBe(false);
});
it("switches the active sheet and only deletes on confirmation",async()=>{
  vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:vi.fn()} as unknown as CanvasRenderingContext2D);
  chooseHero({...row,id:"other"});
  db.order.mockResolvedValue({data:[row]});
  db.single.mockResolvedValue({data:{id:"hero"}});
  render(<HeroHall open={vi.fn()} close={vi.fn()}/>);
  fireEvent.click((await screen.findAllByText("Rúna"))[0]);
  expect(activeHero()?.id).toBe("other");
  fireEvent.click(screen.getByLabelText("Forgatás balra"));
  expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("330");
  fireEvent.keyDown(screen.getByRole("slider"),{key:"ArrowRight"});
  expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("345");
  fireEvent.click(screen.getByText("Karakterlap megnyitása"));
  expect(activeHero()?.id).toBe("hero");
  fireEvent.click(screen.getByLabelText("Rúna törlése"));
  expect(db.delete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Végleges törlés"));
  await screen.findByText("Még nincs karaktered.");
  expect(activeHero()).toBeNull();
  expect(db.eq).toHaveBeenCalledWith("revision",1);
});
it("retains unsaved edits if another device changed the revision",async()=>{
  chooseHero(row);
  db.maybeSingle.mockResolvedValue({data:null});
  writeHero({...row.sheet,name:"Új név"});
  await syncHero();
  expect(activeHero()?.dirty).toBe(true);
  expect(activeHero()?.error).toContain("máshol");
});
