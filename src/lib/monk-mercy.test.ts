import { describe, expect, it } from "vitest";
import { monkShadowDarknessCastMode, monkShadowSeesOwnDarkness, monkShadowStepAllowed, monkShadowArtsDarknessCost, monkShadowArtsDarkvisionRange, monkShadowCanMoveDarkness, monkMercyHandFormula, monkMercyHealingCost, monkUltimateMercyFormula, monkCanUseUltimateMercy, monkMercyFlurryHealingSlots, monkMercyHarmFocusCost, monkMercyConsumeFlurryHealing, monkMercyHarmCostDuringTurn } from "./monk";
describe("Warrior of Mercy", () => {
  it("scales the hand roll with Monk level and Wisdom", () => {
    expect(monkMercyHandFormula(2, 3)).toBeNull();
    expect(monkMercyHandFormula(3, 3)).toBe("1d6+3");
    expect(monkMercyHandFormula(5, 4)).toBe("1d8+4");
    expect(monkMercyHandFormula(11, 5)).toBe("1d10+5");
    expect(monkMercyHandFormula(17, -1)).toBe("1d12-1");
  });
  it("waives the additional healing cost when replacing a Flurry strike", () => {
    expect(monkMercyHealingCost(2, false)).toBeNull();
    expect(monkMercyHealingCost(3, false)).toBe(1);
    expect(monkMercyHealingCost(3, true)).toBe(0);
  });
});

describe("Mercy level 11 and 17 PHB rules", () => {
  it("uses 3 Flurry healing slots at level 11 with no extra resource cost", () => {
    expect(monkMercyFlurryHealingSlots(2)).toBe(0);
    expect(monkMercyFlurryHealingSlots(3)).toBe(1);
    expect(monkMercyFlurryHealingSlots(11)).toBe(3);
    expect(monkMercyHarmFocusCost(10, true)).toBe(1);
    expect(monkMercyHarmFocusCost(11, true)).toBe(0);
    expect(monkMercyHarmFocusCost(11, false)).toBe(1);
  });
  it("has the correct level 17 resurrection roll formula", () => {
    expect(monkUltimateMercyFormula(16, 5)).toBeNull();
    expect(monkUltimateMercyFormula(17, 5)).toBe("4d10+5");
    expect(monkUltimateMercyFormula(20, -1)).toBe("4d10-1");
  });
  it("guards Focus, action, daily usage, incapacitation, and death age", () => {
    const can = (focus: number, used: boolean, action: boolean, incapacitated: boolean, hours: number) =>
      monkCanUseUltimateMercy(17, focus, used, action, incapacitated, hours);
    expect(monkCanUseUltimateMercy(16, 5, false, false, false, 1)).toBe(false);
    expect(can(5, false, false, false, 24)).toBe(true);
    expect(can(5, false, false, false, 0)).toBe(true);
    expect(can(4, false, false, false, 1)).toBe(false);
    expect(can(5, true, false, false, 1)).toBe(false);
    expect(can(5, false, true, false, 1)).toBe(false);
    expect(can(5, false, false, true, 1)).toBe(false);
    expect(can(5, false, false, false, 24.01)).toBe(false);
    expect(can(5, false, false, false, -1)).toBe(false);
    expect(can(5, false, false, false, Number.NaN)).toBe(false);
  });
});

describe("Mercy combat tracking", () => {
  it("consumes at most three replacements from an active Flurry", () => {
    expect(monkMercyConsumeFlurryHealing(3)).toBe(2);
    expect(monkMercyConsumeFlurryHealing(2)).toBe(1);
    expect(monkMercyConsumeFlurryHealing(1)).toBe(0);
    expect(monkMercyConsumeFlurryHealing(0)).toBeNull();
    expect(monkMercyConsumeFlurryHealing(-1)).toBeNull();
    expect(monkMercyConsumeFlurryHealing(4)).toBeNull();
  });
  it("charges for Hand of Harm unless a valid level 11 Flurry is active", () => {
    expect(monkMercyHarmCostDuringTurn(10, true, true)).toBe(1);
    expect(monkMercyHarmCostDuringTurn(11, true, true)).toBe(0);
    expect(monkMercyHarmCostDuringTurn(11, false, true)).toBe(1);
    expect(monkMercyHarmCostDuringTurn(11, true, false)).toBe(1);
    expect(monkMercyHarmCostDuringTurn(17, true, true)).toBe(0);
  });
});


describe("Shadow Arts 2024 PHB", () => {
  it("allows component-free Darkness from level 3 for one Focus", () => {
    expect(monkShadowArtsDarknessCost(2)).toBeNull();
    expect(monkShadowArtsDarknessCost(3)).toBe(1);
    expect(monkShadowArtsDarknessCost(20)).toBe(1);
  });
  it("adds 60 feet of Darkvision without replacing an existing range", () => {
    expect(monkShadowArtsDarkvisionRange(2, 0)).toBeNull();
    expect(monkShadowArtsDarkvisionRange(3, 0)).toBe(60);
    expect(monkShadowArtsDarkvisionRange(3, 60)).toBe(120);
    expect(monkShadowArtsDarkvisionRange(3, -1)).toBeNull();
  });
  it("allows moving an active Darkness area only at turn start, within 60 feet", () => {
    expect(monkShadowCanMoveDarkness(3, true, true, 60)).toBe(true);
    expect(monkShadowCanMoveDarkness(3, true, true, 61)).toBe(false);
    expect(monkShadowCanMoveDarkness(3, false, true, 30)).toBe(false);
    expect(monkShadowCanMoveDarkness(3, true, false, 30)).toBe(false);
    expect(monkShadowCanMoveDarkness(2, true, true, 20)).toBe(false);
  });
});

describe("Shadow Step 2024 PHB", () => {
  const valid = (level: number, bonusSpent: boolean, incapacitated: boolean, fromShadow: boolean, toShadow: boolean, distance: number, visible: boolean, unoccupied: boolean, improved: boolean, focus: number) =>
    monkShadowStepAllowed(level, bonusSpent, incapacitated, fromShadow, toShadow, distance, visible, unoccupied, improved, focus);
  it("allows free bonus-action teleport only between dim or dark locations", () => {
    expect(valid(5, false, false, true, true, 30, true, true, false, 0)).toBe(false);
    expect(valid(6, false, false, true, true, 60, true, true, false, 0)).toBe(true);
    expect(valid(6, false, false, true, false, 60, true, true, false, 0)).toBe(false);
    expect(valid(6, false, false, false, true, 30, true, true, false, 0)).toBe(false);
    expect(valid(6, false, false, true, true, 61, true, true, false, 0)).toBe(false);
    expect(valid(6, false, false, true, true, 30, false, true, false, 0)).toBe(false);
    expect(valid(6, false, false, true, true, 30, true, false, false, 0)).toBe(false);
    expect(valid(6, true, false, true, true, 30, true, true, false, 0)).toBe(false);
    expect(valid(6, false, true, true, true, 30, true, true, false, 0)).toBe(false);
  });
  it("permits improved Shadow Step at level 11 by spending one Focus", () => {
    expect(valid(10, false, false, false, false, 30, true, true, true, 1)).toBe(false);
    expect(valid(11, false, false, false, false, 30, true, true, true, 0)).toBe(false);
    expect(valid(11, false, false, false, false, 30, true, true, true, 1)).toBe(true);
    expect(valid(17, false, false, false, false, 30, true, true, true, 1)).toBe(true);
  });
});

describe("Shadow Arts magical darkness visibility exception", () => {
  const sees = (level: number, subclass: boolean, active: boolean, spell: string | null, scene: string | null, markerScene: string | null, marker: string | null, owner: string | null, characterOwner: string | null) =>
    monkShadowSeesOwnDarkness(level, subclass, active, spell, scene, markerScene, marker, owner, characterOwner);

  it("allows sight in own active Darkness on the original scene", () => {
    expect(sees(3, true, true, "darkness", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(true);
    expect(sees(20, true, true, "darkness", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(true);
  });

  it("rejects foreign darkness, missing concentration, and scene/owner mismatches", () => {
    expect(sees(2, true, true, "darkness", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, false, true, "darkness", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, false, "darkness", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, true, "fog-cloud", "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, true, null, "scene-1", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, true, "darkness", "scene-2", "scene-1", "sphere-1", "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, true, "darkness", "scene-1", "scene-1", "sphere-1", "other-hero", "hero-1")).toBe(false);
    expect(sees(3, true, true, "darkness", "scene-1", "scene-1", null, "hero-1", "hero-1")).toBe(false);
    expect(sees(3, true, true, "darkness", "scene-1", "scene-1", "sphere-1", null, "hero-1")).toBe(false);
  });
});

describe("Shadow Arts with and without a linked token", () => {
  const available = (linked: boolean) => monkShadowDarknessCastMode(3, true, 1, false, false, false, false, linked);
  it("allows rules-only casting without a token", () => {
    expect(available(false)).toBe("rules-only");
  });
  it("retains map targeting when the linked token is in the scene", () => {
    expect(available(true)).toBe("map");
  });
  it("blocks depleted Focus, spent action, incapacitation, or active Darkness", () => {
    expect(monkShadowDarknessCastMode(3, true, 0, false, false, false, false, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(3, true, 1, true, false, false, false, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(3, true, 1, false, true, false, false, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(3, true, 1, false, false, true, false, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(3, true, 1, false, false, false, true, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(2, true, 1, false, false, false, false, false)).toBe("unavailable");
    expect(monkShadowDarknessCastMode(3, false, 1, false, false, false, false, false)).toBe("unavailable");
  });
});
