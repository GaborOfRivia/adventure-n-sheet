import { describe, expect, it } from "vitest";
import {
  psiWarriorBulwarkTargetCount,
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
