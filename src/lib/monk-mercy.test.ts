import { describe, expect, it } from "vitest";
import { monkMercyHandFormula, monkMercyHealingCost, monkUltimateMercyFormula, monkCanUseUltimateMercy, monkMercyFlurryHealingSlots, monkMercyHarmFocusCost, monkMercyConsumeFlurryHealing, monkMercyHarmCostDuringTurn } from "./monk";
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
