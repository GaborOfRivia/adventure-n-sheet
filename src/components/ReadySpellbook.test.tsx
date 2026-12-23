// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SpellRule } from "@/types/rules";
import type { DerivedSpellSlot } from "@/lib/engine";
import { ReadySpellbook } from "./ReadySpellbook";

const slots: DerivedSpellSlot[] = [1, 2].map(level => ({
  id: String(level), level, current: 1, max: 2, recharge: "long", casterType: "spell",
}));
const spell = { name: "Gyógyító szó", id: "healing-word", school: "Evokáció",
  level: 1, damageType: "healing", description: "Életerőt ad.", components: {} } as SpellRule;
let root: Root;
let host: HTMLElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

function mount(spells: SpellRule[], only = false, options = slots) {
  const cast = vi.fn();
  act(() => root.render(<ReadySpellbook spells={spells} ready slots={slots} free={() => false}
    available={() => options} ritualOnly={() => only} cast={cast} />));
  return cast;
}

it("sends the chosen upcast level and displays remaining slots", () => {
  const cast = mount([spell]);
  expect(host.querySelectorAll(".filled")).toHaveLength(2);
  const level = host.querySelector<HTMLSelectElement>(".ready-actions select")!;
  act(() => { level.value = "2"; level.dispatchEvent(new Event("change", { bubbles: true })); });
  act(() => host.querySelector("button")!.click());
  expect(cast).toHaveBeenCalledWith(spell, false, 2);
});

it("keeps a ritual-only spell available without a slot", () => {
  const ritual = { ...spell, id: "beast-sense", ritual: true };
  const cast = mount([ritual], true, []);
  expect(host.querySelectorAll("button")).toHaveLength(1);
  act(() => host.querySelector("button")!.click());
  expect(cast).toHaveBeenCalledWith(ritual, true);
});

it("blocks depleted slots but leaves cantrips enabled", () => {
  const cantrip = { ...spell, level: 0, id: "light" };
  const cast = mount([spell, cantrip], false, []);
  const buttons = host.querySelectorAll("button");
  expect(buttons[1].disabled).toBe(true);
  act(() => buttons[0].click());
  expect(cast).toHaveBeenCalledWith(cantrip, false, undefined);
});

it("matches Hungarian names without accents", () => {
  mount([spell, { ...spell, name: "Fény", id: "light" }]);
  const input = host.querySelector("input")!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "gyogyito");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(host.querySelectorAll("article")).toHaveLength(1);
  expect(host.textContent).toContain("Gyógyító szó");
});

const darkness = { ...spell, id: "darkness", name: "Sötétség", level: 2, concentration: true };

it("casts Shadow Arts Darkness with Focus instead of demanding a spell slot", () => {
  const cast = vi.fn();
  act(() => root.render(<ReadySpellbook spells={[darkness]} slots={[]} ready
    free={() => false} available={() => []} ritualOnly={() => false}
    featureCast={() => ({ label: "Árnyművészet · 1 fókuszpont", available: true })}
    cast={cast} />));
  const button = host.querySelector<HTMLButtonElement>(".ready-actions button")!;
  expect(button.disabled).toBe(false);
  expect(host.textContent).toContain("Árnyművészet · 1 fókuszpont");
  expect(host.textContent).not.toContain("Nincs varázslathely");
  act(() => button.click());
  expect(cast).toHaveBeenCalledWith(darkness, false, undefined);
});

it("disables Shadow Arts casting when Focus or map is unavailable", () => {
  const cast = vi.fn();
  act(() => root.render(<ReadySpellbook spells={[darkness]} slots={[]} ready
    free={() => false} available={() => []} ritualOnly={() => false}
    featureCast={() => ({ label: "Árnyművészet · 1 fókuszpont", available: false })}
    cast={cast} />));
  const button = host.querySelector<HTMLButtonElement>(".ready-actions button")!;
  expect(button.disabled).toBe(true);
  expect(button.textContent).toContain("A kasztképesség most nem használható");
  act(() => button.click());
  expect(cast).not.toHaveBeenCalled();
});
