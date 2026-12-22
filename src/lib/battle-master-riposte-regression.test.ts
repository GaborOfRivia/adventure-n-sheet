import { describe, expect, it } from "vitest";
import { resolveBattleMasterRiposte, activateBattleMasterRiposte, battleMasterRiposteDamageBonus } from "./battle-master";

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

describe("Player-confirmed Riposte", () => {
  it("activates before the counterattack result is known", () => {
    expect(activateBattleMasterRiposte(valid)).toEqual({ damageDieResult: 5, usesReaction: true, expendsSuperiorityDie: true });
  });
  it.each([[true,false,5],[false,false,0],[true,true,0]] as const)("resolves confirmed hit %s, consumed %s", (playerConfirmedHit, alreadyConsumed, expected) => {
    expect(battleMasterRiposteDamageBonus({activation: activateBattleMasterRiposte(valid), playerConfirmedHit, alreadyConsumed})).toBe(expected);
  });
  it("rejects unavailable reactions", () => {
    expect(activateBattleMasterRiposte({...valid, reactionAvailable:false})).toBeNull();
  });
  it("cannot add damage without activation", () => {
    expect(battleMasterRiposteDamageBonus({activation:null,playerConfirmedHit:true,alreadyConsumed:false})).toBe(0);
  });
});
