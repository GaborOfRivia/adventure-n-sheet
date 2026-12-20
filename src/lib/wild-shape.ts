import type { WildShapeForm } from "@/lib/character";

export function replaceKnownWildShapeForm(
  knownForms: WildShapeForm[],
  replaceFormId: string,
  replacement: WildShapeForm,
  changedSinceLongRest: boolean,
  replacementAvailable: boolean,
): { forms: WildShapeForm[]; changedSinceLongRest: true } | null {
  if (!replaceFormId || changedSinceLongRest || !replacementAvailable) return null;
  if (!knownForms.some((form) => form.id === replaceFormId)) return null;
  return {
    forms: knownForms.map((form) => form.id === replaceFormId ? { ...replacement, id: replaceFormId } : form),
    changedSinceLongRest: true,
  };
}

export interface WildShapeLimits {
  knownForms: number;
  maximumChallengeRating: number;
  canFly: boolean;
}

export function druidWildShapeLimits(
  druidLevel: number,
  circleOfTheMoon = false,
): WildShapeLimits {
  const level = Math.max(0, Math.min(20, Math.floor(druidLevel)));
  return {
    knownForms: level >= 8 ? 8 : level >= 4 ? 6 : level >= 2 ? 4 : 0,
    maximumChallengeRating: circleOfTheMoon
      ? Math.floor(level / 3)
      : level >= 8 ? 1 : level >= 4 ? 0.5 : level >= 2 ? 0.25 : 0,
    canFly: level >= 8,
  };
}

export function parseChallengeRating(value: string): number | null {
  const normalized = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(normalized)) {
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const fraction = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!fraction) return null;
  const numerator = Number(fraction[1]);
  const denominator = Number(fraction[2]);
  return denominator > 0 ? numerator / denominator : null;
}

export function validateWildShapeForm(
  form: Pick<WildShapeForm, "creatureType" | "challengeRating" | "speeds">,
  limits: WildShapeLimits,
): string | null {
  if (form.creatureType.trim().toLowerCase() !== "beast") {
    return "Alakváltáshoz csak Bestia típusú forma választható.";
  }
  const challengeRating = parseChallengeRating(form.challengeRating);
  if (challengeRating === null) return "A kihívási érték formátuma érvénytelen.";
  if (challengeRating > limits.maximumChallengeRating) {
    return `A jelenlegi szinten legfeljebb ${limits.maximumChallengeRating} FP értékű forma választható.`;
  }
  if (!limits.canFly && (form.speeds.fly ?? 0) > 0) {
    return "Repülési sebességű forma csak a druida 8. szintjétől választható.";
  }
  return null;
}

/** Wild Shape lasts half the Druid level in hours, rounded down, with a one-hour minimum. */
export function wildShapeDurationSeconds(druidLevel: number): number {
  return Math.max(1, Math.floor(Math.max(1, Math.min(20, druidLevel)) / 2)) * 3600;
}

/** Advance elapsed in-world time without allowing the remaining duration to go negative. */
export function advanceWildShapeDuration(remainingSeconds: number, elapsedSeconds: number): number {
  return Math.max(0, Math.floor(remainingSeconds) - Math.max(0, Math.floor(elapsedSeconds)));
}

/** A standard eight-hour Long Rest advances an active Wild Shape without ending it early. */
export function wildShapeAfterLongRest(
  activeFormId: string | undefined,
  remainingSeconds: number | undefined,
  restDurationSeconds = 8 * 60 * 60,
): { activeWildShapeFormId: string | undefined; wildShapeRemainingSeconds: number | undefined } {
  if (!activeFormId || remainingSeconds === undefined) {
    return { activeWildShapeFormId: undefined, wildShapeRemainingSeconds: undefined };
  }
  const remaining = advanceWildShapeDuration(remainingSeconds, restDurationSeconds);
  return remaining > 0
    ? { activeWildShapeFormId: activeFormId, wildShapeRemainingSeconds: remaining }
    : { activeWildShapeFormId: undefined, wildShapeRemainingSeconds: undefined };
}

/** Parse one Beast attack per line: name | attack bonus | reach | range | damage | damage type | extra effect. */
export function parseWildShapeAttacks(input: string) {
  return input.split("\n").map((line, index) => {
    const [name, bonus, reach, range, damage, damageType, effect] = line.split("|").map((part) => part.trim());
    if (!name || !damage) return null;
    const parsedBonus = Number(bonus);
    if (!Number.isInteger(parsedBonus) || parsedBonus < -20 || parsedBonus > 30) return null;
    return { id: `beast-attack-${index + 1}`, name: name.slice(0, 100), attackBonus: parsedBonus, ...(reach ? { reach: reach.slice(0, 40) } : {}), ...(range ? { range: range.slice(0, 60) } : {}), damage: damage.slice(0, 80), damageType: (damageType ?? "").slice(0, 40), ...(effect ? { effect: effect.slice(0, 500) } : {}) };
  }).filter((attack): attack is NonNullable<typeof attack> => attack !== null).slice(0, 20);
}


export function canSummonWildCompanion(
  familiarActive: boolean,
  actionAlreadyUsed: boolean,
  paymentAvailable: boolean,
): boolean {
  return !familiarActive && !actionAlreadyUsed && paymentAvailable;
}


export function canWildResurgenceRestoreShape(
  wildShapeUses: number,
  spellSlotUses: number,
  usedThisTurn: boolean,
): boolean {
  return wildShapeUses <= 0 && spellSlotUses > 0 && !usedThisTurn;
}

export function canWildResurgenceRestoreSpellSlot(
  wildShapeUses: number,
  spellSlotUses: number,
  spellSlotMaximum: number,
  usedSinceLongRest: boolean,
): boolean {
  return wildShapeUses > 0 && spellSlotUses < spellSlotMaximum && !usedSinceLongRest;
}


export function druidPrimalStrikeDamageDice(druidLevel: number): "1d8" | "2d8" {
  return druidLevel >= 15 ? "2d8" : "1d8";
}

export function canUseDruidPrimalStrike(
  choice: "potent-spellcasting" | "primal-strike" | undefined,
  usedThisTurn: boolean,
): boolean {
  return choice === "primal-strike" && !usedThisTurn;
}


export function archdruidNatureMagicianSlotLevel(usesToConvert: number): number | null {
  if (!Number.isInteger(usesToConvert) || usesToConvert < 1 || usesToConvert > 4) return null;
  return usesToConvert * 2;
}

export function canUseArchdruidNatureMagician(
  wildShapeUses: number,
  spellSlotUses: number,
  spellSlotMaximum: number,
  usedSinceLongRest: boolean,
  usesToConvert: number,
): boolean {
  return archdruidNatureMagicianSlotLevel(usesToConvert) !== null &&
    wildShapeUses >= usesToConvert &&
    spellSlotUses < spellSlotMaximum &&
    !usedSinceLongRest;
}


export function canArchdruidEvergreenWildShape(druidLevel: number, wildShapeUses: number): boolean {
  return druidLevel >= 20 && wildShapeUses <= 0;
}


export function moonlightStepMaximumUses(wisdomModifier: number): number {
  return Math.max(1, Math.trunc(wisdomModifier));
}

export function canUseMoonlightStep(remainingUses: number, bonusActionAlreadyUsed: boolean): boolean {
  return remainingUses > 0 && !bonusActionAlreadyUsed;
}

export function canRestoreMoonlightStepUse(
  remainingUses: number,
  maximumUses: number,
  spellSlotLevel: number,
  spellSlotUses: number,
): boolean {
  return remainingUses < maximumUses && spellSlotLevel >= 2 && spellSlotUses > 0;
}

export function canUseLunarForm(activeWildShape: boolean, usedThisTurn: boolean): boolean {
  return activeWildShape && !usedThisTurn;
}


export function druidLandsAidDamageDice(druidLevel: number): "2d6" | "3d6" | "4d6" {
  return druidLevel >= 14 ? "4d6" : druidLevel >= 10 ? "3d6" : "2d6";
}

export function druidNatureWardResistance(
  druidLevel: number,
  subclassId: string | undefined,
  landType: string | undefined,
): string | undefined {
  if (druidLevel < 10 || subclassId !== "circle-of-the-land") return undefined;
  const resistanceByLand: Record<string, string> = {
    arid: "fire",
    polar: "cold",
    temperate: "lightning",
    tropical: "poison",
  };
  return landType ? resistanceByLand[landType] : undefined;
}

export function druidNatureWardPoisonedImmunity(druidLevel: number, subclassId: string | undefined): boolean {
  return druidLevel >= 10 && subclassId === "circle-of-the-land";
}


export function druidNaturalRecoveryBudget(druidLevel: number): number {
  return Math.ceil(druidLevel / 2);
}

export function canRecoverDruidNaturalRecoverySlot(
  druidLevel: number, recoveryAvailable: boolean, levelsAlreadyRecovered: number,
  slotLevel: number, slotCurrent: number, slotMaximum: number,
): boolean {
  return druidLevel >= 6 && recoveryAvailable &&
    slotLevel >= 1 && slotLevel <= 5 && slotCurrent < slotMaximum &&
    levelsAlreadyRecovered + slotLevel <= druidNaturalRecoveryBudget(druidLevel);
}


export function canManifestDruidNatureSanctuary(
  druidLevel: number,
  subclassId: string | undefined,
  wildShapeUses: number,
  actionAlreadyUsed: boolean,
): boolean {
  return druidLevel >= 14 && subclassId === "circle-of-the-land" && wildShapeUses > 0 && !actionAlreadyUsed;
}

export function canMoveDruidNatureSanctuary(active: boolean, bonusActionAlreadyUsed: boolean): boolean {
  return active && !bonusActionAlreadyUsed;
}

export function advanceDruidNatureSanctuaryDuration(remainingSeconds: number, elapsedSeconds: number): number {
  return Math.max(0, remainingSeconds - Math.max(0, elapsedSeconds));
}

export function endsDruidNatureSanctuaryOnCondition(condition: string): boolean {
  return ["incapacitated", "paralyzed", "petrified", "stunned", "unconscious"].includes(condition);
}


export function endsDruidNatureSanctuaryOnDeath(deathSaveFailures: number): boolean {
  return deathSaveFailures >= 3;
}


export function druidWrathOfSeaDamageDice(wisdomModifier: number): string {
  return `${Math.max(1, Math.trunc(wisdomModifier))}d6`;
}

export function canManifestDruidWrathOfSea(
  druidLevel: number,
  subclassId: string | undefined,
  wildShapeUses: number,
  bonusActionAlreadyUsed: boolean,
  usesRequired: number,
): boolean {
  return druidLevel >= 3 &&
    subclassId === "circle-of-the-sea" &&
    (usesRequired === 1 || (usesRequired === 2 && druidLevel >= 14)) &&
    wildShapeUses >= usesRequired &&
    !bonusActionAlreadyUsed;
}

export function canUseDruidWrathOfSea(active: boolean, bonusActionAlreadyUsed: boolean): boolean {
  return active && !bonusActionAlreadyUsed;
}

export function advanceDruidWrathOfSeaDuration(remainingSeconds: number, elapsedSeconds: number): number {
  return Math.max(0, remainingSeconds - Math.max(0, elapsedSeconds));
}


export function canManifestDruidStarryForm(
  druidLevel: number,
  subclassId: string | undefined,
  wildShapeUses: number,
  bonusActionAlreadyUsed: boolean,
  wildShapeAlreadyActive: boolean,
): boolean {
  return druidLevel >= 3 && subclassId === "circle-of-the-stars" &&
    wildShapeUses > 0 && !bonusActionAlreadyUsed && !wildShapeAlreadyActive;
}

export function druidStarryArcherDamageFormula(druidLevel: number, wisdomModifier: number): string {
  return `${druidLevel >= 10 ? "2d8" : "1d8"}${wisdomModifier >= 0 ? "+" : ""}${Math.trunc(wisdomModifier)}`;
}

export function druidStarryChaliceHealingFormula(druidLevel: number, wisdomModifier: number): string {
  return `${druidLevel >= 10 ? "2d8" : "1d8"}${wisdomModifier >= 0 ? "+" : ""}${Math.trunc(wisdomModifier)}`;
}

export function starryDragonMinimumD20(naturalRoll: number | undefined): number | undefined {
  return naturalRoll === undefined ? undefined : Math.max(10, naturalRoll);
}

export function isStarryDragonEligibleRoll(kind: string, target: string, isConcentrationSave = false): boolean {
  if (kind === "check" && ["ability-check.int", "ability-check.wis"].includes(target)) return true;
  if (kind === "skill") {
    const skillId = target.startsWith("skill.") ? target.slice(6) : target;
    return ["arcana", "history", "investigation", "nature", "religion", "animal-handling", "insight", "medicine", "perception", "survival"].includes(skillId);
  }
  return kind === "save" && isConcentrationSave && target === "save.con";
}

export function resolveDruidCosmicOmen(d6: number): "weal" | "woe" {
  return d6 % 2 === 0 ? "weal" : "woe";
}

export function druidCosmicOmenMaximumUses(wisdomModifier: number): number {
  return Math.max(1, Math.trunc(wisdomModifier));
}

export function advanceDruidStarryFormDuration(remainingSeconds: number, elapsedSeconds: number): number {
  return Math.max(0, remainingSeconds - Math.max(0, elapsedSeconds));
}


export function isWildShapeFormKnown(
  beastId: string,
  beastName: string,
  knownFormIds: string[],
  knownFormNames: string[],
): boolean {
  const idPrefix = `wild-shape-${beastId}-`;
  const normalizedName = beastName.trim().toLocaleLowerCase();
  return knownFormIds.some((id) => id.startsWith(idPrefix)) ||
    knownFormNames.some((name) => name.trim().toLocaleLowerCase() === normalizedName);
}


export function shouldEndDruidFormsOnZeroHitPoints(currentHitPoints: number): boolean {
  return currentHitPoints <= 0;
}


/** Wild Shape ends when the Druid gains the Incapacitated condition. */
export function shouldEndWildShapeOnCondition(conditions: readonly string[]): boolean {
  return conditions.some((condition) => ["incapacitated", "paralyzed", "petrified", "stunned", "unconscious"].includes(condition));
}
