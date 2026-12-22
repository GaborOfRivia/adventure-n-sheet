import { describe, expect, it } from "vitest";
import {
  resolveBattleMasterCommandingPresence,
  resolveBattleMasterDisarmingAttack,
  resolveBattleMasterDistractingStrike,
  battleMasterDistractingStrikeGrantsAdvantage,
  resolveBattleMasterEvasiveFootwork,
} from "@/lib/battle-master";

const base = { fighterLevel: 3, maneuverKnown: true, superiorityDiceAvailable: 4, superiorityDieResult: 5, superiorityDieSides: 8 };
const invalid = [{ fighterLevel: 2 }, { maneuverKnown: false }, { superiorityDiceAvailable: 0 }, { superiorityDieResult: 0 }, { superiorityDieResult: 9 }, { superiorityDieResult: 1.5 }];

describe("Commanding Presence", () => {
  it.each(["intimidation", "performance", "persuasion"] as const)("supports %s", (check) => {
    expect(resolveBattleMasterCommandingPresence({ ...base, check })).toEqual({ bonus: 5, expendsSuperiorityDie: true });
  });
  it.each(invalid)("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterCommandingPresence({ ...base, check: "persuasion", ...override })).toBeNull();
  });
});

describe("Disarming Attack", () => {
  it("resolves the damage and save", () => {
    expect(resolveBattleMasterDisarmingAttack({ ...base, attackRollHit: true })).toEqual({
      damageBonus: 5, targetMustMakeStrengthSave: true, droppedObjectLandsInTargetSpace: true, expendsSuperiorityDie: true,
    });
  });
  it.each([...invalid, { attackRollHit: false }])("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterDisarmingAttack({ ...base, attackRollHit: true, ...override })).toBeNull();
  });
});

describe("Distracting Strike", () => {
  it("resolves the damage and advantage expiry", () => {
    expect(resolveBattleMasterDistractingStrike({ ...base, attackRollHit: true })).toEqual({
      damageBonus: 5, grantsAdvantageToNextAttackByAnotherAttacker: true,
      advantageExpiresAt: "start-of-your-next-turn", expendsSuperiorityDie: true,
    });
  });
  it.each([...invalid, { attackRollHit: false }])("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterDistractingStrike({ ...base, attackRollHit: true, ...override })).toBeNull();
  });
  it("only benefits another attacker while the effect is active and unexpired", () => {
    const effect = { effectActive: true, attackerIsYou: false, beforeStartOfYourNextTurn: true };
    expect(battleMasterDistractingStrikeGrantsAdvantage(effect)).toBe(true);
    expect(battleMasterDistractingStrikeGrantsAdvantage({ ...effect, effectActive: false })).toBe(false);
    expect(battleMasterDistractingStrikeGrantsAdvantage({ ...effect, attackerIsYou: true })).toBe(false);
    expect(battleMasterDistractingStrikeGrantsAdvantage({ ...effect, beforeStartOfYourNextTurn: false })).toBe(false);
  });
});

describe("Evasive Footwork", () => {
  it("resolves Disengage and temporary AC", () => {
    expect(resolveBattleMasterEvasiveFootwork({ ...base, bonusActionAvailable: true })).toEqual({
      acBonus: 5, expendsSuperiorityDie: true, takesDisengageAction: true, acBonusExpiresAt: "start-of-your-next-turn",
    });
  });
  it.each([...invalid, { bonusActionAvailable: false }])("rejects invalid input %j", (override) => {
    expect(resolveBattleMasterEvasiveFootwork({ ...base, bonusActionAvailable: true, ...override })).toBeNull();
  });
});
