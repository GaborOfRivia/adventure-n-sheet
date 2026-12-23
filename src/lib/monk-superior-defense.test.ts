import { describe, expect, it } from "vitest";
import { monkResolveSuperiorDefense, monkSuperiorDefenseResists } from "./monk";
describe("Superior Defense", () => {
  it("costs three focus at turn start from level 18", () => {
    expect(monkResolveSuperiorDefense(18, 5, true, false)).toEqual({focusRemaining: 2, roundsRemaining: 10});
    expect(monkResolveSuperiorDefense(17, 5, true, false)).toBeNull();
    expect(monkResolveSuperiorDefense(18, 2, true, false)).toBeNull();
    expect(monkResolveSuperiorDefense(18, 5, false, false)).toBeNull();
    expect(monkResolveSuperiorDefense(18, 5, true, true)).toBeNull();
  });
  it("excludes force and ends on expiration or incapacitation", () => {
    expect(monkSuperiorDefenseResists(10, false, "fire")).toBe(true);
    expect(monkSuperiorDefenseResists(10, false, "force")).toBe(false);
    expect(monkSuperiorDefenseResists(0, false, "fire")).toBe(false);
    expect(monkSuperiorDefenseResists(10, true, "fire")).toBe(false);
  });
});
