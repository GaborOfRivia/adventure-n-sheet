import { describe, expect, it } from "vitest";
import { resolveBattleMasterPlayerPrecisionAttack as resolve } from "./battle-master";
const valid = { fighterLevel: 3, maneuverKnown: true, playerConfirmedMiss: true, attackRollTotal: 12, naturalD20Result: 9, superiorityDiceAvailable: 1, superiorityDieResult: 5, superiorityDieSides: 8 };
describe("Player-confirmed Precision Attack", () => {
  it("adds the die without deciding whether the adjusted roll hits", () => {
    expect(resolve(valid)).toEqual({superiorityDieBonus:5, adjustedAttackTotal:17, expendsSuperiorityDie:true});
  });
  it.each([{playerConfirmedMiss:false},{maneuverKnown:false},{fighterLevel:2},{superiorityDiceAvailable:0},{naturalD20Result:20},{naturalD20Result:0},{superiorityDieResult:9},{superiorityDieResult:0},{attackRollTotal:NaN}])("rejects invalid activation %j", override => {
    expect(resolve({...valid,...override})).toBeNull();
  });
});
