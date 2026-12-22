import { describe, expect, it } from "vitest";
import { activateBattleMasterLungingAttack, battleMasterLungingDamageBonus } from "@/lib/battle-master";

const base = { fighterLevel: 3, maneuverKnown: true, bonusActionAvailable: true, superiorityDiceAvailable: 4, superiorityDieResult: 5, superiorityDieSides: 8 };

describe("Lunging Attack two-phase resolution", () => {
  it("activates Dash before any attack occurs", () => {
    expect(activateBattleMasterLungingAttack(base)).toEqual({ superiorityDieResult: 5, expendsSuperiorityDie: true, takesBonusActionDash: true });
  });
  it.each([{ fighterLevel: 2 }, { maneuverKnown: false }, { bonusActionAvailable: false }, { superiorityDiceAvailable: 0 }, { superiorityDieResult: 0 }, { superiorityDieResult: 9 }])("rejects invalid activation %j", (override) => {
    expect(activateBattleMasterLungingAttack({ ...base, ...override })).toBeNull();
  });
  const effect = { activation: activateBattleMasterLungingAttack(base), beforeEndOfCurrentTurn: true, alreadyConsumed: false, attackIsPartOfAttackAction: true, attackIsMelee: true, attackHit: true, movedAtLeastFiveFeetStraightImmediatelyBeforeHit: true };
  it("returns the stored die without charging another resource", () => {
    expect(battleMasterLungingDamageBonus(effect)).toBe(5);
  });
  it.each([{ activation: null }, { beforeEndOfCurrentTurn: false }, { alreadyConsumed: true }, { attackIsPartOfAttackAction: false }, { attackIsMelee: false }, { attackHit: false }, { movedAtLeastFiveFeetStraightImmediatelyBeforeHit: false }])("rejects ineligible damage %j", (override) => {
    expect(battleMasterLungingDamageBonus({ ...effect, ...override })).toBe(0);
  });
});
