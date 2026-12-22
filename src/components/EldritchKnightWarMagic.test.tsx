// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import React, { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { defaultCharacter, type Character } from "@/lib/character";
import { BUILTIN_CONTENT } from "@/lib/content";
import { consumeEldritchKnightAttack } from "@/lib/eldritch-knight-war-magic";
import { EldritchKnightWarMagic } from "./EldritchKnightWarMagic";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement;
let root: Root | undefined;
afterEach(() => {
  if (root) act(() => root!.unmount());
  root = undefined;
  host?.remove();
});
function render(element: ReactElement) {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  const rerender = (next: ReactElement) => act(() => root!.render(next));
  rerender(element);
  return { rerender };
}
function picker() {
  const select = Array.from(host.querySelectorAll("label")).find(label => label.textContent?.startsWith("Varázstrükk a támadás helyett"))?.querySelector("select");
  if (!select) throw new Error("Missing cantrip selector");
  return select;
}
function chooseFire(select = picker()) {
  act(() => {
    select.value = "fire-bolt";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}
function findButton(name: string) {
  return Array.from(host.querySelectorAll("button")).find(button => button.textContent === name);
}
function button(name: string) {
  const found = findButton(name);
  if (!found) throw new Error("Missing button: " + name);
  return found;
}
function click(element: HTMLButtonElement) { act(() => element.click()); }
function option(name: string) { return Array.from(host.querySelectorAll("option")).find(item => item.textContent === name); }
const spells = BUILTIN_CONTENT.spells;
const fire = spells.find(spell => spell.id === "fire-bolt")!;
const pc = (extra: Partial<Character> = {}): Character => ({
  ...defaultCharacter(), classId: "fighter", level: 7, classLevels: [{ classId: "fighter", level: 7 }],
  subclasses: { fighter: "eldritch-knight" }, hp: { current: 20, max: 20, temp: 0 },
  fighterChampionTurnStarted: true, fighterEldritchKnightCantripIds: ["fire-bolt", "mending"], ...extra,
});
const props = () => ({ character: pc(), spells, source: "normal" as const, busy: false, onSourceChange: vi.fn(), onCast: vi.fn(), onManualAttack: vi.fn() });

describe("War Magic combat controls", () => {
  it("offers only eligible learned cantrips and submits the cast as an attack replacement", () => {
    const p = props();
    render(<EldritchKnightWarMagic {...p} />);
    const select = picker();
    expect(Array.from(select.options).map(option => option.value)).toEqual(["", "fire-bolt"]);
    const cast = button("Elmondás · 1 támadás helyett");
    expect(cast.disabled).toBe(true);
    chooseFire(select);
    expect(cast.disabled).toBe(false);
    click(cast);
    expect(p.onCast).toHaveBeenCalledWith(fire, "normal", "cantrip");
  });
  it("disables a second cantrip after the first without disabling the remaining attack", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} />);
    chooseFire();
    rerender(<EldritchKnightWarMagic {...p} character={consumeEldritchKnightAttack(p.character, "normal", fire)} />);
    expect(button("Elmondás · 1 támadás helyett").disabled).toBe(true);
    expect(button("Más, kézzel kezelt támadás jelölése").disabled).toBe(false);
    expect(host.textContent).toContain("1/2 támadás felhasználva");
  });
  it("exposes the separate Action Surge source only after activation", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} />);
    expect(option("Akcióhullám · Támadás akció")).toBeUndefined();
    rerender(<EldritchKnightWarMagic {...p} character={pc({ fighterActionSurgeUsedThisTurn: true })} source="surge" />);
    expect(option("Akcióhullám · Támadás akció")).toBeTruthy();
    chooseFire();
    click(button("Elmondás · 1 támadás helyett"));
    expect(p.onCast).toHaveBeenCalledWith(fire, "surge", "cantrip");
  });
  it("offers the two-attack replacement at Fighter 18 for prepared spell only", () => {
    const p = props();
    const character = pc({ level: 18, classLevels: [{ classId: "fighter", level: 18 }], fighterEldritchKnightPreparedSpellIds: ["magic-missile"] });
    const { rerender } = render(<EldritchKnightWarMagic {...p} character={character} />);
    const picker = Array.from(host.querySelectorAll("label")).find(label => label.textContent?.startsWith("Varázslat két támadás helyett"))?.querySelector("select");
    expect(picker).toBeTruthy();
    expect(Array.from(picker!.options).map(option => option.value)).toEqual(["", "magic-missile"]);
    act(() => { picker!.value = "magic-missile"; picker!.dispatchEvent(new Event("change", { bubbles: true })); });
    const cast = button("Elmondás · 2 támadás helyett");
    expect(cast.disabled).toBe(false);
    click(cast);
    expect(p.onCast).toHaveBeenCalledWith(spells.find(spell => spell.id === "magic-missile"), "normal", "improved");
    rerender(<EldritchKnightWarMagic {...p} character={{ ...character, fighterEldritchKnightAttackActions: { normal: { used: 2, warMagicUsed: false, improvedWarMagicUsed: true } } }} />);
    expect(button("Elmondás · 2 támadás helyett").disabled).toBe(true);
  });
  it("does not offer spell replacement for exceptional extra attacks or outside the own turn", () => {
    const p = props();
    const { rerender } = render(<EldritchKnightWarMagic {...p} source="extra" />);
    expect(findButton("Elmondás · 1 támadás helyett")).toBeUndefined();
    rerender(<EldritchKnightWarMagic {...p} character={pc({ fighterChampionTurnStarted: false })} />);
    chooseFire();
    expect(button("Elmondás · 1 támadás helyett").disabled).toBe(true);
  });
});
