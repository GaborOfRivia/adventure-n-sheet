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
    expect(container.querySelector('nav[aria-label="Főmenü"]')).not.toBeNull();
  });
  it("keeps the checkpoint and menu usable after a media error", () => {
    mount(vi.fn());
    click(".ans-door-target");
    act(() => video().dispatchEvent(new Event("error")));
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    click(".ans-guest");
    expect(container.querySelector("nav")).not.toBeNull();
  });
  it("allows skipping the opening without waiting for media", () => {
    mount(vi.fn());
    click(".ans-door-target");
    click(".ans-skip");
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    click(".ans-guest");
    expect(container.querySelector("nav")).not.toBeNull();
  });
  it("returns directly to the menu without loading the intro video", () => {
    const onSelect = vi.fn();
    mount(onSelect, true);
    expect(container.querySelector("video")).toBeNull();
    click(".ans-portal:first-child");
    expect(onSelect).toHaveBeenCalledWith("overview");
  });
});
