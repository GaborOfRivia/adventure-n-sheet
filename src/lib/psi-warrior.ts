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

export const PSI_ENERGY_RESOURCE = "psi-warrior.psionic-power";
export const PSI_RESTORABLE_POWERS = {
  "telekinetic-movement": { level: 3, recharge: "short" },
  "psi-powered-leap": { level: 7, recharge: "short" },
  "bulwark-of-force": { level: 15, recharge: "long" },
  "telekinetic-master": { level: 18, recharge: "long" },
} as const;
export type PsiRestorablePower = keyof typeof PSI_RESTORABLE_POWERS;

export function psiWarriorResourceTransition(
  level: number, subclass: string | undefined, uses: Record<string, number>,
  operation: "spend-die" | "use-power" | "restore-power", power?: PsiRestorablePower,
): Record<string, number> | null {
  if (subclass !== "psi-warrior" || level < 3) return null;
  const max = psiWarriorEnergyDiceCount(level);
  const energy = Math.min(max, Math.max(0, uses[PSI_ENERGY_RESOURCE] ?? max));
  if (operation === "spend-die") return energy >= 1 ? { ...uses, [PSI_ENERGY_RESOURCE]: energy - 1 } : null;
  if (!power || level < PSI_RESTORABLE_POWERS[power].level) return null;
  const id = "psi-warrior." + power;
  const available = (uses[id] ?? 1) > 0;
  if (operation === "use-power") return available ? { ...uses, [id]: 0 } : null;
  return !available && energy >= 1 ? { ...uses, [id]: 1, [PSI_ENERGY_RESOURCE]: energy - 1 } : null;
}

/** Telekinetic Movement: initial target range and ordinary transport are each 30 feet. */
export function psiWarriorMovementDistancesValid(targetDistance: number, transportDistance: number, tinyObjectHandTransfer = false): boolean {
  const valid = (distance: number) => Number.isFinite(distance) && distance >= 0 && distance <= 30;
  return valid(targetDistance) && (tinyObjectHandTransfer || valid(transportDistance));
}
