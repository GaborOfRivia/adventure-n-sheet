import { describe, expect, it } from "vitest";
import { resolveBattleMasterAmbush } from "@/lib/battle-master";

const input = {
  rollType: "initiative" as const,
  maneuverKnown: true,
  incapacitated: false,
  superiorityDiceAvailable: 4,
  superiorityDieResult: 5,
  superiorityDieSides: 8,
};

describe("Battle Master Ambush", () => {
  it("allows initiative and Stealth checks", () => {
    expect(resolveBattleMasterAmbush(input)).toEqual({ bonus: 5, expendsSuperiorityDie: true });
    expect(resolveBattleMasterAmbush({ ...input, rollType: "stealth-check" })).toEqual({ bonus: 5, expendsSuperiorityDie: true });
  });
  it("rejects other rolls, unknown maneuvers and incapacitation", () => {
    expect(resolveBattleMasterAmbush({ ...input, rollType: "other" })).toBeNull();
    expect(resolveBattleMasterAmbush({ ...input, maneuverKnown: false })).toBeNull();
    expect(resolveBattleMasterAmbush({ ...input, incapacitated: true })).toBeNull();
  });
  it("rejects exhausted resources and invalid die results", () => {
    expect(resolveBattleMasterAmbush({ ...input, superiorityDiceAvailable: 0 })).toBeNull();
    for (const result of [0, 9, 2.5]) {
      expect(resolveBattleMasterAmbush({ ...input, superiorityDieResult: result })).toBeNull();
    }
  });
});
