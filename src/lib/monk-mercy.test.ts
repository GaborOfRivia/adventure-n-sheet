import { describe, expect, it } from "vitest";
import { monkMercyHandFormula, monkMercyHealingCost } from "./monk";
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
