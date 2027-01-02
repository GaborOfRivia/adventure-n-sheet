import {cleanKit,type Kit} from "./trapper";
import {cleanStorm,type Storm} from "./thunderlord";
import {cleanMech,type Mech} from "./mech";
import type {Furnace} from "./forgeknight";
import {cleanStock,type Stock} from "./calibaron";
import {foes,type Foe} from "./blades";
import {plate,type Plate} from "./armiger";
import {loadOpus,type Opus} from "./opus";
import {custom,runes,wards,validKey} from "./forge";
import {activeMasteries,cleanProjects,slots as craftSlots,weaponBonus,type Project} from "./craftsman";
import {cleanDragon,type DragonState} from "./dragonBanner";
import {cleanMarks,type Mark as FlankMark,loadCompanion as loadCaptain,type Companion as CaptainCompanion} from "./captain";
import {cleanXeno,type Xeno} from "./xeno";
import {loadRing,loadReprisals,type Reprisal} from "./venomsmith";
import {cleanRanch,type Ranch} from "./oozeRancher";
import {cleanMutation,type MutationState} from "./mutagenist";
import {loadTimers,shields,type Timed} from "./madBomber";
import {loadDynamo,dynamoKey,type DynamoState} from "./dynamo";
import {cleanStudies,loadCompanion,type HomunculusState} from "./alchemistStudies";
import {cleanDiscoveries} from "./discoveries";
import {known as knownBombs} from "./bombRolls";
import {loadPotions,cleanVials} from "./brewing";
import {reconcilePrayers} from "./invocations";
import {reconcileMage} from "./sorcerer";
import {isElement} from "./dragonMagic";
import {reconcileRanger} from "./rangerState";
import rangerTraits from "@/data/rules/ranger-class-2024.json";
import {normalizeBeast,type Companion} from "./primalBeast";
import { ABILITY_IDS, SKILLS, type AbilityId } from "./rules";
import { BACKGROUNDS, CLASSES, SPECIES, SRD_CONTENT } from "./rules";
import type { ContentPack } from "@/types/rules";
import { WEAPON_CATALOG } from "./weapons";

/** 0 = none, 1 = proficient, 2 = expertise */
export type ProfLevel = 0 | 1 | 2;
export const CONDITION_IDS = [
  "charmed",
  "deafened",
  "blinded",
  "frightened",
  "grappled",
  "invisible",
  "incapacitated",
  "paralyzed",
  "petrified",
  "poisoned",
  "prone",
  "restrained",
  "stunned",
  "unconscious",
] as const;
export type ConditionId = (typeof CONDITION_IDS)[number];

export const DAMAGE_TYPES = [
  "bludgeoning", "piercing", "slashing", "acid", "cold", "fire", "force",
  "lightning", "necrotic", "poison", "psychic", "radiant", "thunder",
] as const;
export type DamageType = (typeof DAMAGE_TYPES)[number];
export type DefenseKind = "resistance" | "immunity" | "vulnerability";
export interface ActiveDefense {
  id: string;
  kind: DefenseKind;
  damageType: DamageType;
  active: boolean;
  source: "manual" | "spell" | "feature";
  sourceId?: string;
  remainingSeconds?: number;
}

export const WEAPON_PROPERTIES = ["ammunition", "finesse", "heavy", "light", "loading", "reload", "reach", "thrown", "two-handed", "two-handed-unless-mounted", "versatile"] as const;
export type WeaponProperty = (typeof WEAPON_PROPERTIES)[number];
export const WEAPON_MASTERIES = ["cleave", "graze", "nick", "push", "sap", "slow", "topple", "vex"] as const;
export type WeaponMastery = (typeof WEAPON_MASTERIES)[number];

export function batteringRootsMasteryOptions(currentMastery?: WeaponMastery): ("push" | "topple")[] {
  return (["push", "topple"] as const).filter((mastery) => mastery !== currentMastery);
}

export const BARBARIAN_WEAPON_MASTERY_WEAPONS = [
{ id: "club", label: "Bunkósbot (Club)" }, { id: "dagger", label: "Tőr (Dagger)" },
{ id: "greatclub", label: "Nagy bunkósbot (Greatclub)" }, { id: "handaxe", label: "Kézi fejsze (Handaxe)" },
{ id: "javelin", label: "Hajítódárda (Javelin)" }, { id: "light-hammer", label: "Könnyű pöröly (Light Hammer)" },
{ id: "mace", label: "Buzogány (Mace)" }, { id: "quarterstaff", label: "Harci bot (Quarterstaff)" },
{ id: "sickle", label: "Sarló (Sickle)" }, { id: "spear", label: "Lándzsa (Spear)" },
{ id: "battleaxe", label: "Harci fejsze (Battleaxe)" }, { id: "flail", label: "Cséphadaró (Flail)" },
{ id: "glaive", label: "Pallosbot (Glaive)" }, { id: "greataxe", label: "Nagy fejsze (Greataxe)" },
{ id: "greatsword", label: "Nagy kard (Greatsword)" }, { id: "halberd", label: "Alabárd (Halberd)" },
{ id: "lance", label: "Lovagi lándzsa (Lance)" }, { id: "longsword", label: "Hosszúkard (Longsword)" },
{ id: "maul", label: "Nehéz pöröly (Maul)" }, { id: "morningstar", label: "Hajnalcsillag (Morningstar)" },
{ id: "pike", label: "Pika (Pike)" }, { id: "rapier", label: "Rapír (Rapier)" },
{ id: "scimitar", label: "Handzsár (Scimitar)" }, { id: "shortsword", label: "Rövidkard (Shortsword)" },
{ id: "trident", label: "Szigony (Trident)" }, { id: "war-pick", label: "Harci csákány (War Pick)" },
{ id: "warhammer", label: "Harci pöröly (Warhammer)" }, { id: "whip", label: "Ostor (Whip)" },
] as const;
export function barbarianWeaponMasteryCount(level: number): number {
  return level >= 10 ? 4 : level >= 4 ? 3 : level >= 1 ? 2 : 0;
}

/** 2024 PHB Fighter Weapon Mastery choices: 3, then +1 at levels 4, 10, and 16. */
export function fighterWeaponMasteryCount(level: number): number {
  return level >= 16 ? 6 : level >= 10 ? 5 : level >= 4 ? 4 : level >= 1 ? 3 : 0;
}

export interface Attack {
  masterwork?:boolean;
  pendingMasterwork?:boolean;
  masterworkActive?:boolean;
  plannedType?:string;
  plannedMasteries?:string[];
  extraMasteries?:string[];
  plannedRune?:keyof typeof runes;
  rune?:keyof typeof runes;
  electric?:boolean;
  explosive?:boolean;
  magazine?:boolean;
  honed?:boolean;
  bane?:Foe;
  id: string;
  name: string;
  ability: AbilityId;
  proficient: boolean;
  bonus: number;
  damage: string;
  damageType: string;
  /** Whether this attack uses a melee or ranged weapon; omitted for unclassified attacks. */
  attackType?: "melee" | "ranged";
  /** Weapon properties from the 2024 rules; omitted for attacks without a weapon. */
  weaponProperties?: WeaponProperty[];
  /** The weapon's normal mastery property, if it has one. */
  weaponType?: string;
  /** Selected weapon from the 2024 PHB weapon catalog. */
  weaponId?: string;
  /** Weapon range in feet, when the weapon has a Thrown or Ammunition range. */
  weaponNormalRange?: number;
  weaponLongRange?: number;
  /** Ammunition type for ranged weapons. */
  ammunitionType?: string;
  /** Alternate damage dice when a Versatile weapon is used with two hands. */
  versatileDamage?: string;
  /** Whether a Versatile weapon is currently being used with two hands. */
  usingTwoHands?: boolean;
  /** Whether the character is mounted when using a Lance. */
  usingMount?: boolean;
  mastery?: WeaponMastery;
  /** Additional mastery option selected for the World Tree's Battering Roots feature. */
  batteringRootsMastery?: "push" | "topple";
}

export interface ClassLevel {
  classId: string;
  level: number;
}

export interface CharacterResourceState {
  hitDice?: Record<string, number>;
  featureUses?: Record<string, number>;
  spellSlots?: Record<string, number>;
  deathSaves?: { successes: number; failures: number; instantDeath?: boolean };
}

export type EquipmentSlot = "armor" | "shield" | "head" | "cloak" | "hands" | "feet" | "ring" | "neck" | "belt" | "other";
export const currencies = ["cp","sp","ep","gp","pp"] as const;
export interface EquipmentEntry {
  temporaryCraft?:boolean;
  plannedCustomization?:keyof typeof custom;
  plannedWard?:keyof typeof wards;
  plannedIntegration?:string;
  customization?:keyof typeof custom;
  ward?:keyof typeof wards;
  integratedId?:string;
  reinforced?:boolean;
  masterwork?:boolean;
  pendingMasterwork?:boolean;
  armorEnchantBonus?:number;
  kind?: "weapon" | "consumable" | "gear";
  magic?: boolean;
  attuned?: boolean;
  dawn?:{max:number;left:number;gain:number;selected:boolean};
  attackId?: string;
  id: string;
  itemId?: string;
  name: string;
  quantity: number;
  weight: number;
  equipped: boolean;
  slot: EquipmentSlot;
  armorClass?: number;
  armorType?: "light" | "medium" | "heavy";
  dexterityCap?: number;
  stealthDisadvantage?: boolean;
  strengthRequirement?: number;
  shieldBonus?: number;
  description?: string;
}
export interface WildShapeAttack {
  id: string;
  name: string;
  attackBonus: number;
  reach?: string;
  range?: string;
  damage: string;
  damageType: string;
  effect?: string;
}

export interface WildShapeForm {
  id: string;
  name: string;
  creatureType: string;
  size: "tiny" | "small" | "medium" | "large" | "huge";
  challengeRating: string;
  armorClass: number;
  hitPoints: number;
  speeds: Partial<Record<"walk" | "climb" | "swim" | "fly" | "burrow", number>>;
  senses: string[];
  traits: string[];
  actions: string[];
  /** Optional action-economy entries, kept separate for clear stat-block display. */
  bonusActions?: string[];
  reactions?: string[];
  attacks?: WildShapeAttack[];
  /** Beast Strength, Dexterity, and Constitution; the Druid retains Int/Wis/Cha. */
  abilityScores?: Partial<Record<"str" | "dex" | "con", number>>;
  /** Final stat-block bonuses, used only when higher than the character's bonus. */
  skillBonuses?: Record<string, number>;
  savingThrowBonuses?: Partial<Record<AbilityId, number>>;
  /** Damage resistances granted by the Beast form. */
  damageResistances?: string[];
  notes?: string;
}

export type EldritchKnightAttackSource = "normal" | "surge";
export interface EldritchKnightAttackAction { used: number; warMagicUsed: boolean; improvedWarMagicUsed?: boolean }

export interface Character {
  linkedMiniId?: string;
  miniDisplay?: {model?:import("../components/builtInMinis").IncludedName;campaign?:string};
  portraitId?: string;
  /** Persisted Owlbear Rodeo CHARACTER image token assigned to this sheet. */
  linkedToken?: { id: string; name: string; sceneId: string; characterId?: string };
  /** Preferred active token copies by scene ID, persisted with the character. */
  linkedTokenSceneChoices?: Record<string, string>;
  /** Manual combat/turn tracking for turn-start class features. */
  combatActive?: boolean;
  fighterChampionTurnStarted?: boolean;
  /** Once per turn limit of the Monk Stunning Strike option. */
  paladinSenseRounds?: number;
  monkFleetClosed?: boolean;
  monkPalm?: {target:string; days:number};
  ordinaryWeaponUsed?:boolean;
  monkAttacksUsed?: number;
  monkOtherAction?: boolean;
  monkStunningStrikeUsedThisTurn?: boolean;
  /** Once per Monk turn, Warrior of Mercy may add Hand of Harm to a hit. */
  monkMercyHandOfHarmUsedThisTurn?: boolean;
  monkSelfRestorationUsedThisTurn?: boolean;
  /** Remaining full turn intervals of Monk Superior Defense. */
  monkCloakRounds?: number;
  monkElementRounds?: number;
  monkStrideTargets?: string[];
  monkEpitomeUsed?: boolean;
  monkElement?: "acid"|"cold"|"fire"|"lightning"|"thunder";
  monkSuperiorDefenseRounds?: number;
  monkMercyFlurryHealingAvailable?: boolean;
  /** Flurry strikes remaining available as free Hand of Healing substitutions. */
  monkFlurryRemaining?: number;
  monkMercyFlurryHealingRemaining?: number;
  /** Whether the current Flurry attack sequence can waive Hand of Harm's Focus cost. */
  monkMercyFlurryHarmWindowActive?: boolean;
  /** Hand of Ultimate Mercy: once per long rest. */
  monkMercyUltimateUsedSinceLongRest?: boolean;
  /** Shadow Arts Darkness cast is currently active (manual concentration tracking). */
  monkShadowDarknessActive?: boolean;
  monkShadowDarknessMapMarkerId?: string;
  monkShadowDarknessMapSceneId?: string;
  monkShadowDarknessMoveAvailable?: boolean;
  /** Shadow Step's next melee attack roll has Advantage until the end of this turn. */
  monkShadowStepMeleeAdvantage?: boolean;
  // Only for the immediate follow-up. Do not restore it when loading a sheet.
  monkShadowStrikePending?: boolean;
  heroicInspiration?: boolean;
  /** Per-round action economy markers; manually adjustable and reset at the start of a new turn. */
  turnActionUsage?: { action: boolean; bonusAction: boolean; reaction: boolean };
  /** Action Surge can be used only once per turn, even when two uses are available. */
  fighterActionSurgeUsedThisTurn?: boolean;
  version: 1;
  name: string;
  alignment: string;
  notes: string;
  classId: string;
  level: number;
  experiencePoints: number;
  advancementMode: "xp" | "milestone";
  /** Rolled or fixed Hit Die values, indexed by class level (0-based). */
  hitPointGains?: Record<string, number[]>;
  classLevels: ClassLevel[];
  subclasses?: Record<string, string>;
  divineOrder?: "protector" | "thaumaturge";
  divineOrderCantripId?: string;
  /** Chosen Druid Primal Order; Magician grants one additional Druid cantrip. */
  druidPrimalOrder?: "magician" | "warden";
  /** The Circle of the Land terrain selected after a Long Rest. */
  druidLandType?: "arid" | "polar" | "temperate" | "tropical";
  /** A Long Rest has completed; the Circle of the Land terrain may be changed. */
  druidLandChoiceAvailable?: boolean;
  /** A long rest has just completed; Druid prepared spells may now be changed. */
  druidSpellPreparationAvailable?: boolean;
  /** Druid level at which the last cantrip replacement was made. */
  druidCantripReplacementLastChangedAtLevel?: number;
  blessedStrikes?: "divine-strike" | "potent-spellcasting";
  /** Active Trickery Domain Blessing of the Trickster on this character. */
  tricksterBlessingActive?: boolean;
  /** Whether the Barbarian Rage is currently active. */
  barbarianRageActive?: boolean;
  /** Whether the current turn is the turn in which Rage must be extended to continue. */
  barbarianRageExtensionDue?: boolean;
  /** Whether Rage has been extended during the current turn. */
  barbarianRageExtendedThisTurn?: boolean;
  /** Whether the Berserker used its Retaliation reaction this round. */
  barbarianBerserkerRetaliationUsedThisRound?: boolean;
  /** Whether Persistent Rage restored Rage uses since the last Long Rest. */
  barbarianPersistentRageUsedSinceLongRest?: boolean;
  /** Whether an initiative roll has made Persistent Rage's restoration available. */
  barbarianPersistentRageRestorationAvailable?: boolean;
  barbarianWeaponMasteryChoices?: string[];
  barbarianWeaponMasteryChangedSinceLongRest?: boolean;
  fighterWeaponMasteryChoices?: string[];
  fighterWeaponMasteryChangedSinceLongRest?: boolean;
  /** Maneuvers learned by the Battle Master; selected from the PHB 2024 list. */
  fighterBattleMasterManeuverIds?: string[];
  /** Ability used to calculate Battle Master maneuver saving throw DC. */
  fighterBattleMasterSaveAbility?: "str" | "dex";
  /** Number of Battle Master Superiority Dice expended since the last rest. */
  fighterBattleMasterSuperiorityDiceUsed?: number;
  /** Whether Relentless replaced a Superiority Die this turn. */
  fighterBattleMasterRelentlessUsedThisTurn?: boolean;
  fighterBattleMasterLungingDieSides?: number;
  /** Whether Know Your Enemy's free use has been expended since the last Long Rest. */
  fighterBattleMasterKnowYourEnemyUsedSinceLongRest?: boolean;
  /** Temporary Psi Warrior effects, independent of the shared energy-die resource pool. */
  psiWarriorStrikeUsedThisTurn?: boolean;
  psiWarriorGuardedMindAvailable?: boolean;
  psiWarriorLeapActive?: boolean;
  psiWarriorBulwarkRounds?: number;
  psiWarriorBulwarkSelf?: boolean;
  psiWarriorBulwarkTargets?: string[];

  paladinStyle?: string;
  paladinLightSources?: string[];
  paladinLightUsed?: boolean;
  sacredWeapon?: {id:string;weapon:string;rounds:number};
  devotionCover?: boolean;
  enmity?: {id:string;name:string;rounds:number};
  angelRounds?: number;
  angelSpent?: boolean;
  integratedUsed?:boolean;
  opus?:Opus;
  craftNotes?:string[];
  craftFlight?:boolean;
  craftStyle?:string;
  craftStart?:"A"|"B"|"C"|"tools"|"manual";
  craftStyleLevel?:number;
  craftWeapons?:string[];
  guildChoices?:string[];
  guildChoiceLevel?:number;
  severedSlots?:number;
  craftUsed?:string[];
  craftMounted?:string;
  trapKit?:Kit;
  storm?:Storm;
  mech?:Mech;
  furnace?:Furnace;
  repairForge?:boolean;
  burstSpent?:number;
  exploded?:boolean;
  stock?:Stock[];
  fitted?:boolean;
  supplied?:boolean;
  suppressed?:boolean;
  bladeKinds?:string[];
  bladeUsed?:boolean;
  etched?:boolean;
  plate?:Plate;
  guildShield?:boolean;
  guildStrike?:string;
  guildRechargeUsed?:boolean;
  craftSwap?:boolean;
  projects?:Project[];
  captainStyle?:string;
  captainWeapons?:string[];
  raidFrom?:"melee"|"ranged";
  raidNext?:"melee"|"ranged";
  pirateHit?:boolean;
  dirtyUsed?:boolean;
  footUsed?:boolean;
  deckActive?:boolean;
  pirateFlanks?:FlankMark[];
  sandMarks?:FlankMark[];
  flanking?:FlankMark[];
  dragonBanner?:DragonState;
  daggerDodge?:boolean;
  daggerDisengage?:boolean;
  captainLocks?:boolean[];
  holyCantrips?:string[];
  auraRounds?:number;
  auraChoice?:boolean;
  holyWard?:DamageType;
  radiantUsed?:boolean;
  eagleEyeUsed?:boolean;
  wallRounds?:number;
  lionHit?:"critical"|"normal";
  lionRefund?:boolean;
  lionTarget?:string;
  lionGuard?:string;
  captainLeader?:boolean;
  captainBlitz?:boolean;
  captainStrike?:boolean;
  cohort?:CaptainCompanion;
  rangerStyle?: string;
  rangerTraining?: string;
  rogueExpertise?:string[];
  rogueLanguage?:string;
  rogueSkill?:string;
  rogueMastery?:string[];
  rogueLocks?:boolean[];
  rogueUsed?:boolean;
  rogueBonus?:string;
  rogueAim?:boolean;
  trickCantrips?:string[];
  trickPrepared?:string[];
  trickCantripLevel?:number;
  trickPreparedLevel?:number;
  trickStolen?:string;
  trickSpent?:boolean;
  trickHand?:boolean;
  soulSpent?:number;
  soulWhispered?:boolean;
  soulLink?:string;
  discoveries?:string[];
  discoverySwap?:boolean;
  brewingBonus?:number;
  bombFormulas?:string[];
  homunculus?:HomunculusState;
  studyIds?:string[];
  studySpent?:number[];
  studySwap?:boolean;
  dynamo?:DynamoState;
  ringPoison?:string;
  reprisals?:Reprisal[];
  stoneDestroyed?:boolean;
  xeno?:Xeno;
  ranch?:Ranch;
  mutation?:MutationState;
  blastShield?:DamageType;
  shieldReady?:boolean;
  timedBombs?:Timed[];
  miracleSerum?:boolean;
  resurrectionPotions?:number;
  vialGroups?:string[];
  lazarusUsed?:boolean;
  bombTurn?:{formula?:boolean;pending?:string;prime?:boolean;improved?:boolean;area?:boolean};
  bombSwap?:boolean;
  alchemistPotions?:string[];
  soulVeil?:boolean;
  soulVeilUsed?:boolean;
  soulRendUsed?:boolean;
  soulSecond?:boolean;
  dragonElement?:import("./dragonMagic").DragonElement;
  wildNote?:string;
  wildRepeat?:number;
  wildHeal?:number;
  wildResist?:number;
  wildQuick?:number;
  wildShield?:number;
  wildExtra?:boolean;
  wildChecked?:boolean;
  tidesSpent?:boolean;
  tamedSpent?:boolean;
  tidesReady?:boolean;
  pactUsed?:string[];
  bond?:import("./bonds").Bond;
  familiar?:import("./bonds").Familiar;
  prayers?:string[];
  gazeTarget?:string; gazeTurns?:number;
  pageNames?:string[]; pageSpent?:boolean;
  mindTarget?:string;
  awakenedRounds?:number;
  mindEdge?:boolean;
  sightSpent?:boolean;
  darkSpent?:number;
  fiendWard?:DamageType;
  wardOpen?:boolean;
  hurlSpent?:boolean;
  hurlTurn?:boolean;
  lightSpent?:number;
  radiantUsed?:boolean;
  searingSpent?:boolean;
  archSpent?:number;
  archVeil?:boolean;
  archWardSpent?:boolean;
  illusionSpells?:string[];
  illusionTrick?:string;
  phantasmSpent?:string[];
  duplicateUsed?:boolean;
  realObjects?:{name:string;rounds:number}[];
  evokerSpells?:string[];
  overchannelUses?:number;
  divinerSpells?:string[];
  portents?:number[];
  portentUsed?:boolean;
  portentIndex?:number;
  thirdEye?:"dark"|"read"|"invisible";
  arcaneWard?:number;
  abjurerSpells?:string[];
  breakerSlot?:string;
  wizardMastery?:string[];
  wizardSignatures?:string[];
  wizardSignatureSpent?:string[];
  wizardMasterySwap?:boolean;
  wizardTricks?:string[];
  wizardLearned?:string[];
  wizardCopied?:string[];
  wizardPrepared?:string[];
  wizardStudy?:string;
  wizardRecoverOpen?:boolean;
  wizardRecovered?:boolean;
  wizardPrepareOpen?:boolean;
  wizardSwap?:boolean;
  wizardTrickSwap?:boolean;
  pactPrepared?:string[];
  arcana?:string[];
  arcanaSpent?:number[];
  pactChanges?:Record<string,number>;
  pactTricks?:string[];
  tomeTricks?:string[];
  tomeRituals?:string[];
  prayerSwap?:number;
  depthsSpent?:boolean;
  pactRiteSpent?:boolean;
  patronContactSpent?:boolean;
  wingRounds?:number;
  wingsSpent?:boolean;
  dragonSummonSpent?:boolean;
  balanceSpent?:number;
  orderWard?:{target:string;dice:number};
  orderRounds?:number;
  tranceSpent?:boolean;
  cavalcadeSpent?:boolean;
  orderSign?:number;
  mindLink?:string;
  mindRounds?:number;
  mutations?:string[];
  mutationRounds?:number;
  imploded?:boolean;
  sorcerySpent?:number;
  sorceryBonus?:Record<string,number>;
  sorceryRestored?:boolean;
  innateRounds?:number;
  sorceryFree?:boolean;
  sorceryQuick?:boolean;
  sorceryLeveled?:boolean;
  sorceryKit?:"A"|"B";
  sorceryChoices?:string[];
  sorcerySwaps?:Record<string,number>;
  thiefInitiative?:number;
  thiefFirstDone?:boolean;
  assassinTools?:boolean;
  rogueKit?:"A"|"B";
  rangerKit?: "A"|"B";
  rangerWeapons?: string[];
  rangerLocks?: boolean[];
  hunterPrey?: "slayer"|"horde";
  hunterTactic?: "escape"|"multi";
  hunterPreySwap?: boolean;
  hunterTacticSwap?: boolean;
  hunterUsed?: boolean;
  hunterSpread?: boolean;
  hunterWard?: DamageType;
  hunterTargets?: string[];
  hunterOpening?: {weapon:string;target:string};
  hunterLore?: {token?:string;name:string;notes:string[]};
  gloomStarted?:boolean;
  gloomOrigin?:string;
  gloomFear?:{id:string;name:string;dc:number;result:"pending"|"saved"|"afraid"}[];
  gloomOpening?: boolean;
  gloomLeap?: boolean;
  gloomUsed?: boolean;
  gloomExtra?: string;
  gloomSave?: "int"|"cha";
  gloomSkipWis?: boolean;
  feySkill?: string;
  feyGift?: number;
  feyEffects?: {id:string;name:string;dc:number;fear:boolean;pending:boolean;rounds:number}[];
  feyHits?: string[];
  rangerExpertise?: string[];
  rangerLanguages?: string[];
  rangerCantrips?: string[];
  rangerCantripLevel?: number;
  rangerPrepared?: string[];
  rangerSwap?: boolean;
  exhaustion?: number;
  companion?: Companion;
  beastSwap?: boolean;
  rangerVeil?: number;
  athleteRounds?: number;
  legendRounds?: number;
  legendSpent?: boolean;
  legendHit?: boolean;
  gloryDefenseUsed?: number;
  inspiringReady?: boolean;
  sentinelArmed?: boolean;
  sentinelSpent?: boolean;
  elderRounds?: number;
  elderSpent?: boolean;
  nimbusRounds?: number;
  nimbusSpent?: boolean;
  paladinGuard?: {id:string;name:string};
  paladinWeapons?: string[];
  paladinPrepared?: string[];
  paladinSwap?: boolean;
  paladinWeaponLocks?: boolean[];
  blessedCantrips?: string[];
  blessedChoiceLevel?: number;
  fighterFightingStyleFeatIds?: string[];
  /** Whether Action Surge has already been used on the current turn. */
  fighterActionSurgeUsedThisTurn?: boolean;
  /** Whether the character wears heavy armor; undefined preserves legacy armor behavior. */
  wearingHeavyArmor?: boolean;
  /** Whether Instinctive Pounce movement is still available for the current Rage. */
  barbarianInstinctivePounceAvailable?: boolean;
  /** Whether Reckless Attack is active until the start of the next turn. */
  barbarianRecklessAttackActive?: boolean;
  /** Whether the character has made their first attack roll on the current turn. */
  barbarianFirstAttackRollMadeThisTurn?: boolean;
  /** Once-per-turn damage features used by the selected Barbarian path. */
  barbarianFrenzyUsedThisTurn?: boolean;
  /** Whether Brutal Strike has been used during the current turn. */
  barbarianBrutalStrikeUsedThisTurn?: boolean;
  barbarianDivineFuryUsedThisTurn?: boolean;
  barbarianDivineFuryDamageType?: "radiant" | "necrotic";
  /** Extra skill proficiency selected from the Barbarian skill list through Primal Knowledge. */
  barbarianPrimalKnowledgeSkill?: string;
  /** College of Lore's three additional skill proficiencies. */
  bardLoreBonusSkills?: string[];
  /** Two always-prepared Cleric, Druid, or Wizard spells learned through College of Lore. */
  bardLoreMagicalDiscoverySpellIds?: string[];
  /** Bard level at which the last College of Lore Magical Discovery choice was made. */
  bardLoreMagicalDiscoveryLastChangedAtLevel?: number;
  /** Bard level at which a prepared spell was last replaced. */
  bardSpellReplacementLastChangedAtLevel?: number;
  /** Bard level at which a cantrip was last replaced. */
  bardCantripReplacementLastChangedAtLevel?: number;
  /** Inventory IDs of the two bonded weapons; no reset on rests. */
  fighterEldritchKnightBondedWeaponIds?: string[];
  fighterEldritchKnightArcaneChargeUsedThisTurn?: boolean;
  fighterEldritchStrikeTargets?: Array<{ name: string; turnStartsRemaining: number }>;
  /** Attacks spent within each distinct Attack action in the current turn. */
  fighterEldritchKnightAttackActions?: Partial<Record<EldritchKnightAttackSource, EldritchKnightAttackAction>>;
  /** Fighter level at which the Eldritch Knight last replaced a Wizard cantrip. */
  fighterEldritchKnightCantripReplacementLastChangedAtLevel?: number;
  /** Fighter level at which the Eldritch Knight last replaced a prepared Wizard spell. */
  fighterEldritchKnightSpellReplacementLastChangedAtLevel?: number;
  /** Bard Expertise skill selections (up to two at Bard 2, four at Bard 9). */
  bardExpertiseSkills?: string[];
  /** Whether College of Glamour Unbreakable Majesty is currently active. */
  unbreakableMajestyActive?: boolean;
  /** Whether Unbreakable Majesty has already triggered during the current creature turn. */
  unbreakableMajestyTriggeredThisTurn?: boolean;
  /** Selected Path of the Wild Heart option for the current/next Rage. */
  barbarianWildHeartRageChoice?: "bear" | "eagle" | "wolf";
  /** Chosen level-6 Path of the Wild Heart aspect. */
  barbarianWildHeartAspectChoice?: "owl" | "panther" | "salmon";
  /** Locks the selected Wild Heart aspect until the next Long Rest. */
  barbarianWildHeartAspectLockedUntilLongRest?: boolean;
  /** Chosen level-14 Power of the Wilds option for the current/next Rage. */
  barbarianWildHeartPowerChoice?: "falcon" | "lion" | "ram";
  /** Whether the Lion's 5-foot aura is currently being applied to an enemy attack. */
  barbarianWildHeartLionAuraApplied?: boolean;
  /** Whether the Ram's current target is Large or smaller. */
  barbarianWildHeartRamTargetEligible?: boolean;
  /** Whether the Ram's Prone effect has been applied to the current target. */
  barbarianWildHeartRamProneApplied?: boolean;
  /** Whether the current attack target is within 5 feet of this Barbarian for Wolf. */
  barbarianWildHeartWolfTargetNearby?: boolean;
  /** Names of allies currently tracked as benefiting from the Wild Heart Wolf aura. */
  barbarianWildHeartWolfAllies?: string[];
  /** Whether the Wild Heart Eagle has used its combined Dash and Disengage Bonus Action this turn. */
  barbarianWildHeartEagleBonusActionUsedThisTurn?: boolean;
  /** Whether the World Tree's Life-Giving Force has been used this turn. */
  barbarianWorldTreeLifeGivingForceUsedThisTurn?: boolean;
  /** Whether the World Tree's Vitality Surge temp HP choice is still available for the current Rage. */
  barbarianWorldTreeVitalitySurgeAvailable?: boolean;
  /** Whether the World Tree's Branches of the Tree reaction has been used since the last turn reset. */
  barbarianWorldTreeBranchesReactionUsed?: boolean;
  /** Whether the World Tree 150-foot group teleport has been used during the current Rage. */
  barbarianWorldTreeTravel150UsedThisRage?: boolean;
  /** Whether the World Tree teleport granted on Rage activation is still available this turn. */
  barbarianWorldTreeFreeTeleportAvailable?: boolean;
  /** Whether the World Tree teleport has been used this turn. */
  barbarianWorldTreeTeleportUsedThisTurn?: boolean;
  /** Spent d12s from the Zealot Warrior of the Gods healing pool since the last Long Rest. */
  barbarianZealotHealingDiceSpent?: number;
  /** Whether Fanatical Focus has been used during the current Rage. */
  barbarianZealotFanaticalFocusUsedThisRage?: boolean;
  /** Whether Zealous Presence has been used since the last Long Rest. */
  barbarianZealotZealousPresenceUsedSinceLongRest?: boolean;
  /** Whether the Zealot's divine warrior form is active; it lasts up to one minute independently of Rage. */
  barbarianZealotRageOfTheGodsActive?: boolean;
  /** Number of the Zealot's turn starts elapsed since Rage of the Gods was activated (10 rounds = 1 minute). */
  barbarianZealotRageOfTheGodsRoundsElapsed?: number;
  /** Whether to activate Rage of the Gods automatically with the next Rage activation. */
  barbarianZealotRageOfTheGodsOnNextRage?: boolean;
  /** Whether Rage of the Gods has been used since the last Long Rest. */
  barbarianZealotRageOfTheGodsUsedSinceLongRest?: boolean;
  /** Whether the Zealot has used the Rage of the Gods rescue reaction this round. */
  barbarianZealotRescueReactionUsedThisRound?: boolean;
  invokeDuplicityActive?: boolean;
  invokeDuplicityLocation?: string;
  divineStrikeDamageType?: "radiant" | "necrotic";
  /** Long rests remaining before Divine Intervention recharges after Greater Divine Intervention. */
  divineInterventionCooldown?: number;
  warGodsBlessing?: { shieldOfFaith?: { targetName: string; targetIsSelf: boolean; roundsRemaining: number }; spiritualWeapon?: { location: string; roundsRemaining: number } };
  /** The currently active concentration spell, if any. */
  concentrationSpell?: { realityReady?:boolean; spectralHp?:number; hexTokenId?:string; hexAbility?:string; thrallHit?:boolean; psychicCast?:boolean; extended?:boolean; quarryId?: string; quiverShots?: number; spellId: string; name: string; duration?: string; remainingSeconds?: number; slotLevel?: number; targetIsSelf?: boolean; damageType?: DamageType; targetNames?: string[]; targetLimit?: number };
  /** Active non-concentration spells with a finite, trackable duration. */
  activeSpellEffects?: Array<{ realityReady?:boolean; thrallTemp?:number; sharedWithBeast?: boolean; arrowsLeft?: number; spellId: string; name: string; duration?: string; remainingSeconds: number; permanent?: boolean; targetIsSelf?: boolean; damageType?: DamageType; slotLevel?: number; hpBonus?: number; creatureTypes?: Array<"aberration" | "celestial" | "elemental" | "fey" | "fiend" | "undead">; damageDealt?: number; dailyDamageUsed?: boolean; glyphMode?: "explosive" | "spell"; glyphSpellId?: string; glyphTrigger?: string; glyphTriggered?: boolean }>;
  /** Manually selected or automatically granted defenses affecting this character. */
  activeDefenses?: ActiveDefense[];
  featIds?: string[];
  itemIds?: string[];
  /** Full player-managed inventory; itemIds remains for legacy saves. */
  equipment?: EquipmentEntry[];
  coins?: Partial<Record<typeof currencies[number], number>>;
  carryFactor?: number;
  /** Saved Beast forms for the Druid Wild Shape page. */
  wildShapeForms?: WildShapeForm[];
  /** ID of the currently active saved Wild Shape form. */
  activeWildShapeFormId?: string;
  /** Remaining Wild Shape duration in seconds; elapsed in-world time is advanced manually. */
  wildShapeRemainingSeconds?: number;
  /** Whether one known Beast form has been replaced since the last Long Rest. */
  druidWildShapeFormChangedSinceLongRest?: boolean;
  /** Whether the Druid can replace one known Beast form after the most recent Long Rest. */
  druidWildShapeFormReplacementAvailable?: boolean;
  /** Whether the Druid's Wild Companion familiar is currently summoned. */
  druidWildCompanionActive?: boolean;
  /** Whether Wild Resurgence's spell-slot-to-Wild-Shape option was used this turn. */
  druidWildResurgenceUsedThisTurn?: boolean;
  /** Whether Wild Resurgence's Wild-Shape-to-1st-level-slot option was used since the last Long Rest. */
  druidWildResurgenceUsedSinceLongRest?: boolean;
  /** Druid's level 7 Elemental Fury choice. */
  druidElementalFuryChoice?: "potent-spellcasting" | "primal-strike";
  /** Damage type chosen for Primal Strike when it is triggered. */
  druidPrimalStrikeDamageType?: "cold" | "fire" | "lightning" | "thunder";
  /** Whether Primal Strike has been used this turn. */
  druidPrimalStrikeUsedThisTurn?: boolean;
  /** Whether Archdruid's Nature Magician has been used since the last Long Rest. */
  druidArchdruidNatureMagicianUsedSinceLongRest?: boolean;
  /** Remaining Moonlight Step uses; undefined means the Wisdom-based maximum. */
  druidMoonlightStepUses?: number;
  /** Advantage on the next attack roll granted by Moonlight Step. */
  druidMoonlightStepAdvantageUntilTurnEnd?: boolean;
  /** Whether Lunar Form's extra radiant damage has been used this turn. */
  druidLunarFormUsedThisTurn?: boolean;
  druidNaturalRecoveryAvailable?: boolean;
  druidNaturalRecoveryUsedSinceLongRest?: boolean;
  druidNaturalRecoveryLevelsRecovered?: number;
  druidNaturalRecoveryFreeCastUsedSinceLongRest?: boolean;
  druidNatureSanctuaryActive?: boolean;
  druidNatureSanctuaryRemainingSeconds?: number;
  druidNatureSanctuaryLocation?: string;
  druidWrathOfSeaActive?: boolean;
  druidWrathOfSeaRemainingSeconds?: number;
  druidWrathOfSeaManifestMode?: "self" | "ally" | "both";
  druidWrathOfSeaCenterName?: string;
  druidStarryFormActive?: boolean;
  druidStarryFormRemainingSeconds?: number;
  druidStarryFormConstellation?: "archer" | "chalice" | "dragon";
  druidCosmicOmenResult?: "weal" | "woe";
  druidCosmicOmenUses?: number;
  spellIds?: string[];
  /** Eldritch Knight selections are stored separately from other multiclass spell lists. */
  fighterEldritchKnightCantripIds?: string[];
  fighterEldritchKnightPreparedSpellIds?: string[];
  /** Prepared leveled spells; spellIds still stores selected/known spells. */
  preparedSpellIds?: string[];
  resources?: CharacterResourceState;
  conditions: ConditionId[];
  speciesId: string;
  backgroundId: string;
  abilityMethod: "standard" | "point-buy" | "manual";
  boostMode: "two" | "three";
  backgroundBoosts: AbilityId[];
  classSkills: string[];
  abilities: Record<AbilityId, number>;
  saves: Record<AbilityId, ProfLevel>;
  skills: Record<string, ProfLevel>;
  acOverride: number | null;
  /** Temporary equipment flags until equipped item data drives armor and shield AC. */
  wearingArmor?: boolean;
  usingShield?: boolean;
  hp: { current: number; max: number; temp: number };
  speed: number;
  initiativeBonus: number;
  attacks: Attack[];
}

const abilityRecord = <T>(v: T) =>
  Object.fromEntries(ABILITY_IDS.map((a) => [a, v])) as Record<AbilityId, T>;

export function defaultCharacter(): Character {
  const defaults: Record<AbilityId, number> = {
    str: 15,
    dex: 14,
    con: 13,
    int: 12,
    wis: 10,
    cha: 8,
  };
  const background = BACKGROUNDS.find((item) => item.id === "soldier")!;
  const characterClass = CLASSES.find((item) => item.id === "fighter")!;
  const classSkillOptions =
    characterClass.skillOptions === "any"
      ? SKILLS.map((skill) => skill.id)
      : characterClass.skillOptions;
  const classSkills = classSkillOptions
    .filter((skill) => !background.skills.includes(skill))
    .slice(0, characterClass.skillChoices);
  const saves = abilityRecord<ProfLevel>(0);
  for (const ability of characterClass.saves) saves[ability] = 1;
  const character: Character = {
    version: 1,
    name: "Névtelen hős",
    alignment: "neutral",
    notes: "",
    classId: characterClass.id,
    level: 1,
    experiencePoints: 0,
    advancementMode: "xp",
    hitPointGains: {},
    classLevels: [{ classId: characterClass.id, level: 1 }],
    subclasses: {},
    featIds: [],
    itemIds: [],
    equipment: [],
    wildShapeForms: [],
    activeWildShapeFormId: undefined,
    wildShapeRemainingSeconds: undefined,
    druidWildShapeFormChangedSinceLongRest: false,
    spellIds: [],
    preparedSpellIds: [],
    conditions: [],
    activeDefenses: [],
    combatActive: false,
    fighterChampionTurnStarted: false,
    monkStunningStrikeUsedThisTurn: false,
    monkMercyHandOfHarmUsedThisTurn: false,
    monkSelfRestorationUsedThisTurn: false,
    monkSuperiorDefenseRounds: 0,
    monkMercyFlurryHealingAvailable: false,
    monkMercyFlurryHealingRemaining: 0,
    monkMercyFlurryHarmWindowActive: false,
    monkMercyUltimateUsedSinceLongRest: false,
    monkShadowDarknessActive: false,
    monkShadowDarknessMapMarkerId: undefined,
    monkShadowDarknessMapSceneId: undefined,
    monkShadowDarknessMoveAvailable: false,
    monkShadowStepMeleeAdvantage: false,
    heroicInspiration: false,
    turnActionUsage: { action: false, bonusAction: false, reaction: false },
    resources: {
      hitDice: { [characterClass.id]: 1 },
      featureUses: {},
      spellSlots: {},
      deathSaves: { successes: 0, failures: 0, instantDeath: false },
    },
    speciesId: "human",
    backgroundId: background.id,
    abilityMethod: "standard",
    boostMode: "two",
    backgroundBoosts: background.abilities.slice(0, 2),
    classSkills,
    abilities: defaults,
    saves,
    skills: Object.fromEntries(
      SKILLS.map((s) => [
        s.id,
        background.skills.includes(s.id) || classSkills.includes(s.id)
          ? (1 as ProfLevel)
          : (0 as ProfLevel),
      ]),
    ),
    acOverride: null,
    wearingArmor: false,
    wearingHeavyArmor: false,
    usingShield: false,
    barbarianRecklessAttackActive: false,
    barbarianFirstAttackRollMadeThisTurn: false,
    barbarianPersistentRageRestorationAvailable: false,
    barbarianRageExtensionDue: false,
    barbarianRageExtendedThisTurn: false,
    barbarianFrenzyUsedThisTurn: false,
    barbarianDivineFuryUsedThisTurn: false,
    barbarianDivineFuryDamageType: "radiant",
    barbarianPrimalKnowledgeSkill: undefined,
    barbarianWildHeartRageChoice: undefined,
    barbarianWildHeartAspectChoice: undefined,
    barbarianWildHeartPowerChoice: undefined,
    barbarianWildHeartLionAuraApplied: false,
    barbarianWildHeartRamTargetEligible: false,
    barbarianWildHeartRamProneApplied: false,
    barbarianWildHeartWolfTargetNearby: false,
    barbarianBerserkerRetaliationUsedThisRound: false,
    hp: { current: 0, max: 0, temp: 0 },
    speed: 30,
    initiativeBonus: 0,
    attacks: [
      {
        id: "a1",
        name: "Hosszúkard (Longsword)",
        ability: "str",
        proficient: true,
        bonus: 0,
        damage: "1d8",
        damageType: "vágó",
        attackType: "melee",
        weaponId: "longsword",
        weaponType: "longsword",
        weaponProperties: ["versatile"],
        versatileDamage: "1d10",
        weaponNormalRange: undefined,
        weaponLongRange: undefined,
        mastery: "sap",
      },
    ],
  };
  const maxHp = maximumHitPoints(character);
  character.hp = { current: maxHp, max: maxHp, temp: 0 };
  return character;
}

export const clampLevel = (l: number) => Math.min(20, Math.max(1, Math.floor(l || 1)));

export const EXPERIENCE_THRESHOLDS = [
  0, 300, 900, 2700, 5500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 155000, 195000, 225000, 255000, 305000, 355000,
] as const;

export function experienceForLevel(level: number): number {
  return EXPERIENCE_THRESHOLDS[clampLevel(level) - 1] ?? 0;
}

export function experienceForNextLevel(level: number): number | null {
  return level >= 20 ? null : EXPERIENCE_THRESHOLDS[clampLevel(level)] ?? null;
}

/** 2024 Player's Handbook Ability Score Improvement class levels. */
const ABILITY_SCORE_IMPROVEMENT_LEVELS: Record<string, number[]> = {
  barbarian: [4, 8, 12, 16],
  bard: [4, 8, 12, 16],
  cleric: [4, 8, 12, 16],
  druid: [4, 8, 12, 16],
  fighter: [4, 6, 8, 12, 14, 16],
  monk: [4, 8, 12, 16],
  paladin: [4, 8, 12, 16],
  ranger: [4, 8, 12, 16],
  rogue: [4, 8, 10, 12, 16],
  sorcerer: [4, 8, 12, 16],
  warlock: [4, 8, 12, 16],
  wizard: [4, 8, 12, 16],
};

export function abilityScoreImprovementLevels(classId: string): number[] {
  return [...(ABILITY_SCORE_IMPROVEMENT_LEVELS[classId] ?? [4, 8, 12, 16])];
}

export function grantsAbilityScoreImprovement(classId: string, classLevel: number): boolean {
  return abilityScoreImprovementLevels(classId).includes(classLevel);
}

/** The 2024 PHB grants an Epic Boon at class level 19 for all twelve core classes. */
const CORE_2024_CLASS_IDS = [
  "alchemist","captain","craftsman",
  "barbarian", "bard", "cleric", "druid", "fighter", "monk",
  "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard",
] as const;

export function grantsEpicBoon(classId: string, classLevel: number): boolean {
  return CORE_2024_CLASS_IDS.includes(classId as (typeof CORE_2024_CLASS_IDS)[number]) && classLevel === 19;
}

export const abilityMod = (score: number) => Math.floor((score - 10) / 2);
export const proficiencyBonus = (level: number) => 2 + Math.floor((clampLevel(level) - 1) / 4);

export function backgroundAbilityBonuses(c: Character): Record<AbilityId, number> {
  const bonuses = abilityRecord(0);
  if (c.boostMode === "three") {
    for (const ability of c.backgroundBoosts.slice(0, 3)) bonuses[ability] += 1;
  } else {
    const [first, second] = c.backgroundBoosts;
    if (first) bonuses[first] += 2;
    if (second && second !== first) bonuses[second] += 1;
  }
  return bonuses;
}

export function manualAbilityLimit(levels: Character["classLevels"], ability: AbilityId) {
  return (ability === "dex" || ability === "wis") && levels?.some(c => c.classId === "monk" && c.level >= 20) ? 21 : 20;
}

export function effectiveAbilities(c: Character): Record<AbilityId, number> {
  const bonuses = backgroundAbilityBonuses(c);
  const monkLevel=c.classLevels?.find(x=>x.classId==="monk")?.level??(c.classId==="monk"?c.level:0);
  const barbarianLevel = c.classLevels?.find((item) => item.classId === "barbarian")?.level
    ?? (c.classId === "barbarian" ? c.level : 0);
  return Object.fromEntries(ABILITY_IDS.map((a) => {
    const score = c.abilities[a] + bonuses[a];
    const primalChampionBonus = barbarianLevel >= 20 && (a === "str" || a === "con") ? 4 : 0;
    if(monkLevel>=20&&(a==="dex"||a==="wis"))return [a,Math.min(25,Math.min(Math.max(20,c.abilities[a]),score)+4)];
    return [a, Math.min(primalChampionBonus ? 25 : 20, score + primalChampionBonus)];
  })) as Record<AbilityId, number>;
}

export function maximumHitPoints(c: Character): number {
  const conModifier = abilityMod(effectiveAbilities(c).con);
  const classLevelTotal = c.classLevels?.reduce((sum, item) => sum + item.level, 0) ?? 0;
  const classLevels =
    c.classLevels?.length > 0 && classLevelTotal === c.level
      ? c.classLevels
      : [{ classId: c.classId, level: c.level }];
  let total = 0;
  let isFirstLevel = true;
  for (const classLevel of classLevels) {
    const hitDie = CLASSES.find((item) => item.id === classLevel.classId)?.hitDie ?? 8;
    for (let levelIndex = 0; levelIndex < classLevel.level; levelIndex += 1) {
      const recordedGain = c.hitPointGains?.[classLevel.classId]?.[levelIndex];
      const dieValue = isFirstLevel
        ? hitDie
        : recordedGain ?? Math.floor(hitDie / 2) + 1;
      total += Math.max(1, dieValue + conModifier);
      isFirstLevel = false;
    }
  }
  return total;
}

export function saveBonus(c: Character, a: AbilityId) {
  return abilityMod(effectiveAbilities(c)[a]) + (c.saves[a] ?? 0) * proficiencyBonus(c.level);
}
export function skillBonus(c: Character, skillId: string) {
  const def = SKILLS.find((s) => s.id === skillId);
  if (!def) return 0;
  return (
    abilityMod(effectiveAbilities(c)[def.ability]) +
    (c.skills[skillId] ?? 0) * proficiencyBonus(c.level)
  );
}
export const initiative = (c: Character) =>
  abilityMod(effectiveAbilities(c).dex) + c.initiativeBonus;
export const passivePerception = (c: Character) => 10 + skillBonus(c, "perception");
export function devoted(c:Character,min:number){
  return c.subclasses?.paladin==="oath-of-devotion" && (c.classLevels.find(row=>row.classId==="paladin")?.level??0)>=min;
}
export function sacred(c:Character,a:Attack){
  const w=c.sacredWeapon;
  return !!w && w.rounds>0 && devoted(c,3) && a.attackType==="melee" && !!a.weaponId && a.weaponId===w.weapon && a.id===w.id;
}
export function attackBonus(c: Character, atk: Attack) {
  return (
    abilityMod(effectiveAbilities(c)[atk.ability]) +
    (atk.proficient ? proficiencyBonus(c.level) : 0) +
    (sacred(c,atk)?Math.max(1,abilityMod(effectiveAbilities(c).cha)):0) + (weaponBonus(c,atk)||atk.bonus) + (paladinStyleActive(c,"archery") && atk.attackType==="ranged" ? 2 : 0)
  );
}
/** Damage formula with the ability modifier added (2024 rules). */
export function damageFormula(c: Character, atk: Attack) {
  const duel = paladinStyleActive(c,"dueling") && atk.attackType==="melee" && !!atk.weaponId &&
    !atk.usingTwoHands && !atk.weaponProperties?.includes("two-handed") &&
    !(c.equipment??[]).some(e=>e.equipped && e.kind==="weapon" && (e.attackId ? e.attackId!==atk.id : e.itemId!==atk.weaponId));
  const mod = abilityMod(effectiveAbilities(c)[atk.ability]) + (duel?2:0) + weaponBonus(c,atk);
  const versatileInUse = atk.weaponProperties?.includes("versatile") && atk.usingTwoHands === true;
  const base = (versatileInUse && atk.versatileDamage?.trim() ? atk.versatileDamage.trim() : atk.damage.trim()) || "0";
  return mod === 0 ? base : `${base}${mod > 0 ? "+" : ""}${mod}`;
}
export const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

function normalizeHitPointGains(
  value: unknown,
  classes: Array<{ id: string; hitDie: number }>,
): Record<string, number[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([classId, gains]) => {
      const rule = classes.find((item) => item.id === classId);
      if (!rule || !Array.isArray(gains)) return [];
      return [[
        classId,
        gains.slice(0, 20).map((gain) =>
          typeof gain === "number" && Number.isFinite(gain)
            ? Math.min(rule.hitDie, Math.max(1, Math.floor(gain)))
            : Math.floor(rule.hitDie / 2) + 1,
        ),
      ]];
    }),
  );
}

function normalizeResourceMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, amount]) =>
      typeof amount === "number" && Number.isFinite(amount)
        ? [[key, Math.max(0, Math.floor(amount))]]
        : [],
    ),
  );
}

/** Merge unknown/partial data (imports, old saves) onto defaults. */
export function normalizeCharacter(
  raw: unknown,
  contentPacks: ContentPack[] = [SRD_CONTENT],
): Character | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Character>;
  const opus=loadOpus(r.opus);
  let attunedCount = 0;
  const d = defaultCharacter();
  const classes = contentPacks.flatMap((pack) => pack.classes);
  const speciesRules = contentPacks.flatMap((pack) => pack.species);
  const backgroundRules = contentPacks.flatMap((pack) => pack.backgrounds);
  const subclassRules = contentPacks.flatMap((pack) => pack.subclasses);
  const fallbackClassId = classes.some((item) => item.id === r.classId) ? r.classId! : d.classId;
  const classLevels = Array.isArray(r.classLevels)
    ? r.classLevels
        .filter(
          (entry): entry is ClassLevel =>
            Boolean(entry) &&
            typeof entry.classId === "string" &&
            classes.some((rule) => rule.id === entry.classId) &&
            entry.classId.trim().length > 0 &&
            Number.isFinite(entry.level) &&
            entry.level >= 1,
        )
        .map((entry) => ({ classId: entry.classId, level: Math.floor(entry.level) }))
        .reduce<ClassLevel[]>((levels, entry) => {
          const remaining = 20 - levels.reduce((sum, item) => sum + item.level, 0);
          if (remaining > 0) levels.push({ ...entry, level: Math.min(entry.level, remaining) });
          return levels;
        }, [])
    : [];
  if (classLevels.length === 0) {
    classLevels.push({
      classId: fallbackClassId,
      level: clampLevel(Number(r.level ?? d.level)),
    });
  }
  const classId = classLevels[0]!.classId;
  const level = classLevels.reduce((sum, entry) => sum + entry.level, 0);
  const subclasses =
    r.subclasses && typeof r.subclasses === "object" && !Array.isArray(r.subclasses)
      ? Object.fromEntries(
          Object.entries(r.subclasses).filter(([classKey, subclassId]) => {
            if (typeof subclassId !== "string") return false;
            const selectedRule = subclassRules.find(
              (rule) => rule.id === subclassId && rule.classId === classKey,
            );
            const classLevel = classLevels.find((entry) => entry.classId === classKey)?.level ?? 0;
            return Boolean(selectedRule && classLevel >= selectedRule.selectionLevel);
          }),
        )
      : {};
  const venomTier=subclasses.alchemist==="venomsmith"?classLevels.find(x=>x.classId==="alchemist")?.level??0:0;
  const clericLevel = classLevels.find((entry) => entry.classId === "cleric")?.level ?? 0;
  const bardClassLevel = classLevels.find((entry) => entry.classId === "bard")?.level ?? 0;
  const bardPreparedSpellIds = Array.isArray(r.preparedSpellIds) ? r.preparedSpellIds.filter((id): id is string => typeof id === "string") : [];
  const bardCantripSpellIds = Array.isArray(r.spellIds) ? r.spellIds.filter((id): id is string => typeof id === "string") : [];
  const bardSpellReplacementLastChangedAtLevel = bardClassLevel > 0
    ? typeof r.bardSpellReplacementLastChangedAtLevel === "number" && Number.isInteger(r.bardSpellReplacementLastChangedAtLevel)
      ? Math.min(bardClassLevel, Math.max(1, r.bardSpellReplacementLastChangedAtLevel))
      : bardPreparedSpellIds.length > 0 ? bardClassLevel : undefined
    : undefined;
  const bardCantripReplacementLastChangedAtLevel = bardClassLevel > 0
    ? typeof r.bardCantripReplacementLastChangedAtLevel === "number" && Number.isInteger(r.bardCantripReplacementLastChangedAtLevel)
      ? Math.min(bardClassLevel, Math.max(1, r.bardCantripReplacementLastChangedAtLevel))
      : bardCantripSpellIds.length > 0 ? bardClassLevel : undefined
    : undefined;
  const bardLoreMagicalDiscoverySpellIds = Array.isArray(r.bardLoreMagicalDiscoverySpellIds)
    ? [...new Set(r.bardLoreMagicalDiscoverySpellIds.filter((id): id is string => typeof id === "string"))].slice(0, 2)
    : [];
  const bardLoreMagicalDiscoveryLastChangedAtLevel = bardClassLevel >= 6
    ? typeof r.bardLoreMagicalDiscoveryLastChangedAtLevel === "number" && Number.isInteger(r.bardLoreMagicalDiscoveryLastChangedAtLevel)
      ? Math.min(bardClassLevel, Math.max(6, r.bardLoreMagicalDiscoveryLastChangedAtLevel))
      : bardLoreMagicalDiscoverySpellIds.length >= 2 ? bardClassLevel : undefined
    : undefined;
  const divineOrder = clericLevel >= 1 && (r.divineOrder === "protector" || r.divineOrder === "thaumaturge") ? r.divineOrder : undefined;
  const availableCantripIds = contentPacks.flatMap((pack) => pack.spells).filter((spell) => spell.level === 0).map((spell) => spell.id);
  const divineOrderCantripId = divineOrder === "thaumaturge" && typeof r.divineOrderCantripId === "string" && availableCantripIds.includes(r.divineOrderCantripId) ? r.divineOrderCantripId : undefined;
  const blessedStrikes = clericLevel >= 7 && (r.blessedStrikes === "divine-strike" || r.blessedStrikes === "potent-spellcasting") ? r.blessedStrikes : undefined;
  const divineStrikeDamageType = r.divineStrikeDamageType === "necrotic" ? "necrotic" : "radiant";
  const speciesId = speciesRules.some((item) => item.id === r.speciesId)
    ? r.speciesId!
    : d.speciesId;
  const backgroundId = backgroundRules.some((item) => item.id === r.backgroundId)
    ? r.backgroundId!
    : d.backgroundId;
  const background = backgroundRules.find((item) => item.id === backgroundId)!;
  const validLevels = (value: unknown, fallback: Record<string, ProfLevel>) =>
    Object.fromEntries(
      Object.entries(fallback).map(([key, defaultValue]) => {
        const candidate = (value as Record<string, unknown> | undefined)?.[key];
        return [
          key,
          candidate === 1 || candidate === 2 ? candidate : candidate === 0 ? 0 : defaultValue,
        ];
      }),
    );
  const rawAbilities = r.abilities as Record<string, unknown> | undefined;
  const abilities = Object.fromEntries(
    ABILITY_IDS.map((ability) => {
      const value = rawAbilities?.[ability];
      return [
        ability,
        typeof value === "number" && Number.isFinite(value)
          ? Math.min(manualAbilityLimit(classLevels, ability), Math.max(1, Math.floor(value)))
          : d.abilities[ability],
      ];
    }),
  ) as Record<AbilityId, number>;
  const abilityMethod =
    r.abilityMethod === "point-buy" || r.abilityMethod === "manual"
      ? r.abilityMethod
      : d.abilityMethod;
  const boostMode = r.boostMode === "three" ? "three" : "two";
  const backgroundBoosts = Array.isArray(r.backgroundBoosts)
    ? [
        ...new Set(
          r.backgroundBoosts.filter((a): a is AbilityId =>
            background.abilityOptions.includes(a as AbilityId),
          ),
        ),
      ].slice(0, boostMode === "three" ? 3 : 2)
    : d.backgroundBoosts;
  const selectedClass = classes.find((item) => item.id === classId) ?? classes[0]!;
  const availableClassSkills =
    selectedClass.skillOptions === "any"
      ? SKILLS.map((skill) => skill.id)
      : selectedClass.skillOptions;
  const classSkills = Array.isArray(r.classSkills)
    ? [
        ...new Set(
          r.classSkills.filter(
            (skill): skill is string =>
              typeof skill === "string" && availableClassSkills.includes(skill),
          ),
        ),
      ].slice(0, selectedClass.skillChoices)
    : availableClassSkills
        .filter((skill) => !background.skills.includes(skill))
        .slice(0, selectedClass.skillChoices);
  const skills = validLevels(r.skills, d.skills) as Record<string, ProfLevel>;
  for (const skill of background.skills)
    skills[skill] = Math.max(skills[skill] ?? 0, 1) as ProfLevel;
  for (const skill of classSkills) skills[skill] = Math.max(skills[skill] ?? 0, 1) as ProfLevel;
  const rogueLevel=classLevels.find(x=>x.classId==="rogue")?.level??0;
  const rangerLevel=classLevels.find(x=>x.classId==="ranger")?.level??0;
  const craftLevel=classLevels.find(x=>x.classId==="craftsman")?.level??0;
  const guild=craftLevel>=3&&subclasses.craftsman==="arcane-maester";
  const severedSlots=guild&&craftLevel>=10&&Number.isInteger(r.severedSlots)?Math.max(0,Math.min(4,Number(r.severedSlots))):0;
  const craftStyle=craftLevel>=2&&contentPacks.some(p=>p.feats.some(f=>f.id===r.craftStyle&&f.category==="fighting-style"))?r.craftStyle:undefined;
  const cap=classLevels.find(x=>x.classId==="captain")?.level??0;
  const captainStyle=cap>=2&&contentPacks.some(p=>p.feats.some(f=>f.id===r.captainStyle&&f.category==="fighting-style"))?r.captainStyle:undefined;
  const rangerStyle=rangerLevel>=2&&(r.rangerStyle==="druidic-warrior"||contentPacks.some(p=>p.feats.some(f=>f.id===r.rangerStyle&&f.category==="fighting-style")))?r.rangerStyle:undefined;
  const picks=(values:unknown,n:number):string[]=>Array.isArray(values)?values.slice(0,n).map((id,i,all)=>typeof id==="string"&&all.indexOf(id)===i?id.slice(0,100):""):[];
  const palLevel=classLevels.find(x=>x.classId==="paladin")?.level??0;
  const legacy=palLevel>=2 && !classLevels.some(x=>x.classId==="fighter") && Array.isArray(r.fighterFightingStyleFeatIds);
  const choice=r.paladinStyle ?? (legacy?r.fighterFightingStyleFeatIds?.[0]:undefined);
  const paladinStyle=palLevel>=2 && (choice==="blessed-warrior" || contentPacks.some(pack=>pack.feats.some(f=>f.id===choice && f.category==="fighting-style"))) ? choice : undefined;
  return reconcilePrayers(reconcileMage(reconcileRanger(reconcileMonkState({
    ...d,
    ...r,
    miniDisplay: r.linkedMiniId && r.miniDisplay ? {
      campaign:typeof r.miniDisplay.campaign==="string"?r.miniDisplay.campaign.slice(0,120):undefined,
      model:r.miniDisplay.model==="Myna"||r.miniDisplay.model==="Mivera"?r.miniDisplay.model:undefined
    }:undefined,
    linkedMiniId: typeof r.linkedMiniId === "string" && /^[a-f0-9-]{36}$/i.test(r.linkedMiniId) ? r.linkedMiniId : undefined,
    portraitId: typeof r.portraitId === "string" && /^[a-f0-9-]{36}$/.test(r.portraitId) ? r.portraitId : undefined,
    linkedToken: r.linkedToken && typeof r.linkedToken === "object" &&
      typeof r.linkedToken.id === "string" && r.linkedToken.id.trim().length > 0 &&
      typeof r.linkedToken.name === "string" &&
      typeof r.linkedToken.sceneId === "string" && r.linkedToken.sceneId.trim().length > 0
      ? { id: r.linkedToken.id, name: r.linkedToken.name, sceneId: r.linkedToken.sceneId, ...(typeof r.linkedToken.characterId === "string" && /^[a-f0-9-]{36}$/i.test(r.linkedToken.characterId) ? { characterId: r.linkedToken.characterId } : {}) }
      : undefined,
    linkedTokenSceneChoices: r.linkedTokenSceneChoices && typeof r.linkedTokenSceneChoices === "object" && !Array.isArray(r.linkedTokenSceneChoices) &&
      typeof r.linkedToken?.characterId === "string" && /^[a-f0-9-]{36}$/i.test(r.linkedToken.characterId)
      ? Object.fromEntries(Object.entries(r.linkedTokenSceneChoices).slice(0, 100).filter(([sceneId, tokenId]) => sceneId.length > 0 && sceneId.length <= 256 && typeof tokenId === "string" && tokenId.length > 0 && tokenId.length <= 256))
      : undefined,
    version: 1,
    name: typeof r.name === "string" ? r.name : d.name,
    alignment: typeof r.alignment === "string" ? r.alignment : d.alignment,
    notes: typeof r.notes === "string" ? r.notes : d.notes,
    classId,
    level,
    experiencePoints:
      typeof r.experiencePoints === "number" && Number.isFinite(r.experiencePoints)
        ? Math.max(0, Math.floor(r.experiencePoints))
        : 0,
    advancementMode: r.advancementMode === "milestone" ? "milestone" : "xp",
    hitPointGains: normalizeHitPointGains(r.hitPointGains, classes),
    classLevels,
    subclasses,
    druidLandType: r.druidLandType === "arid" || r.druidLandType === "polar" || r.druidLandType === "temperate" || r.druidLandType === "tropical" ? r.druidLandType : undefined,
    druidLandChoiceAvailable: r.druidLandChoiceAvailable === true,
    bardLoreMagicalDiscoverySpellIds,
    bardLoreMagicalDiscoveryLastChangedAtLevel,
    bardSpellReplacementLastChangedAtLevel,
    bardCantripReplacementLastChangedAtLevel,
    fighterEldritchKnightCantripReplacementLastChangedAtLevel: typeof r.fighterEldritchKnightCantripReplacementLastChangedAtLevel === "number" && Number.isInteger(r.fighterEldritchKnightCantripReplacementLastChangedAtLevel) ? Math.max(1, Math.min(20, r.fighterEldritchKnightCantripReplacementLastChangedAtLevel)) : undefined,
    fighterEldritchKnightSpellReplacementLastChangedAtLevel: typeof r.fighterEldritchKnightSpellReplacementLastChangedAtLevel === "number" && Number.isInteger(r.fighterEldritchKnightSpellReplacementLastChangedAtLevel) ? Math.max(1, Math.min(20, r.fighterEldritchKnightSpellReplacementLastChangedAtLevel)) : undefined,
    divineOrder,
    divineOrderCantripId,
    blessedStrikes,
    divineStrikeDamageType,
    concentrationSpell:
      r.concentrationSpell &&
      typeof r.concentrationSpell.spellId === "string" &&
      typeof r.concentrationSpell.name === "string" &&
      r.concentrationSpell.spellId.trim().length > 0 &&
      r.concentrationSpell.name.trim().length > 0
        ? {
            spellId: r.concentrationSpell.spellId.trim(),
            ...(r.concentrationSpell.realityReady===true?{realityReady:true}:{}),
            ...(typeof r.concentrationSpell.spectralHp==="number"&&r.concentrationSpell.spectralHp>0?{spectralHp:Math.min(100,r.concentrationSpell.spectralHp)}:{}),
            name: r.concentrationSpell.name.trim(),
            ...(typeof r.concentrationSpell.duration === "string" ? { duration: r.concentrationSpell.duration } : {}),
            ...(typeof r.concentrationSpell.remainingSeconds === "number" && Number.isFinite(r.concentrationSpell.remainingSeconds) && r.concentrationSpell.remainingSeconds > 0
              ? { remainingSeconds: Math.min(86400, Math.floor(r.concentrationSpell.remainingSeconds)) }
              : {}),
            ...(r.concentrationSpell.spellId==="hex" && typeof r.concentrationSpell.hexTokenId==="string"?{hexTokenId:r.concentrationSpell.hexTokenId.slice(0,100)}:{}),
            ...(r.concentrationSpell.spellId==="hex" && typeof r.concentrationSpell.hexAbility==="string"
              ? {hexAbility:r.concentrationSpell.hexAbility.slice(0,24),thrallHit:r.concentrationSpell.thrallHit===true}:{}),
            ...(r.concentrationSpell.psychicCast===true?{psychicCast:true}:{}),
            ...(r.concentrationSpell.extended===true?{extended:true}:{}),
          ...(r.concentrationSpell.spellId==="swift-quiver"&&[0,1,2].includes(r.concentrationSpell.quiverShots)?{quiverShots:r.concentrationSpell.quiverShots}:{}),
            ...(typeof r.concentrationSpell.slotLevel === "number" && Number.isInteger(r.concentrationSpell.slotLevel) && r.concentrationSpell.slotLevel >= 1 && r.concentrationSpell.slotLevel <= 9
              ? { slotLevel: r.concentrationSpell.slotLevel }
              : {}),
            ...(r.concentrationSpell.targetIsSelf === true ? { targetIsSelf: true } : {}),
            ...(r.concentrationSpell.spellId==="hunters-mark"&&typeof r.concentrationSpell.quarryId==="string"?{quarryId:r.concentrationSpell.quarryId.slice(0,100)}:{}),
            ...(Array.isArray(r.concentrationSpell.targetNames) ? { targetNames: r.concentrationSpell.targetNames.filter((name): name is string => typeof name === "string").map((name) => name.trim()).filter(Boolean).slice(0, 20) } : {}),
            ...(typeof r.concentrationSpell.targetLimit === "number" && Number.isFinite(r.concentrationSpell.targetLimit) ? { targetLimit: Math.max(1, Math.min(20, Math.floor(r.concentrationSpell.targetLimit))) } : {}),
            ...(DAMAGE_TYPES.includes(r.concentrationSpell.damageType as DamageType) ? { damageType: r.concentrationSpell.damageType as DamageType } : {}),
          }
        : undefined,
    activeSpellEffects: Array.isArray(r.activeSpellEffects)
      ? r.activeSpellEffects
          .filter((effect) =>
            Boolean(effect) &&
            typeof effect.spellId === "string" &&
            effect.spellId.trim().length > 0 &&
            typeof effect.name === "string" &&
            effect.name.trim().length > 0 &&
            typeof effect.remainingSeconds === "number" &&
            Number.isFinite(effect.remainingSeconds) &&
            effect.remainingSeconds > 0,
          )
          .slice(0, 30)
          .map((effect) => ({
            spellId: effect.spellId.trim(),
            ...(effect.realityReady===true?{realityReady:true}:{}),
            name: effect.name.trim(),
            ...(typeof effect.duration === "string" ? { duration: effect.duration } : {}),
            remainingSeconds: Math.min(effect.spellId==="animal-messenger"?15*86400:86400, Math.floor(effect.remainingSeconds)),
            ...(effect.spellId==="cordon-of-arrows"&&Number.isInteger(effect.arrowsLeft)&&effect.arrowsLeft>0&&effect.arrowsLeft<=18?{arrowsLeft:effect.arrowsLeft}:{}),
            ...(effect.spellId==="summon-aberration"&&Number.isSafeInteger(effect.thrallTemp)&&effect.thrallTemp>=0?{thrallTemp:effect.thrallTemp}:{}),
            ...(effect.sharedWithBeast===true?{sharedWithBeast:true}:{}),
            ...(effect.targetIsSelf === true ? { targetIsSelf: true } : {}),
            ...(Number.isInteger(effect.slotLevel) && effect.slotLevel >= 1 && effect.slotLevel <= 9 ? { slotLevel: effect.slotLevel } : {}),
            ...(Number.isInteger(effect.hpBonus) && effect.hpBonus > 0 && effect.hpBonus <= 50 ? { hpBonus: effect.hpBonus } : {}),
            ...(DAMAGE_TYPES.includes(effect.damageType as DamageType) ? { damageType: effect.damageType as DamageType } : {}),
            ...(Array.isArray(effect.creatureTypes) ? { creatureTypes: effect.creatureTypes.filter((type): type is "aberration" | "celestial" | "elemental" | "fey" | "fiend" | "undead" => ["aberration", "celestial", "elemental", "fey", "fiend", "undead"].includes(type)).slice(0, 6) } : {}),
            ...(Number.isFinite(effect.damageDealt) && effect.damageDealt >= 0 ? { damageDealt: Math.min(60, Math.floor(effect.damageDealt)) } : {}),
            ...(typeof effect.dailyDamageUsed === "boolean" ? { dailyDamageUsed: effect.dailyDamageUsed } : {}),
          }))
          .filter((effect) => effect.remainingSeconds > 0)
          .filter((effect, index, effects) => effects.findIndex((candidate) => candidate.spellId === effect.spellId) === index)
      : [],
    activeDefenses: Array.isArray(r.activeDefenses)
      ? r.activeDefenses
          .filter((defense) =>
            Boolean(defense) &&
            typeof defense.id === "string" &&
            defense.id.trim().length > 0 &&
            (defense.kind === "resistance" || defense.kind === "immunity" || defense.kind === "vulnerability") &&
            DAMAGE_TYPES.includes(defense.damageType as DamageType) &&
            typeof defense.active === "boolean" &&
            (defense.source === "manual" || defense.source === "spell" || defense.source === "feature"),
          )
          .slice(0, 40)
          .map((defense) => ({
            id: defense.id.trim(),
            kind: defense.kind as DefenseKind,
            damageType: defense.damageType as DamageType,
            active: defense.active,
            source: defense.source as ActiveDefense["source"],
            ...(typeof defense.sourceId === "string" ? { sourceId: defense.sourceId.trim() } : {}),
            ...(typeof defense.remainingSeconds === "number" && Number.isFinite(defense.remainingSeconds) && defense.remainingSeconds > 0
              ? { remainingSeconds: Math.min(86400, Math.floor(defense.remainingSeconds)) }
              : {}),
          }))
          .filter((defense, index, defenses) => defenses.findIndex((candidate) => candidate.id === defense.id) === index)
      : [],
    turnActionUsage: {
      action: r.turnActionUsage?.action === true || (subclasses.fighter === "eldritch-knight" && r.fighterChampionTurnStarted === true && Number.isInteger(r.fighterEldritchKnightAttackActions?.normal?.used) && (r.fighterEldritchKnightAttackActions?.normal?.used ?? 0) > 0),
      bonusAction: r.turnActionUsage?.bonusAction === true,
      reaction: r.turnActionUsage?.reaction === true,
    },
    divineInterventionCooldown:
      typeof r.divineInterventionCooldown === "number" && Number.isFinite(r.divineInterventionCooldown)
        ? Math.max(0, Math.min(8, Math.floor(r.divineInterventionCooldown)))
        : 0,
    warGodsBlessing: {
      ...(r.warGodsBlessing?.shieldOfFaith && typeof r.warGodsBlessing.shieldOfFaith.targetName === "string" && typeof r.warGodsBlessing.shieldOfFaith.targetIsSelf === "boolean" && Number.isFinite(r.warGodsBlessing.shieldOfFaith.roundsRemaining) && r.warGodsBlessing.shieldOfFaith.roundsRemaining > 0 ? { shieldOfFaith: { targetName: r.warGodsBlessing.shieldOfFaith.targetName, targetIsSelf: r.warGodsBlessing.shieldOfFaith.targetIsSelf, roundsRemaining: Math.min(10, Math.floor(r.warGodsBlessing.shieldOfFaith.roundsRemaining)) } } : {}),
      ...(r.warGodsBlessing?.spiritualWeapon && typeof r.warGodsBlessing.spiritualWeapon.location === "string" && Number.isFinite(r.warGodsBlessing.spiritualWeapon.roundsRemaining) && r.warGodsBlessing.spiritualWeapon.roundsRemaining > 0 ? { spiritualWeapon: { location: r.warGodsBlessing.spiritualWeapon.location, roundsRemaining: Math.min(10, Math.floor(r.warGodsBlessing.spiritualWeapon.roundsRemaining)) } } : {}),
    },
    featIds: Array.isArray(r.featIds)
      ? r.featIds.filter((id): id is string => typeof id === "string")
      : [],
    itemIds: Array.isArray(r.itemIds)
      ? r.itemIds.filter((id): id is string => typeof id === "string")
      : [],
    coins: Object.fromEntries(currencies.map(key => {
      const n = r.coins?.[key];
      return [key, typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : 0];
    })),
    carryFactor: [7.5,15,30,60,120].includes(r.carryFactor ?? 0) ? r.carryFactor : 15,
    equipment: Array.isArray(r.equipment)
      ? r.equipment.filter((entry): entry is EquipmentEntry => Boolean(entry) && typeof entry === "object").slice(0, 200).flatMap((entry, index) => {
          const candidate = entry as EquipmentEntry;
          if (typeof candidate.name !== "string" || !candidate.name.trim()) return [];
          const slots: EquipmentSlot[] = ["armor", "shield", "head", "cloak", "hands", "feet", "ring", "neck", "belt", "other"];
          const armorTypes = ["light", "medium", "heavy"] as const;
          return [{
            id: typeof candidate.id === "string" && candidate.id.trim() ? candidate.id.trim().slice(0, 100) : `equipment-${index + 1}`,
            ...(typeof candidate.itemId === "string" && candidate.itemId.trim() ? { itemId: candidate.itemId.trim().slice(0, 100) } : {}),
            name: candidate.name.trim().slice(0, 120),
            kind: candidate.kind === "weapon" || candidate.kind === "consumable" ? candidate.kind : "gear",
            plannedCustomization:validKey(custom,candidate.plannedCustomization),
            plannedWard:validKey(wards,candidate.plannedWard),
            plannedIntegration:typeof candidate.plannedIntegration==="string"?candidate.plannedIntegration.slice(0,100):undefined,
            customization:validKey(custom,candidate.customization),
            ward:validKey(wards,candidate.ward),
            reinforced:candidate.slot==="armor"&&candidate.reinforced===true,
            integratedId:typeof candidate.integratedId==="string"?candidate.integratedId.slice(0,100):undefined,
            dawn: candidate.magic===true&&candidate.dawn&&Number.isSafeInteger(candidate.dawn.max)&&candidate.dawn.max>0&&candidate.dawn.max<=999&&Number.isSafeInteger(candidate.dawn.left)&&Number.isSafeInteger(candidate.dawn.gain)?{
              max:candidate.dawn.max,left:Math.min(candidate.dawn.max,Math.max(0,candidate.dawn.left)),
              gain:Math.max(1,Math.min(candidate.dawn.max,candidate.dawn.gain)),
              selected:guild&&craftLevel>=14&&candidate.dawn.selected===true
            }:undefined,
            temporaryCraft:candidate.temporaryCraft===true,
            pendingMasterwork:candidate.slot==="armor"&&candidate.pendingMasterwork===true||undefined,
            masterwork:candidate.slot==="armor"&&candidate.masterwork===true,
            armorEnchantBonus:[1,2,3].includes(candidate.armorEnchantBonus??0)?candidate.armorEnchantBonus:0,
            magic: !!opus&&opus.id===candidate.id||candidate.magic === true,
            attuned: opus&&opus.id===candidate.id?opus.requires:candidate.magic === true && candidate.attuned === true && attunedCount++ < (rogueLevel>=13&&subclasses.rogue==="thief"?4:3)-severedSlots,
            attackId: candidate.kind === "weapon" && typeof candidate.attackId === "string" ? candidate.attackId : undefined,
            quantity: Number.isFinite(candidate.quantity) ? Math.min(999, Math.max(1, Math.floor(candidate.quantity))) : 1,
            weight: Number.isFinite(candidate.weight) ? Math.min(10000, Math.max(0, candidate.weight)) : 0,
            equipped: candidate.equipped === true,
            slot: slots.includes(candidate.slot) ? candidate.slot : "other",
            ...(Number.isFinite(candidate.armorClass) ? { armorClass: Math.min(30, Math.max(1, Math.floor(candidate.armorClass!))) } : {}),
            ...(armorTypes.includes(candidate.armorType as typeof armorTypes[number]) ? { armorType: candidate.armorType } : {}),
            ...(Number.isFinite(candidate.dexterityCap) ? { dexterityCap: Math.min(10, Math.max(0, Math.floor(candidate.dexterityCap!))) } : {}),
            ...(candidate.stealthDisadvantage === true ? { stealthDisadvantage: true } : {}),
            ...(Number.isFinite(candidate.strengthRequirement) ? { strengthRequirement: Math.min(30, Math.max(0, Math.floor(candidate.strengthRequirement!))) } : {}),
            ...(Number.isFinite(candidate.shieldBonus) ? { shieldBonus: Math.min(10, Math.max(0, Math.floor(candidate.shieldBonus!))) } : {}),
            ...(typeof candidate.description === "string" && candidate.description.trim() ? { description: candidate.description.trim().slice(0, 2000) } : {}),
          }];
        })
      : [],
    wildShapeForms: Array.isArray(r.wildShapeForms)
      ? r.wildShapeForms.filter((form): form is WildShapeForm => Boolean(form) && typeof form === "object").slice(0, 100).flatMap((form, index) => {
          const candidate = form as WildShapeForm;
          const sizes = ["tiny", "small", "medium", "large", "huge"] as const;
          if (typeof candidate.name !== "string" || !candidate.name.trim()) return [];
          const speeds = candidate.speeds && typeof candidate.speeds === "object" ? candidate.speeds : {};
          const speedKeys = ["walk", "climb", "swim", "fly", "burrow"] as const;
          const normalizedSpeeds = Object.fromEntries(speedKeys.flatMap((key) => Number.isFinite(speeds[key]) && speeds[key]! >= 0 ? [[key, Math.min(500, Math.floor(speeds[key]!))]] : [])) as WildShapeForm["speeds"];
          const cleanList = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 30).map((item) => item.trim().slice(0, 500)) : [];
          return [{
            id: typeof candidate.id === "string" && candidate.id.trim() ? candidate.id.trim().slice(0, 100) : `wild-shape-${index + 1}`,
            name: candidate.name.trim().slice(0, 120),
            creatureType: typeof candidate.creatureType === "string" && candidate.creatureType.trim() ? candidate.creatureType.trim().slice(0, 80) : "Beast",
            size: sizes.includes(candidate.size) ? candidate.size : "medium",
            challengeRating: typeof candidate.challengeRating === "string" ? candidate.challengeRating.trim().slice(0, 20) : "0",
            armorClass: Number.isFinite(candidate.armorClass) ? Math.min(40, Math.max(1, Math.floor(candidate.armorClass))) : 10,
            hitPoints: Number.isFinite(candidate.hitPoints) ? Math.min(10000, Math.max(1, Math.floor(candidate.hitPoints))) : 1,
            speeds: normalizedSpeeds,
            senses: cleanList(candidate.senses),
            traits: cleanList(candidate.traits),
            actions: cleanList(candidate.actions),
            ...(Array.isArray(candidate.attacks) ? { attacks: candidate.attacks.slice(0, 20).flatMap((attack, attackIndex) => {
              if (!attack || typeof attack !== "object" || typeof attack.name !== "string" || !attack.name.trim() || typeof attack.damage !== "string" || !attack.damage.trim()) return [];
              return [{ id: typeof attack.id === "string" && attack.id.trim() ? attack.id.slice(0, 100) : `attack-${attackIndex + 1}`, name: attack.name.trim().slice(0, 100), attackBonus: Number.isFinite(attack.attackBonus) ? Math.min(30, Math.max(-20, Math.floor(attack.attackBonus))) : 0, ...(typeof attack.reach === "string" && attack.reach.trim() ? { reach: attack.reach.trim().slice(0, 40) } : {}), ...(typeof attack.range === "string" && attack.range.trim() ? { range: attack.range.trim().slice(0, 60) } : {}), damage: attack.damage.trim().slice(0, 80), damageType: typeof attack.damageType === "string" ? attack.damageType.trim().slice(0, 40) : "", ...(typeof attack.effect === "string" && attack.effect.trim() ? { effect: attack.effect.trim().slice(0, 500) } : {}) }];
            }) } : {}),
            ...(candidate.abilityScores && typeof candidate.abilityScores === "object" ? {
              abilityScores: Object.fromEntries((["str", "dex", "con"] as const).flatMap((ability) => {
                const score = candidate.abilityScores?.[ability];
                return Number.isFinite(score) ? [[ability, Math.min(30, Math.max(1, Math.floor(score!)))]] : [];
              })) as WildShapeForm["abilityScores"],
            } : {}),
            ...(candidate.skillBonuses && typeof candidate.skillBonuses === "object" ? {
              skillBonuses: Object.fromEntries(Object.entries(candidate.skillBonuses).flatMap(([key, value]) =>
                /^[a-z][a-z-]{0,40}$/.test(key) && Number.isFinite(value) ? [[key, Math.min(30, Math.max(-20, Math.floor(value)))]] : []
              )),
            } : {}),
            ...(candidate.savingThrowBonuses && typeof candidate.savingThrowBonuses === "object" ? {
              savingThrowBonuses: Object.fromEntries(ABILITY_IDS.flatMap((ability) => {
                const bonus = candidate.savingThrowBonuses?.[ability];
                return Number.isFinite(bonus) ? [[ability, Math.min(30, Math.max(-20, Math.floor(bonus!)))]] : [];
              })) as WildShapeForm["savingThrowBonuses"],
            } : {}),
            ...(typeof candidate.notes === "string" && candidate.notes.trim() ? { notes: candidate.notes.trim().slice(0, 2000) } : {}),
          }];
        })
      : [],
    activeWildShapeFormId: typeof r.activeWildShapeFormId === "string" && Array.isArray(r.wildShapeForms) && r.wildShapeForms.some((form) => form && typeof form === "object" && (form as WildShapeForm).id === r.activeWildShapeFormId) ? r.activeWildShapeFormId : undefined,
    wildShapeRemainingSeconds: Number.isFinite(r.wildShapeRemainingSeconds) && Number(r.wildShapeRemainingSeconds) >= 0 ? Math.min(72000, Math.floor(Number(r.wildShapeRemainingSeconds))) : undefined,
    druidWildShapeFormChangedSinceLongRest: r.druidWildShapeFormChangedSinceLongRest === true,
    spellIds: Array.isArray(r.spellIds)
      ? r.spellIds.filter((id): id is string => typeof id === "string")
      : [],
    fighterEldritchKnightCantripIds: Array.isArray(r.fighterEldritchKnightCantripIds) ? r.fighterEldritchKnightCantripIds.filter((id): id is string => typeof id === "string") : [],
    fighterEldritchKnightPreparedSpellIds: Array.isArray(r.fighterEldritchKnightPreparedSpellIds) ? r.fighterEldritchKnightPreparedSpellIds.filter((id): id is string => typeof id === "string") : [],
    preparedSpellIds: Array.isArray(r.preparedSpellIds)
      ? [...new Set(r.preparedSpellIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0).map((id) => id.trim()))]
      : [],
    ringPoison:loadRing(r.ringPoison,venomTier),
    reprisals:loadReprisals(r.reprisals,venomTier),
    conditions: Array.isArray(r.conditions)
      ? r.conditions.filter(
          (condition): condition is ConditionId =>
            typeof condition === "string" && !(venomTier>=10&&condition==="poisoned") && CONDITION_IDS.includes(condition as ConditionId),
        )
      : [],
    resources: {
      hitDice: normalizeResourceMap(r.resources?.hitDice),
      featureUses: normalizeResourceMap(r.resources?.featureUses),
      spellSlots: normalizeResourceMap(r.resources?.spellSlots),
      deathSaves: {
        successes: Math.min(
          3,
          normalizeResourceMap({ value: r.resources?.deathSaves?.successes })["value"] ?? 0,
        ),
        failures: Math.min(
          3,
          normalizeResourceMap({ value: r.resources?.deathSaves?.failures })["value"] ?? 0,
        ),
        instantDeath: r.resources?.deathSaves?.instantDeath === true,
      },
    },
    speciesId,
    backgroundId,
    abilityMethod,
    boostMode,
    backgroundBoosts: backgroundBoosts.length
      ? backgroundBoosts
      : background.abilityOptions.slice(0, boostMode === "three" ? 3 : 2),
    classSkills,
    abilities,
    saves: validLevels(r.saves, d.saves) as Record<AbilityId, ProfLevel>,
    skills,
    acOverride:
      typeof r.acOverride === "number" && Number.isFinite(r.acOverride)
        ? Math.min(40, Math.max(1, Math.floor(r.acOverride)))
        : typeof (r as { ac?: unknown }).ac === "number" && (r as { ac: number }).ac !== 10
          ? Math.min(40, Math.max(1, Math.floor((r as { ac: number }).ac)))
          : null,
    wearingArmor: r.wearingArmor === true,
    // Legacy wearingArmor records only whether any armor was worn; it cannot establish Heavy Armor.
    wearingHeavyArmor: r.wearingHeavyArmor === true,
    barbarianInstinctivePounceAvailable: r.barbarianInstinctivePounceAvailable === true,
    usingShield: r.usingShield === true,
    barbarianRecklessAttackActive: r.barbarianRecklessAttackActive === true,
    barbarianFirstAttackRollMadeThisTurn: r.barbarianFirstAttackRollMadeThisTurn === true,
    barbarianRageExtensionDue: r.barbarianRageExtensionDue === true,
    barbarianRageExtendedThisTurn: r.barbarianRageExtendedThisTurn === true,
    barbarianBerserkerRetaliationUsedThisRound: r.barbarianBerserkerRetaliationUsedThisRound === true,
    barbarianFrenzyUsedThisTurn: r.barbarianFrenzyUsedThisTurn === true,
    barbarianBrutalStrikeUsedThisTurn: r.barbarianBrutalStrikeUsedThisTurn === true,
    barbarianDivineFuryUsedThisTurn: r.barbarianDivineFuryUsedThisTurn === true,
    barbarianDivineFuryDamageType: r.barbarianDivineFuryDamageType === "necrotic" ? "necrotic" : "radiant",
    barbarianPrimalKnowledgeSkill: typeof r.barbarianPrimalKnowledgeSkill === "string" ? r.barbarianPrimalKnowledgeSkill : undefined,
    barbarianWildHeartRageChoice: ["bear", "eagle", "wolf"].includes(r.barbarianWildHeartRageChoice as string) ? r.barbarianWildHeartRageChoice as "bear" | "eagle" | "wolf" : undefined,
    barbarianWildHeartAspectChoice: ["owl", "panther", "salmon"].includes(r.barbarianWildHeartAspectChoice as string) ? r.barbarianWildHeartAspectChoice as "owl" | "panther" | "salmon" : undefined,
    barbarianWildHeartPowerChoice: ["falcon", "lion", "ram"].includes(r.barbarianWildHeartPowerChoice as string) ? r.barbarianWildHeartPowerChoice as "falcon" | "lion" | "ram" : undefined,
    barbarianWildHeartLionAuraApplied: r.barbarianWildHeartLionAuraApplied === true,
    barbarianWildHeartRamTargetEligible: r.barbarianWildHeartRamTargetEligible === true,
    barbarianWildHeartRamProneApplied: r.barbarianWildHeartRamProneApplied === true,
    barbarianWildHeartWolfTargetNearby: r.barbarianWildHeartWolfTargetNearby === true,
    barbarianWildHeartEagleBonusActionUsedThisTurn: r.barbarianWildHeartEagleBonusActionUsedThisTurn === true,
    barbarianWorldTreeLifeGivingForceUsedThisTurn: r.barbarianWorldTreeLifeGivingForceUsedThisTurn === true,
    barbarianWorldTreeVitalitySurgeAvailable: r.barbarianWorldTreeVitalitySurgeAvailable === true,
    barbarianWorldTreeBranchesReactionUsed: r.barbarianWorldTreeBranchesReactionUsed === true,
    barbarianWorldTreeTravel150UsedThisRage: r.barbarianWorldTreeTravel150UsedThisRage === true,
    barbarianWorldTreeFreeTeleportAvailable: r.barbarianWorldTreeFreeTeleportAvailable === true,
    barbarianWorldTreeTeleportUsedThisTurn: r.barbarianWorldTreeTeleportUsedThisTurn === true,
    barbarianZealotHealingDiceSpent: typeof r.barbarianZealotHealingDiceSpent === "number" && Number.isFinite(r.barbarianZealotHealingDiceSpent) ? Math.min(7, Math.max(0, Math.floor(r.barbarianZealotHealingDiceSpent))) : 0,
    barbarianZealotFanaticalFocusUsedThisRage: r.barbarianZealotFanaticalFocusUsedThisRage === true,
    barbarianZealotZealousPresenceUsedSinceLongRest: r.barbarianZealotZealousPresenceUsedSinceLongRest === true,
    barbarianZealotRageOfTheGodsActive: r.barbarianZealotRageOfTheGodsActive === true,
    barbarianZealotRageOfTheGodsRoundsElapsed: typeof r.barbarianZealotRageOfTheGodsRoundsElapsed === "number" && Number.isFinite(r.barbarianZealotRageOfTheGodsRoundsElapsed) ? Math.min(10, Math.max(0, Math.floor(r.barbarianZealotRageOfTheGodsRoundsElapsed))) : 0,
    barbarianZealotRageOfTheGodsOnNextRage: r.barbarianZealotRageOfTheGodsOnNextRage === true,
    barbarianZealotRageOfTheGodsUsedSinceLongRest: r.barbarianZealotRageOfTheGodsUsedSinceLongRest === true,
    barbarianZealotRescueReactionUsedThisRound: r.barbarianZealotRescueReactionUsedThisRound === true,
    barbarianRelentlessRageDc: typeof r.barbarianRelentlessRageDc === "number" && Number.isFinite(r.barbarianRelentlessRageDc) ? Math.max(10, Math.min(100, Math.floor(r.barbarianRelentlessRageDc))) : 10,
    barbarianPersistentRageUsedSinceLongRest: r.barbarianPersistentRageUsedSinceLongRest === true,
    barbarianPersistentRageRestorationAvailable: r.barbarianPersistentRageRestorationAvailable === true,
    barbarianWeaponMasteryChoices: Array.isArray(r.barbarianWeaponMasteryChoices)
      ? r.barbarianWeaponMasteryChoices.slice(0, barbarianWeaponMasteryCount(classLevels.find((entry) => entry.classId === "barbarian")?.level ?? 0)).map((choice, index, all) =>
          typeof choice === "string" && BARBARIAN_WEAPON_MASTERY_WEAPONS.some((weapon) => weapon.id === choice) && all.indexOf(choice) === index ? choice : "")
      : [],
    barbarianWeaponMasteryChangedSinceLongRest: r.barbarianWeaponMasteryChangedSinceLongRest === true,
    fighterWeaponMasteryChoices: Array.isArray(r.fighterWeaponMasteryChoices)
      ? r.fighterWeaponMasteryChoices.slice(0, fighterWeaponMasteryCount(classLevels.find((entry) => entry.classId === "fighter")?.level ?? 0)).map((choice, index, all) =>
          typeof choice === "string" && WEAPON_CATALOG.some((weapon) => weapon.id === choice) && all.indexOf(choice) === index ? choice : "")
      : [],
    fighterWeaponMasteryChangedSinceLongRest: r.fighterWeaponMasteryChangedSinceLongRest === true,
    fighterChampionTurnStarted:r.fighterChampionTurnStarted===true,
    monkShadowStrikePending:false,
    combatActive:r.combatActive===true,
    paladinSenseRounds: classLevels.some(row=>row.classId==="paladin" && row.level>=3) && Number.isInteger(r.paladinSenseRounds)
      ? Math.min(100,Math.max(0,r.paladinSenseRounds??0)) : 0,
    monkFleetClosed: r.monkFleetClosed === true,
    monkPalm: subclasses.monk === "warrior-of-open-hand" && typeof r.monkPalm?.target === "string" &&
      r.monkPalm.target.trim() && Number.isInteger(r.monkPalm.days) && r.monkPalm.days > 0
      ? {target:r.monkPalm.target.trim().slice(0,100),days:Math.min(20,r.monkPalm.days)} : undefined,
    ordinaryWeaponUsed:r.fighterChampionTurnStarted===true&&r.ordinaryWeaponUsed===true,
    monkAttacksUsed:r.fighterChampionTurnStarted&&Number.isInteger(r.monkAttacksUsed)?Math.max(0,Math.min(8,r.monkAttacksUsed??0)):0,
    monkOtherAction:r.fighterChampionTurnStarted===true&&r.monkOtherAction===true,
    monkStunningStrikeUsedThisTurn: r.monkStunningStrikeUsedThisTurn === true,
    monkMercyHandOfHarmUsedThisTurn: r.monkMercyHandOfHarmUsedThisTurn === true,
    monkSelfRestorationUsedThisTurn: r.monkSelfRestorationUsedThisTurn === true,
    monkMercyFlurryHealingAvailable: r.monkMercyFlurryHealingAvailable === true,
    monkFlurryRemaining:Number.isInteger(r.monkFlurryRemaining)?Math.max(0,Math.min(3,r.monkFlurryRemaining??0)):0,
    monkMercyFlurryHealingRemaining: Number.isSafeInteger(r.monkMercyFlurryHealingRemaining) ? Math.min(3, Math.max(0, r.monkMercyFlurryHealingRemaining ?? 0)) : (r.monkMercyFlurryHealingAvailable === true ? 1 : 0),
    monkMercyFlurryHarmWindowActive: r.monkMercyFlurryHarmWindowActive === true,
    monkMercyUltimateUsedSinceLongRest: r.monkMercyUltimateUsedSinceLongRest === true,
    monkShadowDarknessActive: r.monkShadowDarknessActive === true,
    monkShadowDarknessMapMarkerId: typeof r.monkShadowDarknessMapMarkerId === "string" && r.monkShadowDarknessMapMarkerId.trim() ? r.monkShadowDarknessMapMarkerId : undefined,
    monkShadowDarknessMapSceneId: typeof r.monkShadowDarknessMapSceneId === "string" && r.monkShadowDarknessMapSceneId.trim() ? r.monkShadowDarknessMapSceneId : undefined,
    monkShadowDarknessMoveAvailable: r.monkShadowDarknessMoveAvailable === true,
    monkShadowStepMeleeAdvantage: r.monkShadowStepMeleeAdvantage === true,
    monkCloakRounds: subclasses.monk==="warrior-of-shadow"&&Number.isInteger(r.monkCloakRounds)?Math.min(10,Math.max(0,r.monkCloakRounds??0)):0,
    monkStrideTargets: subclasses.monk === "warrior-of-elements" && Number(r.monkElementRounds) > 0 && Array.isArray(r.monkStrideTargets)
      ? [...new Set(r.monkStrideTargets.filter((id): id is string => typeof id === "string" && id.length > 0))] : undefined,
    monkEpitomeUsed: r.monkEpitomeUsed === true,
    monkElementRounds: subclasses.monk==="warrior-of-elements"&&Number.isInteger(r.monkElementRounds)?Math.min(100,Math.max(0,r.monkElementRounds??0)):0,
    monkElement: r.monkElement&&["acid","cold","fire","lightning","thunder"].includes(r.monkElement)?r.monkElement:"fire",
    monkSuperiorDefenseRounds: Number.isSafeInteger(r.monkSuperiorDefenseRounds) ? Math.min(10, Math.max(0, r.monkSuperiorDefenseRounds ?? 0)) : 0,
    psiWarriorStrikeUsedThisTurn: r.psiWarriorStrikeUsedThisTurn === true,
    psiWarriorGuardedMindAvailable: r.psiWarriorGuardedMindAvailable === true,
    psiWarriorLeapActive: r.psiWarriorLeapActive === true,
    psiWarriorBulwarkRounds: typeof r.psiWarriorBulwarkRounds === "number" && Number.isFinite(r.psiWarriorBulwarkRounds) ? Math.min(10, Math.max(0, Math.floor(r.psiWarriorBulwarkRounds))) : 0,
    psiWarriorBulwarkSelf: r.psiWarriorBulwarkSelf === true,
    psiWarriorBulwarkTargets: Array.isArray(r.psiWarriorBulwarkTargets) ? r.psiWarriorBulwarkTargets.filter((name: unknown): name is string => typeof name === "string" && name.trim().length > 0).slice(0, 20) : [],

    fighterActionSurgeUsedThisTurn: r.fighterActionSurgeUsedThisTurn === true,
    fighterEldritchKnightBondedWeaponIds: Array.isArray(r.fighterEldritchKnightBondedWeaponIds) ? [...new Set(r.fighterEldritchKnightBondedWeaponIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))].slice(0, 2) : [],
    fighterEldritchKnightArcaneChargeUsedThisTurn: r.fighterEldritchKnightArcaneChargeUsedThisTurn === true && r.fighterActionSurgeUsedThisTurn === true,
    fighterEldritchStrikeTargets: Array.isArray(r.fighterEldritchStrikeTargets) ? r.fighterEldritchStrikeTargets.filter(mark => mark && typeof mark.name === "string" && mark.name.trim() && (mark.turnStartsRemaining === 1 || mark.turnStartsRemaining === 2)).map(mark => ({ name: mark.name.trim(), turnStartsRemaining: mark.turnStartsRemaining })) : [],
    fighterEldritchKnightAttackActions: (() => {
      const level = classLevels.find(entry => entry.classId === "fighter")?.level ?? 0;
      if (subclasses.fighter !== "eldritch-knight" || level < 7 || r.fighterChampionTurnStarted !== true) return {};
      const maximum = level >= 20 ? 4 : level >= 11 ? 3 : 2;
      const result: Partial<Record<EldritchKnightAttackSource, EldritchKnightAttackAction>> = {};
      for (const source of ["normal", "surge"] as const) {
        if (source === "surge" && r.fighterActionSurgeUsedThisTurn !== true) continue;
        const state = r.fighterEldritchKnightAttackActions?.[source];
        if (!state || !Number.isInteger(state.used) || state.used < 1) continue;
        result[source] = { used: Math.min(maximum, state.used), warMagicUsed: state.warMagicUsed === true, improvedWarMagicUsed: state.improvedWarMagicUsed === true };
      }
      return result;
    })(),
    paladinStyle,
    paladinLightSources: (craftLevel>0||craftStyle==="two-weapon-fighting"||captainStyle==="two-weapon-fighting"||paladinStyle==="two-weapon-fighting"||rangerStyle==="two-weapon-fighting") && Array.isArray(r.paladinLightSources)
      ? r.paladinLightSources.filter(id=>typeof id==="string").slice(0,8):[],
    paladinLightUsed:r.paladinLightUsed===true,
    sacredWeapon:subclasses.paladin==="oath-of-devotion" && typeof r.sacredWeapon?.id==="string" && typeof r.sacredWeapon.weapon==="string" && Number.isInteger(r.sacredWeapon.rounds) && r.sacredWeapon.rounds>0 ? {...r.sacredWeapon,rounds:Math.min(100,r.sacredWeapon.rounds)}:undefined,
    devotionCover:subclasses.paladin==="oath-of-devotion" && r.devotionCover===true,
    nimbusRounds:subclasses.paladin==="oath-of-devotion" && Number.isInteger(r.nimbusRounds)?Math.min(100,Math.max(0,r.nimbusRounds??0)):0,
    enmity:subclasses.paladin==="oath-of-vengeance" && palLevel>=3 && typeof r.enmity?.id==="string" && r.enmity.id && typeof r.enmity.name==="string" && r.enmity.name.trim() && Number.isInteger(r.enmity.rounds) && r.enmity.rounds>0
      ? {id:r.enmity.id,name:r.enmity.name.slice(0,100),rounds:Math.min(10,r.enmity.rounds)}:undefined,
    angelSpent:r.angelSpent===true,
    angelRounds:subclasses.paladin==="oath-of-vengeance" && palLevel>=20 && Number.isInteger(r.angelRounds)?Math.min(100,Math.max(0,r.angelRounds??0)):0,
    trickCantrips:picks(r.trickCantrips,3),
    trickPrepared:picks(r.trickPrepared,13),
    trickCantripLevel:typeof r.trickCantripLevel==="number"?r.trickCantripLevel:undefined,
    trickPreparedLevel:typeof r.trickPreparedLevel==="number"?r.trickPreparedLevel:undefined,
    trickStolen:rogueLevel>=17&&typeof r.trickStolen==="string"?r.trickStolen:undefined,
    trickSpent:rogueLevel>=17&&r.trickSpent===true,
    trickHand:rogueLevel>=3&&r.trickHand===true,
    soulSpent:typeof r.soulSpent==="number"&&Number.isInteger(r.soulSpent)?Math.min(12,Math.max(0,r.soulSpent)):0,
    soulWhispered:r.soulWhispered===true,
    soulLink:typeof r.soulLink==="string"?r.soulLink.slice(0,320):undefined,
    discoveries:cleanDiscoveries(r.discoveries,classLevels.find(x=>x.classId==="alchemist")?.level??0,subclasses.alchemist),
    discoverySwap:r.discoverySwap===true,
    brewingBonus:Number.isInteger(r.brewingBonus)?Math.max(0,Math.min(4,r.brewingBonus)):4,
    bombFormulas:knownBombs(r.bombFormulas,classLevels.find(x=>x.classId==="alchemist")?.level??0,subclasses.alchemist),
    homunculus:loadCompanion(r.homunculus,classLevels.find(x=>x.classId==="alchemist")?.level??0),
    studyIds:cleanStudies(r.studyIds,contentPacks.flatMap(pack=>pack.spells)),
    studySpent:[1,2].filter(l=>Array.isArray(r.studySpent)&&r.studySpent.includes(l)),
    studySwap:r.studySwap===true,
    dynamo:subclasses.alchemist==="dynamo-engineer"?loadDynamo(classLevels.find(x=>x.classId==="alchemist")?.level??0,r.dynamo,r.resources?.featureUses?.[dynamoKey],contentPacks.flatMap(p=>p.spells)):undefined,
    stoneDestroyed:r.stoneDestroyed===true||undefined,
    xeno:subclasses.alchemist==="xenoalchemist"?cleanXeno(r.xeno,classLevels.find(x=>x.classId==="alchemist")?.level??0):undefined,
    ranch:subclasses.alchemist==="ooze-rancher"?cleanRanch(r.ranch,classLevels.find(x=>x.classId==="alchemist")?.level??0):undefined,
    mutation:subclasses.alchemist==="mutagenist"?cleanMutation(r.mutation,classLevels.find(x=>x.classId==="alchemist")?.level??0):undefined,
    blastShield:subclasses.alchemist==="mad-bomber"&&r.blastShield&&shields.includes(r.blastShield)?r.blastShield:undefined,
    shieldReady:r.shieldReady===true,
    timedBombs:subclasses.alchemist==="mad-bomber"?loadTimers(r.timedBombs,classLevels.find(x=>x.classId==="alchemist")?.level??0):[],
    miracleSerum:r.miracleSerum===true,
    resurrectionPotions:Number.isSafeInteger(r.resurrectionPotions)?Math.max(0,r.resurrectionPotions??0):0,
    vialGroups:cleanVials(r.vialGroups),
    lazarusUsed:r.lazarusUsed===true,
    bombTurn:r.bombTurn&&classLevels.some(x=>x.classId==="alchemist")?{
      formula:r.bombTurn.formula===true,prime:r.bombTurn.prime===true,improved:r.bombTurn.improved===true,
      area:r.bombTurn.area===true,pending:r.bombTurn.formula===true&&typeof r.bombTurn.pending==="string"?r.bombTurn.pending:undefined
    }:undefined,
    bombSwap:r.bombSwap===true,
    alchemistPotions:loadPotions(r.alchemistPotions,classLevels.find(x=>x.classId==="alchemist")?.level??0,subclasses.alchemist),
    soulVeil:subclasses.rogue==="soulknife"&&rogueLevel>=13&&r.soulVeil===true,
    soulVeilUsed:r.soulVeilUsed===true,
    soulRendUsed:r.soulRendUsed===true,
    soulSecond:subclasses.rogue==="soulknife"&&rogueLevel>=3&&r.soulSecond===true,
    ...(subclasses.sorcerer==="wild-magic-sorcery"?{
      wildNote:typeof r.wildNote==="string"?r.wildNote.slice(0,1500):undefined,
      wildRepeat:Math.min(10,normalizeResourceMap({n:r.wildRepeat}).n??0),
      wildHeal:Math.min(10,normalizeResourceMap({n:r.wildHeal}).n??0),
      wildResist:Math.min(10,normalizeResourceMap({n:r.wildResist}).n??0),
      wildQuick:Math.min(10,normalizeResourceMap({n:r.wildQuick}).n??0),
      wildShield:Math.min(10,normalizeResourceMap({n:r.wildShield}).n??0),
      wildExtra:r.wildExtra===true,
      wildChecked:r.wildChecked===true,
      tidesSpent:r.tidesSpent===true,
      tamedSpent:r.tamedSpent===true,
      tidesReady:r.tidesReady===true,
    }:{}),
    ...(subclasses.sorcerer==="draconic-sorcery"?{
      dragonElement:isElement(r.dragonElement)?r.dragonElement:undefined,
      wingRounds:Math.min(600,normalizeResourceMap({n:r.wingRounds}).n??0),
      wingsSpent:r.wingsSpent===true,dragonSummonSpent:r.dragonSummonSpent===true,
    }:{}),
    ...(subclasses.sorcerer==="clockwork-sorcery" ? {
      balanceSpent:Math.min(30,normalizeResourceMap({n:r.balanceSpent}).n??0),
      orderRounds:Math.min(10,normalizeResourceMap({n:r.orderRounds}).n??0),
      orderSign:Math.min(6,normalizeResourceMap({n:r.orderSign}).n??0),
      tranceSpent:r.tranceSpent===true,cavalcadeSpent:r.cavalcadeSpent===true,
      orderWard:r.orderWard && typeof r.orderWard.target==="string" && Number.isInteger(r.orderWard.dice) && r.orderWard.dice>0
        ? {target:r.orderWard.target.slice(0,80),dice:Math.min(5,r.orderWard.dice)} : undefined,
    } : {}),
    mindLink:subclasses.sorcerer==="aberrant-sorcery"&&typeof r.mindLink==="string"?r.mindLink.slice(0,80):undefined,
    mindRounds:Math.min(200,normalizeResourceMap({n:r.mindRounds}).n??0),
    mutationRounds:Math.min(100,normalizeResourceMap({n:r.mutationRounds}).n??0),
    mutations:subclasses.sorcerer==="aberrant-sorcery"?picks(r.mutations,4).filter(id=>["water","flight","sight","slip"].includes(id)):[],
    imploded:r.imploded===true,
    depthsSpent:r.depthsSpent===true,
    pactRiteSpent:r.pactRiteSpent===true,
    pactUsed:picks(r.pactUsed,2).filter(x=>x==="smite"||x==="life"),
    bond:r.bond,familiar:r.familiar,
    prayers:picks(r.prayers,10),
    gazeTarget:typeof r.gazeTarget==="string"?r.gazeTarget.slice(0,80):undefined,
    gazeTurns:r.gazeTurns===2?2:r.gazeTurns===1?1:0,
    pageNames:picks(r.pageNames,10).filter(Boolean),pageSpent:r.pageSpent===true,
    ...(subclasses.warlock==="great-old-one-patron"?{
      mindTarget:typeof r.mindTarget==="string"?r.mindTarget.slice(0,80):undefined,
      awakenedRounds:Math.min(200,normalizeResourceMap({n:r.awakenedRounds}).n??0),
      mindEdge:r.mindEdge===true,sightSpent:r.sightSpent===true
    }:{}),
    darkSpent:normalizeResourceMap({n:r.darkSpent}).n??0,
    fiendWard:subclasses.warlock==="fiend-patron"&&r.fiendWard&&r.fiendWard!=="force"&&DAMAGE_TYPES.includes(r.fiendWard)?r.fiendWard:undefined,
    wardOpen:r.wardOpen===true,hurlSpent:r.hurlSpent===true,hurlTurn:r.hurlTurn===true,
    lightSpent:normalizeResourceMap({n:r.lightSpent}).n??0,
    radiantUsed:r.radiantUsed===true,
    searingSpent:r.searingSpent===true,
    archSpent:normalizeResourceMap({n:r.archSpent}).n??0,
    archVeil:r.archVeil===true,
    archWardSpent:r.archWardSpent===true,
    illusionSpells:picks(r.illusionSpells,9),illusionTrick:typeof r.illusionTrick==="string"?r.illusionTrick.slice(0,100):undefined,
    phantasmSpent:picks(r.phantasmSpent,2),duplicateUsed:r.duplicateUsed===true,
    realObjects:Array.isArray(r.realObjects)?r.realObjects.slice(-10).flatMap(o=>o&&typeof o.name==="string"&&Number.isInteger(o.rounds)&&o.rounds>0?[{name:o.name.slice(0,80),rounds:Math.min(10,o.rounds)}]:[]):[],
    evokerSpells:picks(r.evokerSpells,9),
    overchannelUses:Math.min(999,normalizeResourceMap({n:r.overchannelUses}).n??0),
    divinerSpells:picks(r.divinerSpells,9),
    portents:Array.isArray(r.portents)?r.portents.filter((v):v is number=>typeof v==="number"&&Number.isInteger(v)&&v>=1&&v<=20).slice(0,3):[],
    portentUsed:r.portentUsed===true,
    portentIndex:typeof r.portentIndex==="number"&&Number.isInteger(r.portentIndex)&&r.portentIndex>=0&&r.portentIndex<3?r.portentIndex:undefined,
    thirdEye:r.thirdEye==="dark"||r.thirdEye==="read"||r.thirdEye==="invisible"?r.thirdEye:undefined,
    arcaneWard:typeof r.arcaneWard==="number"&&Number.isSafeInteger(r.arcaneWard)?Math.max(0,Math.min(50,r.arcaneWard)):undefined,
    abjurerSpells:picks(r.abjurerSpells,9),
    breakerSlot:typeof r.breakerSlot==="string"&&/^(pact-slot|spell-slot-[3-9])$/.test(r.breakerSlot)?r.breakerSlot:undefined,
    wizardMastery:picks(r.wizardMastery,2),wizardSignatures:picks(r.wizardSignatures,2),
    wizardSignatureSpent:picks(r.wizardSignatureSpent,2),wizardMasterySwap:r.wizardMasterySwap===true,
    wizardTricks:picks(r.wizardTricks,5),wizardLearned:picks(r.wizardLearned,44),
    wizardCopied:picks(r.wizardCopied,500),wizardPrepared:picks(r.wizardPrepared,25),
    wizardStudy:typeof r.wizardStudy==="string"?r.wizardStudy.slice(0,24):undefined,
    wizardRecoverOpen:r.wizardRecoverOpen===true,wizardRecovered:r.wizardRecovered===true,
    wizardPrepareOpen:r.wizardPrepareOpen===true,
    wizardSwap:r.wizardSwap===true,wizardTrickSwap:r.wizardTrickSwap===true,
    pactPrepared:picks(r.pactPrepared,15),
    arcana:picks(r.arcana,4),
    arcanaSpent:Array.isArray(r.arcanaSpent)?r.arcanaSpent:[],
    pactChanges:normalizeResourceMap(r.pactChanges),
    pactTricks:picks(r.pactTricks,4),
    tomeTricks:picks(r.tomeTricks,3),
    tomeRituals:picks(r.tomeRituals,2),
    prayerSwap:normalizeResourceMap({n:r.prayerSwap}).n??0,
    patronContactSpent:r.patronContactSpent===true,
    sorcerySpent:Math.min(20,normalizeResourceMap({n:r.sorcerySpent}).n??0),
    sorceryBonus:normalizeResourceMap(r.sorceryBonus),
    sorceryRestored:r.sorceryRestored===true,
    innateRounds:Math.min(10,normalizeResourceMap({n:r.innateRounds}).n??0),
    sorceryFree:r.sorceryFree===true,
    sorceryQuick:r.sorceryQuick===true,
    sorceryLeveled:r.sorceryLeveled===true,
    sorceryKit:r.sorceryKit==="A"||r.sorceryKit==="B"?r.sorceryKit:undefined,
    sorceryChoices:picks(r.sorceryChoices,100),
    sorcerySwaps:normalizeResourceMap(r.sorcerySwaps),
    thiefInitiative:rogueLevel>=17&&subclasses.rogue==="thief"&&Number.isInteger(r.thiefInitiative)?r.thiefInitiative:undefined,
    thiefFirstDone:r.thiefFirstDone===true,
    assassinTools:r.assassinTools===true,
    rogueKit:r.rogueKit==="A"||r.rogueKit==="B"?r.rogueKit:undefined,
    rogueExpertise:picks(r.rogueExpertise,rogueLevel>=6?4:rogueLevel?2:0),
    rogueSkill:rogueLevel&&typeof r.rogueSkill==="string"?r.rogueSkill:undefined,
    rogueLanguage:rogueLevel&&typeof r.rogueLanguage==="string"?r.rogueLanguage.slice(0,70):undefined,
    rogueMastery:picks(r.rogueMastery,rogueLevel?2:0),
    rogueLocks:rogueLevel&&Array.isArray(r.rogueLocks)?r.rogueLocks.slice(0,2).map(x=>x===true):[],
    rogueUsed:rogueLevel>0&&r.rogueUsed===true,
    rogueBonus:rogueLevel>=2&&typeof r.rogueBonus==="string"?r.rogueBonus.slice(0,30):undefined,
    rogueAim:rogueLevel>=3&&r.rogueBonus==="Biztos célzás"&&r.rogueAim===true,
    opus,craftNotes:Array.isArray(r.craftNotes)?r.craftNotes.filter(x=>typeof x==="string").slice(0,20).map(x=>x.slice(0,320)):[],
    craftFlight:craftLevel>=13&&r.craftFlight===true,integratedUsed:craftLevel>=6&&r.integratedUsed===true,
    craftStart:r.craftStart==="A"||r.craftStart==="B"||r.craftStart==="C"||r.craftStart==="tools"||r.craftStart==="manual"?r.craftStart:undefined,
    craftStyle,craftStyleLevel:craftStyle&&Number.isInteger(r.craftStyleLevel)?r.craftStyleLevel:undefined,
    craftWeapons:picks(r.craftWeapons,craftSlots(craftLevel)).filter(id=>WEAPON_CATALOG.some(w=>w.id===id)),
    guildRechargeUsed:guild&&craftLevel>=14&&r.guildRechargeUsed===true,
    guildStrike:guild&&craftLevel>=6&&r.turnActionUsage?.action&&typeof r.guildStrike==="string"?r.guildStrike.slice(0,120):undefined,
    craftUsed:craftLevel?picks(r.craftUsed,10):[],craftMounted:craftLevel&&typeof r.craftMounted==="string"?r.craftMounted.slice(0,100):undefined,
    trapKit:subclasses.craftsman==="trapper"&&craftLevel>=3?cleanKit(r.trapKit,craftLevel):undefined,
    storm:subclasses.craftsman==="thunderlord"&&craftLevel>=3?cleanStorm(r.storm,craftLevel):undefined,
    mech:subclasses.craftsman==="mechanaut"&&craftLevel>=3?cleanMech(r.mech,craftLevel):undefined,
    furnace:r.furnace==="held"||r.furnace==="away"||r.furnace==="broken"?r.furnace:"carried",
    repairForge:r.repairForge===true&&r.furnace==="broken",exploded:r.exploded===true,
    burstSpent:Number.isInteger(r.burstSpent)?Math.min(4,Math.max(0,Number(r.burstSpent))):0,
    stock:cleanStock(r.stock,subclasses.craftsman==="calibaron"?craftLevel:0),supplied:r.supplied===true||!!r.stock?.length,fitted:r.fitted===true,suppressed:r.suppressed===true,
    bladeKinds:picks(r.bladeKinds,100).filter(Boolean),bladeUsed:r.bladeUsed===true,etched:r.etched===true,
    plate:craftLevel>=3&&subclasses.craftsman==="armiger"?plate(r.plate):undefined,
    severedSlots,guildShield:severedSlots>0&&r.guildShield===true&&r.turnActionUsage?.reaction===true,
    guildChoices:guild?picks(r.guildChoices,2):[],
    guildChoiceLevel:guild&&Number.isInteger(r.guildChoiceLevel)?Math.max(3,Math.min(craftLevel,Number(r.guildChoiceLevel))):craftLevel,
    craftSwap:!!craftLevel&&r.craftSwap===true,projects:cleanProjects(r.projects),
    captainStyle,
    captainWeapons:picks(r.captainWeapons,cap?2:0).map(id=>WEAPON_CATALOG.some(w=>w.id===id)?id:""),
    raidFrom:subclasses.captain==="jolly-roger"&&cap>=3&&(r.raidFrom==="melee"||r.raidFrom==="ranged")?r.raidFrom:undefined,
    raidNext:subclasses.captain==="jolly-roger"&&cap>=3&&(r.raidNext==="melee"||r.raidNext==="ranged")?r.raidNext:undefined,
    pirateHit:subclasses.captain==="jolly-roger"&&cap>=6&&r.pirateHit===true,
    dirtyUsed:subclasses.captain==="jolly-roger"&&cap>=10&&r.dirtyUsed===true,
    footUsed:subclasses.captain==="jolly-roger"&&cap>=6&&r.footUsed===true,
    deckActive:subclasses.captain==="jolly-roger"&&cap>=14&&r.deckActive===true,
    pirateFlanks:cleanMarks(r.pirateFlanks,subclasses.captain==="jolly-roger"&&cap>=10?cap:0),
    sandMarks:cleanMarks(r.sandMarks,subclasses.captain==="jolly-roger"&&cap>=10?cap:0),
    flanking:cleanMarks(r.flanking,subclasses.captain==="daggermark"?cap:0),
    dragonBanner:cleanDragon(r.dragonBanner,subclasses.captain==="dragon-banner"?cap:0),
    daggerDodge:cap>=3&&subclasses.captain==="daggermark"&&r.daggerDodge===true,
    daggerDisengage:cap>=3&&subclasses.captain==="daggermark"&&r.daggerDisengage===true,
    captainLocks:Array.isArray(r.captainLocks)&&cap?r.captainLocks.slice(0,2).map(x=>x===true):[],
    holyCantrips:cap>=3&&subclasses.captain==="holy-icon"&&Array.isArray(r.holyCantrips)?[...new Set(r.holyCantrips.filter(id=>typeof id==="string"))].slice(0,2):[],
    auraRounds:cap>=10&&subclasses.captain==="holy-icon"&&Number.isInteger(r.auraRounds)?Math.min(10,Math.max(0,r.auraRounds??0)):0,
    auraChoice:cap>=10&&subclasses.captain==="holy-icon"&&r.auraChoice===true,
    holyWard:cap>=10&&subclasses.captain==="holy-icon"&&r.holyWard&&DAMAGE_TYPES.slice(3).includes(r.holyWard)?r.holyWard:undefined,
    radiantUsed:r.radiantUsed===true,
    eagleEyeUsed:cap>=3&&subclasses.captain==="eagle-banner"&&r.eagleEyeUsed===true,
    wallRounds:cap>=3&&subclasses.captain==="tower-banner"&&Number.isInteger(r.wallRounds)?Math.min(10,Math.max(0,r.wallRounds??0)):0,
    lionHit:cap>=3&&subclasses.captain==="lion-banner"&&(r.lionHit==="critical"||r.lionHit==="normal")?r.lionHit:undefined,
    lionRefund:cap>=3&&subclasses.captain==="lion-banner"&&r.lionRefund===true,
    lionTarget:cap>=3&&subclasses.captain==="lion-banner"&&typeof r.lionTarget==="string"?r.lionTarget.trim().slice(0,80):undefined,
    lionGuard:cap>=10&&subclasses.captain==="lion-banner"&&typeof r.lionGuard==="string"?r.lionGuard.trim().slice(0,80):undefined,
    captainLeader:!!cap&&r.captainLeader===true,
    captainBlitz:cap>=5&&r.captainBlitz===true,
    captainStrike:cap>=11&&r.captainStrike===true,
    cohort:loadCaptain(r.cohort,cap),
    rangerStyle,
    rangerTraining:rangerLevel>0&&classLevels[0]?.classId!=="ranger"&&r.rangerTraining&&rangerTraits.skillOptions.includes(r.rangerTraining)?r.rangerTraining:undefined,
    rangerKit:r.rangerKit==="A"||r.rangerKit==="B"?r.rangerKit:undefined,
    rangerWeapons:picks(r.rangerWeapons,rangerLevel?2:0).map(id=>WEAPON_CATALOG.some(w=>w.id===id)?id:""),
    rangerLocks:Array.isArray(r.rangerLocks)?r.rangerLocks.slice(0,2).map(x=>x===true):[],
    hunterPrey:subclasses.ranger==="hunter"&&(r.hunterPrey==="slayer"||r.hunterPrey==="horde")?r.hunterPrey:undefined,
    hunterTactic:subclasses.ranger==="hunter"&&rangerLevel>=7&&(r.hunterTactic==="escape"||r.hunterTactic==="multi")?r.hunterTactic:undefined,
    hunterPreySwap:r.hunterPreySwap===true,hunterTacticSwap:r.hunterTacticSwap===true,
    hunterUsed:r.hunterUsed===true,hunterSpread:r.hunterSpread===true,
    hunterWard:subclasses.ranger==="hunter"&&rangerLevel>=15&&r.hunterWard&&DAMAGE_TYPES.includes(r.hunterWard)?r.hunterWard:undefined,
    hunterTargets:picks(r.hunterTargets,60).filter(Boolean),
    hunterOpening:typeof r.hunterOpening?.weapon==="string"&&typeof r.hunterOpening.target==="string"?{weapon:r.hunterOpening.weapon,target:r.hunterOpening.target}:undefined,
    hunterLore:typeof r.hunterLore?.name==="string"&&Array.isArray(r.hunterLore.notes)?{token:typeof r.hunterLore.token==="string"?r.hunterLore.token.slice(0,100):undefined,name:r.hunterLore.name.slice(0,100),notes:r.hunterLore.notes.slice(0,3).map(v=>typeof v==="string"?v.slice(0,180):"")}:undefined,
    gloomStarted:subclasses.ranger==="gloom-stalker"&&r.combatActive===true&&r.gloomStarted===true,
    gloomOrigin:rangerLevel>=11&&subclasses.ranger==="gloom-stalker"&&r.gloomExtra&&typeof r.gloomOrigin==="string"?r.gloomOrigin.slice(0,120):undefined,
    gloomFear:rangerLevel>=11&&subclasses.ranger==="gloom-stalker"&&Array.isArray(r.gloomFear)?
      r.gloomFear.filter(e=>e&&typeof e.id==="string"&&typeof e.name==="string"&&Number.isInteger(e.dc)&&e.dc>0&&e.dc<100)
      .slice(0,100).map(e=>({id:e.id.slice(0,120),name:e.name.slice(0,100),dc:e.dc,result:e.result==="saved"||e.result==="afraid"?e.result:"pending"})):[],
    gloomOpening:subclasses.ranger==="gloom-stalker"&&r.gloomOpening===true,
    gloomLeap:subclasses.ranger==="gloom-stalker"&&r.gloomLeap===true&&r.fighterChampionTurnStarted===true,
    gloomUsed:subclasses.ranger==="gloom-stalker"&&r.gloomUsed===true,
    gloomExtra:subclasses.ranger==="gloom-stalker"&&rangerLevel>=11&&typeof r.gloomExtra==="string"&&r.gloomUsed===true?r.gloomExtra:undefined,
    gloomSave:r.gloomSave==="int"||r.gloomSave==="cha"?r.gloomSave:undefined,
    gloomSkipWis:r.gloomSkipWis===true,
    feySkill:subclasses.ranger==="fey-wanderer"&&["deception","performance","persuasion"].includes(r.feySkill??"")?r.feySkill:undefined,
    feyGift:subclasses.ranger==="fey-wanderer"&&Number.isInteger(r.feyGift)&&(r.feyGift??0)>=1&&(r.feyGift??0)<=6?r.feyGift:undefined,
    feyEffects:subclasses.ranger==="fey-wanderer"&&rangerLevel>=7&&Array.isArray(r.feyEffects)
      ?r.feyEffects.filter(e=>e&&typeof e.id==="string"&&e.id.trim()&&typeof e.name==="string"&&
          Number.isInteger(e.dc)&&e.dc>=1&&e.dc<=99&&Number.isInteger(e.rounds)&&e.rounds>=1&&e.rounds<=10)
        .slice(0,30).map(e=>({id:e.id.slice(0,120),name:e.name.slice(0,100),dc:e.dc,fear:e.fear===true,pending:e.pending===true,rounds:e.rounds})):[],
    feyHits:subclasses.ranger==="fey-wanderer"?picks(r.feyHits,50).filter(Boolean):[],
    rangerExpertise:picks(r.rangerExpertise,rangerLevel>=9?3:rangerLevel>=2?1:0),
    rangerLanguages:picks(r.rangerLanguages,rangerLevel>=2?2:0),
    rangerCantrips:picks(r.rangerCantrips,rangerLevel>=2?2:0),
    rangerCantripLevel:Number.isInteger(r.rangerCantripLevel)?r.rangerCantripLevel:undefined,
    rangerPrepared:picks(r.rangerPrepared,rangerLevel?15:0).filter(Boolean),
    rangerSwap:rangerLevel>0&&r.rangerSwap===true,
    exhaustion:Number.isInteger(r.exhaustion)?Math.min(6,Math.max(0,r.exhaustion??0)):0,
    companion:subclasses.ranger==="beast-master"?normalizeBeast(r.companion,rangerLevel):undefined,
    beastSwap:subclasses.ranger==="beast-master"&&r.beastSwap===true,
    rangerVeil:classLevels.some(x=>x.classId==="ranger"&&x.level>=14)&& (r.rangerVeil===1||r.rangerVeil===2)?r.rangerVeil:0,
    athleteRounds:subclasses.paladin==="oath-of-glory" && palLevel>=3 && Number.isInteger(r.athleteRounds)?Math.min(600,Math.max(0,r.athleteRounds??0)):0,
    legendRounds:subclasses.paladin==="oath-of-glory" && palLevel>=20 && Number.isInteger(r.legendRounds)?Math.min(100,Math.max(0,r.legendRounds??0)):0,
    legendSpent:r.legendSpent===true,
    legendHit:r.legendHit===true,
    gloryDefenseUsed:Number.isSafeInteger(r.gloryDefenseUsed)?Math.max(0,r.gloryDefenseUsed??0):0,
    inspiringReady:false,
    sentinelSpent:r.sentinelSpent===true,
    sentinelArmed:subclasses.paladin==="oath-of-the-ancients" && palLevel>=15 && r.sentinelSpent!==true && r.sentinelArmed===true,
    elderSpent:r.elderSpent===true,
    elderRounds:subclasses.paladin==="oath-of-the-ancients" && palLevel>=20 && Number.isInteger(r.elderRounds)?Math.min(10,Math.max(0,r.elderRounds??0)):0,
    nimbusSpent:r.nimbusSpent===true,
    paladinGuard:(craftStyle==="protection"||captainStyle==="protection"||paladinStyle==="protection"||rangerStyle==="protection") && typeof r.paladinGuard?.name==="string" && typeof r.paladinGuard.id==="string" ? r.paladinGuard:undefined,
    paladinWeapons:palLevel && Array.isArray(r.paladinWeapons)?r.paladinWeapons.slice(0,2).map((id,i,all)=>
      WEAPON_CATALOG.some(w=>w.id===id) && all.indexOf(id)===i ? id : ""):[],
    paladinPrepared:Array.isArray(r.paladinPrepared)?r.paladinPrepared.filter(id=>typeof id==="string"):[],
    paladinSwap:r.paladinSwap===true,
    paladinWeaponLocks:Array.isArray(r.paladinWeaponLocks)?r.paladinWeaponLocks.slice(0,2).map(v=>v===true):[],
    blessedCantrips:Array.isArray(r.blessedCantrips)?[...new Set(r.blessedCantrips.filter(id=>typeof id==="string" && contentPacks.some(pack=>pack.spells.some(sp=>sp.id===id&&sp.level===0))))].slice(0,2):[],
    blessedChoiceLevel:Number.isInteger(r.blessedChoiceLevel)?r.blessedChoiceLevel:palLevel,
    fighterFightingStyleFeatIds: !legacy && Array.isArray(r.fighterFightingStyleFeatIds)
      ? [...new Set(r.fighterFightingStyleFeatIds.filter((id): id is string =>
          typeof id === "string" &&
          contentPacks.some((pack) => pack.feats.some((feat) => feat.id === id && feat.category === "fighting-style"))
        ))].slice(0, (classLevels.find((entry) => entry.classId === "fighter")?.level ?? 0) >= 7 ? 2 : 1)
      : [],
    speed: speciesRules.find((item) => item.id === speciesId)?.speed ?? d.speed,
    hp: {
      ...d.hp,
      current:
        typeof r.hp?.current === "number" ? Math.max(0, Math.floor(r.hp.current)) : d.hp.current,
      temp: typeof r.hp?.temp === "number" ? Math.max(0, Math.floor(r.hp.temp)) : d.hp.temp,
    },
    attacks: Array.isArray(r.attacks)
      ? r.attacks.filter((attack: unknown) => attack && typeof attack === "object").map((attack: any, index: number) => ({
          ...attack,
          pendingMasterwork:attack.pendingMasterwork===true||undefined,
          plannedType:typeof attack.plannedType==="string"?attack.plannedType.slice(0,30):undefined,
          plannedMasteries:Array.isArray(attack.plannedMasteries)?picks(attack.plannedMasteries,2):undefined,
          masterwork:attack.masterwork===true,masterworkActive:attack.masterworkActive!==false,
          electric:attack.electric===true&&attack.masterwork===true,
          explosive:attack.explosive===true&&attack.masterwork===true,
          magazine:attack.magazine===true&&attack.masterwork===true,
          bane:attack.masterwork===true&&attack.bane&&Object.hasOwn(foes,attack.bane)?attack.bane:undefined,
          plannedRune:validKey(runes,attack.plannedRune),
          rune:validKey(runes,attack.rune),honed:attack.honed===true,
          extraMasteries:picks(attack.extraMasteries,2),
          id: typeof attack.id === "string" && attack.id.trim() ? attack.id : `attack-${index + 1}`,
          name: typeof attack.name === "string" ? attack.name : "Támadás",
          ability: ABILITY_IDS.includes(attack.ability) ? attack.ability : "str",
          proficient: attack.proficient === true,
          bonus: Number.isFinite(attack.bonus) ? attack.bonus : 0,
          damage: typeof attack.damage === "string" ? attack.damage : "1",
          versatileDamage: typeof attack.versatileDamage === "string" ? attack.versatileDamage : undefined,
          usingTwoHands: attack.usingTwoHands === true,
          usingMount: attack.usingMount === true,
          damageType: typeof attack.damageType === "string" ? attack.damageType : "vágó",
          weaponId: typeof attack.weaponId === "string" && attack.weaponId.trim() ? attack.weaponId : undefined,
          weaponNormalRange: Number.isFinite(attack.weaponNormalRange) ? Math.max(0, Math.floor(attack.weaponNormalRange)) : undefined,
          weaponLongRange: Number.isFinite(attack.weaponLongRange) ? Math.max(0, Math.floor(attack.weaponLongRange)) : undefined,
          ammunitionType: typeof attack.ammunitionType === "string" ? attack.ammunitionType : undefined,
          attackType: attack.attackType === "melee" || attack.attackType === "ranged" ? attack.attackType : undefined,
          weaponType: typeof attack.weaponType === "string" && BARBARIAN_WEAPON_MASTERY_WEAPONS.some((weapon) => weapon.id === attack.weaponType) ? attack.weaponType : undefined,
          batteringRootsMastery: attack.batteringRootsMastery === "push" || attack.batteringRootsMastery === "topple" ? attack.batteringRootsMastery : undefined,
          weaponProperties: Array.isArray(attack.weaponProperties)
            ? [...new Set(attack.weaponProperties.filter((property: unknown): property is WeaponProperty => WEAPON_PROPERTIES.includes(property as WeaponProperty)))]
            : undefined,
          mastery: WEAPON_MASTERIES.includes(attack.mastery as WeaponMastery) ? attack.mastery as WeaponMastery : undefined,
        }))
      : d.attacks,
  }))));
}

// Keep saved resources and temporary benefits tied to the current Monk levels.
export function reconcileMonkState(c: Character, previous?: Character): Character {
  const levelOf = (sheet:Character) => sheet.classLevels.find(row=>row.classId==="monk")?.level ?? 0;
  const level=levelOf(c);
  const old=previous ? levelOf(previous) : level;
  const sub=level>=3 ? c.subclasses?.monk : undefined;
  const next={...c};
  if (!sub && c.subclasses?.monk) {
    next.subclasses={...c.subclasses};
    delete next.subclasses.monk;
  }
  const id="monk.monks-focus";
  const uses=c.resources?.featureUses;
  if (uses && uses[id] !== undefined) {
    const values={...uses};
    if (level<2) delete values[id];
    else values[id]=Math.min(level,Math.max(0,values[id])+(old>=2?Math.max(0,level-old):0));
    next.resources={...c.resources,featureUses:values};
  }
  const flurry=level>=2 && c.turnActionUsage?.bonusAction && Number.isInteger(c.monkFlurryRemaining)
    ? Math.max(0,Math.min(level>=10?3:2,c.monkFlurryRemaining??0)) : 0;
  next.monkFlurryRemaining=flurry;
  const mercy=sub==="warrior-of-mercy";
  const enhanced=mercy && level>=11 && !!c.monkMercyFlurryHarmWindowActive;
  next.monkMercyFlurryHarmWindowActive=enhanced;
  next.monkMercyFlurryHealingRemaining=mercy ? Math.min(flurry,enhanced?3:1,c.monkMercyFlurryHealingRemaining??0) : 0;
  next.monkMercyFlurryHealingAvailable=next.monkMercyFlurryHealingRemaining>0;
  if (!mercy) next.monkMercyHandOfHarmUsedThisTurn=false;
  if (level<17 || sub!=="warrior-of-open-hand") next.monkPalm=undefined;
  if (level<11 || sub!=="warrior-of-open-hand") next.monkFleetClosed=false;
  if (sub!=="warrior-of-elements") next.monkElementRounds=0;
  if (!next.monkElementRounds || level<17) {
    next.monkStrideTargets=undefined;
    next.monkEpitomeUsed=false;
  }
  const shadow=sub==="warrior-of-shadow";
  if (!shadow || level<17) next.monkCloakRounds=0;
  if (!shadow || level<6) next.monkShadowStepMeleeAdvantage=false;
  if (!shadow || level<11 || !next.monkShadowStepMeleeAdvantage) next.monkShadowStrikePending=false;
  if (!shadow || c.concentrationSpell?.spellId!=="darkness") {
    if (c.monkShadowDarknessActive && c.concentrationSpell?.spellId==="darkness") next.concentrationSpell=undefined;
    next.monkShadowDarknessActive=false;
    next.monkShadowDarknessMoveAvailable=false;
  }
  if (level<18) next.monkSuperiorDefenseRounds=0;
  if (level<10) next.monkSelfRestorationUsedThisTurn=false;
  if (level<5) next.monkStunningStrikeUsedThisTurn=false;
  if (!level && !c.classLevels.some(x=>x.classId==="paladin"||x.classId==="warlock"||x.classId==="craftsman")) {next.monkAttacksUsed=0;next.monkOtherAction=false;}
  return next;
}

export function paladinStyleActive(c:Character,id:string){
  return c.classLevels.some(x=>x.level>=2&&((x.classId==="craftsman"&&c.craftStyle===id)||(x.classId==="captain"&&c.captainStyle===id)||(x.classId==="paladin"&&c.paladinStyle===id)||(x.classId==="ranger"&&c.rangerStyle===id)));
}

export function choosePaladinWeapon(c:Character,index:number,id:string):Character {
  if(!c.classLevels.some(x=>x.classId==="paladin") || ![0,1].includes(index) ||
    !WEAPON_CATALOG.some(w=>w.id===id) || c.paladinWeapons?.includes(id) || c.paladinWeaponLocks?.[index])return c;
  const choices=[...(c.paladinWeapons??["",""])], locks=[...(c.paladinWeaponLocks??[])];
  choices[index]=id;
  locks[index]=true;
  return {...c,paladinWeapons:choices,paladinWeaponLocks:locks};
}

export function greatWeapon(c:Character,a:Attack){
  return paladinStyleActive(c,"great-weapon-fighting") && a.attackType==="melee" &&
    !!(a.weaponProperties?.includes("two-handed") || (a.weaponProperties?.includes("versatile") && a.usingTwoHands));
}

export function thrownBonus(c:Character,a:Attack,thrown:boolean){
  return paladinStyleActive(c,"thrown-weapon-fighting") && a.weaponProperties?.includes("thrown") &&
    (thrown || a.attackType==="ranged") ? 2 : 0;
}

export function lightFollowUp(c:Character,a:Attack):"nick"|"bonus"|undefined{
  if((!c.classLevels.some(x=>x.classId==="craftsman"&&x.level>0)&&!paladinStyleActive(c,"two-weapon-fighting")) || c.paladinLightUsed ||
    !a.weaponProperties?.includes("light") || !c.paladinLightSources?.some(id=>id!==a.id))return;
  if(activeMasteries(c,a).includes("nick"))return "nick";
  if(a.mastery==="nick" && a.weaponId && (c.craftWeapons?.includes(a.weaponId)||c.captainWeapons?.includes(a.weaponId)||c.paladinWeapons?.includes(a.weaponId) || c.rangerWeapons?.includes(a.weaponId) ||
    c.fighterWeaponMasteryChoices?.includes(a.weaponId) || c.barbarianWeaponMasteryChoices?.includes(a.weaponType??"")))return "nick";
  if(!c.turnActionUsage?.bonusAction)return "bonus";
}

export function afterLightAttack(c:Character,a:Attack,extra:boolean):Partial<Character>{
  if((!c.classLevels.some(x=>x.classId==="craftsman"&&x.level>0)&&!paladinStyleActive(c,"two-weapon-fighting")) || !a.weaponProperties?.includes("light"))return {};
  return extra ? {paladinLightUsed:true} : {paladinLightSources:[...new Set([...(c.paladinLightSources??[]),a.id])]};
}
