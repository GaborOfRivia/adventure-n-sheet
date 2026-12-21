export function psiWarriorEnergyDiceCount(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  if (fighterLevel >= 17) return 12;
  if (fighterLevel >= 13) return 10;
  if (fighterLevel >= 9) return 8;
  if (fighterLevel >= 5) return 6;
  return 4;
}

export function psiWarriorEnergyDieSides(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  if (fighterLevel >= 17) return 12;
  if (fighterLevel >= 11) return 10;
  if (fighterLevel >= 5) return 8;
  return 6;
}

export function psiWarriorProtectiveFieldReduction(
  dieRoll: number,
  intelligenceModifier: number,
): number {
  return Math.max(1, dieRoll + intelligenceModifier);
}

export function psiWarriorPsionicStrikeDamage(
  dieRoll: number,
  intelligenceModifier: number,
): number {
  return dieRoll + intelligenceModifier;
}

export function psiWarriorSavingThrowDc(
  fighterLevel: number,
  proficiencyBonus: number,
  intelligenceModifier: number,
): number | null {
  if (fighterLevel < 7) return null;
  return 8 + intelligenceModifier + proficiencyBonus;
}

export function psiWarriorBulwarkTargetCount(intelligenceModifier: number): number {
  return Math.max(1, intelligenceModifier);
}
