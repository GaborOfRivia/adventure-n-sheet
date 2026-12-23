import { describe, expect, it } from "vitest";
import { monkSelfRestorationOptions, monkResolveSelfRestoration } from "./monk";

describe("Monk Self-Restoration", () => {
  const conditions = ["charmed", "frightened", "poisoned", "prone"];
  it("unlocks at Monk level ten", () => {
    expect(monkSelfRestorationOptions(9, conditions)).toEqual([]);
    expect(monkSelfRestorationOptions(10, conditions)).toEqual(conditions.slice(0, 3));
  });
  it("removes only the selected eligible condition", () => {
    expect(monkResolveSelfRestoration(10, conditions, "poisoned", true)).toEqual(["charmed", "frightened", "prone"]);
    expect(monkResolveSelfRestoration(10, conditions, "prone", true)).toBeNull();
    expect(monkResolveSelfRestoration(10, conditions, "poisoned", false)).toBeNull();
    expect(monkResolveSelfRestoration(9, conditions, "poisoned", true)).toBeNull();
    expect(monkResolveSelfRestoration(10, [], "poisoned", true)).toBeNull();
  });
});
