import { describe, expect, it } from "vitest";
import { monkResolveEvasion, monkResolveStunningStrike, monkStunningStrikeOutcome, monkCanRedirectDeflectedAttack, monkDeflectRedirectDamage, monkResolveDeflectAttacks, monkCanOfferUncannyMetabolism, monkUncannyMetabolismFormula, monkResolveUncannyMetabolism, monkStepOfWindEffects, monkResolveFocusBonusAction, monkPatientDefenseTempHpFormula, monkDeflectReductionFormula, monkDeflectRedirectFormula, monkFlurryStrikeCount, monkFocusPoints, monkFocusSaveDC, monkMartialArtsDieSides, monkSlowFallReduction, monkResolveSlowFall, monkUnarmoredMovementBonus } from "./monk";
describe("Monk progression helpers", () => {
  it.each([[1, 6], [4, 6], [5, 8], [10, 8], [11, 10], [16, 10], [17, 12], [20, 12]])("Monk %i uses d%i", (level, die) => { expect(monkMartialArtsDieSides(level)).toBe(die); });
  it("scales Focus, save DC, and Flurry", () => { expect(monkFocusPoints(0)).toBe(0); expect(monkFocusPoints(1)).toBe(0); for (let level = 2; level <= 20; level++) expect(monkFocusPoints(level)).toBe(level); expect(monkFocusSaveDC(4, 3)).toBe(15); expect(monkFlurryStrikeCount(9)).toBe(2); expect(monkFlurryStrikeCount(10)).toBe(3); });
  it("applies movement only without armor or shield", () => { expect(monkUnarmoredMovementBonus(18, false, false)).toBe(30); expect(monkUnarmoredMovementBonus(18, true, false)).toBe(0); expect(monkUnarmoredMovementBonus(18, false, true)).toBe(0); });
  it("calculates falling and Deflect Attacks formulas", () => { expect(monkSlowFallReduction(4)).toBe(20); expect(monkDeflectReductionFormula(3, 4)).toBe("1d10+4+3"); expect(monkDeflectReductionFormula(3, -1)).toBe("1d10-1+3"); expect(monkDeflectRedirectFormula(5, 3)).toBe("2d8+3"); expect(monkDeflectRedirectFormula(3, -1)).toBe("2d6-1"); expect(monkDeflectRedirectFormula(17, 5)).toBe("2d12+5"); });
});

describe("Full Monk progression regression", () => {
  it("matches all twenty levels", () => {
    const dice = [6,6,6,6,8,8,8,8,8,8,10,10,10,10,10,10,12,12,12,12];
    const movement = [0,10,10,10,10,15,15,15,15,20,20,20,20,25,25,25,25,30,30,30];
    for (let level = 1; level <= 20; level++) {
      expect(monkMartialArtsDieSides(level)).toBe(dice[level-1]);
      expect(monkFocusPoints(level)).toBe(level === 1 ? 0 : level);
      expect(monkUnarmoredMovementBonus(level, false, false)).toBe(movement[level-1]);
    }
  });
});

describe("Heightened Patient Defense", () => {
  it("only grants temporary HP for paid use from level ten", () => {
    for (let level = 1; level <= 20; level++) {
      expect(monkPatientDefenseTempHpFormula(level, 0)).toBeNull();
      expect(monkPatientDefenseTempHpFormula(level, 1)).toBe(level < 10 ? null : level < 11 ? "2d8" : level < 17 ? "2d10" : "2d12");
    }
  });
});

it("resolves focus spending and temporary HP without stacking", () => {
  expect(monkResolveFocusBonusAction(3, 1, false, false, 5, 9, true)).toEqual({remaining:2, bonusAction:true, tempHp:9});
  expect(monkResolveFocusBonusAction(3, 1, false, false, 12, 9, true)?.tempHp).toBe(12);
  expect(monkResolveFocusBonusAction(0, 0, false, false, 5, null, false)?.remaining).toBe(0);
  expect(monkResolveFocusBonusAction(0, 1, false, false, 5, 9, true)).toBeNull();
  expect(monkResolveFocusBonusAction(3, 1, true, false, 5, 9, true)).toBeNull();
  expect(monkResolveFocusBonusAction(3, 1, false, true, 5, 9, true)).toBeNull();
  expect(monkResolveFocusBonusAction(3, 1, false, false, 5, null, true)).toBeNull();
});


describe("Step of the Wind: basic and heightened effects", () => {
  it("keeps the free Dash separate from paid Disengage and jump effects", () => {
    for (let level = 2; level <= 20; level++) {
      const free = monkStepOfWindEffects(level, 0);
      expect(free).toEqual({ dash: true, disengage: false, doubleJumpDistance: false, carryWillingCreature: false, maxCarriedCreatureSize: null, carriedCreatureMustBeWithinFeet: null });
      const paid = monkStepOfWindEffects(level, 1);
      expect(paid.dash).toBe(true);
      expect(paid.disengage).toBe(true);
      expect(paid.doubleJumpDistance).toBe(true);
      expect(paid.carryWillingCreature).toBe(level >= 10);
      expect(paid.maxCarriedCreatureSize).toBe(level >= 10 ? "Large" : null);
      expect(paid.carriedCreatureMustBeWithinFeet).toBe(level >= 10 ? 5 : null);
    }
  });
});


describe("Uncanny Metabolism", () => {
  it("uses one Martial Arts die plus Monk level at each level", () => {
    expect(monkUncannyMetabolismFormula(1)).toBeNull();
    for (let level = 2; level <= 20; level++) {
      expect(monkUncannyMetabolismFormula(level)).toBe(`1d${monkMartialArtsDieSides(level)}+${level}`);
    }
  });
  it("restores all Focus, heals up to maximum, and spends the use", () => {
    expect(monkResolveUncannyMetabolism(10, 1, 2, 10, 16, 40, 17)).toEqual({ usesRemaining: 0, focusRemaining: 10, hitPoints: 33, focusRestored: 8 });
    expect(monkResolveUncannyMetabolism(2, 1, 2, 2, 19, 20, 6)?.hitPoints).toBe(20);
    expect(monkResolveUncannyMetabolism(10, 1, 10, 10, 40, 40, 17)?.focusRestored).toBe(0);
  });
  it("rejects unavailable uses, low level, and cancelled rolls", () => {
    expect(monkResolveUncannyMetabolism(1, 1, 1, 1, 5, 10, 3)).toBeNull();
    expect(monkResolveUncannyMetabolism(3, 0, 0, 3, 5, 10, 5)).toBeNull();
    expect(monkResolveUncannyMetabolism(3, 1, 0, 3, 5, 10, null)).toBeNull();
    expect(monkResolveUncannyMetabolism(3, 1, 0, 3, 5, 10, NaN)).toBeNull();
  });
});


describe("Uncanny Metabolism initiative offer", () => {
  it("offers only after initiative at level two or higher while a use remains", () => {
    for (let level = 1; level <= 20; level++) {
      expect(monkCanOfferUncannyMetabolism(level, 1, true)).toBe(level >= 2);
      expect(monkCanOfferUncannyMetabolism(level, 1, false)).toBe(false);
      expect(monkCanOfferUncannyMetabolism(level, 0, true)).toBe(false);
    }
  });
});


describe("Deflect Attacks reaction", () => {
  it("reduces incoming damage without exceeding the damage actually taken", () => {
    expect(monkResolveDeflectAttacks(3, true, false, true, 12, 8)).toEqual({ damageTaken: 4, damagePrevented: 8, canRedirect: false });
    expect(monkResolveDeflectAttacks(3, true, false, true, 12, 16)).toEqual({ damageTaken: 0, damagePrevented: 12, canRedirect: true });
    expect(monkResolveDeflectAttacks(13, true, false, true, 7, 9)?.canRedirect).toBe(true);
    expect(monkResolveDeflectAttacks(3, true, false, true, 0, 8)?.canRedirect).toBe(false);
  });
  it("rejects unavailable reactions, incapacitation, untrained levels and inappropriate damage", () => {
    expect(monkResolveDeflectAttacks(2, true, false, true, 10, 8)).toBeNull();
    expect(monkResolveDeflectAttacks(3, false, false, true, 10, 8)).toBeNull();
    expect(monkResolveDeflectAttacks(3, true, true, true, 10, 8)).toBeNull();
    expect(monkResolveDeflectAttacks(3, true, false, false, 10, 8)).toBeNull();
    expect(monkResolveDeflectAttacks(3, true, false, true, 10, null)).toBeNull();
    expect(monkResolveDeflectAttacks(3, true, false, true, 10, NaN)).toBeNull();
  });
});


describe("Deflect Attacks redirected damage", () => {
  it("deals the rolled damage only when the target fails its save", () => {
    expect(monkDeflectRedirectDamage(15, false)).toBe(15);
    expect(monkDeflectRedirectDamage(15, true)).toBe(0);
    expect(monkDeflectRedirectDamage(0, false)).toBe(0);
    expect(monkDeflectRedirectDamage(NaN, false)).toBe(0);
    expect(monkDeflectRedirectDamage(-4, false)).toBe(0);
  });
});

describe("Deflect Attacks Visszairányítás PHB target restrictions", () => {
  it("only allows visible melee targets within five feet", () => {
    expect(monkCanRedirectDeflectedAttack("melee", 5, true, true)).toBe(true);
    expect(monkCanRedirectDeflectedAttack("melee", 5.1, true, false)).toBe(false);
    expect(monkCanRedirectDeflectedAttack("melee", 0, false, false)).toBe(false);
  });
  it("only allows visible ranged targets within sixty feet and without total cover", () => {
    expect(monkCanRedirectDeflectedAttack("ranged", 60, true, false)).toBe(true);
    expect(monkCanRedirectDeflectedAttack("ranged", 60, true, true)).toBe(false);
    expect(monkCanRedirectDeflectedAttack("ranged", 60.1, true, false)).toBe(false);
    expect(monkCanRedirectDeflectedAttack("ranged", 15, false, false)).toBe(false);
  });
  it("rejects unknown attacks and invalid distances", () => {
    expect(monkCanRedirectDeflectedAttack(null, 5, true, false)).toBe(false);
    expect(monkCanRedirectDeflectedAttack("melee", -1, true, false)).toBe(false);
    expect(monkCanRedirectDeflectedAttack("ranged", NaN, true, false)).toBe(false);
  });
});


describe("Slow Fall PHB 2024 level-four reaction", () => {
  it("uses the reaction and reduces only actual falling damage", () => {
    expect(monkResolveSlowFall(4, 28, true, false)).toEqual({ damagePrevented: 20, damageTaken: 8 });
    expect(monkResolveSlowFall(8, 12, true, false)).toEqual({ damagePrevented: 12, damageTaken: 0 });
    expect(monkResolveSlowFall(20, 105, true, false)).toEqual({ damagePrevented: 100, damageTaken: 5 });
    expect(monkResolveSlowFall(4, 0, true, false)).toEqual({ damagePrevented: 0, damageTaken: 0 });
  });
  it("rejects unavailable reactions, incapacitation and invalid fall damage", () => {
    expect(monkResolveSlowFall(3, 10, true, false)).toBeNull();
    expect(monkResolveSlowFall(4, 10, false, false)).toBeNull();
    expect(monkResolveSlowFall(4, 10, true, true)).toBeNull();
    expect(monkResolveSlowFall(4, -1, true, false)).toBeNull();
    expect(monkResolveSlowFall(4, 5.5, true, false)).toBeNull();
    expect(monkResolveSlowFall(4, Number.NaN, true, false)).toBeNull();
  });
});

describe("Stunning Strike PHB 2024 level-five on-hit option", () => {
  it("uses one Focus Point once per turn after a confirmed eligible hit", () => {
    expect(monkResolveStunningStrike(5, 5, false, true, true)).toEqual({ focusRemaining: 4, usedThisTurn: true });
    expect(monkResolveStunningStrike(20, 1, false, true, true)).toEqual({ focusRemaining: 0, usedThisTurn: true });
  });
  it("rejects low levels, empty focus, repeated use, misses and ineligible attacks", () => {
    expect(monkResolveStunningStrike(4, 4, false, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 0, false, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 5, true, true, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 5, false, false, true)).toBeNull();
    expect(monkResolveStunningStrike(5, 5, false, true, false)).toBeNull();
  });
  it("distinguishes a failed save's Stunned from successful save movement and next attack", () => {
    expect(monkStunningStrikeOutcome(false)).toEqual({ stunned: true, speedHalved: false, nextAttackAdvantage: false });
    expect(monkStunningStrikeOutcome(true)).toEqual({ stunned: false, speedHalved: true, nextAttackAdvantage: true });
  });
});

describe("Monk Evasion PHB 2024 level-seven Dexterity saves", () => {
  it("reduces qualifying save-for-half damage to zero on success or half on failure", () => {
    expect(monkResolveEvasion(7, 25, true, false, true)).toEqual({ damageTaken: 0, damagePrevented: 25, evasionApplied: true });
    expect(monkResolveEvasion(7, 25, false, false, true)).toEqual({ damageTaken: 12, damagePrevented: 13, evasionApplied: true });
    expect(monkResolveEvasion(20, 0, false, false, true)).toEqual({ damageTaken: 0, damagePrevented: 0, evasionApplied: true });
  });
  it("does not grant Evasion under level seven, when incapacitated, or for noneligible saves", () => {
    expect(monkResolveEvasion(6, 25, true, false, true)).toEqual({ damageTaken: 12, damagePrevented: 13, evasionApplied: false });
    expect(monkResolveEvasion(7, 25, false, true, true)).toEqual({ damageTaken: 25, damagePrevented: 0, evasionApplied: false });
    expect(monkResolveEvasion(7, 25, true, true, true)).toEqual({ damageTaken: 12, damagePrevented: 13, evasionApplied: false });
    expect(monkResolveEvasion(7, 25, true, false, false)).toEqual({ damageTaken: 25, damagePrevented: 0, evasionApplied: false });
    expect(monkResolveEvasion(7, 25, false, false, false)).toEqual({ damageTaken: 25, damagePrevented: 0, evasionApplied: false });
  });
  it("rejects fractional, negative, and nonfinite incoming damage", () => {
    expect(monkResolveEvasion(7, -1, true, false, true)).toBeNull();
    expect(monkResolveEvasion(7, 5.5, true, false, true)).toBeNull();
    expect(monkResolveEvasion(7, Number.NaN, true, false, true)).toBeNull();
  });
});
