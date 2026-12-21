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

export const BATTLE_MASTER_MANEUVER_OPTIONS = [
  ["ambush", "Rajtaütés", "Ambush"],
  ["bait-and-switch", "Helycsere", "Bait and Switch"],
  ["commanders-strike", "Parancsnoki csapás", "Commander's Strike"],
  ["commanding-presence", "Parancsoló jelenlét", "Commanding Presence"],
  ["disarming-attack", "Lefegyverző támadás", "Disarming Attack"],
  ["distracting-strike", "Figyelemelterelő csapás", "Distracting Strike"],
  ["evasive-footwork", "Kitérő lábmunka", "Evasive Footwork"],
  ["feinting-attack", "Cseles támadás", "Feinting Attack"],
  ["goading-attack", "Provokáló támadás", "Goading Attack"],
  ["lunging-attack", "Kitörő támadás", "Lunging Attack"],
  ["maneuvering-attack", "Helyezkedő csapás", "Maneuvering Attack"],
  ["menacing-attack", "Fenyegető támadás", "Menacing Attack"],
  ["parry", "Hárítás", "Parry"],
  ["precision-attack", "Pontos támadás", "Precision Attack"],
  ["pushing-attack", "Lökő támadás", "Pushing Attack"],
  ["rally", "Bátorítás", "Rally"],
  ["riposte", "Visszavágás", "Riposte"],
  ["sweeping-attack", "Kaszáló támadás", "Sweeping Attack"],
  ["tactical-assessment", "Taktikai értékelés", "Tactical Assessment"],
  ["trip-attack", "Buktató támadás", "Trip Attack"],
] as const;

export type BattleMasterManeuverId = (typeof BATTLE_MASTER_MANEUVER_IDS)[number];
export type BattleMasterSaveAbility = "str" | "dex";

/** PHB 2024 text supplied by the user: Rally targets an ally within 30 feet. */
export const BATTLE_MASTER_RALLY_RANGE_FEET = 30;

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

export function battleMasterRelentlessAvailable(
  fighterLevel: number,
  subclass: string | undefined,
  usedThisTurn: boolean,
): boolean {
  return fighterLevel >= 15 && subclass === "battle-master" && !usedThisTurn;
}

export function battleMasterRelentlessDieSides(
  fighterLevel: number,
  subclass: string | undefined,
  usedThisTurn: boolean,
): number | null {
  return battleMasterRelentlessAvailable(fighterLevel, subclass, usedThisTurn) ? 8 : null;
}


/** Know Your Enemy is available from Battle Master Fighter level 7. */
export function battleMasterKnowYourEnemyAvailable(
  fighterLevel: number,
  subclass: string | undefined,
  usedSinceLongRest: boolean,
  superiorityDiceAvailable: number,
): boolean {
  if (fighterLevel < 7 || subclass !== "battle-master") return false;
  return !usedSinceLongRest || superiorityDiceAvailable > 0;
}

/** The first use after a Long Rest is free; later uses expend one Superiority Die. */
export function battleMasterKnowYourEnemyRequiresSuperiorityDie(
  usedSinceLongRest: boolean,
): boolean {
  return usedSinceLongRest;
}

/** PHB 2024: the target must be visible and within 30 feet. */
export function battleMasterKnowYourEnemyTargetEligible(
  fighterLevel: number,
  subclass: string | undefined,
  targetVisible: boolean,
  distanceFeet: number,
): boolean {
  return fighterLevel >= 7 && subclass === "battle-master" && targetVisible && distanceFeet >= 0 && distanceFeet <= 30;
}
