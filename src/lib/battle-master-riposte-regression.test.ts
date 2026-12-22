import { describe, expect, it } from "vitest";
import { resolveBattleMasterRiposte } from "./battle-master";

const valid = {
  fighterLevel: 3, maneuverKnown: true, triggeringAttackWasMelee: true,
  triggeringAttackMissed: true, reactionAvailable: true,
  riposteAttackType: "melee-weapon" as const, riposteAttackHit: true,
  superiorityDiceAvailable: 1, superiorityDieResult: 5, superiorityDieSides: 8,
};

describe("Riposte resource regression", () => {
  it.each([true, false])("spends resources regardless of hit: %s", (hit) => {
    expect(resolveBattleMasterRiposte({...valid, riposteAttackHit: hit})).toEqual({
      damageBonus: hit ? 5 : 0, usesReaction: true, expendsSuperiorityDie: true,
    });
  });
  it.each([
    {fighterLevel: 2}, {maneuverKnown: false}, {triggeringAttackWasMelee: false},
    {triggeringAttackMissed: false}, {reactionAvailable: false},
    {superiorityDiceAvailable: 0}, {superiorityDieResult: 0},
    {superiorityDieResult: 9}, {superiorityDieResult: 1.5},
    {riposteAttackType: "other" as const},
  ])("rejects invalid activation %j", (override) => {
    expect(resolveBattleMasterRiposte({...valid, ...override})).toBeNull();
  });
  it("supports unarmed strikes", () => {
    expect(resolveBattleMasterRiposte({...valid, riposteAttackType: "unarmed-strike"})?.damageBonus).toBe(5);
  });
});
