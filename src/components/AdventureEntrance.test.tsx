// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdventureEntrance } from "./AdventureEntrance";
import { DM_ROOM_KEY, DM_ROOM_PRESETS_KEY } from "./roomAppearanceModel";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(), onAuthStateChange: vi.fn(), signInWithPassword: vi.fn(),
  signOut: vi.fn(), unsubscribe: vi.fn(),
}));
vi.mock("@/lib/onlineAuthClient", () => ({ getOnlineAuthClient: () => ({ auth }) }));
vi.mock("./PortalCanvas", () => ({
  PortalCanvas: ({ active, dialogue }: { active: boolean; dialogue: string }) => <div data-active={String(active)}><div className="portal-wizard-speech">{dialogue}</div></div>,
}));
vi.mock("./BattlemapWorkspace", () => ({
  BattlemapWorkspace: ({ initialTool, onBack, roomControls }: { initialTool?: string; onBack: () => void; roomControls?: React.ReactNode }) =>
    <div data-map-tool={initialTool ?? "map"}><button onClick={onBack}>Vissza a szobába</button>{roomControls}</div>,
}));

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: auth.unsubscribe } } });
  auth.signOut.mockResolvedValue({ error: null });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  for (const key of ["campaign", "encounter", "rules", "loot", "journal"])
    localStorage.removeItem("ans.dm." + key);
  localStorage.removeItem(DM_ROOM_KEY);
  localStorage.removeItem(DM_ROOM_PRESETS_KEY);
  vi.clearAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function mount(onSelect = vi.fn(), initiallyEntered = false, initialRoom: "player"|"dm"="player") {
  await act(async () => root.render(<AdventureEntrance onSelect={onSelect} initiallyEntered={initiallyEntered} initialRoom={initialRoom} />));
  return onSelect;
}
function click(selector: string) {
  const button = container.querySelector<HTMLButtonElement>(selector);
  expect(button).not.toBeNull();
  act(() => button!.click());
}
function toDm() {
  click(".ans-role-return");
  click(".ans-role-card--dm");
}

describe("Authenticated portal and complete role menu", () => {
  it("keeps the portal closed without a session", async () => {
    await mount();
    expect(container.querySelector("[data-active]")?.getAttribute("data-active")).toBe("false");
    expect(container.querySelector("form")).not.toBeNull();
    act(() => vi.advanceTimersByTime(10000));
    expect(container.querySelector(".ans-role-hub")).toBeNull();
  });
  it("renders rotating wizard dialogue in the scene rather than the login panel", async () => {
    await mount();
    const bubble=container.querySelector(".portal-wizard-speech");
    const initial=bubble?.textContent;
    expect(initial).toBeTruthy();
    expect(container.querySelector(".portal-login-panel")?.textContent).not.toContain(initial!);
    act(()=>vi.advanceTimersByTime(4500));
    expect(bubble?.textContent).not.toBe(initial);
    expect(container.querySelector(".portal-login-panel")?.textContent).not.toContain(bubble?.textContent!);
    const callback=auth.onAuthStateChange.mock.calls[0][0];
    act(()=>callback("SIGNED_IN",{user:{id:"test"}}));
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    expect(container.querySelector(".ans-role-hub")).toBeNull();
  });
  it("opens the integrated room immediately when an existing session is validated", async () => {
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: "test" } } } });
    await mount();
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    expect(container.querySelector(".ans-role-hub")).toBeNull();
    expect(container.querySelector("form")).toBeNull();
    expect(document.activeElement).toBe(container.querySelector("h1"));
  });
  it("opens the room directly on a real sign-in event and never exposes the role interstitial", async () => {
    await mount();
    expect(container.querySelector(".portal-login-continue")).toBeNull();
    const callback = auth.onAuthStateChange.mock.calls[0]![0];
    act(() => callback("SIGNED_IN", { user: { id: "test" } }));
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    expect(container.querySelector(".ans-role-hub")).toBeNull();
    expect(container.querySelector(".portal-login-continue")).toBeNull();
  });
  it("returns to the login form when the direct room session ends", async () => {
    await mount();
    const callback = auth.onAuthStateChange.mock.calls[0]![0];
    act(() => callback("SIGNED_IN", { user: { id: "test" } }));
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    const menuCallback = auth.onAuthStateChange.mock.calls.at(-1)![0];
    act(() => menuCallback("SIGNED_OUT", null));
    expect(container.querySelector(".ans-immersive-room")).toBeNull();
    expect(container.querySelector("form")).not.toBeNull();
  });
  it("opens each real character sheet destination and returns to the role hub", async () => {
    const select = await mount(vi.fn(), true);
    expect(container.querySelector(".ans-player-hall")).not.toBeNull();
    click(".ans-role-return");
    click(".ans-role-card--player");
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>(".ans-player-destinations button"));
    expect(buttons).toHaveLength(4);
    for (const button of buttons) act(() => button.click());
    expect(select.mock.calls.map(([id]) => id)).toEqual(["overview", "combat", "equipment", "log"]);
    click(".ans-role-return");
    expect(container.querySelector(".ans-role-hub")).not.toBeNull();
  });
  it("persists independent cosmetic selections and keeps them when navigating between room and map", async () => {
    await mount(vi.fn(), true);
    toDm();
    click(".ans-room-settings");
    const select = (index: number, value: string) => {
      const field = container.querySelectorAll<HTMLSelectElement>(".ans-room-fields select")[index]!;
      act(() => { field.value = value; field.dispatchEvent(new Event("change", { bubbles: true })); });
    };
    select(0, "stone");
    select(1, "moon");
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual({environment:"stone",background:"moon",table:"oak"});
    click('[data-target="miniature"]');
    click(".ans-room-toggle");
    select(2, "obsidian");
    click("[data-map-tool] button");
    const scenery = container.querySelector<HTMLElement>(".ans-room-scenery")!;
    expect(scenery.dataset["environment"]).toBe("stone");
    expect(scenery.dataset["background"]).toBe("moon");
    expect(scenery.dataset["table"]).toBe("obsidian");
    click(".ans-role-return");
    click(".ans-role-card--dm");
    expect(container.querySelector<HTMLElement>(".ans-room-scenery")?.dataset["table"]).toBe("obsidian");
    click(".ans-room-settings");
    click(".ans-room-fields button");
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual({environment:"study",background:"daylight",table:"oak"});
  });
  it("saves named presets, prevents duplicate names, and restores them across room navigation", async () => {
    await mount(vi.fn(), true);
    toDm();
    click(".ans-room-settings");
    const choose = (label: string, value: string) => {
      const field = container.querySelector<HTMLSelectElement>('select[aria-label="' + label + '"]')!;
      act(() => { field.value = value; field.dispatchEvent(new Event("change", { bubbles: true })); });
    };
    const typeName = (value: string) => {
      const field = container.querySelector<HTMLInputElement>('.ans-room-presets input')!;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      act(() => { setter.call(field, value); field.dispatchEvent(new Event("input", { bubbles: true })); });
    };
    const save = () => [...container.querySelectorAll<HTMLButtonElement>(".ans-room-presets button")].find(b => b.textContent?.trim() === "Mentés")!;
    choose("Környezet", "stone");
    choose("Háttér", "stars");
    typeName("Éjszakai erőd");
    expect(save().disabled).toBe(false);
    act(() => save().click());
    const saved = [{ name: "Éjszakai erőd", appearance: { environment: "stone", background: "stars", table: "oak" } }];
    expect(JSON.parse(localStorage.getItem(DM_ROOM_PRESETS_KEY)!)).toEqual(saved);
    typeName("éjszakai erőd");
    expect(save().disabled).toBe(true);
    click(".ans-room-fields button");
    expect(JSON.parse(localStorage.getItem(DM_ROOM_PRESETS_KEY)!)).toEqual(saved);
    click('[data-target="miniature"]');
    click(".ans-room-toggle");
    choose("Mentett összeállítások", "Éjszakai erőd");
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual(saved[0]!.appearance);
    choose("Asztal", "obsidian");
    const apply = [...container.querySelectorAll<HTMLButtonElement>(".ans-room-presets button")].find(b => b.textContent?.trim() === "Alkalmazás")!;
    act(() => apply.click());
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual(saved[0]!.appearance);
    click("[data-map-tool] button");
    click(".ans-role-return");
    click(".ans-role-card--dm");
    click(".ans-room-settings");
    choose("Mentett összeállítások", "Éjszakai erőd");
    click('[aria-label="Kijelölt összeállítás törlése"]');
    expect(JSON.parse(localStorage.getItem(DM_ROOM_PRESETS_KEY)!)).toEqual([]);
    expect(JSON.parse(localStorage.getItem(DM_ROOM_KEY)!)).toEqual(saved[0]!.appearance);
  });
  it("restores independent room notes", async () => {
    localStorage.setItem("ans.dm.campaign", "Első kampány");
    localStorage.setItem("ans.dm.encounter", "Őrség");
    await mount(vi.fn(), true);
    toDm();
    click('[data-target="dm-screen"]');
    expect(container.querySelector("textarea")?.value).toBe("Első kampány");
    click(".ans-room-drawer-tools button:nth-child(5)");
    expect(container.querySelector("textarea")?.value).toBe("Őrség");
    click(".ans-role-return");
    expect(container.querySelector(".ans-role-hub")).not.toBeNull();
  });
  it("preserves loot and both real map entry points", async () => {
    localStorage.setItem("ans.dm.loot", "Aranykulcs");
    await mount(vi.fn(), true);
    toDm();
    click('[data-target="dm-screen"]');
    const loot = Array.from(container.querySelectorAll<HTMLButtonElement>(".ans-room-drawer-tools button"))
      .find(button => button.textContent === "Kincsesláda")!;
    act(() => loot.click());
    expect(container.querySelector("textarea")?.value).toBe("Aranykulcs");
    click('[data-target="miniature"]');
    expect(container.querySelector("[data-map-tool]")?.getAttribute("data-map-tool")).toBe("map");
    click("[data-map-tool] button");
    click('[data-target="dm-screen"]');
    click(".ans-room-drawer-tools button:last-child");
    expect(container.querySelector("[data-map-tool]")?.getAttribute("data-map-tool")).toBe("effects");
    click("[data-map-tool] button");
    click('[data-target="dm-screen"]');
    expect(container.querySelector("textarea")?.value).toBe("Aranykulcs");
  });
  it("uses chair, DM screen and miniature as the actual menu and supports returning to the room", async () => {
    const select=await mount(vi.fn(),true,"dm");
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    expect(container.querySelector(".ans-room-drawer")).toBeNull();
    expect(container.querySelector(".ans-dm-actions")).toBeNull();
    expect(container.querySelectorAll(".ans-scene-target--player").length).toBeGreaterThanOrEqual(2);
    click('[data-target="chair-left"]');
    expect(select).toHaveBeenLastCalledWith("overview","dm");
    const canvas=container.querySelector(".ans-integrated-party");
    expect(canvas).not.toBeNull();
    expect(container.querySelector(".ans-interactive-room-art")?.getAttribute("src")).toBe("/assets/dm-room/integrated-study.jpg");
    expect(container.querySelector(".ans-original-diorama")).toBeNull();
    click('[data-target="dm-screen"]');
    expect(container.querySelector(".ans-room-drawer h2")?.textContent).toBe("Játékmesteri eszközök");
    expect(container.querySelector(".ans-integrated-party")).toBe(canvas);
    click('[aria-label="Panel bezárása"]');
    click('[data-target="miniature"]');
    expect(container.querySelector("[data-map-tool]")?.getAttribute("data-map-tool")).toBe("map");
    expect(container.querySelector(".ans-interactive-scene")).toBeNull();
    click("[data-map-tool] button");
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
  });
  it("reveals hidden tabletop easter eggs without leaving the room",async()=>{
    await mount(vi.fn(),true,"dm");
    expect(container.querySelectorAll("[data-secret]")).toHaveLength(5);
    click('[data-secret="lucky-die"]');
    expect(container.querySelector(".ans-room-secret-message")?.textContent).toContain("Természetes húszas");
    expect(container.querySelector(".ans-immersive-room")).not.toBeNull();
    click('[data-secret="ruin-rune"]');
    expect(container.querySelector(".ans-room-secret-message")?.textContent).toContain("rúnát");
    act(()=>vi.advanceTimersByTime(5300));
    expect(container.querySelector(".ans-room-secret-message")).toBeNull();
  });
  it("logs out from the role hub and returns to the portal", async () => {
    await mount(vi.fn(), true);
    click(".ans-role-return");
    await act(async () => container.querySelector<HTMLButtonElement>(".ans-menu-signout")!.click());
    expect(auth.signOut).toHaveBeenCalledOnce();
    expect(container.querySelector("form")).not.toBeNull();
  });
  it("stays in the menu if sign-out fails", async () => {
    auth.signOut.mockResolvedValue({ error: new Error("offline") });
    await mount(vi.fn(), true);
    click(".ans-role-return");
    await act(async () => container.querySelector<HTMLButtonElement>(".ans-menu-signout")!.click());
    expect(container.querySelector(".ans-role-hub")).not.toBeNull();
    expect(container.querySelector('[role="status"]')?.textContent).toContain("nem sikerült");
  });
  it("closes the room when authentication ends externally", async () => {
    await mount(vi.fn(), true);
    toDm();
    const callback = auth.onAuthStateChange.mock.calls[0][0];
    act(() => callback("SIGNED_OUT", null));
    expect(container.querySelector(".ans-dm-hall")).toBeNull();
    expect(container.querySelector("form")).not.toBeNull();
  });
});
