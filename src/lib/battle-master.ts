export const BATTLE_MASTER_MANEUVER_IDS = [
  "ambush",
  "bait-and-switch",
  "commanders-strike",
  "commanding-presence",
  "disarming-attack",
  "distracting-strike",
  "evasive-footwork",
  "feinting-attack",
  "goading-attack",
  "lunging-attack",
  "maneuvering-attack",
  "menacing-attack",
  "parry",
  "precision-attack",
  "pushing-attack",
  "rally",
  "riposte",
  "sweeping-attack",
  "tactical-assessment",
  "trip-attack",
] as const;

export type BattleMasterManeuverId = (typeof BATTLE_MASTER_MANEUVER_IDS)[number];
export type BattleMasterSaveAbility = "str" | "dex";

export function battleMasterManeuverCount(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  return 3 + (fighterLevel >= 7 ? 2 : 0) + (fighterLevel >= 10 ? 2 : 0) + (fighterLevel >= 15 ? 2 : 0);
}

export function battleMasterSuperiorityDiceCount(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  return fighterLevel >= 15 ? 6 : fighterLevel >= 7 ? 5 : 4;
}

export function battleMasterSuperiorityDieSides(fighterLevel: number): number {
  if (fighterLevel < 3) return 0;
  return fighterLevel >= 18 ? 12 : fighterLevel >= 10 ? 10 : 8;
}

export function battleMasterSaveDc(
  fighterLevel: number,
  proficiencyBonus: number,
  strengthModifier: number,
  dexterityModifier: number,
  ability: BattleMasterSaveAbility,
): number | null {
  if (fighterLevel < 3) return null;
  return 8 + (ability === "str" ? strengthModifier : dexterityModifier) + proficiencyBonus;
}
