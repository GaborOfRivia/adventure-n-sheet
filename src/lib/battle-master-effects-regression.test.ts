import { describe, expect, it } from "vitest";
import { resolveBattleMasterFeintingAttack, battleMasterFeintingAttackApplies, resolveBattleMasterGoadingAttack, battleMasterGoadingAttackAppliesDisadvantage, resolveBattleMasterLungingAttack, resolveBattleMasterManeuveringAttack } from "@/lib/battle-master";

const base = { fighterLevel: 3, maneuverKnown: true, superiorityDiceAvailable: 4, superiorityDieResult: 5, superiorityDieSides: 8 };
const invalid = [{ fighterLevel: 2 }, { maneuverKnown: false }, { superiorityDiceAvailable: 0 }, { superiorityDieResult: 0 }, { superiorityDieResult: 9 }, { superiorityDieResult: 1.5 }];

describe("Feinting Attack", () => {
  const input = { ...base, bonusActionAvailable: true, targetId: "a", targetWithinFiveFeet: true };
  it("creates a target-specific effect", () => {
    expect(resolveBattleMasterFeintingAttack(input)).toEqual({ attackAdvantage: true, damageBonusIfHit: 5, expendsSuperiorityDie: true, targetId: "a", expires: "end-of-current-turn" });
  });
  it.each([...invalid, { bonusActionAvailable: false }, { targetId: "" }, { targetWithinFiveFeet: false }])("rejects %j", (override) => {
    expect(resolveBattleMasterFeintingAttack({ ...input, ...override })).toBeNull();
  });
  it("rejects expired, consumed and mismatched effects", () => {
    const effect = { effectActive: true, alreadyConsumed: false, attackTargetId: "a", feintedTargetId: "a", beforeEndOfCurrentTurn: true };
    expect(battleMasterFeintingAttackApplies(effect)).toBe(true);
    for (const override of [{ effectActive: false }, { alreadyConsumed: true }, { attackTargetId: "b" }, { beforeEndOfCurrentTurn: false }]) {
      expect(battleMasterFeintingAttackApplies({ ...effect, ...override })).toBe(false);
    }
  });
});

describe("Goading Attack", () => {
  const input = { ...base, attackRollHit: true, maneuverSaveDc: 15 };
  it("returns the configured save DC", () => {
    expect(resolveBattleMasterGoadingAttack(input)).toEqual({ damageBonus: 5, wisdomSaveRequired: true, wisdomSaveDc: 15, expendsSuperiorityDie: true });
  });
  it.each([...invalid, { attackRollHit: false }, { maneuverSaveDc: 0 }, { maneuverSaveDc: Infinity }])("rejects %j", (override) => {
    expect(resolveBattleMasterGoadingAttack({ ...input, ...override })).toBeNull();
  });
  it("checks target, failed save and expiry", () => {
    const effect = { effectActive: true, wisdomSaveFailed: true, attackerTargetId: "ally", battleMasterId: "fighter", beforeEndOfBattleMastersNextTurn: true };
    expect(battleMasterGoadingAttackAppliesDisadvantage(effect)).toBe(true);
    for (const override of [{ effectActive: false }, { wisdomSaveFailed: false }, { attackerTargetId: "fighter" }, { beforeEndOfBattleMastersNextTurn: false }]) {
      expect(battleMasterGoadingAttackAppliesDisadvantage({ ...effect, ...override })).toBe(false);
    }
  });
});

describe("Lunging Attack damage resolution", () => {
  const input = { ...base, bonusActionAvailable: true, attackIsPartOfAttackAction: true, attackIsMelee: true, attackHit: true, movedAtLeastFiveFeetStraightImmediatelyBeforeHit: true };
  it("resolves qualifying damage", () => {
    expect(resolveBattleMasterLungingAttack(input)?.damageBonus).toBe(5);
  });
  it.each([{ attackIsPartOfAttackAction: false }, { attackIsMelee: false }, { attackHit: false }, { movedAtLeastFiveFeetStraightImmediatelyBeforeHit: false }])("does not resolve damage for %j", (override) => {
    expect(resolveBattleMasterLungingAttack({ ...input, ...override })?.damageBonus).toBeUndefined();
  });
});

describe("Maneuvering Attack", () => {
  const input = { ...base, attackHit: true, allyWilling: true, allyCanSeeOrHear: true, allyReactionAvailable: true, allySpeedFeet: 35 };
  it("returns half speed and the reaction requirement", () => {
    expect(resolveBattleMasterManeuveringAttack(input)).toEqual({ damageBonus: 5, allyUsesReaction: true, allyMovementMaxFeet: 17.5, doesNotProvokeOpportunityAttacksFromTarget: true, expendsSuperiorityDie: true });
  });
  it.each([...invalid, { attackHit: false }, { allyWilling: false }, { allyCanSeeOrHear: false }, { allyReactionAvailable: false }, { allySpeedFeet: -1 }, { allySpeedFeet: Infinity }])("rejects %j", (override) => {
    expect(resolveBattleMasterManeuveringAttack({ ...input, ...override })).toBeNull();
  });
});
