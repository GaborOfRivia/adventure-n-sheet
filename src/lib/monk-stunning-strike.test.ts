import { describe, expect, it } from "vitest";
import { monkResolveStunningStrike, monkStunningStrikeOutcome } from "./monk";

describe("2024 Monk Stunning Strike", () => {
  it("can only spend one Focus Point at level five or later after an eligible hit", () => {
    expect(monkResolveStunningStrike(4, 3, false, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 0, false, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 3, true, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 3, false, false, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 3, false, true, true)).toEqual({
      focusRemaining: 2, usedThisTurn: true,
    });
    expect(monkResolveStunningStrike(20, 1, false, true, true)?.focusRemaining).toBe(0);
  });

  it("applies Stunned on failure but half speed and one advantaged attack on success", () => {
    expect(monkStunningStrikeOutcome(false)).toEqual({
      stunned: true, speedHalved: false, nextAttackAdvantage: false,
    });
    expect(monkStunningStrikeOutcome(true)).toEqual({
      stunned: false, speedHalved: true, nextAttackAdvantage: true,
    });
  });
});
