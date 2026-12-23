import { describe, expect, it } from "vitest";
import { monkDeflectDamageTypeEligible } from "./monk";
describe("Deflect Energy", () => {
  it("expands damage types at Monk level 13", () => {
    expect(monkDeflectDamageTypeEligible(2, "slashing")).toBe(false);
    for (const type of ["bludgeoning", "piercing", "slashing"]) expect(monkDeflectDamageTypeEligible(3, type)).toBe(true);
    for (const type of ["acid", "cold", "fire", "force", "lightning", "necrotic", "poison", "psychic", "radiant", "thunder"]) {
      expect(monkDeflectDamageTypeEligible(12, type)).toBe(false);
      expect(monkDeflectDamageTypeEligible(13, type)).toBe(true);
    }
  });
});
