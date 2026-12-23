// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdventureEntrance, type AdventureDestination } from "./AdventureEntrance";

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  localStorage.removeItem("ans.dm.campaign");
  localStorage.removeItem("ans.dm.encounter");
  for(const key of ["rules","loot","journal"])localStorage.removeItem("ans.dm."+key);
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function mount(onSelect: (destination: AdventureDestination) => void, initiallyEntered = false) {
  act(() => root.render(<AdventureEntrance onSelect={onSelect} initiallyEntered={initiallyEntered} />));
}
function click(selector: string) {
  const button = container.querySelector<HTMLButtonElement>(selector);
  expect(button).not.toBeNull();
  act(() => button!.click());
}
function video() { return container.querySelector("video")!; }

describe("Cinematic adventure entrance", () => {
  it("pauses at the orc and resumes the same video on guest entry", () => {
    vi.useFakeTimers();
    const onSelect = vi.fn();
    mount(onSelect);
    const element = video();
    click(".ans-door-target");
    expect(element.play).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".ans-guard-panel")).toBeNull();
    act(() => { element.currentTime = 4; element.dispatchEvent(new Event("timeupdate")); });
    expect(container.querySelector(".ans-guard-panel")).toBeNull();
    act(() => { element.currentTime = 5.2; element.dispatchEvent(new Event("timeupdate")); });
    expect(element.pause).toHaveBeenCalled();
    expect(element.currentTime).toBe(5);
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    expect(container.querySelector("nav")).toBeNull();
    click(".ans-guest");
    expect(video()).toBe(element);
    expect(element.play).toHaveBeenCalledTimes(2);
    act(() => element.dispatchEvent(new Event("ended")));
    expect(container.querySelector(".ans-role-stage")).not.toBeNull();
    click(".ans-role-button--player");
    expect(container.querySelector("main")?.dataset.phase).toBe("to-player");
    act(() => vi.advanceTimersByTime(1250));
    click(".ans-portal:last-child");
    expect(onSelect).toHaveBeenCalledWith("log");
  });
  it("uses the still frames with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    mount(vi.fn());
    click(".ans-door-target");
    expect(video().play).not.toHaveBeenCalled();
    expect(container.querySelector('main')?.dataset.static).toBe("true");
    click(".ans-guest");
    click(".ans-role-button--player");
    expect(container.querySelector('nav[aria-label="Kalandor főmenü"]')).not.toBeNull();
  });
  it("keeps the checkpoint and menu usable after a media error", () => {
    mount(vi.fn());
    click(".ans-door-target");
    act(() => video().dispatchEvent(new Event("error")));
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    click(".ans-guest");
    expect(container.querySelector(".ans-role-stage")).not.toBeNull();
  });
  it("allows skipping the opening without waiting for media", () => {
    mount(vi.fn());
    click(".ans-door-target");
    click(".ans-skip");
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    click(".ans-guest");
    expect(container.querySelector(".ans-role-stage")).not.toBeNull();
  });
  it("branches into the DM room and restores the local independent notes", () => {
    localStorage.setItem("ans.dm.campaign", "Első kampány");
    localStorage.setItem("ans.dm.encounter", "Őrség");
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    mount(vi.fn());
    click(".ans-door-target");
    click(".ans-guest");
    click(".ans-role-button--dm");
    expect(container.querySelector('section[aria-label="Játékmester főmenü"]')).not.toBeNull();
    expect(container.querySelector("textarea")?.value).toBe("Első kampány");
    click(".ans-dm-tools button:last-child");
    expect(container.querySelector("textarea")?.value).toBe("Őrség");
    click(".ans-role-return");
    expect(container.querySelector(".ans-role-stage")).not.toBeNull();
    click(".ans-role-button--player");
    expect(container.querySelector('nav[aria-label="Kalandor főmenü"]')).not.toBeNull();
  });
  it("plays the uploaded DM portal until its end rather than the old timed zoom", () => {
    vi.useFakeTimers();
    mount(vi.fn());
    click(".ans-door-target");click(".ans-skip");click(".ans-guest");click(".ans-role-button--dm");
    const clip=container.querySelector<HTMLVideoElement>(".ans-dm-portal-video")!;
    expect(clip).not.toBeNull();expect(clip.getAttribute("src")).toBe("/adventure-dm-portal.mp4");
    expect(clip.muted).toBe(true);expect(clip.playsInline).toBe(true);expect(clip.play).toHaveBeenCalled();
    act(()=>vi.advanceTimersByTime(2000));
    expect(container.querySelector("main")?.dataset.phase).toBe("to-dm");
    act(()=>clip.dispatchEvent(new Event("ended")));
    expect(container.querySelector('section[aria-label="Játékmester főmenü"]')).not.toBeNull();
    expect(container.querySelector(".ans-dm-portal-video")).toBeNull();
  });
  it("skips a DM portal immediately or opens the room after a media error", () => {
    mount(vi.fn());click(".ans-door-target");click(".ans-skip");click(".ans-guest");click(".ans-role-button--dm");
    click(".ans-skip");
    expect(container.querySelector("main")?.dataset.phase).toBe("dm");
    click(".ans-role-return");click(".ans-role-button--dm");
    const clip=container.querySelector(".ans-dm-portal-video")!;
    act(()=>clip.dispatchEvent(new Event("error")));
    expect(container.querySelector("main")?.dataset.phase).toBe("dm");
  });
  it("opens the DM room when portal media stalls", () => {
    vi.useFakeTimers();mount(vi.fn());click(".ans-door-target");click(".ans-skip");click(".ans-guest");click(".ans-role-button--dm");
    act(()=>vi.advanceTimersByTime(18001));
    expect(container.querySelector("main")?.dataset.phase).toBe("dm");
  });
  it("offers separate DM reference, loot and journal notes", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    localStorage.setItem("ans.dm.loot","Aranykulcs");
    mount(vi.fn());click(".ans-door-target");click(".ans-guest");click(".ans-role-button--dm");
    const loot=[...container.querySelectorAll<HTMLButtonElement>(".ans-dm-tools button")].find(b=>b.textContent==="Kincsesláda")!;
    act(()=>loot.click());expect(container.querySelector("textarea")?.value).toBe("Aranykulcs");
    expect(container.querySelectorAll(".ans-dm-actions button")).toHaveLength(2);
  });
  it("returns directly to the menu without loading the intro video", () => {
    const onSelect = vi.fn();
    mount(onSelect, true);
    expect(container.querySelector("video")).toBeNull();
    click(".ans-portal:first-child");
    expect(onSelect).toHaveBeenCalledWith("overview");
  });
});
