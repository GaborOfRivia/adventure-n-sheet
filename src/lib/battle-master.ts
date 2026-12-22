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

export interface BattleMasterManeuverResourceResolution {
  dieSides: number;
  expendsSuperiorityDie: boolean;
  expendsRelentless: boolean;
}

/** Resolve whether a maneuver uses a normal Superiority Die or the once-per-turn Relentless d8. */
export function resolveBattleMasterManeuverResource(input: {
  fighterLevel: number;
  subclass: string | undefined;
  superiorityDiceAvailable: number;
  relentlessUsedThisTurn: boolean;
  useRelentless: boolean;
  superiorityDieSides: number;
}): BattleMasterManeuverResourceResolution | null {
  if (!Number.isInteger(input.superiorityDieSides) || input.superiorityDieSides < 2) return null;
  if (input.useRelentless) {
    if (!battleMasterRelentlessAvailable(input.fighterLevel, input.subclass, input.relentlessUsedThisTurn)) return null;
    return { dieSides: 8, expendsSuperiorityDie: false, expendsRelentless: true };
  }
  if (input.superiorityDiceAvailable < 1) return null;
  return { dieSides: input.superiorityDieSides, expendsSuperiorityDie: true, expendsRelentless: false };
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


export type BattleMasterAmbushRollType = "stealth-check" | "initiative" | "other";

export interface BattleMasterAmbushResolution {
  /** The Superiority Die result added to the eligible roll. */
  bonus: number;
  /** True when the maneuver can be applied and one die must be expended. */
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Ambush: add one Superiority Die to a Dexterity (Stealth) check
 * or Initiative roll. The maneuver cannot be used while Incapacitated.
 * This function only resolves eligibility and the bonus; the caller owns
 * resource persistence and the actual roll update.
 */
export function resolveBattleMasterAmbush(input: {
  rollType: BattleMasterAmbushRollType;
  maneuverKnown: boolean;
  incapacitated: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterAmbushResolution | null {
  const eligibleRoll = input.rollType === "stealth-check" || input.rollType === "initiative";
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (!eligibleRoll || !input.maneuverKnown || input.incapacitated
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return { bonus: input.superiorityDieResult, expendsSuperiorityDie: true };
}


export interface BattleMasterBaitAndSwitchResolution {
  acBonus: number;
  acBonusRecipient: "self" | "other";
  expendsSuperiorityDie: true;
  movementRequiredFeet: 5;
  provokesOpportunityAttacks: false;
}

/** PHB 2024 Bait and Switch: validates the swap and resolves its AC benefit. */
export function resolveBattleMasterBaitAndSwitch(input: {
  maneuverKnown: boolean;
  fighterLevel: number;
  incapacitated: boolean;
  targetWilling: boolean;
  targetIncapacitated: boolean;
  targetWithinFiveFeet: boolean;
  movementAvailableFeet: number;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
  acBonusRecipient: "self" | "other";
}): BattleMasterBaitAndSwitchResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || input.incapacitated
    || !input.targetWilling || input.targetIncapacitated || !input.targetWithinFiveFeet
    || input.movementAvailableFeet < 5 || input.superiorityDiceAvailable < 1 || !validDie) return null;
  return {
    acBonus: input.superiorityDieResult,
    acBonusRecipient: input.acBonusRecipient,
    expendsSuperiorityDie: true,
    movementRequiredFeet: 5,
    provokesOpportunityAttacks: false,
  };
}


export interface BattleMasterCommandersStrikeResolution {
  companionUsesReaction: true;
  damageBonusOnHit: number;
  expendsSuperiorityDie: true;
  replacesOneAttack: true;
}

/**
 * PHB 2024 Commander's Strike: replace one attack from the Attack action
 * on your turn. A willing companion who can see or hear you can immediately
 * spend a Reaction to make a weapon or Unarmed Strike attack. The die is
 * added to damage only if that attack hits. The caller handles the attack,
 * Reaction state, and Superiority Die persistence.
 */
export function resolveBattleMasterCommandersStrike(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  onOwnTurn: boolean;
  takingAttackAction: boolean;
  attackAvailableToReplace: boolean;
  companionWilling: boolean;
  companionCanSeeOrHear: boolean;
  companionReactionAvailable: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterCommandersStrikeResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.onOwnTurn
    || !input.takingAttackAction || !input.attackAvailableToReplace
    || !input.companionWilling || !input.companionCanSeeOrHear
    || !input.companionReactionAvailable || input.superiorityDiceAvailable < 1
    || !validDie) return null;

  return {
    companionUsesReaction: true,
    damageBonusOnHit: input.superiorityDieResult,
    expendsSuperiorityDie: true,
    replacesOneAttack: true,
  };
}


export type BattleMasterCommandingPresenceCheck = "intimidation" | "performance" | "persuasion";

/** PHB 2024 Commanding Presence: add a Superiority Die to a qualifying Charisma check. */
export function resolveBattleMasterCommandingPresence(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  check: BattleMasterCommandingPresenceCheck;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): { bonus: number; expendsSuperiorityDie: true } | null {
  const validCheck = input.check === "intimidation"
    || input.check === "performance"
    || input.check === "persuasion";
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !validCheck
    || input.superiorityDiceAvailable < 1 || !validDie) return null;
  return { bonus: input.superiorityDieResult, expendsSuperiorityDie: true };
}


export interface BattleMasterDisarmingAttackResolution {
  damageBonus: number;
  targetMustMakeStrengthSave: true;
  droppedObjectLandsInTargetSpace: true;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Disarming Attack: after hitting with an attack roll, expend
 * a Superiority Die, add it to damage, and force a Strength save. On a
 * failed save, the chosen held object is dropped in the target's space.
 * The caller resolves the save and applies the dropped-object state.
 */
export function resolveBattleMasterDisarmingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackRollHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterDisarmingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackRollHit
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    damageBonus: input.superiorityDieResult,
    targetMustMakeStrengthSave: true,
    droppedObjectLandsInTargetSpace: true,
    expendsSuperiorityDie: true,
  };
}


export interface BattleMasterDistractingStrikeResolution {
  damageBonus: number;
  grantsAdvantageToNextAttackByAnotherAttacker: true;
  advantageExpiresAt: "start-of-your-next-turn";
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Distracting Strike: after hitting with an attack roll, expend
 * a Superiority Die, add it to damage, and make the target vulnerable to
 * the next attack roll by another attacker before the start of your next turn.
 * The caller tracks and consumes this one-attack effect.
 */
export function resolveBattleMasterDistractingStrike(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackRollHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterDistractingStrikeResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackRollHit
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    damageBonus: input.superiorityDieResult,
    grantsAdvantageToNextAttackByAnotherAttacker: true,
    advantageExpiresAt: "start-of-your-next-turn",
    expendsSuperiorityDie: true,
  };
}

/** The mark benefits only another attacker, only before expiry, and only once. */
export function battleMasterDistractingStrikeGrantsAdvantage(input: {
  effectActive: boolean;
  attackerIsYou: boolean;
  beforeStartOfYourNextTurn: boolean;
}): boolean {
  return input.effectActive && !input.attackerIsYou && input.beforeStartOfYourNextTurn;
}


export interface BattleMasterEvasiveFootworkResolution {
  acBonus: number;
  expendsSuperiorityDie: true;
  takesDisengageAction: true;
  acBonusExpiresAt: "start-of-your-next-turn";
}

/**
 * PHB 2024 Evasive Footwork: use a Bonus Action and expend a Superiority
 * Die to Disengage; add the die result to AC until the start of your next turn.
 */
export function resolveBattleMasterEvasiveFootwork(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  bonusActionAvailable: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterEvasiveFootworkResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.bonusActionAvailable
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    acBonus: input.superiorityDieResult,
    expendsSuperiorityDie: true,
    takesDisengageAction: true,
    acBonusExpiresAt: "start-of-your-next-turn",
  };
}


export interface BattleMasterFeintingAttackResolution {
  attackAdvantage: true;
  damageBonusIfHit: number;
  expendsSuperiorityDie: true;
  targetId: string;
  expires: "end-of-current-turn";
}

/**
 * PHB 2024 Feinting Attack: as a Bonus Action, expend a Superiority Die
 * and choose a creature within 5 feet. Gain Advantage on the next attack
 * roll against that target this turn; add the die to damage if it hits.
 */
export function resolveBattleMasterFeintingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  bonusActionAvailable: boolean;
  targetId: string;
  targetWithinFiveFeet: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterFeintingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.bonusActionAvailable
    || !input.targetId || !input.targetWithinFiveFeet
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    attackAdvantage: true,
    damageBonusIfHit: input.superiorityDieResult,
    expendsSuperiorityDie: true,
    targetId: input.targetId,
    expires: "end-of-current-turn",
  };
}

/** The benefit applies to the next attack against the selected target only. */
export function battleMasterFeintingAttackApplies(input: {
  effectActive: boolean;
  alreadyConsumed: boolean;
  attackTargetId: string;
  feintedTargetId: string;
  beforeEndOfCurrentTurn: boolean;
}): boolean {
  return input.effectActive && !input.alreadyConsumed
    && input.attackTargetId === input.feintedTargetId
    && input.beforeEndOfCurrentTurn;
}


export interface BattleMasterGoadingAttackResolution {
  damageBonus: number;
  wisdomSaveRequired: true;
  wisdomSaveDc: number;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Goading Attack: when an attack roll hits, expend a Superiority
 * Die, add it to the attack's damage, and require the target to make a
 * Wisdom saving throw. On a failed save, the target has Disadvantage on
 * attack rolls against creatures other than the Battle Master until the
 * end of the Battle Master's next turn.
 */
export function resolveBattleMasterGoadingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackRollHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
  maneuverSaveDc: number;
}): BattleMasterGoadingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackRollHit
    || input.superiorityDiceAvailable < 1 || !validDie
    || !Number.isFinite(input.maneuverSaveDc) || input.maneuverSaveDc < 1) return null;

  return {
    damageBonus: input.superiorityDieResult,
    wisdomSaveRequired: true,
    wisdomSaveDc: input.maneuverSaveDc,
    expendsSuperiorityDie: true,
  };
}

/** Failed Wisdom save imposes Disadvantage only against targets other than the Battle Master. */
export function battleMasterGoadingAttackAppliesDisadvantage(input: {
  effectActive: boolean;
  wisdomSaveFailed: boolean;
  attackerTargetId: string;
  battleMasterId: string;
  beforeEndOfBattleMastersNextTurn: boolean;
}): boolean {
  return input.effectActive && input.wisdomSaveFailed
    && input.attackerTargetId !== input.battleMasterId
    && input.beforeEndOfBattleMastersNextTurn;
}


export interface BattleMasterLungingActivation {
  superiorityDieResult: number;
  expendsSuperiorityDie: true;
  takesBonusActionDash: true;
}

/** Activate Dash independently of any later qualifying attack. */
export function activateBattleMasterLungingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  bonusActionAvailable: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterLungingActivation | null {
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.bonusActionAvailable
    || input.superiorityDiceAvailable < 1 || !Number.isInteger(input.superiorityDieResult)
    || input.superiorityDieResult < 1 || input.superiorityDieResult > input.superiorityDieSides) return null;
  return { superiorityDieResult: input.superiorityDieResult, expendsSuperiorityDie: true, takesBonusActionDash: true };
}

/** Resolve the later benefit without spending another die or Bonus Action. */
export function battleMasterLungingDamageBonus(input: {
  activation: BattleMasterLungingActivation | null;
  beforeEndOfCurrentTurn: boolean;
  alreadyConsumed: boolean;
  attackIsPartOfAttackAction: boolean;
  attackIsMelee: boolean;
  attackHit: boolean;
  movedAtLeastFiveFeetStraightImmediatelyBeforeHit: boolean;
}): number {
  return input.activation && input.beforeEndOfCurrentTurn && !input.alreadyConsumed
    && input.attackIsPartOfAttackAction && input.attackIsMelee && input.attackHit
    && input.movedAtLeastFiveFeetStraightImmediatelyBeforeHit
    ? input.activation.superiorityDieResult : 0;
}

export interface BattleMasterLungingAttackResolution {
  damageBonus: number;
  expendsSuperiorityDie: true;
  takesBonusActionDash: true;
}

/**
 * PHB 2024 Lunging Attack: as a Bonus Action, expend a Superiority Die
 * and take the Dash action. If you move at least 5 feet in a straight
 * line immediately before hitting with a melee attack as part of the
 * Attack action on this turn, add the die to that attack's damage.
 */
export function resolveBattleMasterLungingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  bonusActionAvailable: boolean;
  attackIsPartOfAttackAction: boolean;
  attackIsMelee: boolean;
  attackHit: boolean;
  movedAtLeastFiveFeetStraightImmediatelyBeforeHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterLungingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.bonusActionAvailable
    || !input.attackIsPartOfAttackAction || !input.attackIsMelee || !input.attackHit
    || !input.movedAtLeastFiveFeetStraightImmediatelyBeforeHit
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    damageBonus: input.superiorityDieResult,
    expendsSuperiorityDie: true,
    takesBonusActionDash: true,
  };
}


export interface BattleMasterManeuveringAttackResolution {
  damageBonus: number;
  allyUsesReaction: true;
  allyMovementMaxFeet: number;
  doesNotProvokeOpportunityAttacksFromTarget: true;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Maneuvering Attack: after hitting with an attack, expend a
 * Superiority Die and add it to damage. Choose a willing ally who can see
 * or hear you; that ally can use its Reaction to move up to half its Speed
 * without provoking Opportunity Attacks from the target.
 * The caller tracks the Reaction, movement, and resource expenditure.
 */
export function resolveBattleMasterManeuveringAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackHit: boolean;
  allyWilling: boolean;
  allyCanSeeOrHear: boolean;
  allyReactionAvailable: boolean;
  allySpeedFeet: number;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterManeuveringAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackHit
    || !input.allyWilling || !input.allyCanSeeOrHear || !input.allyReactionAvailable
    || !Number.isFinite(input.allySpeedFeet) || input.allySpeedFeet < 0
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  return {
    damageBonus: input.superiorityDieResult,
    allyUsesReaction: true,
    allyMovementMaxFeet: input.allySpeedFeet / 2,
    doesNotProvokeOpportunityAttacksFromTarget: true,
    expendsSuperiorityDie: true,
  };
}


export interface BattleMasterMenacingAttackResolution {
  damageBonus: number;
  wisdomSaveRequired: true;
  wisdomSaveDc: number;
  expendsSuperiorityDie: true;
  frightenedOnFailedSave: true;
  frightenedExpiresAt: "end-of-your-next-turn";
}

/**
 * PHB 2024 Menacing Attack: when an attack roll hits, expend a Superiority
 * Die, add it to damage, and require a Wisdom saving throw. On a failed save,
 * the target has the Frightened condition until the end of your next turn.
 */
export function resolveBattleMasterMenacingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackRollHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
  maneuverSaveDc: number;
}): BattleMasterMenacingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackRollHit
    || input.superiorityDiceAvailable < 1 || !validDie
    || !Number.isFinite(input.maneuverSaveDc) || input.maneuverSaveDc < 1) return null;

  return {
    damageBonus: input.superiorityDieResult,
    wisdomSaveRequired: true,
    wisdomSaveDc: input.maneuverSaveDc,
    expendsSuperiorityDie: true,
    frightenedOnFailedSave: true,
    frightenedExpiresAt: "end-of-your-next-turn",
  };
}

/** Applies the maneuver's Frightened condition only after a failed save and before expiry. */
export function battleMasterMenacingAttackAppliesFrightened(input: {
  effectActive: boolean;
  wisdomSaveFailed: boolean;
  beforeEndOfYourNextTurn: boolean;
}): boolean {
  return input.effectActive && input.wisdomSaveFailed && input.beforeEndOfYourNextTurn;
}


export interface BattleMasterParryResolution {
  /** Damage prevented, capped at the incoming damage and never below zero. */
  damageReduction: number;
  /** Damage remaining after Parry. */
  damageAfterReduction: number;
  expendsSuperiorityDie: true;
  usesReaction: true;
}

/**
 * PHB 2024 Parry: when another creature damages you with a melee attack
 * roll, use your Reaction and expend a Superiority Die to reduce the
 * damage by the die result plus your Strength or Dexterity modifier.
 * The caller persists the Reaction and Superiority Die expenditure.
 */
export function resolveBattleMasterParry(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  damageFromAnotherCreature: boolean;
  damageFromMeleeAttackRoll: boolean;
  reactionAvailable: boolean;
  ability: "str" | "dex";
  strengthModifier: number;
  dexterityModifier: number;
  incomingDamage: number;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterParryResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  const abilityModifier = input.ability === "str"
    ? input.strengthModifier
    : input.dexterityModifier;
  if (input.fighterLevel < 3 || !input.maneuverKnown
    || !input.damageFromAnotherCreature || !input.damageFromMeleeAttackRoll
    || !input.reactionAvailable || input.superiorityDiceAvailable < 1
    || !Number.isFinite(abilityModifier) || !Number.isFinite(input.incomingDamage)
    || input.incomingDamage < 0 || !validDie) return null;

  const damageReduction = Math.min(
    input.incomingDamage,
    Math.max(0, input.superiorityDieResult + abilityModifier),
  );
  return {
    damageReduction,
    damageAfterReduction: input.incomingDamage - damageReduction,
    expendsSuperiorityDie: true,
    usesReaction: true,
  };
}


export interface BattleMasterPrecisionAttackResolution {
  superiorityDieBonus: number;
  adjustedAttackTotal: number;
  attackHits: boolean;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Precision Attack: after a miss with an attack roll, expend
 * a Superiority Die, roll it, and add the result to the attack roll.
 * A natural 1 remains an automatic miss. The caller applies the adjusted
 * total to the attack result and persists the Superiority Die expenditure.
 */
export function resolveBattleMasterPrecisionAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackRollTotal: number;
  targetArmorClass: number;
  naturalD20Result: number;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterPrecisionAttackResolution | null {
  const validD20 = Number.isInteger(input.naturalD20Result)
    && input.naturalD20Result >= 1 && input.naturalD20Result <= 20;
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  const wasMiss = input.naturalD20Result === 1
    || input.attackRollTotal < input.targetArmorClass;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !validD20
    || !Number.isFinite(input.attackRollTotal)
    || !Number.isFinite(input.targetArmorClass) || !wasMiss
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  const adjustedAttackTotal = input.attackRollTotal + input.superiorityDieResult;
  return {
    superiorityDieBonus: input.superiorityDieResult,
    adjustedAttackTotal,
    attackHits: input.naturalD20Result !== 1 && adjustedAttackTotal >= input.targetArmorClass,
    expendsSuperiorityDie: true,
  };
}


/** Precision Attack uses a DM-confirmed miss, without knowing enemy AC. */
export function resolveBattleMasterPlayerPrecisionAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  playerConfirmedMiss: boolean;
  attackRollTotal: number;
  naturalD20Result: number;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): { superiorityDieBonus: number; adjustedAttackTotal: number; expendsSuperiorityDie: true } | null {
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.playerConfirmedMiss
    || !Number.isFinite(input.attackRollTotal)
    || !Number.isInteger(input.naturalD20Result) || input.naturalD20Result < 1 || input.naturalD20Result >= 20
    || input.superiorityDiceAvailable < 1
    || !Number.isInteger(input.superiorityDieResult) || input.superiorityDieResult < 1
    || input.superiorityDieResult > input.superiorityDieSides) return null;
  return { superiorityDieBonus: input.superiorityDieResult,
    adjustedAttackTotal: input.attackRollTotal + input.superiorityDieResult,
    expendsSuperiorityDie: true };
}

export type BattleMasterPushingAttackTargetSize =
  | "tiny" | "small" | "medium" | "large" | "huge" | "gargantuan";

export interface BattleMasterPushingAttackResolution {
  damageBonus: number;
  strengthSaveRequired: boolean;
  strengthSaveDc: number;
  canBePushed: boolean;
  pushDistanceMaxFeet: 15;
  pushDirection: "directly-away-from-you";
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Pushing Attack: on a hit with a weapon or Unarmed Strike,
 * expend a Superiority Die and add it to damage. A Large or smaller
 * target must succeed on a Strength save or be pushed up to 15 feet
 * directly away. The caller resolves the save and movement.
 */
export function resolveBattleMasterPushingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackHit: boolean;
  attackType: "weapon" | "unarmed-strike" | "other";
  targetSize: BattleMasterPushingAttackTargetSize;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
  maneuverSaveDc: number;
}): BattleMasterPushingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  const validSize = ["tiny", "small", "medium", "large", "huge", "gargantuan"]
    .includes(input.targetSize);
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackHit
    || (input.attackType !== "weapon" && input.attackType !== "unarmed-strike")
    || !validSize || input.superiorityDiceAvailable < 1 || !validDie
    || !Number.isFinite(input.maneuverSaveDc) || input.maneuverSaveDc < 1) return null;

  const canBePushed = ["tiny", "small", "medium", "large"].includes(input.targetSize);
  return {
    damageBonus: input.superiorityDieResult,
    strengthSaveRequired: canBePushed,
    strengthSaveDc: input.maneuverSaveDc,
    canBePushed,
    pushDistanceMaxFeet: 15,
    pushDirection: "directly-away-from-you",
    expendsSuperiorityDie: true,
  };
}


export interface BattleMasterRallyResolution {
  temporaryHitPoints: number;
  rangeFeet: 30;
  usesBonusAction: true;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Rally: as a Bonus Action, choose an ally within 30 feet
 * who can see or hear you. The ally gains Temporary Hit Points equal
 * to the Superiority Die roll + half your Fighter level (rounded down).
 * The caller handles target selection, visibility/hearing, and applying
 * the Temporary Hit Points under the game's normal rules.
 */
export function resolveBattleMasterRally(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  bonusActionAvailable: boolean;
  allyWithinRange: boolean;
  allyCanSeeOrHear: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterRallyResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown
    || !input.bonusActionAvailable || !input.allyWithinRange
    || !input.allyCanSeeOrHear || input.superiorityDiceAvailable < 1
    || !validDie) return null;

  return {
    temporaryHitPoints: input.superiorityDieResult + Math.floor(input.fighterLevel / 2),
    rangeFeet: BATTLE_MASTER_RALLY_RANGE_FEET,
    usesBonusAction: true,
    expendsSuperiorityDie: true,
  };
}


export interface BattleMasterRiposteResolution {
  damageBonus: number;
  usesReaction: true;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Riposte: when a creature misses you with a melee attack roll,
 * use your Reaction to make a melee weapon or Unarmed Strike attack.
 * On a hit, add the Superiority Die to the attack's damage.
 * The caller resolves the attack roll and applies the damage.
 */
export function resolveBattleMasterRiposte(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  triggeringAttackWasMelee: boolean;
  triggeringAttackMissed: boolean;
  reactionAvailable: boolean;
  riposteAttackType: "melee-weapon" | "unarmed-strike" | "other";
  riposteAttackHit: boolean;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterRiposteResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown
    || !input.triggeringAttackWasMelee || !input.triggeringAttackMissed
    || !input.reactionAvailable
    || (input.riposteAttackType !== "melee-weapon" && input.riposteAttackType !== "unarmed-strike")
    || input.superiorityDiceAvailable < 1
    || !validDie) return null;

  return {
    damageBonus: input.riposteAttackHit ? input.superiorityDieResult : 0,
    usesReaction: true,
    expendsSuperiorityDie: true,
  };
}


/** Player confirms the incoming miss; no target AC is required. */
export function activateBattleMasterRiposte(input: Omit<Parameters<typeof resolveBattleMasterRiposte>[0], "riposteAttackHit">): { damageDieResult: number; usesReaction: true; expendsSuperiorityDie: true } | null {
  const activation = resolveBattleMasterRiposte({ ...input, riposteAttackHit: false });
  return activation ? { damageDieResult: input.superiorityDieResult, usesReaction: true, expendsSuperiorityDie: true } : null;
}

/** The player confirms the counterattack result after the DM adjudicates it. */
export function battleMasterRiposteDamageBonus(input: {
  activation: ReturnType<typeof activateBattleMasterRiposte>;
  playerConfirmedHit: boolean;
  alreadyConsumed: boolean;
}): number {
  return input.activation && input.playerConfirmedHit && !input.alreadyConsumed
    ? input.activation.damageDieResult : 0;
}

export interface BattleMasterSweepingAttackResolution {
  secondaryTargetHit: boolean;
  secondaryTargetDamage: number;
  damageType: string;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Sweeping Attack: after hitting with a melee weapon attack
 * or Unarmed Strike, expend a Superiority Die and choose another
 * creature within 5 feet of the original target and within your reach.
 * If the original attack roll would hit that creature, it takes damage
 * equal to the die roll, of the original attack's damage type.
 */
export function resolveBattleMasterSweepingAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  originalAttackHit: boolean;
  attackType: "melee-weapon" | "unarmed-strike" | "other";
  secondCreatureWithinFiveFeetOfOriginalTarget: boolean;
  secondCreatureWithinReach: boolean;
  originalAttackRollTotal: number;
  secondCreatureArmorClass: number;
  originalDamageType: string;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): BattleMasterSweepingAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.originalAttackHit
    || (input.attackType !== "melee-weapon" && input.attackType !== "unarmed-strike")
    || !input.secondCreatureWithinFiveFeetOfOriginalTarget
    || !input.secondCreatureWithinReach
    || !Number.isFinite(input.originalAttackRollTotal)
    || !Number.isFinite(input.secondCreatureArmorClass)
    || typeof input.originalDamageType !== "string" || !input.originalDamageType.trim()
    || input.superiorityDiceAvailable < 1 || !validDie) return null;

  const secondaryTargetHit = input.originalAttackRollTotal >= input.secondCreatureArmorClass;
  return {
    secondaryTargetHit,
    secondaryTargetDamage: secondaryTargetHit ? input.superiorityDieResult : 0,
    damageType: input.originalDamageType,
    expendsSuperiorityDie: true,
  };
}

export type BattleMasterTacticalAssessmentCheck = "history" | "investigation" | "insight";

/**
 * PHB 2024 Tactical Assessment: add one Superiority Die to an Intelligence
 * (History or Investigation) check or a Wisdom (Insight) check.
 * The caller applies the bonus and persists the expended die.
 */
export function resolveBattleMasterTacticalAssessment(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  check: BattleMasterTacticalAssessmentCheck;
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
}): { bonus: number; expendsSuperiorityDie: true } | null {
  const validCheck = input.check === "history"
    || input.check === "investigation"
    || input.check === "insight";
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !validCheck
    || input.superiorityDiceAvailable < 1 || !validDie) return null;
  return { bonus: input.superiorityDieResult, expendsSuperiorityDie: true };
}

export interface BattleMasterTripAttackResolution {
  damageBonus: number;
  strengthSaveRequired: boolean;
  strengthSaveDc: number;
  targetCanBeKnockedProne: boolean;
  expendsSuperiorityDie: true;
}

/**
 * PHB 2024 Trip Attack: on a hit with a weapon or Unarmed Strike,
 * add the Superiority Die to damage. A Large or smaller target makes
 * a Strength save; on a failure it has the Prone condition.
 * The caller resolves the save and applies the condition.
 */
export function resolveBattleMasterTripAttack(input: {
  fighterLevel: number;
  maneuverKnown: boolean;
  attackHit: boolean;
  attackType: "weapon" | "unarmed-strike" | "other";
  targetSize: "tiny" | "small" | "medium" | "large" | "huge" | "gargantuan";
  superiorityDiceAvailable: number;
  superiorityDieResult: number;
  superiorityDieSides: number;
  maneuverSaveDc: number;
}): BattleMasterTripAttackResolution | null {
  const validDie = Number.isInteger(input.superiorityDieResult)
    && input.superiorityDieResult >= 1
    && input.superiorityDieResult <= input.superiorityDieSides;
  if (input.fighterLevel < 3 || !input.maneuverKnown || !input.attackHit
    || (input.attackType !== "weapon" && input.attackType !== "unarmed-strike")
    || input.superiorityDiceAvailable < 1 || !validDie
    || !Number.isFinite(input.maneuverSaveDc) || input.maneuverSaveDc < 1) return null;

  const targetCanBeKnockedProne = input.targetSize === "tiny"
    || input.targetSize === "small" || input.targetSize === "medium"
    || input.targetSize === "large";
  return {
    damageBonus: input.superiorityDieResult,
    strengthSaveRequired: targetCanBeKnockedProne,
    strengthSaveDc: input.maneuverSaveDc,
    targetCanBeKnockedProne,
    expendsSuperiorityDie: true,
  };
}

/** Trip Attack knocks the target Prone only after a failed Strength save. */
export function battleMasterTripAttackKnocksProne(input: {
  targetCanBeKnockedProne: boolean;
  strengthSaveFailed: boolean;
}): boolean {
  return input.targetCanBeKnockedProne && input.strengthSaveFailed;
}

