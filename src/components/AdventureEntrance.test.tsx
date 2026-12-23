// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdventureEntrance, type AdventureDestination } from "./AdventureEntrance";

vi.mock("./TavernScene", async () => {
  const { useEffect } = await import("react");
  return { TavernScene: ({ view, onArrived }: { view: string; onArrived: () => void }) => {
    useEffect(() => { onArrived(); }, [view]);
    return null;
  } };
});

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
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

describe("Adventure entrance", () => {
  it("opens the door, stops at the guard, and continues as a guest to the menu", () => {
    vi.useFakeTimers();
    const onSelect = vi.fn();
    mount(onSelect);
    click(".ans-door-target");
    expect(container.querySelector("nav")).toBeNull();
    act(() => { vi.advanceTimersByTime(1800); });
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    expect(container.querySelector("nav")).toBeNull();
    expect(container.querySelector(".ans-guard-portrait img")?.getAttribute("src")).toBe("/adventure-orc-bouncer.jpg");
    click(".ans-guest");
    expect(container.querySelector(".ans-guard-portrait")).toBeNull();
    click(".ans-portal:last-child");
    expect(onSelect).toHaveBeenCalledWith("log");
  });
  it("skips animation with reduced motion enabled", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    mount(vi.fn());
    click(".ans-door-target");
    expect(container.querySelector(".ans-guard-panel")).not.toBeNull();
    click(".ans-guest");
    expect(container.querySelector('nav[aria-label="Főmenü"]')).not.toBeNull();
  });
  it("returns directly to the menu after leaving the character sheet", () => {
    const onSelect = vi.fn();
    mount(onSelect, true);
    click(".ans-portal:first-child");
    expect(onSelect).toHaveBeenCalledWith("overview");
  });
});
