import { describe, expect, it } from "vitest";
import {
  psiWarriorBulwarkTargetCount,
  psiWarriorResourceTransition,
  psiWarriorMovementDistancesValid,
  PSI_ENERGY_RESOURCE,
  psiWarriorEnergyDiceCount,
  psiWarriorEnergyDieSides,
  psiWarriorProtectiveFieldReduction,
  psiWarriorPsionicStrikeDamage,
  psiWarriorSavingThrowDc,
} from "./psi-warrior";

describe("Psi Warrior progression · PHB 2024", () => {
  it("tracks Psionic Energy Dice count at every progression breakpoint", () => {
    expect([2, 3, 4, 5, 8, 9, 12, 13, 16, 17, 20].map(psiWarriorEnergyDiceCount))
      .toEqual([0, 4, 4, 6, 6, 8, 8, 10, 10, 12, 12]);
  });

  it("tracks Psionic Energy Die size at every progression breakpoint", () => {
    expect([2, 3, 4, 5, 10, 11, 16, 17, 20].map(psiWarriorEnergyDieSides))
      .toEqual([0, 6, 6, 8, 8, 10, 10, 12, 12]);
  });

  it("reduces Protective Field damage by the die plus Intelligence, with a minimum of 1", () => {
    expect(psiWarriorProtectiveFieldReduction(4, 3)).toBe(7);
    expect(psiWarriorProtectiveFieldReduction(1, -3)).toBe(1);
  });

  it("adds Intelligence to Psionic Strike damage", () => {
    expect(psiWarriorPsionicStrikeDamage(6, 3)).toBe(9);
    expect(psiWarriorPsionicStrikeDamage(2, -1)).toBe(1);
  });

  it("calculates Telekinetic Thrust DC only from Fighter level 7", () => {
    expect(psiWarriorSavingThrowDc(6, 3, 4)).toBeNull();
    expect(psiWarriorSavingThrowDc(7, 3, 4)).toBe(15);
  });

  it("allows at least one Bulwark of Force target", () => {
    expect(psiWarriorBulwarkTargetCount(3)).toBe(3);
    expect(psiWarriorBulwarkTargetCount(0)).toBe(1);
    expect(psiWarriorBulwarkTargetCount(-2)).toBe(1);
  });
});

describe("Psi Warrior shared pool and power recovery", () => {
  it("uses the bonus powers for free once and restores them using exactly one energy die", () => {
    const initial = { [PSI_ENERGY_RESOURCE]: 2 };
    const spent = psiWarriorResourceTransition(7, "psi-warrior", initial, "use-power", "psi-powered-leap")!;
    expect(spent).toEqual({ [PSI_ENERGY_RESOURCE]: 2, "psi-warrior.psi-powered-leap": 0 });
    expect(psiWarriorResourceTransition(7, "psi-warrior", spent, "use-power", "psi-powered-leap")).toBeNull();
    const restored = psiWarriorResourceTransition(7, "psi-warrior", spent, "restore-power", "psi-powered-leap")!;
    expect(restored).toEqual({ [PSI_ENERGY_RESOURCE]: 1, "psi-warrior.psi-powered-leap": 1 });
    expect(psiWarriorResourceTransition(7, "psi-warrior", restored, "restore-power", "psi-powered-leap")).toBeNull();
  });
  it("blocks unavailable powers, other subclasses and empty pools", () => {
    expect(psiWarriorResourceTransition(14, "psi-warrior", {}, "use-power", "bulwark-of-force")).toBeNull();
    expect(psiWarriorResourceTransition(17, "psi-warrior", {}, "use-power", "telekinetic-master")).toBeNull();
    expect(psiWarriorResourceTransition(20, "champion", {}, "spend-die")).toBeNull();
    expect(psiWarriorResourceTransition(20, "psi-warrior", { [PSI_ENERGY_RESOURCE]: 0 }, "spend-die")).toBeNull();
    expect(psiWarriorResourceTransition(20, "psi-warrior", { [PSI_ENERGY_RESOURCE]: 0, "psi-warrior.telekinetic-master": 0 }, "restore-power", "telekinetic-master")).toBeNull();
  });
});

describe("Psi Warrior Telekinetic Movement · PHB 2024", () => {
  it.each([[30, 30, true], [30.1, 10, false], [10, 30.1, false], [10, 50, false], [-1, 10, false], [10, NaN, false]])("target %s feet, transport %s feet: %s", (target, transport, valid) => {
    expect(psiWarriorMovementDistancesValid(target, transport)).toBe(valid);
  });
  it("allows the separate Tiny-object hand option, while retaining the target range", () => {
    expect(psiWarriorMovementDistancesValid(30, NaN, true)).toBe(true);
    expect(psiWarriorMovementDistancesValid(31, NaN, true)).toBe(false);
  });
});
