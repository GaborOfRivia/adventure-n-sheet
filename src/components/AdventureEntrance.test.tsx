// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdventureEntrance } from "./AdventureEntrance";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Adventure entrance", () => {
  it("opens the door before revealing working destination buttons", () => {
    vi.useFakeTimers();
    const onSelect = vi.fn();
    render(<AdventureEntrance onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /nyisd ki/i }));
    expect(screen.queryByRole("navigation", { name: "Főmenü" })).toBeNull();
    act(() => vi.advanceTimersByTime(1800));
    fireEvent.click(screen.getByRole("button", { name: /dobásnapló/i }));
    expect(onSelect).toHaveBeenCalledWith("log");
  });
  it("skips animation with reduced motion enabled", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<AdventureEntrance onSelect={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /nyisd ki/i }));
    expect(screen.getByRole("navigation", { name: "Főmenü" })).toBeTruthy();
  });
  it("returns directly to the menu after leaving the character sheet", () => {
    const onSelect = vi.fn();
    render(<AdventureEntrance initiallyEntered onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /karakterlap/i }));
    expect(onSelect).toHaveBeenCalledWith("overview");
  });
});
