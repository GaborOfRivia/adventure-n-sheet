import { describe, expect, it } from "vitest";
import {
  eldritchKnightArcaneChargeDistance,
  eldritchKnightCanBondWeapon,
  eldritchKnightCanSummonBondedWeapon,
  eldritchKnightEldritchStrikeApplies,
  eldritchKnightCanUseWarMagic,
  eldritchKnightImprovedWarMagicAttackReplacementCount,
} from "./eldritch-knight-features";

const ek = (fighterLevel: number) => ({ fighterLevel, subclass: "eldritch-knight" });
const champion = (fighterLevel: number) => ({ fighterLevel, subclass: "champion" });

describe("Eldritch Knight subclass feature gates", () => {
  it("allows up to two bonded weapons from Fighter 3", () => {
    expect(eldritchKnightCanBondWeapon(ek(3), 0)).toBe(true);
    expect(eldritchKnightCanBondWeapon(ek(3), 1)).toBe(true);
    expect(eldritchKnightCanBondWeapon(ek(3), 2)).toBe(false);
    expect(eldritchKnightCanBondWeapon(ek(2), 0)).toBe(false);
    expect(eldritchKnightCanBondWeapon(champion(3), 0)).toBe(false);
  });

  it("summons only a bonded weapon on the same plane", () => {
    expect(eldritchKnightCanSummonBondedWeapon(ek(3), true, true)).toBe(true);
    expect(eldritchKnightCanSummonBondedWeapon(ek(3), false, true)).toBe(false);
    expect(eldritchKnightCanSummonBondedWeapon(ek(3), true, false)).toBe(false);
  });

  it("gates War Magic at level 7 and requires an action-time cantrip during Attack", () => {
    expect(eldritchKnightCanUseWarMagic(ek(7), true, true)).toBe(true);
    expect(eldritchKnightCanUseWarMagic(ek(6), true, true)).toBe(false);
    expect(eldritchKnightCanUseWarMagic(ek(7), false, true)).toBe(false);
    expect(eldritchKnightCanUseWarMagic(ek(7), true, false)).toBe(false);
  });

  it("applies Eldritch Strike only after a weapon hit from level 10", () => {
    expect(eldritchKnightEldritchStrikeApplies(ek(10), true)).toBe(true);
    expect(eldritchKnightEldritchStrikeApplies(ek(9), true)).toBe(false);
    expect(eldritchKnightEldritchStrikeApplies(ek(10), false)).toBe(false);
  });

  it("grants a 30-foot Arcane Charge teleport when Action Surge is used at level 15", () => {
    expect(eldritchKnightArcaneChargeDistance(ek(15), true)).toBe(30);
    expect(eldritchKnightArcaneChargeDistance(ek(14), true)).toBe(0);
    expect(eldritchKnightArcaneChargeDistance(ek(15), false)).toBe(0);
  });

  it("replaces two attacks only with an action-time level 1 or 2 spell at level 18", () => {
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(18), true, 1, true)).toBe(2);
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(18), true, 2, true)).toBe(2);
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(18), true, 3, true)).toBe(0);
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(18), true, 1, false)).toBe(0);
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(18), false, 1, true)).toBe(0);
    expect(eldritchKnightImprovedWarMagicAttackReplacementCount(ek(17), true, 1, true)).toBe(0);
  });
});
