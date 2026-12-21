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

export type BattleMasterManeuverActivation =
  | "attack-hit"
  | "attack-miss"
  | "attack-action"
  | "bonus-action"
  | "reaction-damage"
  | "reaction-miss"
  | "ability-check"
  | "initiative"
  | "movement";

export interface BattleMasterManeuverRule {
  id: BattleMasterManeuverId;
  activation: BattleMasterManeuverActivation;
  alsoActivation?: BattleMasterManeuverActivation;
  usesSuperiorityDie: true;
  requiresAttackRoll?: boolean;
  requiresWeaponOrUnarmedStrike?: boolean;
  saveAbility?: "str" | "wis";
}

/** PHB 2024 maneuver trigger/action reference used by the character sheet. */
export const BATTLE_MASTER_MANEUVER_RULES: readonly BattleMasterManeuverRule[] = [
  { id: "ambush", activation: "ability-check", alsoActivation: "initiative", usesSuperiorityDie: true },
  { id: "bait-and-switch", activation: "movement", usesSuperiorityDie: true },
  { id: "commanders-strike", activation: "attack-action", usesSuperiorityDie: true },
  { id: "commanding-presence", activation: "ability-check", usesSuperiorityDie: true },
  { id: "disarming-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, saveAbility: "str" },
  { id: "distracting-strike", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true },
  { id: "evasive-footwork", activation: "bonus-action", usesSuperiorityDie: true },
  { id: "feinting-attack", activation: "bonus-action", usesSuperiorityDie: true },
  { id: "goading-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, saveAbility: "wis" },
  { id: "lunging-attack", activation: "bonus-action", usesSuperiorityDie: true, requiresWeaponOrUnarmedStrike: true },
  { id: "maneuvering-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true },
  { id: "menacing-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, saveAbility: "wis" },
  { id: "parry", activation: "reaction-damage", usesSuperiorityDie: true },
  { id: "precision-attack", activation: "attack-miss", usesSuperiorityDie: true, requiresAttackRoll: true },
  { id: "pushing-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, requiresWeaponOrUnarmedStrike: true, saveAbility: "str" },
  { id: "rally", activation: "bonus-action", usesSuperiorityDie: true },
  { id: "riposte", activation: "reaction-miss", usesSuperiorityDie: true, requiresWeaponOrUnarmedStrike: true },
  { id: "sweeping-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, requiresWeaponOrUnarmedStrike: true },
  { id: "tactical-assessment", activation: "ability-check", usesSuperiorityDie: true },
  { id: "trip-attack", activation: "attack-hit", usesSuperiorityDie: true, requiresAttackRoll: true, requiresWeaponOrUnarmedStrike: true, saveAbility: "str" },
] as const;

export interface BattleMasterUseState {
  fighterLevel: number;
  subclass: string | undefined;
  knownManeuvers: readonly string[];
  superiorityDiceAvailable: number;
  relentlessUsedThisTurn: boolean;
  usedAttackIdsThisTurn?: readonly string[];
}

export interface BattleMasterUseRequest {
  maneuverId: BattleMasterManeuverId;
  activation: BattleMasterManeuverActivation;
  isIncapacitated?: boolean;
  attackId?: string;
  attackAlreadyUsedManeuver?: boolean;
  weaponOrUnarmedStrike?: boolean;
}

/** A maneuver can be used only if known, triggered correctly, and paid for by a die or Relentless. */
export function battleMasterCanUseManeuver(
  state: BattleMasterUseState,
  request: BattleMasterUseRequest,
): boolean {
  if (state.fighterLevel < 3 || state.subclass !== "battle-master") return false;
  if (!state.knownManeuvers.includes(request.maneuverId)) return false;
  if (request.isIncapacitated) return false;
  const rule = BATTLE_MASTER_MANEUVER_RULES.find((item) => item.id === request.maneuverId);
  if (!rule || (rule.activation !== request.activation && rule.alsoActivation !== request.activation)) return false;
  if (rule.requiresWeaponOrUnarmedStrike && !request.weaponOrUnarmedStrike) return false;
  if (request.attackAlreadyUsedManeuver) return false;
  if (request.attackId && !battleMasterCanApplyManeuverToAttack(state.usedAttackIdsThisTurn ?? [], request.attackId)) return false;
  const hasDie = state.superiorityDiceAvailable > 0;
  const canUseRelentless = state.fighterLevel >= 15 && !state.relentlessUsedThisTurn;
  return hasDie || canUseRelentless;
}

/** Relentless substitutes a d8 for a Superiority Die once per turn from Fighter level 15. */
export function battleMasterManeuverPayment(
  fighterLevel: number,
  subclass: string | undefined,
  superiorityDiceAvailable: number,
  relentlessUsedThisTurn: boolean,
  chooseRelentless: boolean,
): "superiority-die" | "relentless-d8" | null {
  if (fighterLevel < 3 || subclass !== "battle-master") return null;
  if (chooseRelentless) {
    return fighterLevel >= 15 && !relentlessUsedThisTurn ? "relentless-d8" : null;
  }
  return superiorityDiceAvailable > 0 ? "superiority-die" : null;
}

export function battleMasterRallyTemporaryHitPoints(
  superiorityDieRoll: number,
  fighterLevel: number,
): number {
  if (!Number.isInteger(superiorityDieRoll) || superiorityDieRoll < 1 || fighterLevel < 3) return 0;
  return superiorityDieRoll + Math.floor(fighterLevel / 2);
}

export function battleMasterParryDamageReduction(
  superiorityDieRoll: number,
  abilityModifier: number,
): number {
  if (!Number.isInteger(superiorityDieRoll) || superiorityDieRoll < 1) return 0;
  return Math.max(0, superiorityDieRoll + abilityModifier);
}

export function battleMasterBaitAndSwitchAcBonus(superiorityDieRoll: number): number {
  return Number.isInteger(superiorityDieRoll) && superiorityDieRoll > 0 ? superiorityDieRoll : 0;
}

export function battleMasterCanPushOrTripTarget(targetSize: string): boolean {
  return ["tiny", "small", "medium", "large"].includes(targetSize.toLowerCase());
}

export function battleMasterCanSweepTarget(
  originalAttackWouldHitSecondTarget: boolean,
  secondTargetWithin5Feet: boolean,
  secondTargetWithinReach: boolean,
): boolean {
  return originalAttackWouldHitSecondTarget && secondTargetWithin5Feet && secondTargetWithinReach;
}

export function battleMasterLungingAttackApplies(
  movedStraightFeetImmediatelyBeforeAttack: number,
  isMeleeAttack: boolean,
  partOfAttackAction: boolean,
): boolean {
  return movedStraightFeetImmediatelyBeforeAttack >= 5 && isMeleeAttack && partOfAttackAction;
}

/** A maneuver can be applied only once to a given attack roll. */
export function battleMasterCanApplyManeuverToAttack(
  usedAttackIdsThisTurn: readonly string[],
  attackId: string,
): boolean {
  return attackId.length > 0 && !usedAttackIdsThisTurn.includes(attackId);
}

export function battleMasterCanBaitAndSwitch(
  onOwnTurn: boolean,
  within5Feet: boolean,
  willingCreature: boolean,
  creatureIncapacitated: boolean,
  movementAvailableFeet: number,
): boolean {
  return onOwnTurn && within5Feet && willingCreature && !creatureIncapacitated && movementAvailableFeet >= 5;
}

export function battleMasterCanCommandersStrike(
  takingAttackAction: boolean,
  hasAttackToReplace: boolean,
  companionWilling: boolean,
  companionCanSeeOrHear: boolean,
  companionReactionAvailable: boolean,
): boolean {
  return takingAttackAction && hasAttackToReplace && companionWilling &&
    companionCanSeeOrHear && companionReactionAvailable;
}

export function battleMasterCanUseBonusActionManeuver(
  bonusActionAvailable: boolean,
  targetWithin5Feet = true,
): boolean {
  return bonusActionAvailable && targetWithin5Feet;
}

export function battleMasterCanParry(
  anotherCreatureAttack: boolean,
  meleeAttackRoll: boolean,
  damageTaken: boolean,
  reactionAvailable: boolean,
): boolean {
  return anotherCreatureAttack && meleeAttackRoll && damageTaken && reactionAvailable;
}

export function battleMasterCanRiposte(
  creatureMissedWithMeleeAttack: boolean,
  reactionAvailable: boolean,
): boolean {
  return creatureMissedWithMeleeAttack && reactionAvailable;
}

export function battleMasterCanChooseAllyForManeuver(
  allyWilling: boolean,
  allyCanSeeOrHear: boolean,
): boolean {
  return allyWilling && allyCanSeeOrHear;
}

/** Concise Hungarian summaries, checked against the uploaded 2024 Player's Handbook. */
export const BATTLE_MASTER_MANEUVER_DESCRIPTIONS: Record<BattleMasterManeuverId, string> = {
  ambush: "Ügyesség (Lopakodás) próbához vagy kezdeményezéshez adhatod a Fölénykockát; cselekvőképtelenül nem használható.",
  "bait-and-switch": "Saját körödben, 5 lábon belüli, készséges társaddal helyet cserélhetsz legalább 5 láb mozgásért; a mozgás nem vált ki lehetőség szerinti támadást. A dobott értékig AC-bónuszt kap egyikőtök a következő köröd kezdetéig.",
  "commanders-strike": "A Támadás akció egyik támadását feladva egy látó vagy halló, készséges társad reakcióból fegyverrel vagy fegyvertelen csapással támadhat; találatkor a Fölénykocka hozzáadódik a sebzéshez.",
  "commanding-presence": "Karizma (Megfélemlítés, Előadás vagy Meggyőzés) próbához adhatod a Fölénykockát.",
  "disarming-attack": "Találatkor a Fölénykocka hozzáadódik a sebzéshez; a célpont Erő mentődobást tesz, sikertelenség esetén elejt egy általad választott tárgyat.",
  "distracting-strike": "Találatkor a Fölénykocka hozzáadódik a sebzéshez; a célpont elleni következő támadás egy másik támadótól előnnyel történik, ha a következő köröd kezdete előtt jön.",
  "evasive-footwork": "Bónuszakcióként Disengage-et hajtasz végre, és a dobott Fölénykocka értékével növeled az AC-det a következő köröd kezdetéig.",
  "feinting-attack": "Bónuszakcióként egy 5 lábon belüli célpont ellen előnyt kapsz a következő támadásodra ebben a körben; találatkor a Fölénykocka hozzáadódik a sebzéshez.",
  "goading-attack": "Találatkor a Fölénykocka hozzáadódik a sebzéshez; a célpont Bölcsesség mentődobást tesz, sikertelenség esetén hátránya van a másokra irányuló támadásokra a következő köröd végéig.",
  "lunging-attack": "Bónuszakcióként Fölénykockát költesz és Dash akciót hajtasz végre; ha a körödben legalább 5 lábat haladsz egyenes vonalban közvetlenül egy közelharci támadás előtt, a kocka hozzáadódik a sebzéshez.",
  "maneuvering-attack": "Találatkor a Fölénykocka hozzáadódik a sebzéshez; egy látó vagy halló, készséges társad reakcióból legfeljebb fél sebességgel mozoghat anélkül, hogy a célpont lehetőség szerinti támadást kapna.",
  "menacing-attack": "Találatkor a Fölénykocka hozzáadódik a sebzéshez; a célpont Bölcsesség mentődobást tesz, sikertelenség esetén a következő köröd végéig Rettegett lesz.",
  parry: "Reakcióként, amikor egy másik lény közelharci támadódobással megsebez, a sebzést a Fölénykocka + Erő vagy Ügyesség módosítóddal csökkented.",
  "precision-attack": "Sikertelen támadódobás után a Fölénykockát a támadódobáshoz adhatod, és ezzel találatot érhetsz el.",
  "pushing-attack": "Fegyverrel vagy fegyvertelen csapással elért találatkor a Fölénykocka hozzáadódik a sebzéshez; Nagy vagy kisebb célpont Erő mentődobást tesz, sikertelenség esetén legfeljebb 15 lábbal hátralököd.",
  rally: "Bónuszakcióként egy látó vagy halló társad ideiglenes ÉP-t kap: a Fölénykocka dobása + a Harcos-szinted fele, lefelé kerekítve.",
  riposte: "Reakcióként, amikor egy lény közelharci támadódobással elhibáz, fegyverrel vagy fegyvertelen csapással visszatámadhatsz; találatkor a Fölénykocka hozzáadódik a sebzéshez.",
  "sweeping-attack": "Közelharci fegyverrel vagy fegyvertelen csapással elért találatkor egy másik, az eredeti célponttól 5 lábon belüli és az eléréseden belüli lényt is megcélozhatsz; ha az eredeti dobás eltalálná, a Fölénykocka értékének megfelelő, azonos típusú sebzést kap.",
  "tactical-assessment": "Intelligencia (Történelem vagy Nyomozás) vagy Bölcsesség (Belátás) próbához adhatod a Fölénykockát.",
  "trip-attack": "Fegyverrel vagy fegyvertelen csapással elért találatkor a Fölénykocka hozzáadódik a sebzéshez; Nagy vagy kisebb célpont Erő mentődobást tesz, sikertelenség esetén Földre kerül.",
};

/** One known maneuver may be replaced each time the Battle Master learns two more. */
export function battleMasterAvailableManeuverReplacementLevel(
  fighterLevel: number,
  replacementLevelsUsed: readonly number[] = [],
): 7 | 10 | 15 | null {
  return ([7, 10, 15] as const).find((level) =>
    fighterLevel >= level && !replacementLevelsUsed.includes(level),
  ) ?? null;
}

