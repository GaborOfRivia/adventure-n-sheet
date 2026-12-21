import { describe, expect, it } from "vitest";
import { championCriticalThreshold, isChampionCriticalEligibleAttack } from "./champion-critical";

describe("Champion critical threshold · PHB 2024", () => {
  it("uses 19 at Fighter levels 3–14 and 18 from level 15", () => {
    expect(championCriticalThreshold(2, "champion", true)).toBeUndefined();
    expect(championCriticalThreshold(3, "champion", true)).toBe(19);
    expect(championCriticalThreshold(14, "champion", true)).toBe(19);
    expect(championCriticalThreshold(15, "champion", true)).toBe(18);
    expect(championCriticalThreshold(20, "champion", true)).toBe(18);
  });

  it("does not grant the threshold to other subclasses or ineligible attacks", () => {
    expect(championCriticalThreshold(20, "battle-master", true)).toBeUndefined();
    expect(championCriticalThreshold(20, "champion", false)).toBeUndefined();
    expect(championCriticalThreshold(2, "champion", true)).toBeUndefined();
  });

  it("recognizes weapon and Unarmed Strike attacks", () => {
    expect(isChampionCriticalEligibleAttack({ name: "Longsword", weaponId: "longsword" })).toBe(true);
    expect(isChampionCriticalEligibleAttack({ name: "Kézi támadás", attackType: "melee", weaponId: "unarmed-strike" })).toBe(true);
    expect(isChampionCriticalEligibleAttack({ name: "Fegyvertelen csapás" })).toBe(true);
    expect(isChampionCriticalEligibleAttack({ name: "Fire Bolt" })).toBe(false);
    expect(isChampionCriticalEligibleAttack({ name: "Fire Bolt", attackType: "ranged" })).toBe(false);
    expect(isChampionCriticalEligibleAttack({ name: "Shocking Grasp", attackType: "melee" })).toBe(false);
  });
});
