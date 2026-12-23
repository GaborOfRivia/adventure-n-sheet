export function monkMartialArtsDieSides(level: number): 6 | 8 | 10 | 12 {
  return level >= 17 ? 12 : level >= 11 ? 10 : level >= 5 ? 8 : 6;
}
export function monkFocusPoints(level: number): number { return level < 2 ? 0 : Math.min(20, Math.trunc(level)); }
export function monkFocusSaveDC(proficiencyBonus: number, wisdomModifier: number): number { return 8 + proficiencyBonus + wisdomModifier; }
export function monkUnarmoredMovementBonus(level: number, wearingArmor: boolean, usingShield: boolean): number {
  if (wearingArmor || usingShield || level < 2) return 0;
  return level >= 18 ? 30 : level >= 14 ? 25 : level >= 10 ? 20 : level >= 6 ? 15 : 10;
}
export function monkFlurryStrikeCount(level: number): 2 | 3 { return level >= 10 ? 3 : 2; }
export function monkSlowFallReduction(level: number): number { return Math.max(0, Math.trunc(level)) * 5; }
export function monkDeflectReductionFormula(level: number, dexterityModifier: number): string {
  const sign = dexterityModifier < 0 ? "-" : "+";
  return `1d10${sign}${Math.abs(dexterityModifier)}+${Math.max(0, Math.trunc(level))}`;
}
export function monkDeflectRedirectFormula(level: number, dexterityModifier: number): string {
  const sign = dexterityModifier < 0 ? "-" : "+";
  return `2d${monkMartialArtsDieSides(level)}${sign}${Math.abs(dexterityModifier)}`;
}
export function monkPatientDefenseTempHpFormula(level: number, cost: number): string | null {
  return level >= 10 && cost === 1 ? `2d${monkMartialArtsDieSides(level)}` : null;
}

export function monkResolveFocusBonusAction(remaining: number, cost: number, bonusUsed: boolean, incapacitated: boolean, currentTempHp: number, rolledTempHp: number | null, requiresRoll: boolean) {
  if (remaining < cost || bonusUsed || incapacitated || (requiresRoll && rolledTempHp === null)) return null;
  return { remaining: remaining - cost, bonusAction: true as const, tempHp: Math.max(currentTempHp, rolledTempHp ?? 0) };
}

export function monkStepOfWindEffects(level: number, cost: 0 | 1) {
  return {
    dash: true,
    disengage: cost === 1,
    doubleJumpDistance: cost === 1,
    carryWillingCreature: level >= 10 && cost === 1,
    maxCarriedCreatureSize: level >= 10 && cost === 1 ? "Large" as const : null,
    carriedCreatureMustBeWithinFeet: level >= 10 && cost === 1 ? 5 : null,
  };
}

/** Uncanny Metabolism may be used on an initiative roll once per Long Rest. */
export function monkUncannyMetabolismFormula(level: number): string | null {
  return level >= 2 ? `1d${monkMartialArtsDieSides(level)}+${Math.trunc(level)}` : null;
}

export function monkResolveUncannyMetabolism(
  level: number,
  usesRemaining: number,
  focusRemaining: number,
  focusMaximum: number,
  hitPoints: number,
  hitPointsMaximum: number,
  healingRollTotal: number | null,
) {
  if (level < 2 || usesRemaining < 1 || healingRollTotal === null || !Number.isFinite(healingRollTotal)) return null;
  return {
    usesRemaining: usesRemaining - 1,
    focusRemaining: Math.max(0, focusMaximum),
    hitPoints: Math.min(hitPointsMaximum, Math.max(0, hitPoints) + Math.max(0, healingRollTotal)),
    focusRestored: Math.max(0, focusMaximum - focusRemaining),
  };
}

/** Offer Uncanny Metabolism only after an initiative roll, without spending it. */
export function monkCanOfferUncannyMetabolism(level: number, usesRemaining: number, initiativeRolled: boolean): boolean {
  return level >= 2 && usesRemaining > 0 && initiativeRolled;
}

/** Valid reduction result from the level-three Deflect Attacks reaction. */
export function monkResolveDeflectAttacks(
  level: number,
  reactionAvailable: boolean,
  incapacitated: boolean,
  damageTypeEligible: boolean,
  incomingDamage: number,
  reductionRolled: number | null,
) {
  if (level < 3 || !reactionAvailable || incapacitated || !damageTypeEligible || reductionRolled === null || !Number.isFinite(reductionRolled) || !Number.isFinite(incomingDamage) || incomingDamage < 0) return null;
  const reducedBy = Math.min(incomingDamage, Math.max(0, reductionRolled));
  return { damageTaken: incomingDamage - reducedBy, damagePrevented: reducedBy, canRedirect: incomingDamage > 0 && reducedBy === incomingDamage };
}

/** Decide the damage of a Deflect Attacks redirect after the target's save. */
export function monkDeflectRedirectDamage(rolledDamage: number, savingThrowSucceeded: boolean): number {
  if (!Number.isFinite(rolledDamage) || rolledDamage < 0) return 0;
  return savingThrowSucceeded ? 0 : Math.trunc(rolledDamage);
}

/** A Deflect Attacks redirection target must be visible and in the original attack's permitted range. */
export function monkCanRedirectDeflectedAttack(
  attackKind: "melee" | "ranged" | null,
  distanceFeet: number,
  visible: boolean,
  behindTotalCover: boolean,
): boolean {
  if (!attackKind || !visible || !Number.isFinite(distanceFeet) || distanceFeet < 0) return false;
  if (attackKind === "melee") return distanceFeet <= 5;
  return distanceFeet <= 60 && !behindTotalCover;
}

/** Slow Fall is a Reaction; its reduction is five times the Monk level. */
export function monkResolveSlowFall(
  level: number,
  incomingFallDamage: number,
  reactionAvailable: boolean,
  incapacitated: boolean,
) {
  if (level < 4 || !reactionAvailable || incapacitated || !Number.isSafeInteger(incomingFallDamage) || incomingFallDamage < 0) return null;
  const prevented = Math.min(incomingFallDamage, monkSlowFallReduction(level));
  return { damagePrevented: prevented, damageTaken: incomingFallDamage - prevented };
}

/** Stunning Strike: one Focus Point after a confirmed eligible hit, at most once in a turn. */
export function monkResolveStunningStrike(
  level: number, focusRemaining: number, alreadyUsedThisTurn: boolean,
  confirmedHit: boolean, eligibleMonkWeaponOrUnarmedStrike: boolean,
): { focusRemaining: number; usedThisTurn: true } | null {
  if (level < 5 || focusRemaining < 1 || alreadyUsedThisTurn || !confirmedHit || !eligibleMonkWeaponOrUnarmedStrike) return null;
  return { focusRemaining: focusRemaining - 1, usedThisTurn: true };
}

export function monkStunningStrikeOutcome(saveSucceeded: boolean): {
  stunned: boolean; speedHalved: boolean; nextAttackAdvantage: boolean;
} {
  return saveSucceeded
    ? { stunned: false, speedHalved: true, nextAttackAdvantage: true }
    : { stunned: true, speedHalved: false, nextAttackAdvantage: false };
}

/** Evasion affects only effects which normally offer a Dexterity save for half damage. */
export function monkResolveEvasion(
  level: number, incomingDamage: number, savingThrowSucceeded: boolean,
  incapacitated: boolean, halfOnSuccessfulSave: boolean,
): { damageTaken: number; damagePrevented: number; evasionApplied: boolean } | null {
  if (!Number.isSafeInteger(incomingDamage) || incomingDamage < 0) return null;
  const evasionApplied = level >= 7 && !incapacitated && halfOnSuccessfulSave;
  const damageTaken = evasionApplied
    ? savingThrowSucceeded ? 0 : Math.floor(incomingDamage / 2)
    : halfOnSuccessfulSave && savingThrowSucceeded ? Math.floor(incomingDamage / 2) : incomingDamage;
  return { damageTaken, damagePrevented: incomingDamage - damageTaken, evasionApplied };
}

export function monkSelfRestorationOptions<T extends string>(level: number, conditions: readonly T[]): T[] {
  return level >= 10 ? [...new Set(conditions.filter(condition => condition === "charmed" || condition === "frightened" || condition === "poisoned"))] : [];
}

export function monkResolveSelfRestoration<T extends string>(level: number, conditions: readonly T[], selected: T, atEndOfTurn: boolean): T[] | null {
  if (!atEndOfTurn || !monkSelfRestorationOptions(level, conditions).includes(selected)) return null;
  return conditions.filter(condition => condition !== selected);
}

export function monkDeflectDamageTypeEligible(level: number, damageType: string): boolean {
  return level >= 3 && (level >= 13 || ["bludgeoning", "piercing", "slashing"].includes(damageType));
}

/** Superior Defense starts on the Monk's turn and lasts up to ten rounds. */
export function monkResolveSuperiorDefense(level: number, focusRemaining: number, atTurnStart: boolean, incapacitated: boolean) {
  if (level < 18 || focusRemaining < 3 || !atTurnStart || incapacitated) return null;
  return { focusRemaining: focusRemaining - 3, roundsRemaining: 10 };
}

export function monkSuperiorDefenseResists(roundsRemaining: number, incapacitated: boolean, damageType: string): boolean {
  return roundsRemaining > 0 && !incapacitated && damageType !== "force";
}

/** Shared roll for the Warrior of Mercy's healing and harm features. */
export function monkMercyHandFormula(level: number, wisdomModifier: number): string | null {
  if (level < 3) return null;
  return `1d${monkMartialArtsDieSides(level)}${wisdomModifier < 0 ? "-" : "+"}${Math.abs(wisdomModifier)}`;
}

export function monkMercyHealingCost(level: number, replacesFlurryStrike: boolean): number | null {
  return level < 3 ? null : replacesFlurryStrike ? 0 : 1;
}


/** Number of Flurry attacks that may instead become free Hand of Healing uses. */
export function monkMercyFlurryHealingSlots(level: number): number {
  return level < 3 ? 0 : level >= 11 ? 3 : 1;
}

/** Flurry of Healing and Harm removes the additional Focus cost of Hand of Harm at level 11. */
export function monkMercyHarmFocusCost(level: number, fromFlurry: boolean): number | null {
  return level < 3 ? null : level >= 11 && fromFlurry ? 0 : 1;
}


/** 2024 PHB: revive a creature dead for at most 24 hours, for 5 Focus and a Magic action. */
export function monkUltimateMercyFormula(level: number, wisdomModifier: number): string | null {
  if (level < 17 || !Number.isInteger(wisdomModifier)) return null;
  return `4d10${wisdomModifier < 0 ? "-" : "+"}${Math.abs(wisdomModifier)}`;
}

export function monkCanUseUltimateMercy(
  level: number, focusRemaining: number, usedSinceLongRest: boolean,
  actionUsed: boolean, incapacitated: boolean, hoursSinceDeath: number,
): boolean {
  return level >= 17 && focusRemaining >= 5 && !usedSinceLongRest && !actionUsed && !incapacitated &&
    Number.isFinite(hoursSinceDeath) && hoursSinceDeath >= 0 && hoursSinceDeath <= 24;
}


/** Resolve one free Flurry healing substitution, never exceeding the active sequence. */
export function monkMercyConsumeFlurryHealing(remaining: number): number | null {
  return Number.isSafeInteger(remaining) && remaining > 0 && remaining <= 3 ? remaining - 1 : null;
}

/** All Mercy free-harm checks share the active Flurry window, not any Bonus Action. */
export function monkMercyHarmCostDuringTurn(level: number, confirmedFlurryHit: boolean, flurryActive: boolean): number | null {
  return monkMercyHarmFocusCost(level, confirmedFlurryHit && flurryActive);
}


/** Shadow Arts can cast Darkness once Monk reaches level 3. */
export function monkShadowArtsDarknessCost(level: number): number | null {
  return level >= 3 ? 1 : null;
}

/** Shadow Arts: Darkvision is 60 feet, or extends existing Darkvision by 60 feet. */
export function monkShadowArtsDarkvisionRange(level: number, originalFeet: number): number | null {
  if (level < 3 || !Number.isFinite(originalFeet) || originalFeet < 0) return null;
  return originalFeet > 0 ? originalFeet + 60 : 60;
}

/** Move the Darkness area at the beginning of a turn, up to 60 feet away. */
export function monkShadowCanMoveDarkness(level: number, spellActive: boolean, atTurnStart: boolean, distanceFeet: number): boolean {
  return level >= 3 && spellActive && atTurnStart && Number.isFinite(distanceFeet) && distanceFeet >= 0 && distanceFeet <= 60;
}


/** Shadow Step is a Bonus Action with no Focus cost at level 6. */
export function monkShadowStepAllowed(level: number, bonusActionSpent: boolean, incapacitated: boolean, startInShadow: boolean, destinationInShadow: boolean, distanceFeet: number, canSeeDestination: boolean, destinationUnoccupied: boolean, improved: boolean, focusRemaining: number): boolean {
  if (level < 6 || bonusActionSpent || incapacitated || !canSeeDestination || !destinationUnoccupied || !Number.isFinite(distanceFeet) || distanceFeet < 0 || distanceFeet > 60) return false;
  if (improved) return level >= 11 && focusRemaining >= 1;
  return startInShadow && destinationInShadow;
}

/** Radius in feet converted to a diameter of map pixels. */
export function monkShadowSphereDiameterPixels(radiusFeet: number, gridDpi: number, scaleFeet: number): number | null {
  if (![radiusFeet,gridDpi,scaleFeet].every(Number.isFinite) || radiusFeet<=0 || gridDpi<=0 || scaleFeet<=0) return null;
  return 2*radiusFeet*gridDpi/scaleFeet;
}

/** Shadow Arts can relocate its sphere only at turn start, once. */
export function monkShadowCanRelocate(level: number, concentrating: boolean, atTurnStart: boolean, alreadyMoved: boolean, distanceFeet: number) {
  return !alreadyMoved && monkShadowCanMoveDarkness(level,concentrating,atTurnStart,distanceFeet);
}


/**
 * Shadow Arts grants sight through the caster's own Darkness only.
 * A marker on another scene, an expired concentration effect, or a marker
 * belonging to another character must never grant this exception.
 */
export function monkShadowSeesOwnDarkness(
  monkLevel: number,
  isShadowWarrior: boolean,
  darknessActive: boolean,
  concentrationSpellId: string | null | undefined,
  activeSceneId: string | null | undefined,
  markerSceneId: string | null | undefined,
  markerId: string | null | undefined,
  markerOwnerId: string | null | undefined,
  characterOwnerId: string | null | undefined,
): boolean {
  return monkLevel >= 3 && isShadowWarrior && darknessActive &&
    concentrationSpellId === "darkness" &&
    typeof markerId === "string" && markerId.length > 0 &&
    typeof activeSceneId === "string" && activeSceneId.length > 0 &&
    activeSceneId === markerSceneId &&
    typeof characterOwnerId === "string" && characterOwnerId.length > 0 &&
    markerOwnerId === characterOwnerId;
}

/** A linked token is optional for Shadow Arts; map visual effects are not. */
export function monkShadowDarknessCastMode(
  level: number,
  isShadowWarrior: boolean,
  focusRemaining: number,
  actionSpent: boolean,
  incapacitated: boolean,
  darknessActive: boolean,
  markerPendingCleanup: boolean,
  tokenLinkedOnCurrentScene: boolean,
): "unavailable" | "rules-only" | "map" {
  if (level < 3 || !isShadowWarrior || focusRemaining < 1 ||
      actionSpent || incapacitated || darknessActive || markerPendingCleanup) return "unavailable";
  return tokenLinkedOnCurrentScene ? "map" : "rules-only";
}
