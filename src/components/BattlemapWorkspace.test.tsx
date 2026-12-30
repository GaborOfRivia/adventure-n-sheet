// @vitest-environment jsdom
import { act } from "react";
import { createRoot,type Root } from "react-dom/client";
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { BattlemapWorkspace, scopedFloorKey } from "./BattlemapWorkspace";
import { GameMasterRoom } from "./GameMasterRoom";
import { defaultRoomAppearance, DM_ROOM_KEY, DM_ROOM_PRESETS_KEY, type RoomAppearance } from "./roomAppearanceModel";
import { readTokens,saveTokens,transferStoredToken } from "./battlemapTokens";
import { readLocalMap,saveLocalMap } from "./battlemapStorage";
vi.mock("./battlemapStorage",()=>({readLocalMap:vi.fn(async()=>undefined),saveLocalMap:vi.fn(async()=>undefined)}));
vi.mock("./battlemapTokens",async(importOriginal)=>{
  const actual=await importOriginal<typeof import("./battlemapTokens")>();
  return {...actual,readTokens:vi.fn(async()=>[]),saveTokens:vi.fn(async()=>{}),transferStoredToken:vi.fn(async()=>{})};
});
let container:HTMLDivElement,root:Root;
beforeEach(()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  localStorage.clear();
  Object.defineProperty(URL,"createObjectURL",{configurable:true,value:vi.fn(()=> "blob:map")});
  Object.defineProperty(URL,"revokeObjectURL",{configurable:true,value:vi.fn()});
  container=document.createElement("div");document.body.append(container);root=createRoot(container);
});
afterEach(()=>{
  act(()=>root.unmount());container.remove();vi.clearAllMocks();vi.unstubAllGlobals();
});
async function mount(){await act(async()=>root.render(<BattlemapWorkspace onBack={()=>{}}/>));}
async function upload(file:File){
  const input=container.querySelector<HTMLInputElement>("input[type=file]")!;
  Object.defineProperty(input,"files",{configurable:true,value:[file]});
  await act(async()=>input.dispatchEvent(new Event("change",{bubbles:true})));
}
describe("battlemap workspace",()=>{
  it("isolates campaign storage and keeps the map mounted while a compact drawer opens",async()=>{
    expect(scopedFloorKey(undefined,"floor")).toBe("floor");
    expect(scopedFloorKey("a:b","c")).not.toBe(scopedFloorKey("a","b:c"));
    await act(async()=>root.render(<BattlemapWorkspace onBack={()=>{}} campaign={{id:"a",name:"Első"}}/>));
    expect(readLocalMap).toHaveBeenLastCalledWith("a");
    await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector<HTMLImageElement>(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    expect(saveLocalMap).toHaveBeenLastCalledWith(expect.objectContaining({name:"map.gif"}),"a");
    const writes=vi.mocked(saveLocalMap).mock.calls;
    const id=writes[writes.length-1][0].id!;
    expect(readTokens).toHaveBeenCalledWith(scopedFloorKey("a",id));
    const viewport=container.querySelector(".ans-map-viewport");
    await act(async()=>container.querySelector<HTMLButtonElement>('button[title="Rács"]')!.click());
    expect(container.querySelector(".ans-map-tool-drawer .ans-map-grid-controls")).not.toBeNull();
    await act(async()=>container.querySelector<HTMLButtonElement>('button[title="Tokenek"]')!.click());
    expect(container.querySelector(".ans-map-tool-drawer .ans-token-panel")).not.toBeNull();
    expect(container.querySelector(".ans-map-grid-controls")).toBeNull();
    expect(container.querySelector(".ans-map-viewport")).toBe(viewport);
    await act(async()=>container.querySelector<HTMLButtonElement>('[aria-label="Eszközpanel bezárása"]')!.click());
    expect(container.querySelector(".ans-map-tool-drawer")).toBeNull();
    await act(async()=>root.render(<BattlemapWorkspace onBack={()=>{}} campaign={{id:"b",name:"Második"}}/>));
    expect(readLocalMap).toHaveBeenLastCalledWith("b");
    expect(container.querySelector(".ans-map-plane img")).toBeNull();
  });

  it("changes all cosmetic layers without remounting the map or altering tokens, map camera or storage",async()=>{
    vi.mocked(readTokens).mockResolvedValueOnce([{id:"hero",name:"Hős",x:300,y:500,scale:1,rotation:0,style:"topdown"}]);
    const onBack=()=>{};
    const render=async(appearance:RoomAppearance)=>act(async()=>root.render(<BattlemapWorkspace onBack={onBack} roomAppearance={appearance}/>));
    await render(defaultRoomAppearance);
    await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector<HTMLImageElement>(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    await act(async()=>container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!.click());
    const token=container.querySelector('[data-token-id="hero"]')!;
    await act(async()=> (token as HTMLButtonElement).click());
    expect(token.getAttribute("aria-pressed")).toBe("true");
    const viewport=container.querySelector(".ans-map-viewport");
    const mapLayer=container.querySelector(".ans-map-layer")!;
    const position=mapLayer.getAttribute("style");
    const projection=container.querySelector(".ans-map-plane")?.getAttribute("style");
    const tokenPosition=token.getAttribute("style");
    const mapWrites=vi.mocked(saveLocalMap).mock.calls.length;
    const tokenWrites=vi.mocked(saveTokens).mock.calls.length;
    const initialStorage=JSON.stringify(localStorage);
    for(const appearance of [
      {...defaultRoomAppearance, environment:"stone" as const},
      {...defaultRoomAppearance, environment:"stone" as const, background:"stars" as const},
      {environment:"stone",background:"stars",table:"obsidian"} as const,
    ]){
      await render(appearance);
      const scenery=container.querySelector<HTMLElement>(".ans-room-scenery")!;
      expect(scenery.dataset["environment"]).toBe(appearance.environment);
      expect(scenery.dataset["background"]).toBe(appearance.background);
      expect(scenery.dataset["table"]).toBe(appearance.table);
      expect(container.querySelector(".ans-map-viewport")).toBe(viewport);
      expect(container.querySelector(".ans-map-plane img")).toBe(img);
      expect(container.querySelector(".ans-map-layer")).toBe(mapLayer);
      expect(mapLayer.getAttribute("style")).toBe(position);
      expect(container.querySelector(".ans-map-plane")?.getAttribute("style")).toBe(projection);
      expect(container.querySelector('[data-token-id="hero"]')).toBe(token);
      expect(token.getAttribute("style")).toBe(tokenPosition);
      expect(token.getAttribute("aria-pressed")).toBe("true");
    }
    expect(saveLocalMap).toHaveBeenCalledTimes(mapWrites);
    expect(saveTokens).toHaveBeenCalledTimes(tokenWrites);
    expect(JSON.stringify(localStorage)).toBe(initialStorage);
  });

  it("ignores old room presets in the real DM workspace without changing the map or selected token", async () => {
    const appearance = { environment: "astral", background: "stars", table: "obsidian" };
    localStorage.setItem(DM_ROOM_PRESETS_KEY, JSON.stringify([{ name: "Csillagok", appearance }]));
    localStorage.setItem(DM_ROOM_KEY,JSON.stringify(appearance));
    vi.mocked(readTokens).mockResolvedValueOnce([{ id: "hero", name: "Hős", x: 300, y: 500, scale: 1, rotation: 0, style: "topdown" }]);
    await act(async () => root.render(<GameMasterRoom heading={{ current: null }} onBack={() => {}} onOpenCharacter={()=>{}} />));
    await act(async () => container.querySelector<HTMLButtonElement>('[data-target="miniature"]')!.click());
    await upload(new File(["gif"], "map.gif", { type: "image/gif" }));
    const img = container.querySelector<HTMLImageElement>(".ans-map-plane img")!;
    Object.defineProperty(img, "naturalWidth", { value: 1000 });
    Object.defineProperty(img, "naturalHeight", { value: 800 });
    await act(async () => img.dispatchEvent(new Event("load")));
    await act(async () => container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!.click());
    const token = container.querySelector<HTMLButtonElement>('[data-token-id="hero"]')!;
    await act(async () => token.click());
    const mapLayer = container.querySelector(".ans-map-layer")!;
    const position = token.getAttribute("style");
    const camera = mapLayer.getAttribute("style");
    const before = Object.entries(localStorage).filter(([key]) => key !== DM_ROOM_KEY);
    const mapWrites = vi.mocked(saveLocalMap).mock.calls.length;
    const tokenWrites = vi.mocked(saveTokens).mock.calls.length;
    expect(container.querySelector('.ans-map-room-controls,.ans-room-toggle,[aria-label="Mentett összeállítások"]')).toBeNull();
    expect(container.querySelector<HTMLElement>(".ans-room-scenery")?.dataset).toMatchObject({environment:"study",background:"daylight",table:"oak"});
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual(appearance);
    expect(container.querySelector(".ans-map-plane img")).toBe(img);
    expect(container.querySelector(".ans-map-layer")).toBe(mapLayer);
    expect(mapLayer.getAttribute("style")).toBe(camera);
    expect(container.querySelector('[data-token-id="hero"]')).toBe(token);
    expect(token.getAttribute("style")).toBe(position);
    expect(token.getAttribute("aria-pressed")).toBe("true");
    expect(saveLocalMap).toHaveBeenCalledTimes(mapWrites);
    expect(saveTokens).toHaveBeenCalledTimes(tokenWrites);
    expect(Object.entries(localStorage).filter(([key]) => key !== DM_ROOM_KEY)).toEqual(before);
  });

  it("renders a GIF as an image and saves the original only after decoding",async()=>{
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector("img")!;
    expect(img).not.toBeNull();expect(container.querySelector("video")).toBeNull();
    expect(saveLocalMap).not.toHaveBeenCalled();
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    expect(saveLocalMap).toHaveBeenCalledWith(expect.objectContaining({name:"map.gif",kind:"image"}));
    expect(container.querySelector(".ans-map-grid")).not.toBeNull();
    const toggle=container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!;
    await act(async()=>toggle.click());
    expect(container.querySelector("img")).toBe(img);
    expect(container.querySelector(".ans-map-plane")?.getAttribute("style")).toContain("matrix3d(");
    expect(container.querySelector(".ans-map-plane .ans-map-grid")).not.toBeNull();
  });
  it("renders WebM as a muted looping inline video",async()=>{
    await mount();await upload(new File(["webm"],"water.webm",{type:"video/webm"}));
    const v=container.querySelector("video")!;
    expect(v).not.toBeNull();expect(v.loop).toBe(true);expect(v.muted).toBe(true);expect(v.playsInline).toBe(true);
    Object.defineProperty(v,"videoWidth",{value:1280});Object.defineProperty(v,"videoHeight",{value:720});
    await act(async()=>v.dispatchEvent(new Event("loadedmetadata")));
    expect(saveLocalMap).toHaveBeenCalledWith(expect.objectContaining({name:"water.webm",kind:"video"}));
    const toggle=container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!;
    await act(async()=>toggle.click());
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector("video")).toBe(v);
    expect(container.querySelector(".ans-map-plane")?.getAttribute("style")).toContain("matrix3d(");
    await act(async()=>toggle.click());
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelector("video")).toBe(v);
    expect(container.querySelector(".ans-map-plane")?.getAttribute("style")).toContain("transform: none");
  });
  it("switches the same saved token between top-down and standee and preserves coordinates",async()=>{
    vi.mocked(readTokens).mockResolvedValueOnce([{id:"hero",name:"Hős",x:300,y:500,scale:1,rotation:0,style:"topdown",top:{name:"top.gif",blob:new Blob(["gif"]),kind:"image"},standee:{name:"standee.webm",blob:new Blob(["webm"]),kind:"video"}}]);
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const token=container.querySelector<HTMLButtonElement>('[data-token-id="hero"]')!;
    expect(token.dataset.style).toBe("topdown");expect(token.querySelector("img")).not.toBeNull();
    const toggle=container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!;
    await act(async()=>toggle.click());
    expect(container.querySelector('[data-token-id="hero"]')).toBe(token);
    expect(token.dataset.style).toBe("standee");expect(token.querySelector("video")?.loop).toBe(true);
    expect(saveTokens).not.toHaveBeenCalled();
    await act(async()=>toggle.click());
    expect(token.dataset.style).toBe("topdown");expect(token.querySelector("img")).not.toBeNull();
  });
  it("shows altitude in both views and keeps the ground shadow in tilted mode",async()=>{
    vi.mocked(readTokens).mockResolvedValueOnce([{id:"flyer",name:"Repülő",x:500,y:400,scale:1,rotation:0,style:"topdown",elevation:15,movementMode:"flying",grounded:false}]);
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const token=container.querySelector<HTMLButtonElement>('[data-token-id="flyer"]')!;
    expect(token.dataset.elevated).toBe("true");
    expect(container.querySelector('[data-token-altitude="flyer"]')?.textContent).toContain("15 láb");
    expect(container.querySelector('[data-token-shadow="flyer"]')).toBeNull();
    await act(async()=>container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!.click());
    expect(container.querySelector('[data-token-id="flyer"]')).toBe(token);
    expect(container.querySelector('[data-token-shadow="flyer"]')).not.toBeNull();
    await act(async()=>token.click());
    await act(async()=>container.querySelector<HTMLButtonElement>('[aria-label="Mini szerkesztése"]')!.click());
    await act(async()=>[...container.querySelectorAll("button")].find(b=>b.textContent==="Leszállás")!.click());
    expect(container.querySelector('[data-token-shadow="flyer"]')).toBeNull();
    expect(saveTokens).toHaveBeenCalledWith(expect.any(String),[expect.objectContaining({id:"flyer",elevation:0,movementMode:"ground",grounded:true,x:500,y:400})]);
  });
  it("offers a large spell library and supports two-point visual targeting",async()=>{
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const buttons=()=>[...container.querySelectorAll("button")];
    const click=async(name:string)=>{await act(async()=>buttons().find(b=>b.textContent===name)!.click());};
    await click("Effektek");
    expect(container.querySelectorAll(".ans-vfx-panel option[value]").length).toBeGreaterThan(40);
    await click("Elhelyezés");
    expect(container.querySelector(".ans-vfx-status")?.textContent).toContain("kiindulópontot");
    const viewport=container.querySelector(".ans-map-viewport")!;
    const context=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
    try {
      await act(async()=>viewport.dispatchEvent(new MouseEvent("pointerdown",{bubbles:true,button:0,clientX:0,clientY:0})));
      expect(container.querySelector(".ans-vfx-status")?.textContent).toContain("célpontot");
      await act(async()=>viewport.dispatchEvent(new MouseEvent("pointerdown",{bubbles:true,button:0,clientX:1,clientY:1})));
      expect(viewport.getAttribute("data-vfx-armed")).toBe("false");
      await click("Effektek törlése");
    }finally{context.mockRestore();}
  });
  it("places terrain through the DM toolbar and saves shared coordinates across camera modes",async()=>{
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const buttons=()=>[...container.querySelectorAll("button")];
    const click=async(name:string)=>{await act(async()=>buttons().find(b=>b.textContent===name)!.click());};
    await click("Tereptárgyak");
    expect(container.querySelectorAll(".ans-terrain-presets button")).toHaveLength(25);
    expect(container.querySelector(".ans-terrain-presets")?.textContent).toContain("Ablakkeret");
    await click("Tereptárgy elhelyezése");
    const viewport=container.querySelector(".ans-map-viewport")!;
    const context=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
    try{
      await act(async()=>viewport.dispatchEvent(new MouseEvent("pointerdown",{bubbles:true,button:0,clientX:0,clientY:0})));
      await click("Elhelyezés befejezése");
      expect(container.querySelectorAll("[data-terrain-id]")).toHaveLength(1);
      const key=Object.keys(localStorage).find(k=>k.startsWith("ans.vtt.terrain."))!;
      const saved=localStorage.getItem(key);
      expect(JSON.parse(saved!)[0].kind).toBe("tree");
      await click("2.5D");
      expect(container.querySelectorAll("[data-terrain-id]")).toHaveLength(1);
      expect(localStorage.getItem(key)).toBe(saved);
      await click("Tereptárgy törlése");
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual([]);
    }finally{context.mockRestore();}
  });
  it("places local lights through the lighting toolbar and saves shared coordinates across camera modes",async()=>{
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const buttons=()=>[...container.querySelectorAll("button")];
    const click=async(name:string)=>{await act(async()=>buttons().find(b=>b.textContent===name)!.click());};
    await click("Világítás");
    await click("Fényforrás elhelyezése");
    const viewport=container.querySelector(".ans-map-viewport")!;
    const context=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
    try{
      await act(async()=>viewport.dispatchEvent(new MouseEvent("pointerdown",{bubbles:true,button:0,clientX:0,clientY:0})));
      expect(container.querySelectorAll(".ans-light-marker")).toHaveLength(1);
      const key=Object.keys(localStorage).find(k=>k.startsWith("ans.vtt.lights."))!;
      const saved=localStorage.getItem(key);
      expect(JSON.parse(saved!)[0].kind).toBe("torch");
      await click("2.5D");
      expect(container.querySelectorAll(".ans-light-marker")).toHaveLength(1);
      expect(localStorage.getItem(key)).toBe(saved);
      await click("Fényforrás törlése");
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual([]);
    }finally{context.mockRestore();}
  });
  it("previews a token's vision in both camera modes and persists sense edits",async()=>{
    vi.mocked(readTokens).mockResolvedValueOnce([{id:"hero",name:"Hős",x:300,y:400,scale:1,rotation:0,style:"topdown"},{id:"hidden",name:"Rejtett",x:350,y:400,scale:1,rotation:0,style:"topdown",invisible:true}]);
    await mount();await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
    const img=container.querySelector(".ans-map-plane img")!;
    Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
    await act(async()=>img.dispatchEvent(new Event("load")));
    const context=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
    const click=async(name:string)=>{await act(async()=>[...container.querySelectorAll("button")].find(b=>b.textContent===name)!.click());};
    try{
      await click("Látótér");
      const choose=container.querySelector<HTMLSelectElement>('select[aria-label="Nézőpont"]')!;
      choose.value="hero";await act(async()=>choose.dispatchEvent(new Event("change",{bubbles:true})));
      expect(container.querySelector(".ans-vision-layer")).not.toBeNull();
      expect(container.querySelector('[data-token-id="hidden"]')).toBeNull();
      const sense=container.querySelector<HTMLInputElement>('input[aria-label="Igazlátás"]')!;
      const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!;
      await act(async()=>{setter.call(sense,"30");sense.dispatchEvent(new Event("input",{bubbles:true}));sense.dispatchEvent(new Event("change",{bubbles:true}));});
      expect(container.querySelector('[data-sense="truesight"]')).not.toBeNull();
      expect(container.querySelector('[data-token-id="hidden"]')).not.toBeNull();
      expect(saveTokens).toHaveBeenCalledWith(expect.any(String),expect.arrayContaining([expect.objectContaining({id:"hero",senses:expect.objectContaining({truesight:30})})]));
      await click("2.5D");expect(container.querySelector(".ans-vision-layer")).not.toBeNull();
    }finally{context.mockRestore();}
  });
  it("blocks keyboard movement at a closed door, allows motion through the opened door and saves its state",async()=>{
    vi.mocked(readLocalMap).mockResolvedValueOnce({id:"door-map",name:"map.gif",kind:"image",blob:new Blob(["gif"],{type:"image/gif"})});
    vi.mocked(readTokens).mockResolvedValueOnce([{id:"hero",name:"Hős",x:450,y:400,scale:1,rotation:0,style:"topdown"}]);
    localStorage.setItem("ans.vtt.terrain.door-map",JSON.stringify([{id:"door",kind:"door",x:500,y:400,unit:70,scale:1,height:2,rotation:90,length:70,open:false}]));
    const context=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
    try{
      await mount();
      const img=container.querySelector(".ans-map-plane img")!;
      Object.defineProperty(img,"naturalWidth",{value:1000});Object.defineProperty(img,"naturalHeight",{value:800});
      await act(async()=>img.dispatchEvent(new Event("load")));
      const hero=container.querySelector<HTMLButtonElement>('[data-token-id="hero"]')!;
      const move=async()=>await act(async()=>hero.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"ArrowRight"})));
      await move();
      const after=()=>vi.mocked(saveTokens).mock.calls.at(-1)?.[1][0].x??0;
      expect(after()).toBeLessThan(500);expect(after()).toBeGreaterThan(450);
      const door=container.querySelector<HTMLButtonElement>('[data-door-id="door"]')!;
      await act(async()=>door.click());
      expect(JSON.parse(localStorage.getItem("ans.vtt.terrain.door-map")!)[0].open).toBe(true);
      await move();expect(after()).toBeGreaterThan(500);
      const toggle=container.querySelector<HTMLButtonElement>(".ans-map-view-toggle")!;
      await act(async()=>toggle.click());
      expect(container.querySelector('[data-door-id="door"]')?.getAttribute("aria-pressed")).toBe("true");
    }finally{context.mockRestore();}
  });
  it("adds a separate upper floor and remembers both maps when switching",async()=>{
    await mount();await upload(new File(["base"],"base.png",{type:"image/png"}));
    const ready=async()=>{
      const img=container.querySelector(".ans-map-plane>img")!;
      Object.defineProperty(img,"naturalWidth",{configurable:true,value:1000});Object.defineProperty(img,"naturalHeight",{configurable:true,value:800});
      await act(async()=>img.dispatchEvent(new Event("load")));
    };
    await ready();
    await upload(new File(["upper"],"upper.png",{type:"image/png"}));await ready();
    expect(container.querySelector(".ans-floor-active")?.textContent).toBe("1. emelet");
    expect(container.querySelector('[data-floor-level="0"]')).not.toBeNull();
    expect(vi.mocked(saveLocalMap).mock.calls.at(-1)?.[0].book?.floors.map(f=>f.name)).toEqual(["base.png","upper.png"]);
    const down=container.querySelector<HTMLButtonElement>('[aria-label="Lefelé egy emeletet"]')!;
    await act(async()=>down.click());await ready();
    expect(container.querySelector(".ans-floor-active")?.textContent).toBe("Földszint");
    expect(container.querySelector('[data-floor-level="0"]')).toBeNull();
  });
  it("transfers the original token when keyboard movement enters a portal",async()=>{
    const base={id:"lower",level:0,label:"Földszint",blob:new Blob(["base"]),name:"base.png",kind:"image" as const,width:1000,height:800,offsetX:0,offsetY:0};
    const upper={...base,id:"upper",level:1,label:"Emelet",name:"upper.png"};
    const hero={id:"hero",name:"Hős",x:35,y:105,scale:1,rotation:0,style:"topdown" as const};
    vi.mocked(readLocalMap).mockResolvedValueOnce({...base,book:{floors:[base,upper],activeId:"lower",portals:[{id:"stairs",name:"Lépcső",from:"lower",to:"upper",entry:{x:105,y:105,size:70},exit:{x:245,y:105,size:70},bidirectional:true}],depth:{mode:"instant",duration:1,drop:40,blur:4,darkness:35,desaturation:60,showBelow:true}}});
    vi.mocked(readTokens).mockResolvedValueOnce([hero]).mockResolvedValueOnce([{...hero,x:245,y:105}]);
    await mount();
    const ready=async()=>{
      const img=container.querySelector(".ans-map-plane>img")!;
      Object.defineProperty(img,"naturalWidth",{configurable:true,value:1000});Object.defineProperty(img,"naturalHeight",{configurable:true,value:800});
      await act(async()=>img.dispatchEvent(new Event("load")));
    };
    await ready();
    const token=container.querySelector<HTMLButtonElement>('[data-token-id="hero"]')!;
    await act(async()=>token.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"ArrowRight"})));
    expect(transferStoredToken).toHaveBeenCalledWith("lower","upper",expect.any(Array),expect.objectContaining({id:"hero",x:245,y:105}));
    await ready();
    expect(container.querySelector(".ans-floor-active")?.textContent).toBe("Emelet");
    expect(container.querySelector('[data-token-id="hero"]')).not.toBeNull();
  });
  it("shows a clear error for unsupported files",async()=>{
    await mount();await upload(new File(["test"],"bad.svg",{type:"image/svg+xml"}));
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("Nem támogatott");
    expect(saveLocalMap).not.toHaveBeenCalled();
  });
});

it("waits for a map tap before saving a mini from the DM drawer",async()=>{
  await mount();
  const viewport=container.querySelector(".ans-map-viewport")!;
  Object.defineProperties(viewport,{clientWidth:{value:1000},clientHeight:{value:800}});
  await upload(new File(["gif"],"map.gif",{type:"image/gif"}));
  const img=container.querySelector<HTMLImageElement>(".ans-map-plane img")!;
  Object.defineProperties(img,{naturalWidth:{value:1000},naturalHeight:{value:800}});
  await act(async()=>img.dispatchEvent(new Event("load")));
  await act(async()=>container.querySelector<HTMLButtonElement>('button[title="Tokenek"]')!.click());
  vi.stubGlobal("Image",class {naturalWidth=324;naturalHeight=492;decode=async()=>{};});
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue({drawImage:vi.fn()} as unknown as CanvasRenderingContext2D);
  const blob=vi.spyOn(HTMLCanvasElement.prototype,"toBlob").mockImplementation(cb=>cb(new Blob(["token"],{type:"image/png"})));
  try{
    vi.mocked(saveTokens).mockClear();
    await act(async()=>{Array.from(container.querySelectorAll<HTMLButtonElement>(".mini-shelf button")).find(b=>b.textContent==="NPC")!.click();});
    await act(async()=>container.querySelector<HTMLButtonElement>('.ans-token-panel button[aria-label$=" hozzáadása"]')!.click());
    const overlay=container.querySelector('[aria-label="Mini lerakása"]')!;
    expect(overlay).toBeTruthy();
    expect(saveTokens).not.toHaveBeenCalled();
    for(const type of ["pointerdown","pointerup"]){
      await act(async()=>overlay.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:340,clientY:320})));
    }
    expect(container.contains(overlay)).toBe(false);
    expect(saveTokens).toHaveBeenCalledWith(expect.any(String),[expect.objectContaining({top:expect.anything(),standee:expect.anything(),x:expect.any(Number)})]);
  }finally{ctx.mockRestore();blob.mockRestore();}
});
