import {restKit,tier as trapTier} from "./trapper";
import {stormRest,powered as poweredCell} from "./thunderlord";
import {mechRest} from "./mech";
import {heatRest,forgeTricks,carries} from "./forgeknight";
import {gunRest} from "./calibaron";
import {renew as renewBlades} from "./blades";
import {tier as armigerTier,restPlate} from "./armiger";
import {worn,finishForge} from "./forge";
import {guildSpells,isMaester,recharge} from "./guild";
import {overnight,bonus as craftBonus} from "./craftsman";
import {xeno,advanceXeno,training as xenoTraining} from "./xeno";
import {venomLevel} from "./venomsmith";
import {advanceRanch,rancher} from "./oozeRancher";
import {mutagenist,scoreAfter,tickMutation} from "./mutagenist";
import {bomber} from "./madBomber";
import {restBank,bank,dynamoKey} from "./dynamo";
import {tickPet} from "./alchemistStudies";
import {activeDiscoveries} from "./discoveries";
import {classTraining} from "./phbTraining";
import {portentCount} from "./diviner";
import {studies,wizardLimits} from "./wizard";
import {oldLevel} from "./oldOne";
import {fiendLevel} from "./fiend";
import {skyLevel,resilience} from "./celestial";
import {archLevel} from "./archfey";
import {dragonLevel,isElement} from "./dragonMagic";
import rogueTraits from "@/data/rules/rogue-class-2024.json";
import rangerTraits from "@/data/rules/ranger-class-2024.json";
import {beastRest} from "./primalBeast";
import { ABILITY_IDS, SKILLS, type AbilityId } from "./rules";
import type { Attack, Character, ClassLevel, ConditionId, EquipmentEntry, ProfLevel, WildShapeForm } from "./character";
import type { ClassRule, ContentPack, FeatureEffect, RuleFeature, SpellRule } from "@/types/rules";
import { clericDomainSpellIds } from "./cleric-spellbook";
import { druidNatureWardResistance } from "./wild-shape";
import { eldritchKnightSpellSlots } from "./eldritch-knight-spellbook";
import { devoted, DAMAGE_TYPES } from "./character";
import { monkSuperiorDefenseResists, monkShadowArtsDarkvisionRange, monkUnarmoredMovementBonus } from "./monk";

export interface FormulaContext {
  abilities: Record<AbilityId, number>;
  proficiencyBonus: number;
  level: number;
  classLevels: Record<string, number>;
  spellLevel?: number;
}

export function formulaContextFor(
  character: Character,
  derived: DerivedSheet,
  spellLevel = 0,
): FormulaContext {
  const classLevels = normalizeClassLevels(character);
  return {
    abilities: Object.fromEntries(
      ABILITY_IDS.map((id) => [id, derived.abilities[id].score]),
    ) as Record<AbilityId, number>,
    proficiencyBonus: derived.proficiencyBonus,
    level: derived.level,
    classLevels: Object.fromEntries(classLevels.map((item) => [item.classId, item.level])),
    spellLevel,
  };
}

export function canUseCountercharm(
  bardLevel: number,
  reactionAvailable: boolean,
  failedSaveAgainstCharmOrFear: boolean,
): boolean {
  return bardLevel >= 7 && reactionAvailable && failedSaveAgainstCharmOrFear;
}

/** College of Dance AC applies only without armor or a shield. */
export interface EquipmentArmorState {
  armorClass?: number;
  wearingArmor: boolean;
  wearingHeavyArmor: boolean;
  usingShield: boolean;
  shieldBonus: number;
}

/** Derive armor and shield values only from equipped items with explicit armor data. */
export function equipmentArmorState(
  equipment: readonly EquipmentEntry[] | undefined,
  dexterityModifier: number,
): EquipmentArmorState {
  const equipped = (equipment ?? []).filter((item) => item.equipped);
  const armor = equipped.find((item) => item.slot === "armor");
  const shield = equipped.find((item) => item.slot === "shield");
  let armorClass: number | undefined;
  if (armor && Number.isFinite(armor.armorClass)) {
    const base = Number(armor.armorClass);
    const dexterityBonus = armor.armorType === "heavy"
      ? 0
      : armor.armorType === "medium"
        ? Math.min(dexterityModifier, armor.dexterityCap ?? 2)
        : dexterityModifier;
    armorClass = base + dexterityBonus;
  }
  return {
    armorClass,
    wearingArmor: Boolean(armor),
    wearingHeavyArmor: armor?.armorType === "heavy",
    usingShield: Boolean(shield),
    shieldBonus: shield ? Math.max(0, shield.shieldBonus ?? 2) : 0,
  };
}

export function bardDanceUnarmoredArmorClass(
  bardLevel: number,
  subclassId: string | undefined,
  dexterityModifier: number,
  charismaModifier: number,
  wearingArmor: boolean,
  usingShield: boolean,
): number | undefined {
  if (bardLevel < 3 || subclassId !== "college-of-dance" || wearingArmor || usingShield) return undefined;
  return 10 + dexterityModifier + charismaModifier;
}

/** Dance Virtuoso grants advantage only on dancing-related Charisma (Performance) checks. */
export function hasDanceVirtuosoAdvantage(
  bardLevel: number,
  subclassId: string | undefined,
  wearingArmor: boolean,
  usingShield: boolean,
  checkAbility: string,
  skillId: string,
  involvesDancing: boolean,
): boolean {
  return bardLevel >= 3 && subclassId === "college-of-dance" &&
    !wearingArmor && !usingShield &&
    checkAbility === "cha" && skillId === "performance" && involvesDancing;
}

/** All Dazzling Footwork benefits require no armor and no shield. */
export function canUseDanceAgileStrikes(
  bardLevel: number,
  subclassId: string | undefined,
  wearingArmor: boolean,
  usingShield: boolean,
  expendedBardicInspirationAsPartOfAction: boolean,
): boolean {
  return bardLevel >= 3 && subclassId === "college-of-dance" &&
    !wearingArmor && !usingShield && expendedBardicInspirationAsPartOfAction;
}

/** Dance Bard unarmed strike damage replaces normal damage with BI die + Dexterity modifier. */
export function danceUnarmedDamageFormula(
  bardLevel: number,
  dexterityModifier: number,
): string {
  return `${bardicInspirationDieAtLevel(bardLevel)}${dexterityModifier < 0 ? "" : "+"}${dexterityModifier}`;
}

/** Inspiring Movement is available after a visible enemy ends its turn within 5 feet. */
export function canUseInspiringMovement(
  bardLevel: number,
  subclassId: string | undefined,
  enemyVisibleWithin5Feet: boolean,
  reactionAvailable: boolean,
  inspirationAvailable: boolean,
): boolean {
  return bardLevel >= 6 && subclassId === "college-of-dance" &&
    enemyVisibleWithin5Feet && reactionAvailable && inspirationAvailable;
}

/** Tandem Footwork can be chosen when rolling initiative, unless the Bard is incapacitated. */
export function canUseTandemFootwork(
  bardLevel: number,
  subclassId: string | undefined,
  incapacitated: boolean,
  inspirationAvailable: boolean,
): boolean {
  return bardLevel >= 6 && subclassId === "college-of-dance" &&
    !incapacitated && inspirationAvailable;
}

/** Leading Evasion shares Evasion with nearby allies only for the same Dexterity save. */
export function leadingEvasionAppliesToAlly(
  bardLevel: number,
  subclassId: string | undefined,
  incapacitated: boolean,
  sameDexteritySave: boolean,
  allyWithin5Feet: boolean,
): boolean {
  return bardLevel >= 14 && subclassId === "college-of-dance" &&
    !incapacitated && sameDexteritySave && allyWithin5Feet;
}

export function bardicInspirationDieAtLevel(bardLevel: number): "1d6" | "1d8" | "1d10" | "1d12" {
  if (bardLevel >= 15) return "1d12";
  if (bardLevel >= 10) return "1d10";
  if (bardLevel >= 5) return "1d8";
  return "1d6";
}

/** Beguiling Magic triggers only after a Glamour Bard spends a spell slot on a leveled Enchantment or Illusion spell. */
export function canTriggerBeguilingMagic(
  bardLevel: number,
  subclassId: string | undefined,
  spellLevel: number,
  school: string | undefined,
  usedSpellSlot: boolean,
): boolean {
  const normalizedSchool = school?.trim().toLocaleLowerCase("hu");
  return bardLevel >= 3 &&
    subclassId === "college-of-glamour" &&
    spellLevel > 0 &&
    usedSpellSlot &&
    (normalizedSchool === "bűbáj" || normalizedSchool === "illúzió");
}

export function canTriggerUnbreakableMajesty(
  bardLevel: number,
  subclassId: string | undefined,
  active: boolean,
  alreadyTriggeredThisTurn: boolean,
  incapacitated: boolean,
): boolean {
  return bardLevel >= 14 && subclassId === "college-of-glamour" && active && !alreadyTriggeredThisTurn && !incapacitated;
}

/** Cutting Words can alter only a visible creature's damage roll, ability check, or attack roll within 60 feet. */
export function canUseCuttingWords(
  bardLevel: number,
  subclassId: string | undefined,
  targetVisible: boolean,
  targetWithin60Feet: boolean,
  reactionAvailable: boolean,
  inspirationAvailable: boolean,
  rollType: "damage" | "ability-check" | "attack" | "saving-throw",
): boolean {
  return bardLevel >= 3 && subclassId === "college-of-lore" && targetVisible && targetWithin60Feet &&
    reactionAvailable && inspirationAvailable && rollType !== "saving-throw";
}

export function cuttingWordsTotal(originalTotal: number, inspirationRoll: number): number {
  return originalTotal - Math.max(0, Math.trunc(inspirationRoll));
}

/** Battle Magic allows a Valor Bard to make a weapon attack as a Bonus Action after casting an action-time spell. */
export function canUseValorBattleMagic(
  bardLevel: number,
  subclassId: string | undefined,
  spellCastingTime: string | undefined,
): boolean {
  return bardLevel >= 14 && subclassId === "college-of-valor" &&
    spellCastingTime?.trim().toLocaleLowerCase("hu") === "1 akció";
}

/** College of Valor Extra Attack grants two attacks with the Attack action from Bard level 6. */
export function valorExtraAttackCount(bardLevel: number, subclassId: string | undefined): number {
  return bardLevel >= 6 && subclassId === "college-of-valor" ? 2 : 1;
}

/** One Valor Extra Attack can be replaced only by a Bard cantrip with an action casting time. */
export function canReplaceValorAttackWithCantrip(
  bardLevel: number,
  subclassId: string | undefined,
  isCantrip: boolean,
  castingTime: string | undefined,
): boolean {
  return bardLevel >= 6 && subclassId === "college-of-valor" &&
    isCantrip && castingTime?.trim().toLocaleLowerCase("hu") === "1 akció";
}

/** Combat Inspiration is available only to a creature holding this Bard's Bardic Inspiration die. */
export function canUseCombatInspiration(
  bardLevel: number,
  subclassId: string | undefined,
  hasBardicInspirationDieFromThisBard: boolean,
  use: "defense" | "offense",
): boolean {
  return bardLevel >= 3 && subclassId === "college-of-valor" &&
    hasBardicInspirationDieFromThisBard &&
    (use === "defense" || use === "offense");
}

export function combatInspirationBonus(inspirationRoll: number): number {
  return Math.max(0, Math.trunc(inspirationRoll));
}

/** Peerless Skill can turn a failed ability check or attack roll into a success. */
export function canUsePeerlessSkill(
  bardLevel: number,
  subclassId: string | undefined,
  rollType: "check" | "skill" | "initiative" | "attack" | "save" | "damage",
  originalTotal: number,
  targetNumber: number,
  inspirationAvailable: boolean,
): boolean {
  return bardLevel >= 14 && subclassId === "college-of-lore" &&
    (rollType === "check" || rollType === "skill" || rollType === "initiative" || rollType === "attack") &&
    Number.isFinite(originalTotal) && Number.isFinite(targetNumber) &&
    originalTotal < targetNumber && inspirationAvailable;
}

export function peerlessSkillTotal(originalTotal: number, inspirationRoll: number): number {
  return Math.trunc(originalTotal) + Math.max(0, Math.trunc(inspirationRoll));
}

export function spellSaveDC(proficiencyBonus: number, abilityModifier: number): number {
  return 8 + proficiencyBonus + abilityModifier;
}

export function jackOfAllTradesBonus(
  bardLevel: number,
  proficiencyBonus: number,
  skillProficiency: ProfLevel,
): number {
  return bardLevel >= 2 && skillProficiency === 0
    ? Math.floor(proficiencyBonus / 2)
    : 0;
}

/** Superior Inspiration restores expended Bardic Inspiration uses to a minimum of two on initiative. */
export function superiorInspirationUsesAfterInitiative(currentUses: number, bardLevel: number): number {
  const uses = Number.isFinite(currentUses) ? Math.max(0, Math.trunc(currentUses)) : 0;
  return bardLevel >= 18 ? Math.max(uses, 2) : uses;
}

export function indomitableMightTarget(target: string, primalKnowledgeActive: boolean): string {
  if (target === "skill.athletics") return "ability-check.str";
  if (
    primalKnowledgeActive &&
    ["acrobatics", "intimidation", "perception", "stealth", "survival"].some(
      (skillId) => target === `skill.${skillId}`,
    )
  ) {
    return "ability-check.str";
  }
  return target;
}

export function indomitableMightTotal(
  total: number,
  strengthScore: number,
  barbarianLevel: number,
  target: string,
): number {
  const appliesToStrengthRoll = target === "ability-check.str" || target === "save.str";
  return appliesToStrengthRoll && barbarianLevel >= 18 && total < strengthScore
    ? strengthScore
    : total;
}

export function searUndeadDamageFormula(wisdomModifier: number): string {
  return `${Math.max(1, Math.trunc(wisdomModifier))}d8`;
}

export function radianceOfTheDawnDamageFormula(clericLevel: number): string {
  return `2d10+${Math.max(1, Math.trunc(clericLevel))}`;
}

export function improvedWardingFlareTempHpFormula(wisdomModifier: number): string {
  return `2d6${wisdomModifier < 0 ? "" : "+"}${Math.trunc(wisdomModifier)}`;
}

export function canChooseRecklessAttack(firstAttackRollMadeThisTurn: boolean): boolean {
  return !firstAttackRollMadeThisTurn;
}

export function barbarianFrenzyDamageFormula(rageDamageBonus: number): string {
  return `${Math.max(0, Math.trunc(rageDamageBonus))}d6`;
}

export function isWeaponOrUnarmedStrike(attack: Pick<Attack, "weaponId" | "attackType">): boolean {
  return Boolean(attack.weaponId) || attack.attackType === "melee";
}

export function barbarianDivineFuryDamageFormula(barbarianLevel: number): string {
  return `1d6+${Math.max(0, Math.floor(Math.trunc(barbarianLevel) / 2))}`;
}

export function divineStrikeDamageFormula(
  baseFormula: string,
  damageType: "radiant" | "necrotic" = "radiant",
  clericLevel = 7,
): string {
  void damageType;
  return `${baseFormula}+${clericLevel >= 14 ? "2d8" : "1d8"}`;
}

export function lifeDomainHealingFormula(baseFormula: string, slotLevel: number): string {
  return `${baseFormula}+2+${Math.max(1, Math.trunc(slotLevel))}`;
}

export function maximizeHealingFormula(formula: string): string {
  return formula.replace(/(\d*)d(\d+)/gi, (_match, countText: string, sidesText: string) => {
    const count = countText ? Number(countText) : 1;
    const sides = Number(sidesText);
    if (!Number.isSafeInteger(count) || !Number.isSafeInteger(sides) || count < 1 || sides < 2) {
      return _match;
    }
    return String(count * sides);
  });
}

export function blessedHealerBonus(spellLevel: number): number {
  return 2 + Math.max(0, Math.trunc(spellLevel));
}

export function preserveLifeHealingPool(clericLevel: number): number {
  return Math.max(0, Math.trunc(clericLevel)) * 5;
}

export function preserveLifeTargetLimit(currentHp: number, maxHp: number): number {
  if (!Number.isFinite(currentHp) || !Number.isFinite(maxHp) || maxHp <= 0 || currentHp < 0 || currentHp > maxHp || currentHp > maxHp / 2) return 0;
  return Math.max(0, Math.floor(maxHp / 2) - Math.floor(currentHp));
}

export function improvedPotentSpellcastingTempHp(wisdomModifier: number): number {
  return Math.max(0, wisdomModifier * 2);
}

export function potentSpellcastingDamageFormula(baseFormula: string, wisdomModifier: number): string {
  const modifier = Math.trunc(wisdomModifier);
  return modifier === 0 ? baseFormula : `${baseFormula}${modifier > 0 ? "+" : ""}${modifier}`;
}

const CLERIC_CANTRIP_IDS = new Set([
  "guidance", "light", "mending", "resistance", "sacred-flame",
  "spare-the-dying", "thaumaturgy", "toll-the-dead", "word-of-radiance",
]);

export function isClericCantrip(spell: SpellRule): boolean {
  return spell.level === 0 && CLERIC_CANTRIP_IDS.has(spell.id);
}

export function divineSparkDiceAtLevel(clericLevel: number): string {
  if (clericLevel >= 18) return "4d8";
  if (clericLevel >= 13) return "3d8";
  if (clericLevel >= 7) return "2d8";
  return "1d8";
}

export function spellTargetCountAtLevel(
  spell: SpellRule,
  slotLevel: number,
  baseTargetCount: number,
): number {
  const upcast = spell.targetUpcast;
  if (!upcast || slotLevel <= upcast.startsAtLevel) return baseTargetCount;
  return baseTargetCount + (slotLevel - upcast.startsAtLevel) * upcast.additionalTargetsPerLevel;
}

export function spellDamageFormulaAtLevel(spell: SpellRule, slotLevel: number): string | undefined {
  const formula = spell.damageFormula;
  const upcast = spell.upcast;
  if (!formula || !upcast || slotLevel <= upcast.startsAtLevel) return formula;
  const count = slotLevel - upcast.startsAtLevel;
  return [formula, ...Array.from({ length: count }, () => upcast.formulaPerLevel)].join("+");
}

export function scaleCantripDamageFormula(formula: string, characterLevel: number): string {
  const match = formula.trim().match(/^(\d+)d(\d+)$/i);
  if (!match) return formula;
  const baseDice = Number(match[1]);
  const dieSize = match[2];
  const level = Math.max(1, Math.trunc(characterLevel));
  const multiplier = level >= 17 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1;
  return `${baseDice * multiplier}d${dieSize}`;
}

export function tollTheDeadDamageFormula(characterLevel: number, targetMissingHitPoints: boolean): string {
  const level = Math.max(1, Math.trunc(characterLevel));
  const diceCount = level >= 17 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1;
  return `${diceCount}d${targetMissingHitPoints ? 12 : 8}`;
}

export function spellRollOptionFormulaAtLevel(
  option: NonNullable<SpellRule["rollOptions"]>[number],
  slotLevel: number,
): string {
  const upcast = option.upcast;
  if (!upcast || slotLevel <= upcast.startsAtLevel) return option.formula;
  const count = slotLevel - upcast.startsAtLevel;
  return [option.formula, ...Array.from({ length: count }, () => upcast.formulaPerLevel)].join("+");
}

export interface DerivedFeature {
  ownerType: "class" | "subclass" | "species" | "background" | "feat" | "item" | "spell";
  ownerId: string;
  feature: RuleFeature;
  scalingValue?: string;
}

export interface DerivedResource {
  id: string;
  name: string;
  current: number;
  max: number;
  recharge: "short" | "long" | "dawn" | "none";
  shortRestRecovery?: number;
}

export interface DerivedSpellSlot {
  id: string;
  level: number;
  current: number;
  max: number;
  casterType: "spell" | "pact";
  recharge: "short" | "long";
}

export interface DerivedSheet {
  passiveScores: Record<"perception" | "insight" | "investigation", number>;
  level: number;
  proficiencyBonus: number;
  abilities: Record<AbilityId, { score: number; modifier: number }>;
  armorClass: number;
  initiative: number;
  speed: number;
  /** Darkvision in feet, including subclass improvements. */
  paladinBlindsight: number;
  darkvisionFeet: number;
  climbSpeed?: number;
  feyGlamour: number;
  ironMindChoice: boolean;
  rangerBlindsight: number;
  swimSpeed?: number;
  flySpeed?: number;
  canHover?: boolean;
  activeWildShapeForm?: WildShapeForm;
  hitPoints: { current: number; max: number; temporary: number };
  paladinAura: ReturnType<typeof paladinAuraState>;
  savingThrows: Record<AbilityId, { proficiency: ProfLevel; bonus: number }>;
  skills: Record<string, { proficiency: ProfLevel; bonus: number }>;
  otherProficiencies: Record<string, ProfLevel>;
  features: DerivedFeature[];
  resources: DerivedResource[];
  hitDice: Array<{ classId: string; current: number; max: number; die: number }>;
  spellSlots: DerivedSpellSlot[];
  spells: SpellRule[];
  rollAdjustments: Array<{ type: "advantage" | "disadvantage"; on: string; source: string }>;
  attackModifier: number;
  damageModifier: number;
  damageResistances: string[];
}

const INCAPACITATING_CONDITIONS = new Set<ConditionId>([
  "incapacitated",
  "paralyzed",
  "petrified",
  "stunned",
  "unconscious",
]);

export function isMindlessRageImmuneCondition(
  barbarianLevel: number,
  isBerserker: boolean,
  rageActive: boolean,
  condition: ConditionId,
): boolean {
  return barbarianLevel >= 6 && isBerserker && rageActive && (condition === "charmed" || condition === "frightened");
}

export function hasIncapacitatingCondition(conditions: readonly ConditionId[]): boolean {
  return conditions.some((condition) => INCAPACITATING_CONDITIONS.has(condition));
}

export function automaticallyFailsSavingThrow(
  conditions: readonly ConditionId[],
  target: string,
): boolean {
  const ability = target.startsWith("save.") ? target.slice("save.".length) : "";
  return (ability === "str" || ability === "dex") && conditions.some((condition) =>
    condition === "paralyzed" || condition === "petrified" || condition === "unconscious"
  );
}

export function shouldEndBarbarianRage(
  barbarianLevel: number,
  conditions: readonly ConditionId[],
): boolean {
  return barbarianLevel >= 15
    ? conditions.includes("unconscious")
    : hasIncapacitatingCondition(conditions);
}

export interface BarbarianRageTurnState {
  active: boolean;
  extensionDue: boolean;
  extendedThisTurn: boolean;
}

/** Advance Rage duration when the player starts their next turn. */
export function advanceBarbarianRageTurn(
  barbarianLevel: number,
  active: boolean,
  extensionDue: boolean,
  extendedThisTurn: boolean,
): BarbarianRageTurnState {
  if (!active) return { active: false, extensionDue: false, extendedThisTurn: false };
  if (barbarianLevel >= 15) return { active: true, extensionDue: false, extendedThisTurn: false };
  if (!extensionDue) return { active: true, extensionDue: true, extendedThisTurn: false };
  if (!extendedThisTurn) return { active: false, extensionDue: false, extendedThisTurn: false };
  return { active: true, extensionDue: true, extendedThisTurn: false };
}

export const CONDITION_LABELS: Record<ConditionId, string> = {
  deafened: "Süket",
  charmed: "Bűvölt",
  blinded: "Vak",
  frightened: "Megrémült",
  grappled: "Megragadott",
  invisible: "Láthatatlan",
  incapacitated: "Cselekvőképtelen",
  paralyzed: "Bénult",
  petrified: "Megkövült",
  poisoned: "Mérgezett",
  prone: "Földre került",
  restrained: "Lefogott",
  stunned: "Kábult",
  unconscious: "Eszméletlen",
};

const CONDITION_ADJUSTMENTS: Record<
  ConditionId,
  Array<{ type: "advantage" | "disadvantage"; on: string }>
> = {
  deafened: [],
  charmed: [],
  blinded: [
    { type: "disadvantage", on: "attack" },
    { type: "advantage", on: "attack.against" },
  ],
  frightened: [
    { type: "disadvantage", on: "attack" },
    { type: "disadvantage", on: "ability-check" },
  ],
  grappled: [],
  incapacitated: [],
  invisible: [
    { type: "advantage", on: "attack" },
    { type: "disadvantage", on: "attack.against" },
  ],
  paralyzed: [
    { type: "advantage", on: "attack.against" },
    { type: "disadvantage", on: "ability-check" },
  ],
  petrified: [
    { type: "advantage", on: "attack.against" },
    { type: "disadvantage", on: "ability-check" },
  ],
  poisoned: [
    { type: "disadvantage", on: "attack" },
    { type: "disadvantage", on: "ability-check" },
  ],
  prone: [
    { type: "disadvantage", on: "attack" },
    { type: "advantage", on: "attack.against" },
  ],
  restrained: [
    { type: "disadvantage", on: "attack" },
    { type: "advantage", on: "attack.against" },
  ],
  stunned: [
    { type: "advantage", on: "attack.against" },
    { type: "disadvantage", on: "ability-check" },
  ],
  unconscious: [
    { type: "advantage", on: "attack.against" },
    { type: "disadvantage", on: "ability-check" },
  ],
};

const FULL_CASTER_SLOTS: number[][] = [
  [],
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

const PACT_SLOTS: Array<{ count: number; level: number }> = [
  { count: 0, level: 0 },
  { count: 1, level: 1 },
  { count: 2, level: 1 },
  { count: 2, level: 2 },
  { count: 2, level: 2 },
  { count: 2, level: 3 },
  { count: 2, level: 3 },
  { count: 2, level: 4 },
  { count: 2, level: 4 },
  { count: 2, level: 5 },
  { count: 2, level: 5 },
  { count: 3, level: 5 },
  { count: 3, level: 5 },
  { count: 3, level: 5 },
  { count: 3, level: 5 },
  { count: 3, level: 5 },
  { count: 3, level: 5 },
  { count: 4, level: 5 },
  { count: 4, level: 5 },
  { count: 4, level: 5 },
  { count: 4, level: 5 },
];

export function evaluateFormula(formula: string, context: FormulaContext): number {
  const expression = resolveFormula(formula, context);
  const tokens = expression.match(/\d+(?:\.\d+)?|[()+*/-]/g) ?? [];
  if (tokens.join("") !== expression.replace(/\s/g, "")) {
    throw new Error(`Nem értelmezhető képlet: ${formula}`);
  }
  let cursor = 0;
  const peek = () => tokens[cursor];
  const take = () => tokens[cursor++];

  function parsePrimary(): number {
    const token = take();
    if (token === "(") {
      const value = parseSum();
      if (take() !== ")") throw new Error(`Hiányzó zárójel a képletben: ${formula}`);
      return value;
    }
    if (token === "+" || token === "-") {
      const value = parsePrimary();
      return token === "-" ? -value : value;
    }
    const value = Number(token);
    if (!Number.isFinite(value)) throw new Error(`Nem értelmezhető képlet: ${formula}`);
    return value;
  }

  function parseProduct(): number {
    let value = parsePrimary();
    while (peek() === "*" || peek() === "/") {
      const operator = take();
      const right = parsePrimary();
      if (operator === "/" && right === 0) throw new Error("Nullával nem lehet osztani.");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  function parseSum(): number {
    let value = parseProduct();
    while (peek() === "+" || peek() === "-") {
      const operator = take();
      const right = parseProduct();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  if (tokens.length === 0) throw new Error(`Üres képlet: ${formula}`);
  const value = parseSum();
  if (cursor !== tokens.length || !Number.isFinite(value)) {
    throw new Error(`Nem értelmezhető képlet: ${formula}`);
  }
  return value;
}

export function resolveFormula(formula: string, context: FormulaContext): string {
  return formula.replace(
    /@(class\.[a-zA-Z0-9_-]+\.level|[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)?)/g,
    (variable) => String(resolveVariable(variable.slice(1), context)),
  );
}

function resolveVariable(variable: string, context: FormulaContext): number {
  if (variable === "prof") return context.proficiencyBonus;
  if (variable === "level") return context.level;
  if (variable === "spell.level") return context.spellLevel ?? 0;
  const classMatch = /^class\.([a-zA-Z0-9_-]+)\.level$/.exec(variable);
  if (classMatch) return context.classLevels[classMatch[1]!] ?? 0;
  const abilityMatch = /^(str|dex|con|int|wis|cha)\.(mod|score)$/.exec(variable);
  if (abilityMatch) {
    const score = context.abilities[abilityMatch[1] as AbilityId];
    return abilityMatch[2] === "score" ? score : Math.floor((score - 10) / 2);
  }
  throw new Error(`Ismeretlen képletváltozó: @${variable}`);
}

export function deriveSheet(
  character: Character,
  loadedContent: ContentPack | ContentPack[],
): DerivedSheet {
  const packs = Array.isArray(loadedContent) ? loadedContent : [loadedContent];
  const rules = {
    classes: packs.flatMap((pack) => pack.classes),
    subclasses: packs.flatMap((pack) => pack.subclasses),
    species: packs.flatMap((pack) => pack.species),
    backgrounds: packs.flatMap((pack) => pack.backgrounds),
    feats: packs.flatMap((pack) => pack.feats),
    items: packs.flatMap((pack) => pack.items),
    spells: packs.flatMap((pack) => pack.spells),
  };
  const findRule = <T extends { id: string }>(items: T[], id: string, kind: string): T => {
    const found = [...items].reverse().find((item) => item.id === id);
    if (!found) throw new Error(`A betöltött tartalomban nem található ${kind}: ${id}`);
    return found;
  };
  const classLevels = normalizeClassLevels(character);
  const level = classLevels.reduce((sum, item) => sum + item.level, 0);
  if (level < 1 || level > 20) throw new Error("A karakter összszintje 1 és 20 közé essen.");
  const proficiencyBonus = 2 + Math.floor((level - 1) / 4);
  const classLevelMap = Object.fromEntries(classLevels.map((item) => [item.classId, item.level]));
  const barbarianLevel = classLevelMap.barbarian ?? 0;
  const monkLevel = classLevelMap.monk ?? 0;
  const fighterLevel = classLevelMap.fighter ?? 0;
  const bardLevel = classLevelMap.bard ?? 0;
  const classRules: Array<{ classLevel: ClassLevel; rule: ClassRule }> = classLevels.map(
    (item) => ({
      classLevel: item,
      rule: findRule(rules.classes, item.classId, "kaszt"),
    }),
  );
  const species = findRule(rules.species, character.speciesId, "faj");
  const background = findRule(rules.backgrounds, character.backgroundId, "háttér");
  const baseAbilities = deriveAbilities(character, background.abilityOptions);
  const mutLevel=mutagenist(character);
  const blood=mutLevel>=14?character.mutation?.blood:undefined;
  const activeMutagen=mutLevel?character.mutation?.self:undefined;
  if(blood){
    const score=Math.max(baseAbilities[blood].score,Math.min(22,baseAbilities[blood].score+2));
    baseAbilities[blood]={score,modifier:Math.floor((score-10)/2)};
  }
  const baseDarkvision = species.features.reduce((range, feature) => {
    const description = `${feature.name} ${feature.description ?? ""}`;
    if (!/darkvision|sötétlátás|árnylátás/i.test(description)) return range;
    const match = description.match(/(?:darkvision|sötétlátás|árnylátás)[^\d]{0,80}(\d+)\s*(?:feet|foot|ft|láb)/i);
    return match ? Math.max(range, Number(match[1])) : range;
  }, 0);
  const shadowDarkvision = character.subclasses?.monk === "warrior-of-shadow"
    ? monkShadowArtsDarkvisionRange(monkLevel, baseDarkvision)
    : null;
  const gloom=character.subclasses?.ranger==="gloom-stalker"?(classLevelMap.ranger??0):0;
  const timedSelf=(id:string)=>character.activeSpellEffects?.some(e=>e.spellId===id&&e.targetIsSelf&&e.remainingSeconds>0);
  const implants=xeno(character)?character.xeno?.grafts??[]:[];
  const darkvisionFeet = Math.max(implants.includes("eyes")?60:0,(shadowDarkvision ?? baseDarkvision)+(gloom>=3?60:0),timedSelf("darkvision")?150:0);
  const activeWildShapeForm = character.activeWildShapeFormId
    ? character.wildShapeForms?.find((form) => form.id === character.activeWildShapeFormId)
    : undefined;
  const abilities: ReturnType<typeof deriveAbilities> = { ...baseAbilities };
  for (const ability of ["str", "dex", "con"] as const) {
    const score = activeWildShapeForm?.abilityScores?.[ability];
    if (score !== undefined) abilities[ability] = { score, modifier: Math.floor((score - 10) / 2) };
  }
  if(activeMutagen){
    const id=activeMutagen.ability;
    abilities[id]=scoreAfter(abilities[id].score,id===blood);
  }
  const context: FormulaContext = {
    abilities: Object.fromEntries(ABILITY_IDS.map((id) => [id, abilities[id].score])) as Record<
      AbilityId,
      number
    >,
    proficiencyBonus,
    level,
    classLevels: classLevelMap,
    spellLevel: 0,
  };
  const features: DerivedFeature[] = [];
  const addFeatures = (
    ownerType: DerivedFeature["ownerType"],
    ownerId: string,
    ownerFeatures: RuleFeature[],
    ownerLevel: number,
  ) => {
    for (const feature of ownerFeatures) {
      if (feature.level <= ownerLevel) {
        const scalingLevel = feature.scaling
          ? classLevelMap[feature.scaling.classId] ?? 0
          : ownerLevel;
        const scalingValue = feature.scaling
          ? [...feature.scaling.values]
              .filter((step) => step.level <= scalingLevel)
              .sort((a, b) => b.level - a.level)[0]?.value
          : undefined;
        features.push({ ownerType, ownerId, feature, ...(scalingValue ? { scalingValue } : {}) });
      }
    }
  };
  for (const { classLevel, rule } of classRules) {
    addFeatures("class", rule.id, rule.features, classLevel.level);
    const subclassId = character.subclasses?.[classLevel.classId];
    if (subclassId) {
      const subclass = findRule(rules.subclasses, subclassId, "alkaszt");
      if (subclass.classId !== classLevel.classId) {
        throw new Error(`Az alkaszt nem ehhez a kaszthoz tartozik: ${subclassId}`);
      }
      if (classLevel.level < subclass.selectionLevel) {
        throw new Error(
          `Az alkaszt csak ${subclass.selectionLevel}. szinttől választható: ${subclass.name}`,
        );
      }
      addFeatures("subclass", subclass.id, subclass.features, classLevel.level);
    }
  }
  addFeatures("species", species.id, species.features, level);
  addFeatures("background", background.id, background.features, level);
  const craftLevel=classLevelMap.craftsman??0;
  const craftStyle=craftLevel>=2?character.craftStyle:undefined;
  const captainStyle=(classLevelMap.captain??0)>=2?character.captainStyle:undefined;
  const bannerLevel=(id:string)=>character.subclasses?.captain===id?(classLevelMap.captain??0):0;
  const rangerStyle=(classLevelMap.ranger??0)>=2?character.rangerStyle:undefined;
  const paladinStyle=(classLevelMap.paladin??0)>=2 ? character.paladinStyle : undefined;
  for (const featId of new Set([
    ...(background.featId ? [background.featId] : []),
    ...(character.featIds ?? []),
    ...(character.prayers??[]).filter(k=>k.startsWith("lessons:")).map(k=>k.slice(8)).filter(id=>rules.feats.some(f=>f.id===id)),
    ...(character.fighterFightingStyleFeatIds ?? []),
    ...(craftStyle && rules.feats.some(f=>f.id===craftStyle && f.category==="fighting-style") ? [craftStyle] : []),
    ...(captainStyle && rules.feats.some(f=>f.id===captainStyle && f.category==="fighting-style") ? [captainStyle] : []),
    ...(rangerStyle && rules.feats.some(f=>f.id===rangerStyle && f.category==="fighting-style") ? [rangerStyle] : []),
    ...(paladinStyle && rules.feats.some(f=>f.id===paladinStyle && f.category==="fighting-style") ? [paladinStyle] : []),
  ])) {
    const feat = findRule(rules.feats, featId, "képesség");
    addFeatures("feat", feat.id, feat.features, level);
  }
  for (const itemId of character.itemIds ?? []) {
    const item = findRule(rules.items, itemId, "tárgy");
    addFeatures("item", item.id, item.features, level);
  }
  const clericLevel = classLevelMap.cleric ?? 0;
  const spells: SpellRule[] = [];
  const spellIds = new Set<string>();
  const addSpell = (spell: SpellRule) => {
    if (spellIds.has(spell.id)) return;
    spellIds.add(spell.id);
    spells.push(spell);
    addFeatures("spell", spell.id, spell.features, level);
  };
  if (clericLevel >= 3) {
    for (const spellId of clericDomainSpellIds(character)) {
      const spell = rules.spells.find((entry) => entry.id === spellId);
      if (spell) addSpell(spell);
    }
  }
  if (clericLevel >= 1 && character.divineOrder === "thaumaturge" && character.divineOrderCantripId) {
    const extraCantrip = rules.spells.find((spell) => spell.id === character.divineOrderCantripId && spell.level === 0);
    if (extraCantrip) addSpell(extraCantrip);
  }
  for(const spell of forgeTricks(character,rules.spells))addSpell(spell);
  for(const spell of guildSpells(character,rules.spells))addSpell(spell);
  if(paladinStyle==="blessed-warrior"){
    for(const id of (character.blessedCantrips??[]).slice(0,2)){
      const cantrip=rules.spells.find(sp=>sp.id===id && isClericCantrip(sp));
      if(cantrip)addSpell(cantrip);
    }
  }
  for (const spellId of character.spellIds ?? []) {
    addSpell(findRule(rules.spells, spellId, "varázslat"));
  }
  for (let featureIndex = 0; featureIndex < features.length; featureIndex += 1) {
    for (const effect of features[featureIndex]!.feature.effects) {
      if (effect.type === "grantSpell") {
        const granted = rules.spells.find((spell) => spell.id === effect.spellId);
        if (granted) addSpell(granted);
      }
    }
  }

  const skillProficiencies: Record<string, ProfLevel> = { ...character.skills };
  for (const skillId of background.skills) {
    skillProficiencies[skillId] = Math.max(skillProficiencies[skillId] ?? 0, 1) as ProfLevel;
  }
  const barbarianSkillOptions = classRules.find((entry) => entry.rule.id === "barbarian")?.rule.skillOptions;
  const primalKnowledgeSkill = character.barbarianPrimalKnowledgeSkill;
  if (barbarianLevel >= 3 && typeof primalKnowledgeSkill === "string" && Array.isArray(barbarianSkillOptions) && barbarianSkillOptions.includes(primalKnowledgeSkill)) {
    skillProficiencies[primalKnowledgeSkill] = Math.max(skillProficiencies[primalKnowledgeSkill] ?? 0, 1) as ProfLevel;
  }
  const bardLoreBonusSkills = character.subclasses?.bard === "college-of-lore" && bardLevel >= 3
    ? [...new Set((character.bardLoreBonusSkills ?? []).filter((skillId) => typeof skillId === "string" && SKILLS.some((skill) => skill.id === skillId)))].slice(0, 3)
    : [];
  for (const skillId of bardLoreBonusSkills) {
    skillProficiencies[skillId] = Math.max(skillProficiencies[skillId] ?? 0, 1) as ProfLevel;
  }
  const bardExpertiseLimit = bardLevel >= 9 ? 4 : bardLevel >= 2 ? 2 : 0;
  const validSkillIds = new Set(SKILLS.map((skill) => skill.id));
  const bardExpertiseSkills = [...new Set((character.bardExpertiseSkills ?? []).filter(
    (skillId) => typeof skillId === "string" && validSkillIds.has(skillId) && (skillProficiencies[skillId] ?? 0) >= 1,
  ))].slice(0, bardExpertiseLimit);
  for (const skillId of bardExpertiseSkills) {
    skillProficiencies[skillId] = 2;
  }
  const saveProficiencies: Record<AbilityId, ProfLevel> = { ...character.saves };
  const otherProficiencies: Record<string, ProfLevel> = {};
  const modifiers: Record<string, number> = {};
  const setValues: Record<string, number> = {};
  const grantedResources: DerivedResource[] = [];
  const rollAdjustments: DerivedSheet["rollAdjustments"] = [];
  const seaDruidLevel = classLevelMap.druid ?? 0;
  const isCircleOfTheSea = character.subclasses?.druid === "circle-of-the-sea";
  const wrathOfSeaActive = isCircleOfTheSea && seaDruidLevel >= 3 && character.druidWrathOfSeaActive === true;
  const starsDruidLevel = classLevelMap.druid ?? 0;
  const isCircleOfTheStars = character.subclasses?.druid === "circle-of-the-stars";
  const starryFormActive = isCircleOfTheStars && starsDruidLevel >= 3 && character.druidStarryFormActive === true;
  const starryConstellation = character.druidStarryFormConstellation ?? "archer";
  const damageResistances: string[] = [];
  if(rancher(character))damageResistances.push("acid");
  if(bomber(character)>=10&&character.blastShield)damageResistances.push(character.blastShield);
  const wild=character.subclasses?.sorcerer==="wild-magic-sorcery"&&(classLevelMap.sorcerer??0)>=3;
  if(poweredCell(character))damageResistances.push("lightning");
  if(carries(character))damageResistances.push("fire");
  if(wild&&character.wildResist)damageResistances.push(...DAMAGE_TYPES);
  const dragon=dragonLevel(character);
  if(dragon>=6 && isElement(character.dragonElement))damageResistances.push(character.dragonElement);
  const aberrant=character.subclasses?.sorcerer==="aberrant-sorcery"?(classLevelMap.sorcerer??0):0;
  if(oldLevel(character)>=10)damageResistances.push("psychic");
  if(fiendLevel(character)>=10&&character.fiendWard&&character.fiendWard!=="force")damageResistances.push(character.fiendWard);
  if(skyLevel(character)>=6)damageResistances.push("radiant");
  if(aberrant>=6)damageResistances.push("psychic");
  const mutations=aberrant>=14&&character.mutationRounds?character.mutations??[]:[];
  if (fighterLevel >= 10 && character.subclasses?.fighter === "psi-warrior") damageResistances.push("psychic");
  const featureResources: DerivedResource[] = [];
  const landWardResistance = druidNatureWardResistance(
    classLevelMap.druid ?? 0,
    character.subclasses?.druid,
    character.druidLandType,
  );
  if (landWardResistance) damageResistances.push(landWardResistance);
  if (isCircleOfTheSea && seaDruidLevel >= 10 && wrathOfSeaActive) {
    damageResistances.push("cold", "lightning", "thunder");
  }
  if (isCircleOfTheStars && starsDruidLevel >= 14 && starryFormActive) {
    damageResistances.push("bludgeoning", "piercing", "slashing");
  }
  if (activeWildShapeForm?.damageResistances) {
    damageResistances.push(...activeWildShapeForm.damageResistances);
  }

  if (
    character.barbarianZealotRageOfTheGodsActive === true &&
    barbarianLevel >= 14 &&
    character.subclasses?.barbarian === "path-of-the-zealot"
  ) {
    damageResistances.push("necrotic", "psychic", "radiant");
  }

  if (character.barbarianRageActive && barbarianLevel >= 1) {
    rollAdjustments.push(
      { type: "advantage", on: "save.str", source: "Dühöngés" },
      { type: "advantage", on: "ability-check.str", source: "Dühöngés" },
      { type: "advantage", on: "skill.athletics", source: "Dühöngés" },
    );
    damageResistances.push("bludgeoning", "piercing", "slashing");
  }
  if (character.barbarianRageActive && barbarianLevel >= 3 && character.subclasses?.barbarian === "path-of-the-wild-heart") {
    if (character.barbarianWildHeartRageChoice === "bear") {
      damageResistances.push("acid", "cold", "fire", "lightning", "poison", "thunder");
    }
  }
  if (fighterLevel >= 3 && character.subclasses?.fighter === "champion") {
    rollAdjustments.push(
      { type: "advantage", on: "initiative", source: "Kivételes atléta" },
      { type: "advantage", on: "skill.athletics", source: "Kivételes atléta" },
    );
  }

  const isIncapacitated = hasIncapacitatingCondition(character.conditions ?? []);
  if ((barbarianLevel >= 2 || trapTier(character)>=3) && !isIncapacitated) {
    rollAdjustments.push({ type: "advantage", on: "save.dex", source: "Veszélyérzék" });
  }

  if (barbarianLevel >= 2 && character.barbarianRecklessAttackActive) {
    rollAdjustments.push({ type: "advantage", on: "attack.str", source: "Vakmerő támadás" });
  }

  if (barbarianLevel >= 7) {
    rollAdjustments.push({ type: "advantage", on: "initiative", source: "Vad ösztön" });
  }

  if (clericLevel >= 1 && character.divineOrder === "protector") {
    otherProficiencies["Martial weapons"] = 1;
    otherProficiencies["Heavy armor"] = 1;
  }
  if (clericLevel >= 1 && character.divineOrder === "thaumaturge") {
    const wisdomBonus = abilities.wis.modifier;
    modifiers["skill.arcana"] = (modifiers["skill.arcana"] ?? 0) + wisdomBonus;
    modifiers["skill.religion"] = (modifiers["skill.religion"] ?? 0) + wisdomBonus;
  }

  const druidLevel = classLevelMap.druid ?? 0;
  if (druidLevel >= 1 && character.druidPrimalOrder === "warden") {
    otherProficiencies["Martial weapons"] = 1;
    otherProficiencies["Medium armor"] = 1;
  }
  if (druidLevel >= 1 && character.druidPrimalOrder === "magician") {
    const wisdomBonus = Math.max(1, abilities.wis.modifier);
    modifiers["skill.arcana"] = (modifiers["skill.arcana"] ?? 0) + wisdomBonus;
    modifiers["skill.nature"] = (modifiers["skill.nature"] ?? 0) + wisdomBonus;
  }

  if(bannerLevel("daggermark")>=3){
    skillProficiencies.stealth ||= 1;
    skillProficiencies["sleight-of-hand"] ||= 1;
  }
  if(bannerLevel("holy-icon")>=3)skillProficiencies.religion ||= 1;
  const trainedXeno=character.xeno?.skill;
  if(xeno(character)&&trainedXeno&&xenoTraining.includes(trainedXeno)&&!skillProficiencies[trainedXeno])skillProficiencies[trainedXeno]=1;
  if(mutLevel>=3){
    skillProficiencies.athletics ||= 1;
    skillProficiencies.acrobatics ||= 1;
  }
  const research=activeDiscoveries(character);
  if((classLevelMap.alchemist??0)>=3&&character.subclasses?.alchemist==="apothecary"){
    if(!skillProficiencies.medicine)skillProficiencies.medicine=1;
    modifiers["skill.medicine"]=(modifiers["skill.medicine"]??0)+Math.max(1,abilities.int.modifier);
    if(classLevelMap.alchemist>=14&&character.miracleSerum)for(const on of ["attack","save","ability-check","skill","check","initiative"])rollAdjustments.push({type:"advantage",on,source:"Csodaszérum"});
  }
  if((classLevelMap.alchemist??0)>=3&&character.subclasses?.alchemist==="amorist"){
    for(const id of ["persuasion","deception"]){
      skillProficiencies[id] ||= 1;
      modifiers["skill."+id]=(modifiers["skill."+id]??0)+Math.max(1,abilities.int.modifier);
    }
  }
  if(research.includes("combat"))for(const key of ["Martial weapons","Medium armor","Shields"])otherProficiencies[key]=1;
  if(research.includes("poison"))otherProficiencies["Méregkeverő készlet"]=1;
  const startingClass = classRules[0]?.rule;
  for(const [index,{rule}] of classRules.entries()){
    for(const key of classTraining(rule.id,index===0))otherProficiencies[key]=1;
  }
  for (const ability of startingClass?.savingThrows ?? []) {
    if (ABILITY_IDS.includes(ability as AbilityId)) {
      const key = ability as AbilityId;
      saveProficiencies[key] = Math.max(saveProficiencies[key] ?? 0, 1) as ProfLevel;
    }
  }
  if (monkLevel >= 14) {
    for (const ability of ABILITY_IDS) saveProficiencies[ability] = 1;
  }
  for (const featureEntry of features) {
    const { feature, ownerId } = featureEntry;
    if (feature.uses) {
      const id = `${ownerId}.${feature.id}`;
      const resourceScaleLevel = feature.uses.scaling
        ? classLevelMap[feature.uses.scaling.classId] ?? 0
        : 0;
      const resourceScaleValue = feature.uses.scaling
        ? [...feature.uses.scaling.values]
            .filter((step) => step.level <= resourceScaleLevel)
            .sort((a, b) => b.level - a.level)[0]?.value
        : undefined;
      const max = Math.max(
        feature.uses.minimum ?? 0,
        Math.floor(evaluateFormula(resourceScaleValue ?? feature.uses.max, context)),
      );
      const recharge =
        (feature.id === "warding-flare" &&
          character.subclasses?.cleric === "light-domain" &&
          (classLevelMap.cleric ?? 0) >= 6) ||
        (feature.id === "bardic-inspiration" && (classLevelMap.bard ?? 0) >= 5)
          ? "short"
          : feature.uses.recharge;
      featureResources.push({
        id,
        name: feature.name,
        max,
        current: clampResource(character.resources?.featureUses?.[id], max),
        recharge,
        shortRestRecovery: feature.uses.shortRestRecovery,
      });
    }
    for (const effect of feature.effects) {
      if (
        feature.uses &&
        effect.type === "grantResource" &&
        effect.name === feature.name &&
        effect.max === feature.uses.max &&
        effect.recharge === feature.uses.recharge
      ) {
        continue;
      }
      applyEffect(effect, feature.name, context, {
        modifiers,
        setValues,
        skillProficiencies,
        saveProficiencies,
        otherProficiencies,
        grantedResources,
        grantedSpells: spellIds,
        rollAdjustments,
        damageResistances,
      });
    }
  }
  if (character.subclasses?.cleric === "trickery-domain" && character.tricksterBlessingActive) {
    rollAdjustments.push({ type: "advantage", on: "skill.stealth", source: "A cselvető áldása" });
  }
  const defenseRounds = character.monkSuperiorDefenseRounds ?? 0;
  if (monkLevel >= 18 && defenseRounds > 0) {
    damageResistances.push(...DAMAGE_TYPES.filter(type =>
      monkSuperiorDefenseResists(defenseRounds, isIncapacitated, type)
    ));
  }
  const cloak=monkLevel>=17&&character.subclasses?.monk==="warrior-of-shadow"&&(character.monkCloakRounds??0)>0&&!isIncapacitated;
  const attuned=monkLevel>=3&&character.subclasses?.monk==="warrior-of-elements"&&(character.monkElementRounds??0)>0&&!isIncapacitated;
  if(bannerLevel("holy-icon")>=10&&character.holyWard)damageResistances.push(character.holyWard);
  if(attuned&&monkLevel>=17)damageResistances.push(character.monkElement??"fire");
  const paladinAura=paladinAuraState(classLevelMap.paladin??0, abilities.cha.modifier, isIncapacitated || character.hp.current<=0);
  const rangerLevel=classLevelMap.ranger??0;
  if(rangerLevel>=15&&character.subclasses?.ranger==="hunter"&&character.hunterWard)damageResistances.push(character.hunterWard);
  const feyGlamour=rangerLevel>=3&&character.subclasses?.ranger==="fey-wanderer"?Math.max(1,abilities.wis.modifier):0;
  const giftSkill=character.feySkill;
  if(feyGlamour&&giftSkill&&["deception","performance","persuasion"].includes(giftSkill)&&!skillProficiencies[giftSkill])
    skillProficiencies[giftSkill]=1;
  if(rangerLevel>0){
    const training=character.rangerTraining;
    if(startingClass?.id!=="ranger"&&training&&rangerTraits.skillOptions.includes(training)&&!skillProficiencies[training])
      skillProficiencies[training]=1;
  }
  const rogueLevel=classLevelMap.rogue??0;
  if(rogueLevel){
    if(rogueLevel>=3 && character.subclasses?.rogue==="assassin"){
      otherProficiencies["Álcázókészlet"]=1;
      otherProficiencies["Méregkeverő készlet"]=1;
    }
    otherProficiencies["Nyelv · Tolvajnyelv"]=1;
    if(character.rogueLanguage)otherProficiencies["Nyelv · "+character.rogueLanguage]=1;
    if(startingClass?.id!=="rogue"&&character.rogueSkill&&rogueTraits.skillOptions.includes(character.rogueSkill)&&!skillProficiencies[character.rogueSkill])
      skillProficiencies[character.rogueSkill]=1;
    for(const id of (character.rogueExpertise??[]).slice(0,rogueLevel>=6?4:2))
      if(validSkillIds.has(id)&&skillProficiencies[id]===1)skillProficiencies[id]=2;
  }
  const study=character.wizardStudy;
  if(study&&Object.hasOwn(studies,study)&&wizardLimits(character).n>=2&&skillProficiencies[study]===1)skillProficiencies[study]=2;
  if(rangerLevel>=2){
    for(const id of (character.rangerExpertise??[]).slice(0,rangerLevel>=9?3:1)){
      if(validSkillIds.has(id)&&skillProficiencies[id]===1)skillProficiencies[id]=2;
    }
    for(const lang of (character.rangerLanguages??[]).slice(0,2)){
      if(lang.trim())otherProficiencies["Nyelv · "+lang.trim()]=1;
    }
  }
  const conditions=new Set(character.conditions??[]);
  if(venomLevel(character)>=10)conditions.delete("poisoned");
  if(rogueLevel>=13 && character.subclasses?.rogue==="soulknife" && character.soulVeil)conditions.add("invisible");
  if(rangerLevel>=14 && character.rangerVeil)conditions.add("invisible");
  if (paladinAura.active && character.subclasses?.paladin === "oath-of-the-ancients" && (classLevelMap.paladin ?? 0) >= 7) {
    damageResistances.push("necrotic", "psychic", "radiant");
  }
  const devotion=devoted(character,7)&&paladinAura.active;
  const halfCover=devotion&&devoted(character,15)&&character.devotionCover;
  if(devotion||archLevel(character)>=10)conditions.delete("charmed");
  if(archLevel(character)>=6&&character.archVeil)conditions.add("invisible");
  if(paladinAura.courage) conditions.delete("frightened");
  if(cloak)conditions.add("invisible");
  for (const condition of conditions) {
    for (const adjustment of CONDITION_ADJUSTMENTS[condition]) {
      rollAdjustments.push({ ...adjustment, source: condition });
    }
    if (condition === "grappled" || condition === "restrained") setValues["speed"] = 0;
  }
  const equipmentState = equipmentArmorState(character.equipment, abilities.dex.modifier);
  const wearingArmor = equipmentState.wearingArmor || character.wearingArmor === true;
  const usingShield = equipmentState.usingShield || character.usingShield === true;
  const wearingHeavyArmor = equipmentState.wearingArmor
    ? equipmentState.wearingHeavyArmor
    : character.wearingHeavyArmor === true || (character.wearingHeavyArmor === undefined && character.wearingArmor === true);
  const barbarianUsesUnarmoredDefense =
    (classLevelMap.barbarian ?? 0) >= 1 && !wearingArmor;
  const monkUsesUnarmoredDefense = monkLevel >= 1 && !wearingArmor && !usingShield;
  const bardDanceArmorClass = bardDanceUnarmoredArmorClass(
    classLevelMap.bard ?? 0,
    character.subclasses?.bard,
    abilities.dex.modifier,
    abilities.cha.modifier,
    wearingArmor,
    usingShield,
  );
  const ordinaryBaseArmorClass = equipmentState.armorClass !== undefined
    ? equipmentState.armorClass + (modifiers["ac"] ?? 0)
    : bardDanceArmorClass !== undefined
      ? bardDanceArmorClass + (modifiers["ac"] ?? 0)
      : monkUsesUnarmoredDefense || barbarianUsesUnarmoredDefense
        ? Math.max(
            10 + abilities.dex.modifier,
            barbarianUsesUnarmoredDefense ? 10 + abilities.dex.modifier + abilities.con.modifier : 0,
            monkUsesUnarmoredDefense ? 10 + abilities.dex.modifier + abilities.wis.modifier : 0,
          ) + (modifiers["ac"] ?? 0)
        : 10 + abilities.dex.modifier + (modifiers["ac"] ?? 0);
  const calculatedBaseArmorClass = dragon && !wearingArmor
    ? Math.max(ordinaryBaseArmorClass,10+abilities.dex.modifier+abilities.cha.modifier+(modifiers["ac"]??0))
    : ordinaryBaseArmorClass;
  const moonCircleArmorClass = (classLevelMap.druid ?? 0) >= 3 &&
    character.subclasses?.druid === "circle-of-the-moon"
      ? 13 + abilities.wis.modifier
      : 0;
  const wildShapeArmorClass = activeWildShapeForm
    ? Math.max(activeWildShapeForm.armorClass, moonCircleArmorClass)
    : undefined;
  const baseArmorClass = character.acOverride ??
    (wildShapeArmorClass ?? setValues["ac"] ?? (implants.includes("hide")?Math.max(calculatedBaseArmorClass,13+abilities.dex.modifier+(modifiers["ac"]??0)):calculatedBaseArmorClass));
  const shieldOfFaithOnSelf =
    (character.concentrationSpell?.spellId === "shield-of-faith" && character.concentrationSpell.targetIsSelf === true) ||
    character.warGodsBlessing?.shieldOfFaith?.targetIsSelf === true;
  const barkskinOnSelf = timedSelf("barkskin") || character.concentrationSpell?.spellId === "barkskin" && character.concentrationSpell.targetIsSelf === true;
  const guard=!activeWildShapeForm&&armigerTier(character)>=10?(character.plate?.guard??0):0;
  if(guard>0)damageResistances.push(...DAMAGE_TYPES);
  const shieldBonus = activeWildShapeForm
    ? 0
    : equipmentState.usingShield
      ? equipmentState.shieldBonus
      : character.usingShield === true ? 2 : 0;
  const psiBulwarkSelf = fighterLevel >= 15 && character.subclasses?.fighter === "psi-warrior" && character.psiWarriorBulwarkSelf === true && (character.psiWarriorBulwarkRounds ?? 0) > 0 && !isIncapacitated && character.hp.current > 0;
  const {suit,mod:customArmor,ward:armorWard,resistance:craftResistance,reinforced}=worn(character);
  if(!activeWildShapeForm&&craftLevel>=6&&suit?.stealthDisadvantage&&customArmor!=="sleek")
   rollAdjustments.push({type:"disadvantage",on:"skill.stealth",source:"Páncél"});
  if(!activeWildShapeForm&&craftResistance)damageResistances.push(craftResistance);
  if(!activeWildShapeForm&&reinforced)damageResistances.push("piercing","slashing","bludgeoning");
  const crafted=craftLevel>=2&&!activeWildShapeForm&&suit?.masterwork&&Number.isFinite(suit.armorClass);
  const suitBonus=crafted?Math.max(0,Math.ceil(craftBonus(craftLevel)/2)-(suit?.armorEnchantBonus??0)):0;
  const armorClass = Math.max(
    baseArmorClass + Number(shieldBonus>0&&armigerTier(character)>=3) + suitBonus + (wild&&character.wildShield?2:0) + ((craftStyle==="defense"||captainStyle==="defense"||paladinStyle==="defense"||rangerStyle==="defense") && wearingArmor && !activeWildShapeForm ? 1 : 0) + shieldBonus + (shieldOfFaithOnSelf ? 2 : 0),
    barkskinOnSelf ? 17 : 0,
  ) + (psiBulwarkSelf || halfCover ? 2 : 0)
    + (craftLevel&&character.craftUsed?.includes('parry')?2:0) + guard + (isMaester(character)&&craftLevel>=10&&character.severedSlots&&character.turnActionUsage?.reaction&&character.guildShield?abilities.int.modifier:0);
  const initiative =
    (setValues["initiative"] ?? abilities.dex.modifier + (modifiers["initiative"] ?? 0))+
    (bannerLevel("daggermark")>=3?Math.max(1,abilities.cha.modifier):0)+(gloom>=3&&!character.gloomSkipWis?abilities.wis.modifier:0);
  const fastMovementBonus = barbarianLevel >= 5 && !wearingHeavyArmor ? 10 : 0;
  const monkMovementBonus = monkUnarmoredMovementBonus(monkLevel, wearingArmor, usingShield);
  const gloryLevel=character.subclasses?.paladin==="oath-of-glory"?(classLevelMap.paladin??0):0;
  if(gloryLevel>=3 && character.athleteRounds){
    for(const on of ["skill.athletics","skill.acrobatics"])
      rollAdjustments.push({type:"advantage",on,source:"Páratlan atléta"});
  }
  if(gloryLevel>=20 && character.legendRounds){
    for(const on of ["ability-check.cha","skill.deception","skill.intimidation","skill.performance","skill.persuasion"])
      rollAdjustments.push({type:"advantage",on,source:"Élő legenda"});
  }
  const walkSpeed = activeWildShapeForm
    ? setValues["speed"] === 0 ? 0 : activeWildShapeForm.speeds.walk ?? species.speed
    : setValues["speed"] ?? species.speed + (modifiers["speed"] ?? 0) + fastMovementBonus + monkMovementBonus;
  const baseSpeed=walkSpeed>0?walkSpeed+(activeMutagen?.ability==="dex"?10:0)+(gloom>=3&&character.gloomLeap?10:0)+(gloryLevel>=7?10:0)+(rangerLevel>=6&&!wearingHeavyArmor?10:0):walkSpeed;
  const movement = baseSpeed > 0 && attuned && monkLevel >= 17 && character.monkStrideTargets !== undefined
    ? baseSpeed + 20 : baseSpeed;
  const speed=rogueLevel>=3&&character.rogueBonus==="Biztos célzás"&&!(rogueLevel>=9&&character.subclasses?.rogue==="assassin")?0:Math.max(0,movement-5*(character.exhaustion??0));
  const swimSpeedValue = activeWildShapeForm
    ? Math.max(activeWildShapeForm.speeds.swim ?? 0, isCircleOfTheSea && seaDruidLevel >= 6 ? speed : 0)
    : isCircleOfTheSea && seaDruidLevel >= 6 ? speed : 0;
  const starryDragonFlySpeed = isCircleOfTheStars && starsDruidLevel >= 10 && starryFormActive && starryConstellation === "dragon" ? 20 : 0;
  const flySpeedValue = activeWildShapeForm
    ? Math.max(activeWildShapeForm.speeds.fly ?? 0, isCircleOfTheSea && seaDruidLevel >= 10 && wrathOfSeaActive ? speed : 0, starryDragonFlySpeed)
    : Math.max(isCircleOfTheSea && seaDruidLevel >= 10 && wrathOfSeaActive ? speed : 0, starryDragonFlySpeed);
  const angel=character.subclasses?.paladin==="oath-of-vengeance" && (classLevelMap.paladin??0)>=20 && !!character.angelRounds;
  const canHover = starryDragonFlySpeed > 0 || angel;
  if(bannerLevel("daggermark")>=3&&character.daggerDodge&&speed>0&&character.hp.current>0&&!hasIncapacitatingCondition(character.conditions)){
    rollAdjustments.push({type:"advantage",on:"save.dex",source:"Könnyed kitérés"});
  }
  const stride=attuned&&monkLevel>=11?speed:0;
  const swimSpeed=Math.max(!activeWildShapeForm&&customArmor==="dive"?speed:0,bannerLevel("jolly-roger")>=3?speed:0,implants.includes("swim")?speed:0,character.prayers?.includes("depths")?speed:0,mutations.includes("water")?2*speed:0,stride,swimSpeedValue,rangerLevel>=6?speed:0)||undefined;
  const psiFlySpeed = fighterLevel >= 7 && character.subclasses?.fighter === "psi-warrior" && character.psiWarriorLeapActive === true ? speed * 2 : 0;
  const flySpeed = Math.max(!activeWildShapeForm&&armorWard==="wing"&&character.craftFlight?speed:0,dragon>=14&&character.wingRounds?60:0,mutations.includes("flight")?speed:0,flySpeedValue, psiFlySpeed,stride,angel?60:0) || undefined;
  const hitPointsMax =
    setValues["hp.max"] ??
    calculateHitPoints(classRules, baseAbilities.con.modifier, character.hitPointGains) + dragon + (modifiers["hp.max"] ?? 0);
  if(rogueLevel>=15){
    saveProficiencies.wis=saveProficiencies.wis||1;
    saveProficiencies.cha=saveProficiencies.cha||1;
  }
  const ironMindChoice=gloom>=7&&!!saveProficiencies.wis;
  if(gloom>=7){
    const mental=ironMindChoice?character.gloomSave:"wis";
    if(mental&&!saveProficiencies[mental])saveProficiencies[mental]=1;
  }
  const savingThrows = Object.fromEntries(
    ABILITY_IDS.map((ability) => {
      const proficiency = saveProficiencies[ability] ?? 0;
      const moonCircleConstitutionBonus =
        ability === "con" &&
        activeWildShapeForm !== undefined &&
        character.subclasses?.druid === "circle-of-the-moon" &&
        (classLevelMap.druid ?? 0) >= 6
          ? abilities.wis.modifier
          : 0;
      const characterBonus = (setValues[`save.${ability}`] ??
        abilities[ability].modifier + proficiency * proficiencyBonus + (modifiers[`save.${ability}`] ?? 0)) +
        moonCircleConstitutionBonus+(crafted&&craftLevel>=18?craftBonus(craftLevel):0);
      const beastBonus = activeWildShapeForm?.savingThrowBonuses?.[ability];
      return [
        ability,
        {
          proficiency,
          bonus: paladinAura.bonus + (beastBonus === undefined ? characterBonus : Math.max(characterBonus, beastBonus)) + (ability === "dex" && (psiBulwarkSelf || halfCover) ? 2 : 0),
        },
      ];
    }),
  ) as DerivedSheet["savingThrows"];
  const skillIds = new Set([
    ...SKILLS.map((skill) => skill.id),
    ...Object.keys(skillProficiencies),
    ...Object.keys(modifiers)
      .filter((target) => target.startsWith("skill."))
      .map((target) => target.slice("skill.".length)),
  ]);
  const primalSkills = new Set(
    character.barbarianRageActive && barbarianLevel >= 3
      ? ["acrobatics", "intimidation", "perception", "stealth", "survival"] : [],
  );
  function skillValue(skillId: string, ability: AbilityId) {
    const proficiency = skillProficiencies[skillId] ?? 0;
    const characterBonus = setValues[`skill.${skillId}`] ??
      abilities[ability].modifier + proficiency * proficiencyBonus +
      jackOfAllTradesBonus(bardLevel, proficiencyBonus, proficiency) + (modifiers[`skill.${skillId}`] ?? 0);
    const beastBonus = activeWildShapeForm?.skillBonuses?.[skillId];
    return { proficiency, bonus: (skillId==="religion"&&ability==="int"&&bannerLevel("holy-icon")>=3?Math.max(1,abilities.cha.modifier):0)+(ability==="cha"?feyGlamour:0)+(beastBonus === undefined ? characterBonus : Math.max(characterBonus, beastBonus)) };
  }

  // Passive Perception always uses Wisdom, even when Rage offers a Strength check.
  const passiveScores = {
    perception: passiveScore(skillValue("perception", "wis").bonus, resolveRollMode(rollAdjustments, "skill.perception", "normal")),
    insight: passiveScore(skillValue("insight", "wis").bonus, resolveRollMode(rollAdjustments, "skill.insight", "normal")),
    investigation: passiveScore(skillValue("investigation", "int").bonus, resolveRollMode(rollAdjustments, "skill.investigation", "normal")),
  };
  for (const id of primalSkills) {
    rollAdjustments.push({ type: "advantage", on: `skill.${id}`, source: "Dühöngés" });
  }
  const skills = Object.fromEntries(
    [...skillIds].map((skillId) => {
      const definition = SKILLS.find((skill) => skill.id === skillId);
      return [skillId, skillValue(skillId, primalSkills.has(skillId) ? "str" : definition?.ability ?? "str")];
    }),
  ) as DerivedSheet["skills"];
  const hitDice = classRules.map(({ classLevel, rule }) => ({
    classId: rule.id,
    max: classLevel.level,
    current: clampResource(character.resources?.hitDice?.[rule.id], classLevel.level),
    die: rule.hitDie,
  }));
  const spellSlots = deriveSpellSlots(classRules, character);
  const featureUses = [
    ...featureResources.map(r=>r.id===dynamoKey?{...r,current:bank(character)?.cells.filter(x=>!x.spent).length??r.current}:r),
    ...grantedResources.map((resource) => ({
      ...resource,
      current: clampResource(character.resources?.featureUses?.[resource.id], resource.max),
    })),
  ];

  return {
    level,
    proficiencyBonus,
    abilities,
    armorClass,
    initiative,
    speed,
    paladinBlindsight:(craftStyle==="blind-fighting"||captainStyle==="blind-fighting"||paladinStyle==="blind-fighting"||rangerStyle==="blind-fighting")?10:0,
    darkvisionFeet,
    climbSpeed:!activeWildShapeForm&&customArmor==="climb"||bannerLevel("eagle-banner")>=6||implants.includes("climb")||activeMutagen?.extra==="climb"||rangerLevel>=6||(rogueLevel>=3&&character.subclasses?.rogue==="thief")?speed:undefined,
    feyGlamour,
    ironMindChoice,
    rangerBlindsight:rangerLevel>=18?30:0,
    swimSpeed,
    flySpeed,
    canHover,
    activeWildShapeForm,
    hitPoints: {
      current: Math.min(character.hp.current, hitPointsMax),
      max: hitPointsMax,
      temporary: character.hp.temp,
    },
    paladinAura,
    savingThrows,
    skills,
    passiveScores,
    otherProficiencies,
    features,
    resources: featureUses,
    hitDice,
    spellSlots,
    spells,
    rollAdjustments,
    attackModifier: modifiers["attack"] ?? 0,
    damageModifier: modifiers["damage"] ?? 0,
    damageResistances: [...new Set(damageResistances)],
  };
}

export function resolveRollMode(
  adjustments: DerivedSheet["rollAdjustments"],
  target: string,
  baseMode: "advantage" | "normal" | "disadvantage",
): "advantage" | "normal" | "disadvantage" {
  let advantage = baseMode === "advantage";
  let disadvantage = baseMode === "disadvantage";
  for (const adjustment of adjustments) {
    if (!matchesRollTarget(adjustment.on, target)) continue;
    if (adjustment.type === "advantage") advantage = true;
    else disadvantage = true;
  }
  if (advantage === disadvantage) return "normal";
  return advantage ? "advantage" : "disadvantage";
}

function matchesRollTarget(pattern: string, target: string): boolean {
  if (pattern === target || pattern === "all") return true;
  if (pattern === "skill") return target.startsWith("skill.");
  if (pattern === "attack") return target.startsWith("attack.") && target !== "attack.against";
  if (pattern === "save") return target.startsWith("save.");
  if (pattern === "ability-check") return target.startsWith("ability-check");
  return false;
}

export function applyRest(
  character: Character,
  derived: DerivedSheet,
  rest: "short" | "long",
  predictions:number[]=[],
): Character {
  if(character.craftMounted||character.craftUsed?.length)character={...character,craftMounted:undefined,craftUsed:[]};
  character=restKit(character,rest==="long");
  character=stormRest(character,rest==="long");
  character=mechRest(character,rest==="long");
  character=heatRest(character,rest);
  character=renewBlades(gunRest(restPlate(character,rest),rest),rest==="long");
  character=recharge(character,rest,derived.abilities.int.modifier);
  if(character.severedSlots||character.guildStrike)character={...character,severedSlots:0,guildShield:false,guildStrike:undefined};
  if(rest==="long"&&(character.projects?.length||character.craftSwap||character.attacks.some(a=>a.pendingMasterwork||a.plannedType||a.plannedMasteries)||character.equipment?.some(e=>e.temporaryCraft||e.pendingMasterwork)))character=overnight(character);
  if(rest==="long"&&(character.attacks.some(a=>a.plannedRune)||character.equipment?.some(e=>e.plannedWard||e.plannedCustomization||e.plannedIntegration)))character=finishForge(character);
  character=tickMutation(character,10);
  const featureUses = { ...(character.resources?.featureUses ?? {}) };
  const clericLevel = character.classLevels.find((entry) => entry.classId === "cleric")?.level ?? 0;
  const interventionCooldown =
    rest === "long" && (character.divineInterventionCooldown ?? 0) > 0
      ? Math.max(0, (character.divineInterventionCooldown ?? 0) - 1)
      : character.divineInterventionCooldown ?? 0;
  for (const resource of derived.resources) {
    if (rest === "long" && resource.recharge !== "none") {
      featureUses[resource.id] =
        resource.id === "cleric.divine-intervention" && clericLevel >= 20 && interventionCooldown > 0
          ? 0
          : resource.max;
    } else if (rest === "short" && resource.recharge === "short") {
      const current = clampResource(featureUses[resource.id], resource.max);
      const recovered = resource.shortRestRecovery ?? resource.max;
      featureUses[resource.id] = Math.min(resource.max, current + recovered);
    }
  }
  // Explicitly restore Greater Divine Intervention when its final long rest is completed.
  if (
    rest === "long" &&
    clericLevel >= 20 &&
    (character.divineInterventionCooldown ?? 0) > 0 &&
    interventionCooldown === 0
  ) {
    const intervention = derived.resources.find((resource) => resource.id === "cleric.divine-intervention");
    featureUses["cleric.divine-intervention"] = intervention?.max ?? 1;
  }

  const spellSlots = { ...(character.resources?.spellSlots ?? {}) };
  for (const slot of derived.spellSlots) {
    if(rest==="long"&&character.sorceryBonus?.[slot.id])delete spellSlots[slot.id];
    else if (rest === "long" || slot.recharge === "short") spellSlots[slot.id] = slot.max;
  }

  const hitDice = { ...(character.resources?.hitDice ?? {}) };
  if (rest === "long") {
    let recover = Math.min(
      derived.hitDice.reduce((sum, hitDie) => sum + hitDie.max, 0) -
        derived.hitDice.reduce((sum, hitDie) => sum + hitDie.current, 0),
      Math.max(1, Math.floor(derived.hitDice.reduce((sum, hitDie) => sum + hitDie.max, 0) / 2)),
    );
    for (const hitDie of derived.hitDice) {
      const restored = Math.min(recover, hitDie.max - hitDie.current);
      hitDice[hitDie.classId] = hitDie.current + restored;
      recover -= restored;
    }
  }

  return {
    ...character,
    brewingBonus:rest==="long"?4:character.brewingBonus,
    discoverySwap:rest==="long"&&character.classLevels.some(x=>x.classId==="alchemist"&&x.level>=18)?true:character.discoverySwap,
    homunculus:tickPet(character,3600,true),
    studySpent:rest==="long"?[]:character.studySpent,
    dynamo:restBank(character,rest==="long"),
    mutation:mutagenist(character)>=14&&rest==="long"?{...character.mutation,reselect:true}:character.mutation,
    shieldReady:bomber(character)>=10,
    bombTurn:undefined,timedBombs:[],
    miracleSerum:false,
    ringPoison:rest==="long"?undefined:character.ringPoison,
    reprisals:[],
    cohort:rest==="long"&&character.cohort?{...character.cohort,used:undefined,temp:undefined}:character.cohort,
    dragonBanner:undefined,flanking:[],daggerDodge:false,daggerDisengage:false,
    auraRounds:0,auraChoice:false,holyWard:undefined,radiantUsed:false,
    raidFrom:undefined,raidNext:undefined,pirateHit:false,dirtyUsed:false,footUsed:false,deckActive:false,pirateFlanks:[],sandMarks:[],
    craftFlight:false,integratedUsed:false,wallRounds:0,lionHit:undefined,lionRefund:false,lionTarget:undefined,lionGuard:undefined,
    captainLocks:rest==="long"?[]:character.captainLocks,eagleEyeUsed:false,captainLeader:false,captainBlitz:false,captainStrike:false,
    xeno:advanceXeno(character,true),
    ranch:advanceRanch(character,rest==="long"?28800:3600,rest==="long"),
    vialGroups:rest==="long"?[]:character.vialGroups,
    lazarusUsed:rest==="long"?false:character.lazarusUsed,
    bombSwap:rest==="long"?character.classLevels.some(x=>x.classId==="alchemist"&&x.level>=2):character.bombSwap,
    alchemistPotions:rest==="long"?[]:character.alchemistPotions,
    ...beastRest(character,rest==="long"),
    gloomStarted:false,gloomOrigin:undefined,gloomFear:[],gloomOpening:false,gloomLeap:false,gloomUsed:false,gloomExtra:undefined,
    feyHits:[],feyEffects:[],
    hunterPreySwap:true,hunterTacticSwap:true,hunterWard:undefined,hunterUsed:false,hunterSpread:false,hunterOpening:undefined,hunterTargets:[],
    trickHand:false,trickSpent:rest==="long"?false:character.trickSpent,
    trickStolen:rest==="long"?undefined:character.trickStolen,
    wingRounds:0,
    ...(rest==="long"?{wingsSpent:false,dragonSummonSpent:false}:{}),
    wildRepeat:0,wildHeal:0,wildResist:0,wildQuick:0,wildShield:0,wildExtra:false,wildChecked:false,tidesReady:false,
    ...(rest==="long"?{tidesSpent:false,tamedSpent:false}:{}),
    orderRounds:0,
    ...(rest==="long"?{balanceSpent:0,orderWard:undefined,tranceSpent:false,cavalcadeSpent:false}:{}),
    mindLink:undefined,mindRounds:0,mutations:undefined,mutationRounds:0,imploded:rest==="long"?false:character.imploded,
    realObjects:[],duplicateUsed:false,phantasmSpent:rest==="long"?[]:character.phantasmSpent,
    overchannelUses:rest==="long"?0:character.overchannelUses,
    portents:rest==="long"?predictions.slice(0,portentCount(character)):character.portents,
    portentUsed:false,portentIndex:undefined,thirdEye:undefined,
    arcaneWard:rest==="long"?undefined:character.arcaneWard,breakerSlot:undefined,
    wizardSignatureSpent:[],wizardMasterySwap:rest==="long"&&wizardLimits(character).n>=18,
    wizardRecovered:rest==="long"?false:character.wizardRecovered,
    wizardRecoverOpen:rest==="short"&&wizardLimits(character).n>0&&!character.wizardRecovered,
    wizardSwap:rest==="short"&&wizardLimits(character).n>=5,
    wizardTrickSwap:rest==="long"&&wizardLimits(character).n>0,
    wizardPrepareOpen:rest==="long"&&wizardLimits(character).n>0,
    gazeTurns:0,gazeTarget:undefined,sightSpent:false,mindTarget:undefined,awakenedRounds:0,mindEdge:false,
    wardOpen:fiendLevel(character)>=10,hurlTurn:false,archVeil:false,radiantUsed:false,
    ...(rest==="long"?{pageSpent:false,darkSpent:0,hurlSpent:false,lightSpent:0,searingSpent:false,archSpent:0,archWardSpent:false,arcanaSpent:[],pactRiteSpent:false,depthsSpent:false,patronContactSpent:false}:{}),
    innateRounds:0,sorceryFree:false,sorceryQuick:false,sorceryLeveled:false,
    ...(rest==="long"?{sorceryBonus:{},sorcerySpent:0,sorceryRestored:false}:{}),
    thiefInitiative:undefined,thiefFirstDone:false,
    soulSpent:rest==="long"?0:Math.max(0,(character.soulSpent??0)-1),
    soulVeil:false,soulSecond:false,
    soulVeilUsed:rest==="long"?false:character.soulVeilUsed,
    soulRendUsed:rest==="long"?false:character.soulRendUsed,
    soulWhispered:rest==="long"?false:character.soulWhispered,
    rogueUsed:false,rogueBonus:undefined,rogueAim:false,
    rogueLocks:rest==="long"?[]:character.rogueLocks,
    rangerSwap:rest==="long"||character.rangerSwap,
    rangerLocks:rest==="long"?[]:character.rangerLocks,
    exhaustion:Math.max(0,(character.exhaustion??0)-Number(rest==="long"||character.classLevels.some(x=>x.classId==="ranger"&&x.level>=10))),
    rangerVeil:0,
    ...(character.concentrationSpell?.spellId==="hunters-mark" && (character.concentrationSpell.remainingSeconds??3600)<=(rest==="short"?3600:28800)
      ? {concentrationSpell:undefined} : character.concentrationSpell?.spellId==="hunters-mark"
      ? {concentrationSpell:{...character.concentrationSpell,remainingSeconds:(character.concentrationSpell.remainingSeconds??3600)-(rest==="short"?3600:28800)}}:{}),
    paladinSwap:rest==="long" || character.paladinSwap,
    paladinWeaponLocks:rest==="long"?[]:character.paladinWeaponLocks,
    enmity:undefined,angelRounds:0,angelSpent:rest==="long"?false:character.angelSpent,
    athleteRounds:0,legendRounds:0,inspiringReady:false,legendHit:false,
    legendSpent:rest==="long"?false:character.legendSpent,
    gloryDefenseUsed:rest==="long"?0:character.gloryDefenseUsed,
    sentinelSpent:rest==="long"?false:character.sentinelSpent,
    sentinelArmed:false,elderRounds:0,elderSpent:rest==="long"?false:character.elderSpent,
    sacredWeapon:undefined,devotionCover:false,nimbusRounds:0,nimbusSpent:rest==="long"?false:character.nimbusSpent,
    paladinSenseRounds:0,paladinGuard:undefined,paladinLightSources:[],paladinLightUsed:false,
    monkSelfRestorationUsedThisTurn:false,
    monkShadowDarknessActive:false,
    ...(character.monkShadowDarknessActive && character.concentrationSpell?.spellId==="darkness"
      ? {concentrationSpell:undefined} : {}),
    monkFleetClosed:false,monkStrideTargets:undefined,monkEpitomeUsed:false,monkElementRounds:0,monkCloakRounds:0,monkSuperiorDefenseRounds:0,
    monkShadowStrikePending:false,monkShadowStepMeleeAdvantage:false,monkShadowDarknessMoveAvailable:false,
    ...(character.classId==="monk"||character.classLevels.some(x=>x.classId==="craftsman"||x.classId==="captain"||x.classId==="alchemist"||x.classId==="monk"||x.classId==="paladin"||x.classId==="ranger"||x.classId==="rogue"||x.classId==="warlock"||x.classId==="sorcerer")?{
      monkAttacksUsed:0,monkOtherAction:false,fighterChampionTurnStarted:false,monkStunningStrikeUsedThisTurn:false,
      turnActionUsage:{action:false,bonusAction:false,reaction:false}
    }:{}),
    monkMercyHandOfHarmUsedThisTurn: false,
    monkMercyUltimateUsedSinceLongRest: rest === "long" ? false : character.monkMercyUltimateUsedSinceLongRest,
    monkFlurryRemaining:0,monkMercyFlurryHealingAvailable:false,monkMercyFlurryHealingRemaining:0,monkMercyFlurryHarmWindowActive:false,
    fighterBattleMasterSuperiorityDiceUsed: 0,
    fighterEldritchKnightAttackActions: {},
    ...(character.subclasses?.fighter === "eldritch-knight" ? { fighterChampionTurnStarted: false, fighterActionSurgeUsedThisTurn: false, fighterEldritchKnightArcaneChargeUsedThisTurn: false, turnActionUsage: { action: false, bonusAction: false, reaction: false } } : {}),
    psiWarriorStrikeUsedThisTurn: false,
    psiWarriorGuardedMindAvailable: false,
    psiWarriorLeapActive: false,
    psiWarriorBulwarkRounds: 0,
    psiWarriorBulwarkSelf: false,
    psiWarriorBulwarkTargets: [],
    ...(character.subclasses?.fighter === "psi-warrior" && character.concentrationSpell?.spellId === "telekinesis" ? { concentrationSpell: undefined } : {}),
    fighterBattleMasterKnowYourEnemyUsedSinceLongRest:
      rest === "long" ? false : character.fighterBattleMasterKnowYourEnemyUsedSinceLongRest,
    unbreakableMajestyActive: false,
    unbreakableMajestyTriggeredThisTurn: false,
    tricksterBlessingActive: rest === "long" ? false : character.tricksterBlessingActive,
    invokeDuplicityActive: rest === "long" ? false : character.invokeDuplicityActive,
    invokeDuplicityLocation: rest === "long" ? "" : character.invokeDuplicityLocation,
    warGodsBlessing: {},
    divineInterventionCooldown: interventionCooldown,
    hp: {
      ...character.hp,
      ...(skyLevel(character)>=10?{temp:Math.max(rest==="long"?0:character.hp.temp,resilience(character,derived.abilities.cha.modifier).self)}:{}),
      current:
        rest === "long"
          ? derived.hitPoints.max
          : Math.min(character.hp.current, derived.hitPoints.max),
      max: derived.hitPoints.max,
    },
    resources: {
      ...character.resources,
      hitDice,
      featureUses,
      spellSlots,
      deathSaves:
        rest === "long"
          ? { successes: 0, failures: 0 }
          : (character.resources?.deathSaves ?? { successes: 0, failures: 0 }),
    },
  };
}

function normalizeClassLevels(character: Character): ClassLevel[] {
  if (character.classLevels?.length) return character.classLevels;
  return [{ classId: character.classId, level: character.level }];
}

function deriveAbilities(
  character: Character,
  backgroundAbilityOptions: string[],
): DerivedSheet["abilities"] {
  const chosen = character.backgroundBoosts.filter((ability) =>
    backgroundAbilityOptions.includes(ability),
  );
  const bonuses: Record<AbilityId, number> = {
    str: 0,
    dex: 0,
    con: 0,
    int: 0,
    wis: 0,
    cha: 0,
  };
  if (character.boostMode === "three") {
    chosen.slice(0, 3).forEach((ability) => (bonuses[ability] += 1));
  } else {
    if (chosen[0]) bonuses[chosen[0]] += 2;
    if (chosen[1] && chosen[1] !== chosen[0]) bonuses[chosen[1]] += 1;
  }
  const barbarianLevel = character.classLevels?.find((item) => item.classId === "barbarian")?.level
    ?? (character.classId === "barbarian" ? character.level : 0);
  const monkLevel = character.classLevels?.find(item => item.classId === "monk")?.level
    ?? (character.classId === "monk" ? character.level : 0);
  return Object.fromEntries(
    ABILITY_IDS.map((ability) => {
      const score = character.abilities[ability] + bonuses[ability];
      const primalChampionBonus = barbarianLevel >= 20 && (ability === "str" || ability === "con") ? 4 : 0;
      const bodyAndMind = monkLevel >= 20 && (ability === "dex" || ability === "wis");
      const bonus = bodyAndMind ? 4 : primalChampionBonus;
      const base = bodyAndMind ? Math.min(Math.max(20, character.abilities[ability]), score) : score;
      const effectiveScore = Math.min(bonus ? 25 : 20, base + bonus);
      return [ability, { score: effectiveScore, modifier: Math.floor((effectiveScore - 10) / 2) }];
    }),
  ) as DerivedSheet["abilities"];
}

function calculateHitPoints(
  classRules: Array<{ classLevel: ClassLevel; rule: { id: string; hitDie: number } }>,
  constitutionModifier: number,
  hitPointGains: Character["hitPointGains"],
): number {
  let first = true;
  let total = 0;
  for (const { classLevel, rule } of classRules) {
    for (let levelIndex = 0; levelIndex < classLevel.level; levelIndex += 1) {
      const recordedGain = hitPointGains?.[rule.id]?.[levelIndex];
      const dieValue = first ? rule.hitDie : recordedGain ?? Math.floor(rule.hitDie / 2) + 1;
      total += Math.max(1, dieValue + constitutionModifier);
      first = false;
    }
  }
  return total;
}

function deriveSpellSlots(
  classRules: Array<{ classLevel: ClassLevel; rule: ClassRule }>,
  character: Character,
): DerivedSpellSlot[] {
  // Pact Magic is separate. Only combine levels if two classes grant Spellcasting.
  const thirdCaster=(id:string)=>(id==="fighter"&&character.subclasses?.fighter==="eldritch-knight")||
    (id==="rogue"&&character.subclasses?.rogue==="arcane-trickster");
  const casters=classRules.filter(({rule})=>thirdCaster(rule.id)||["full","half","third"].includes(rule.spellcasting?.casterType??"none"));
  const soleThird=casters.length===1&&thirdCaster(casters[0].rule.id)?casters[0].classLevel.level:0;
  let casterLevel = 0;
  let pactLevel = 0;
  for (const { classLevel, rule } of classRules) {
    if(thirdCaster(rule.id))casterLevel+=Math.floor(classLevel.level/3);
    switch (rule.spellcasting?.casterType ?? "none") {
      case "full":
        casterLevel += classLevel.level;
        break;
      case "half":
        casterLevel += (rule.id === "paladin" || rule.id === "ranger") ? Math.ceil(classLevel.level / 2) : Math.floor(classLevel.level / 2);
        break;
      case "third":
        casterLevel += Math.floor(classLevel.level / 3);
        break;
      case "pact":
        pactLevel += classLevel.level;
        break;
    }
  }
  const slots: DerivedSpellSlot[] = [];
  const fullTable = soleThird
    ? eldritchKnightSpellSlots(soleThird).slice(1).filter(max=>max>0)
    : FULL_CASTER_SLOTS[Math.min(20, casterLevel)] ?? [];
  fullTable.forEach((base, index) => {
    const id = `spell-slot-${index + 1}`;
    const sorcerer=classRules.find(row=>row.rule.id==="sorcerer")?.classLevel.level??0;
    const max=base+(index<5&&sorcerer>=Math.max(2,index*2+1)?Math.min(99,character.sorceryBonus?.[id]??0):0);
    slots.push({
      id,
      level: index + 1,
      max,
      current: clampResource(character.resources?.spellSlots?.[id], max),
      casterType: "spell",
      recharge: "long",
    });
  });
  if (pactLevel > 0) {
    const pact = PACT_SLOTS[Math.min(20, pactLevel)]!;
    const id = "pact-slot";
    slots.push({
      id,
      level: pact.level,
      max: pact.count,
      current: clampResource(character.resources?.spellSlots?.[id], pact.count),
      casterType: "pact",
      recharge: "short",
    });
  }
  return slots;
}

function clampResource(value: number | undefined, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value!))) : max;
}

function applyEffect(
  effect: FeatureEffect,
  source: string,
  context: FormulaContext,
  state: {
    modifiers: Record<string, number>;
    setValues: Record<string, number>;
    skillProficiencies: Record<string, ProfLevel>;
    saveProficiencies: Record<AbilityId, ProfLevel>;
    otherProficiencies: Record<string, ProfLevel>;
    grantedResources: DerivedResource[];
    grantedSpells: Set<string>;
    rollAdjustments: DerivedSheet["rollAdjustments"];
    damageResistances: string[];
  },
): void {
  switch (effect.type) {
    case "modifier":
      state.modifiers[effect.target] =
        (state.modifiers[effect.target] ?? 0) + evaluateFormula(effect.value, context);
      break;
    case "setValue":
      state.setValues[effect.target] = evaluateFormula(effect.value, context);
      break;
    case "grantProficiency": {
      const level: ProfLevel = effect.level === "expertise" ? 2 : 1;
      const save = /^save\.(str|dex|con|int|wis|cha)$/.exec(effect.target);
      const skill = /^skill\.(.+)$/.exec(effect.target);
      if (save) {
        const key = save[1] as AbilityId;
        state.saveProficiencies[key] = Math.max(state.saveProficiencies[key], level) as ProfLevel;
      } else if (skill) {
        const key = skill[1]!;
        state.skillProficiencies[key] = Math.max(
          state.skillProficiencies[key] ?? 0,
          level,
        ) as ProfLevel;
      } else {
        state.otherProficiencies[effect.target] = Math.max(
          state.otherProficiencies[effect.target] ?? 0,
          level,
        ) as ProfLevel;
      }
      break;
    }
    case "grantSpell":
      state.grantedSpells.add(effect.spellId);
      break;
    case "grantResource": {
      const max = Math.max(0, Math.floor(evaluateFormula(effect.max, context)));
      state.grantedResources.push({
        id: effect.id,
        name: effect.name,
        max,
        current: max,
        recharge: effect.recharge,
      });
      break;
    }
    case "roll":
      break;
    case "advantage":
    case "disadvantage":
      state.rollAdjustments.push({ type: effect.type, on: effect.on, source });
      break;
    case "resistance":
      state.damageResistances.push(...effect.damageTypes);
      break;
  }
}

export function passiveScore(bonus: number, mode: "advantage" | "normal" | "disadvantage"): number {
  return 10 + bonus + (mode === "advantage" ? 5 : mode === "disadvantage" ? -5 : 0);
}

export function paladinAuraState(level:number, charisma:number, inactive:boolean) {
  const radius = level>=18 ? 30 : level>=6 ? 10 : 0;
  const active = radius>0 && !inactive;
  return {radius,active,bonus:active?Math.max(1,charisma):0,courage:active && level>=10};
}

export function tickDivineSense(c:Character) {
  return c.hp.current<=0 || hasIncapacitatingCondition(c.conditions) ? 0 : Math.max(0,(c.paladinSenseRounds??0)-1);
}

export function chooseBlessedCantrip(c:Character,index:number,spell:SpellRule):Character{
  const level=c.classLevels.find(row=>row.classId==="paladin")?.level??0;
  if(level<2 || c.paladinStyle!=="blessed-warrior" || ![0,1].includes(index) || !isClericCantrip(spell))return c;
  const ids=[...(c.blessedCantrips??["",""])];
  if(ids.includes(spell.id) || (ids[index] && level<=(c.blessedChoiceLevel??level)))return c;
  const replacing=!!ids[index];
  ids[index]=spell.id;
  return {...c,blessedCantrips:ids,blessedChoiceLevel:replacing?level:c.blessedChoiceLevel??level};
}
