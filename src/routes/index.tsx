import {artisanSpell,recordWork} from "@/lib/opus";
import {enchant,worn as forgeArmor,mitigate as forgeMitigate,runes as forgeRunes} from "@/lib/forge";
import {Workshop} from "@/components/Workshop";
import {Blades} from "@/components/Blades";
import {bladeLevel,available as bladeAvailable,spend as spendBlade,renew as resetBlades,flex as flexGrip,foes as bladeFoes,vicious as viciousStrike} from "@/lib/blades";
import {Armiger} from "@/components/Armiger";
import {opening as armigerOpening,tier as armigerTier} from "@/lib/armiger";
import {canStrike,guildSpells} from "@/lib/guild";
import {level as craftTier,options as craftOptions} from "@/lib/craftsman";
import {TowerPanel} from "@/components/TowerPanel";
import {tower,tickWall,siege,cover as towerCover} from "@/lib/towerBanner";
import {LionPanel} from "@/components/LionPanel";
import {lion,lionHit} from "@/lib/lionBanner";
import {eligible as lionWeapon} from "@/lib/dragonBanner";
import {pirate,pirateTurn,recordAttack} from "@/lib/jollyRoger";
import {HolyPanel} from "@/components/HolyPanel";
import {holyStart,holyTier} from "@/lib/holyIcon";
import {EaglePanel} from "@/components/EaglePanel";
import {eagleLevel,rangedWeapon as eagleWeapon} from "@/lib/eagleBanner";
import {DragonBannerPanel} from "@/components/DragonBannerPanel";
import {dragonLevel as bannerTier,threshold as dragonThreshold,trigger as triggerDragon,tickDragon,endDragon} from "@/lib/dragonBanner";
import {DaggerPanel} from "@/components/DaggerPanel";
import {daggerTier,startDagger,endDagger,evade} from "@/lib/daggermark";
import {CaptainPanel} from "@/components/CaptainPanel";
import {recover as recoverCaptain,tier as captainTier} from "@/lib/captain";
import {alchemistLevel} from "@/lib/brewing";
import {alchemistDamage,regenerateReagents} from "@/lib/alchemistDefense";
import {XenoPanel} from "@/components/XenoPanel";
import {advanceXeno,xeno,preventZero} from "@/lib/xeno";
import {VenomPanel} from "@/components/VenomPanel";
import {venomLevel,purgePoison} from "@/lib/venomsmith";
import {OozePanel} from "@/components/OozePanel";
import {advanceRanch,rancher} from "@/lib/oozeRancher";
import {mutagenist,tickMutation} from "@/lib/mutagenist";
import {MutagenPanel} from "@/components/MutagenPanel";
import {bomber,startTimers,incoming} from "@/lib/madBomber";
import {DynamoPanel} from "@/components/DynamoPanel";
import {bank,castRank,castDynamo,engineer} from "@/lib/dynamo";
import {AlchemistStudies} from "@/components/AlchemistStudies";
import {canStudyCast,useStudy,tickPet} from "@/lib/alchemistStudies";
import {DiscoveryActions} from "@/components/DiscoveryActions";
import {Discoveries} from "@/components/Discoveries";
import {BombPanel} from "@/components/BombPanel";
import {AlchemistWorkshop} from "@/components/AlchemistWorkshop";
import {trainingLabel} from "@/lib/phbTraining";
import {IllusionistPanel} from "@/components/IllusionistPanel";
import {illusionist,illusion,improved,canSummon,phantasms,summonHP,tickReality} from "@/lib/illusionist";
import {evoker,evocation,shape,empower,backlash,maximum,potent} from "@/lib/evoker";
import {DivinerPanel} from "@/components/DivinerPanel";
import {diviner,eyeSpell,portent,portentCount,regain,usePortent} from "@/lib/diviner";
import {secureRandomValues} from "@/lib/roller";
import {abjurer,abjuration,breakers,wardCast} from "@/lib/abjurer";
import {AbjurerPanel} from "@/components/AbjurerPanel";
import {WizardBook} from "@/components/WizardBook";
import {wizardBook,wizardFreeCast,spendSignature} from "@/lib/wizard";
import {endGazeTurn,pactRange} from "@/lib/pactLinks";
import {hexAbilities,hexHours,thrallHp,markThrallHit,thrallReady} from "@/lib/oldOne";
import {HexTarget,OldOnePanel} from "@/components/OldOnePanel";
import {oldLevel,oldSpells,tickBond,sightTarget,silentPact,psychicCast,thoughtShield} from "@/lib/oldOne";
import {FiendPanel} from "@/components/FiendPanel";
import {fiendSpells,fiendLevel,luckyRoll,darkLuck} from "@/lib/fiend";
import {CelestialPanel} from "@/components/CelestialPanel";
import {skyLevel,skySpells,radiantSoul} from "@/lib/celestial";
import {ArchfeyPanel} from "@/components/ArchfeyPanel";
import {archLevel,archSpells,archWard,bewitch,stepAllowed,type StepMode} from "@/lib/archfey";
import {PactBookPanel} from "@/components/PactBookPanel";
import {useArcanum} from "@/lib/pactBook";
import {PactHitControls} from "@/components/PactHitControls";
import {BondControls} from "@/components/BondControls";
import {bonded,pactAttacks,summonedId,type Familiar} from "@/lib/bonds";
import {PrayerPanel} from "@/components/PrayerPanel";
import {reconcilePrayers,prayer as invocationRule} from "@/lib/invocations";
import {PactPanel} from "@/components/PactPanel";
import {contactId,pactCapacity,warlockLevel} from "@/lib/warlock";
import {HunterPanel} from "@/components/HunterPanel";
import {wounded,hunterReach,hunterLevel,hunterAttack,hunterDamage,horde,clearHunter} from "@/lib/hunter";
import {encounterFor,targetSeparation} from "@/components/monkTargets";
import {initiativeGloom,suddenTarget,fearGroup,gloomLevel,ambushId,beginGloom,gloomStrike,shadowDodge} from "@/lib/gloom";
import {FeyPanel} from "@/components/FeyWanderer";
import {feyLevel,feyPool,feySpell,dread,passenger,recordDread} from "@/lib/feyActions";
import {CompanionSheet} from "@/components/CompanionSheet";
import {beastLevel,beastTick} from "@/lib/primalBeast";
import {fallen,share} from "@/lib/beastActions";
import {TrickBook, TrickActions} from "@/components/Trickster";
import {trickIds, trickLevel} from "@/lib/arcane-trickster";
import {RoguePanel,blankSneak} from "@/components/RoguePanel";
import {WildPanel} from "@/components/WildPanel";
import {wildLevel,tickWild} from "@/lib/wildMagic";
import {resolveWild} from "@/lib/wildFlow";
import {DragonPanel} from "@/components/DragonPanel";
import {affinity,companion,dragonIds,dragonLevel,elements} from "@/lib/dragonMagic";
import {ClockPanel} from "@/components/ClockPanel";
import {clockIds,clockLevel,clockMove,tranceTotal} from "@/lib/clockwork";
import {AberrantPanel} from "@/components/AberrantPanel";
import {aberrantLevel,psionicIds,psiCost,tickAberrant} from "@/lib/sorcerer";
import {empowerDamage} from "@/lib/mageReroll";
import {MagePanel,MageBook} from "@/components/MagePanel";
import {reconcileMage,canTwin,book as mageBook,awaken as awakenMage,mageLevel,mageTargets,quote as metaQuote,meta as mageOptions,mageTurn,restore as restoreSorcery} from "@/lib/sorcerer";
import {SoulPanel} from "@/components/SoulPanel";
import {soul} from "@/lib/soulknife";
import {thiefLevel,thiefEnd,scrollDC,rogueBonus,assassination,rogueLevel as rogueTier,rogueDamage,sneak,resetRogue,luckId} from "@/lib/rogue";
import {RangerChoices,RangerSpellbook} from "@/components/RangerChoices";
import {arrowImpact,firesQuiver,remainingShots,fireShot,resetShots} from "@/lib/rangerShots";
import {reconcileRanger,rangerCapacity} from "@/lib/rangerState";
import {rangerBook} from "@/lib/rangerBook";
import {RangerPowers,markedName,relentless} from "@/components/RangerPowers";
import {paladinBook,preparePaladin} from "@/lib/paladinSpells";
import {devoted,sacred,afterLightAttack,lightFollowUp,thrownBonus,greatWeapon,choosePaladinWeapon,paladinStyleActive,reconcileMonkState,manualAbilityLimit} from "@/lib/character";
import {fleetStepReady,handOpportunity,startPalm,endPalm,palmDay,attackBudget,canAttack,eligibleStun,recoverPerfectFocus,survivorSave} from "@/lib/monkTurn";
import {recentTargets} from "@/components/monkTargets";
import {artsBlock,elements as strikeElements,fistId,monkStrikes,spendFlurry,recordMonkAttack,mercyStrike} from "@/lib/monkStrikes";
import {monkMartialArtsDieSides} from "@/lib/monk";
import {elementStart,epitomeActive,strideHit,empoweredHit,shadowStep,canShadowStrike,closeShadowStrike,mercyHeal,monkAction,bodyPool,mercyPool} from "@/lib/monkActions";
import {prayerCost,spendPrayer,vengeance,vow,tickVengeance,AngelControls,glory,gloryPower,GloryControls,tickGlory,ancientOath,elderChampion,tickElder,SentinelControl,sanctify,tickDevotion,holyNimbus,PaladinGuard,PaladinPower,channelPool,nearby,PaladinHands,PaladinSmite,smitePayment,smitePool} from "@/components/PaladinHands";
import {activeHero,startCharacterEditor} from "@/lib/accountHeroes";
import { captureSelectedMapToken, readMapTargetDistance, readMapPointDistance, tokenTopLeftForCenter, type MapToken } from "@/lib/map-targeting";
import { pickMapPoint, cancelMapPointPicker } from "@/lib/map-point-picker";
import { resolveSpellEffectStyle } from "@/lib/spell-visual-effects";
import { playShadowStepVfx } from "@/lib/shadow-step-vfx";
import { removeOwnedDarknessEffect, createDarknessVfxRings, removeDarknessVfxRings, updateDarknessVfxFrame } from "@/lib/spell-visual-runtime";
import { assignCharacterTokenOnMap, findAssignedCharacterTokens, listAssignableCharacterTokens, resolveCharacterToken, unlinkCharacterToken, unlinkCharacterTokenOnMap } from "@/lib/character-token";
import { inspectLinkedTokenScene, selectTokenForScene, resetTargetForSceneChange } from "@/lib/character-token-scene";
import { applyPlayerTokenRecord, readPlayerTokenRecord, savePlayerTokenRecord, PLAYER_TOKEN_LINK_KEY } from "@/lib/character-token-menu";
import { monkDeflectDamageTypeEligible, monkCanRedirectDeflectedAttack, monkDeflectRedirectDamage, monkResolveDeflectAttacks, monkDeflectReductionFormula, monkDeflectRedirectFormula, monkCanOfferUncannyMetabolism, monkUncannyMetabolismFormula, monkResolveUncannyMetabolism, monkStepOfWindEffects, monkResolveFocusBonusAction, monkPatientDefenseTempHpFormula, monkResolveSlowFall, monkResolveStunningStrike, monkStunningStrikeOutcome, monkFocusSaveDC, monkResolveEvasion, monkSelfRestorationOptions, monkResolveSelfRestoration, monkResolveSuperiorDefense, monkMercyHandFormula, monkMercyFlurryHealingSlots, monkMercyHarmCostDuringTurn, monkMercyConsumeFlurryHealing, monkShadowDarknessCastMode, monkShadowArtsDarknessCost, monkShadowArtsDarkvisionRange, monkShadowSeesOwnDarkness, monkShadowSphereDiameterPixels, monkShadowCanRelocate, monkShadowStepAllowed, monkUltimateMercyFormula, monkCanUseUltimateMercy } from "@/lib/monk";
import { RollJournal } from "@/components/RollJournal";
import { Inventory, activeAttacks } from "@/components/Inventory";
import { ReadySpellbook } from "@/components/ReadySpellbook";
import { adjustHitPoints } from "@/lib/adjust-hit-points";
import { isPortrait, makePortrait, readPortrait, removePortrait, storePortrait } from "@/lib/portrait";
import { useMemo, useEffect, useRef, useState, type FormEvent } from "react";
import { BardSpellbook } from "@/components/BardSpellbook";
import { EldritchKnightSpellbook } from "@/components/EldritchKnightSpellbook";
import { EldritchKnightCombat } from "@/components/EldritchKnightCombat";
import { consumeEldritchStrikeTarget, hasEldritchStrikeTarget } from "@/lib/eldritch-strike";
import { EldritchKnightWarMagic, type EldritchKnightAttackChoice } from "@/components/EldritchKnightWarMagic";
import { canUseEldritchKnightAttackAction, canUseEldritchKnightImprovedWarMagic, canUseEldritchKnightWarMagic, consumeEldritchKnightAttack, consumeEldritchKnightImprovedWarMagic, hasEldritchKnightWarMagic, isOneActionCastingTime } from "@/lib/eldritch-knight-war-magic";
import type { EldritchKnightAttackSource } from "@/lib/character";
import { WildShapeAttackControls } from "@/components/WildShapeAttackControls";
import { canCastMoonCircleSpellWhileWildShaped, hasBeastSpellsMaterialRestriction } from "@/lib/wild-shape-spellcasting";
import { PSI_ENERGY_RESOURCE, PSI_RESTORABLE_POWERS, psiWarriorEnergyDieSides, psiWarriorProtectiveFieldReduction, psiWarriorSavingThrowDc, psiWarriorBulwarkTargetCount, psiWarriorResourceTransition, psiWarriorMovementDistancesValid, type PsiRestorablePower } from "@/lib/psi-warrior";
import { championHeroicRallyHealing } from "@/lib/champion-survivor";
import { knownBattleMasterManeuvers } from "@/lib/battle-master-activation";
import { BATTLE_MASTER_MANEUVER_OPTIONS, battleMasterManeuverCount, battleMasterSaveDc, battleMasterSuperiorityDiceCount, battleMasterSuperiorityDieSides, battleMasterRelentlessAvailable, resolveBattleMasterAmbush, resolveBattleMasterManeuverResource, resolveBattleMasterRally, resolveBattleMasterParry, resolveBattleMasterBaitAndSwitch, resolveBattleMasterEvasiveFootwork, resolveBattleMasterCommandersStrike, resolveBattleMasterSweepingAttack } from "@/lib/battle-master";
import { WildShapeBeastCatalog } from "@/components/WildShapeBeastCatalog";
import { DruidSpellbook } from "@/components/DruidSpellbook";
import { createFileRoute } from "@tanstack/react-router";
import { AdventureEntrance, type AdventureDestination, type AdventureRoom } from "@/components/AdventureEntrance";
import { Heart, Skull, UserRound, Swords, BookOpen, Backpack, PawPrint, ScrollText, Dices, Pencil, Shield, Footprints } from "lucide-react";
import { getClassTheme } from "@/lib/class-themes";
import { championCriticalThreshold, championRemarkableAthleteMovementDistance, isChampionCriticalEligibleAttack } from "@/lib/champion-critical";
import {
  ClassAmbientLayer,
  ClassBannerOrnaments,
  ClassCrestFrame,
  ClassIcon,
} from "@/components/ClassThemeDecor";
import {
  abilityMod,
  attackBonus,
  CONDITION_IDS,
  defaultCharacter,
  experienceForLevel,
  experienceForNextLevel,
  grantsAbilityScoreImprovement,
  grantsEpicBoon,
  damageFormula,
  normalizeCharacter,
  signed,
  DAMAGE_TYPES,
  WEAPON_MASTERIES,
  WEAPON_PROPERTIES,
  BARBARIAN_WEAPON_MASTERY_WEAPONS,
  barbarianWeaponMasteryCount,
  fighterWeaponMasteryCount,
  batteringRootsMasteryOptions,
  type ActiveDefense,
  type Character,

  type WildShapeForm,
  type ConditionId,
  type DefenseKind,
  type DamageType,
  type ProfLevel,
} from "@/lib/character";
import { advanceDruidNatureSanctuaryDuration, advanceDruidStarryFormDuration, advanceDruidWrathOfSeaDuration, advanceWildShapeDuration, archdruidNatureMagicianSlotLevel, canArchdruidEvergreenWildShape, canManifestDruidNatureSanctuary, canManifestDruidStarryForm, canManifestDruidWrathOfSea, canMoveDruidNatureSanctuary, canRecoverDruidNaturalRecoverySlot, canRestoreMoonlightStepUse, canSummonWildCompanion, canUseArchdruidNatureMagician, canUseDruidPrimalStrike, canUseDruidWrathOfSea, canUseLunarForm, canUseMoonlightStep, canWildResurgenceRestoreShape, canWildResurgenceRestoreSpellSlot, druidCosmicOmenMaximumUses, druidLandsAidDamageDice, druidNaturalRecoveryBudget, druidNatureWardPoisonedImmunity, druidNatureWardResistance, druidPrimalStrikeDamageDice, druidStarryArcherDamageFormula, druidStarryChaliceHealingFormula, druidWildShapeLimits, druidWrathOfSeaDamageDice, endsDruidNatureSanctuaryOnCondition, endsDruidNatureSanctuaryOnDeath, isStarryDragonEligibleRoll, moonlightStepMaximumUses, parseWildShapeAttacks, replaceKnownWildShapeForm, resolveDruidCosmicOmen, starryDragonMinimumD20, shouldEndDruidFormsOnZeroHitPoints, shouldEndWildShapeOnCondition, validateWildShapeForm, wildShapeAfterLongRest, wildShapeDurationSeconds } from "@/lib/wild-shape";
import { loadCharacter, loadContentPacks, saveCharacter, saveContentPacks } from "@/lib/storage";
import { WEAPON_CATALOG } from "@/lib/weapons";
import { parseFormula, replaceRolledDie, type RollRequest, type RollResult as DiceRollResult } from "@/lib/dice";
import { appendRoomLog, createOwlbearIdentity, getSceneIdentity, getOBR, getPlayerName, PLAYER_CHARACTER_KEY, openDiceModal, ROLL_CHANNEL, savePlayerCharacter, type OBR } from "@/lib/obr";
import {
  ABILITIES,
  ABILITY_IDS,
  CHARACTER_OPTIONS,
  CLASSES,
  FEATS,
  SKILLS,
  toBackgroundDef,
  toClassDef,
  toSpeciesDef,
  spellDisplayName,
  type AbilityId,
} from "@/lib/rules";
import {
  applyRest,
  automaticallyFailsSavingThrow,
  hasIncapacitatingCondition,
  isMindlessRageImmuneCondition,
  shouldEndBarbarianRage,
  canChooseRecklessAttack,
  advanceBarbarianRageTurn,
  indomitableMightTotal,
  indomitableMightTarget,
  blessedHealerBonus,
  divineSparkDiceAtLevel,
  radianceOfTheDawnDamageFormula,
  improvedWardingFlareTempHpFormula,
  divineStrikeDamageFormula,
  barbarianFrenzyDamageFormula,
  barbarianDivineFuryDamageFormula,
  isWeaponOrUnarmedStrike,
  lifeDomainHealingFormula,
  maximizeHealingFormula,
  preserveLifeHealingPool,
  preserveLifeTargetLimit,
  potentSpellcastingDamageFormula,
  improvedPotentSpellcastingTempHp,
  isClericCantrip,chooseBlessedCantrip,
  CONDITION_LABELS,
  deriveSheet, tickDivineSense,
  evaluateFormula,
  formulaContextFor,
  resolveFormula,
  resolveRollMode,
  spellDamageFormulaAtLevel,
  scaleCantripDamageFormula,
  tollTheDeadDamageFormula,
  spellRollOptionFormulaAtLevel,
  spellTargetCountAtLevel,
  spellSaveDC,
  canUseCountercharm,
  bardicInspirationDieAtLevel,
  canUsePeerlessSkill,
  valorExtraAttackCount,
  canUseValorBattleMagic,
  peerlessSkillTotal,
  danceUnarmedDamageFormula,
  canTriggerBeguilingMagic,
  canTriggerUnbreakableMajesty,
  superiorInspirationUsesAfterInitiative,
  searUndeadDamageFormula,
  type DerivedFeature,
  type DerivedSpellSlot,
} from "@/lib/engine";
import { BUILTIN_CONTENT } from "@/lib/content";
import { advanceSpellDuration, remainingSpellDurationLabel, spellDurationSeconds } from "@/lib/spell-duration";
import { triggerCordon, messengerHours, addActiveSpellEffect, advanceActiveSpellEffect, removeActiveSpellEffect, syncSpellDefenses, removeSpellDefenses, aidHitPointBonus, adjustAidHitPoints } from "@/lib/spell-effects";
import {
  canCastClericSpell,
  clericCantripLimit,
  clericDomainSpellIds,
  clericClassLevel as getClericClassLevel,
  clericPreparationLimit,
  maximumSpellLevelForCaster,
  isClericSpell,
  lowestAvailableSlot,
  preparedClericSpells,
  selectedClericCantrips,
  toggleClericSpell,
} from "@/lib/cleric-spellbook";
import { bardClassLevel, canChooseBardSpell, isBardSpell, preparedBardSpells, selectedBardCantrips, loreMagicalDiscoverySpellIds } from "@/lib/bard-spellbook";
import { eldritchKnightLevel, isWizardSpell, manuallyPreparedEldritchKnightSpells, selectedEldritchKnightCantrips } from "@/lib/eldritch-knight-spellbook";
import { canCastDruidSpell, druidAutomaticSpellIds, druidClassLevel, druidLandCircleSpellIds, isDruidSpell } from "@/lib/druid-spellbook";
import {
  validateContentPack,
  type ContentPack,
  type FeatureEffect,
  type SpellRule,
} from "@/types/rules";
import {
  getDiceStatus,
  roll,
  subscribeToDiceStatus,
  type DiceStatus,
  type RollKind,
  type RollMode,
  type RollResult,
} from "@/lib/roller";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Adventure’n’Sheet – D&D karakterlap" },
      { name: "description", content: "Adventure’n’Sheet – magyar D&D 5e (2024) karakterkezelő." },
    ],
  }),
  component: Index,
});

const steps = ["Kaszt és szint", "Eredet", "Képességpontok", "Részletek"];
const HIT_MANEUVER_EFFECTS = {
  "disarming-attack": "Erő mentő; sikertelenség esetén a kiválasztott kézben tartott tárgy a célpont helyére kerül.",
  "distracting-strike": "Egy másik támadó következő támadódobása előnyt kap a célpont ellen, ha a következő köröd kezdete előtt történik.",
  "goading-attack": "Bölcsesség mentő; sikertelenség esetén a célpont hátránnyal támad másokat a következő köröd végéig.",
  "menacing-attack": "Bölcsesség mentő; sikertelenség esetén a célpont Megrémült állapotba kerül a következő köröd végéig.",
  "pushing-attack": "Nagy vagy kisebb célpont: Erő mentő; sikertelenség esetén legfeljebb 15 lábbal távolabb lökheted.",
  "maneuvering-attack": "Egy beleegyező társ, aki lát vagy hall, a reakciójával legfeljebb fél sebességnyit mozoghat anélkül, hogy az eltalált célpont alkalmi támadást tehetne.",
  "sweeping-attack": "Másik, az eredeti célponttól 5 lábon belüli és számodra elérhető lény. Ha az eredeti támadódobás eltalálná, csak a Fölénykocka értékével sebződik.",
  "trip-attack": "Nagy vagy kisebb célpont: Erő mentő; sikertelenség esetén a célpont Földre került állapotba kerül.",
} as const;
type HitManeuver = keyof typeof HIT_MANEUVER_EFFECTS;
const SUPPORT_MANEUVER_IDS = ["rally", "parry", "bait-and-switch", "evasive-footwork", "commanders-strike"] as const;
type SupportManeuver = typeof SUPPORT_MANEUVER_IDS[number];
type OpeningManeuver = "feinting-attack" | "riposte";
type ManeuverPayment = "die" | "relentless";
const HIT_MANEUVER_IDS = Object.keys(HIT_MANEUVER_EFFECTS) as HitManeuver[];
function hitManeuverName(id: HitManeuver) {
  return BATTLE_MASTER_MANEUVER_OPTIONS.find(option => option[0] === id)?.[1] ?? id;
}
const DAMAGE_TYPE_LABELS: Record<DamageType, string> = {
  bludgeoning: "Ütő", piercing: "Szúró", slashing: "Vágó", acid: "Sav",
  cold: "Hideg", fire: "Tűz", force: "Erő", lightning: "Villám",
  necrotic: "Nekrotikus", poison: "Méreg", psychic: "Pszichikus",
  radiant: "Sugárzó", thunder: "Mennydörgés",
};
const WILD_SHAPE_SIZE_LABELS: Record<WildShapeForm["size"], string> = {
  tiny: "Apró", small: "Kicsi", medium: "Közepes", large: "Nagy", huge: "Hatalmas",
};
const WILD_SHAPE_SPEED_LABELS: Record<string, string> = {
  walk: "Járás", climb: "Mászás", swim: "Úszás", fly: "Repülés", burrow: "Ásás",
};
const formatWildShapeCr = (value: number) => value === 0.125 ? "1/8" : value === 0.25 ? "1/4" : value === 0.5 ? "1/2" : String(value);

const DEFENSE_KIND_LABELS: Record<DefenseKind, string> = {
  resistance: "Ellenállás", immunity: "Immunitás", vulnerability: "Sebezhetőség",
};
const activationLabels: Record<DerivedFeature["feature"]["activation"], string> = {
  passive: "Passzív",
  action: "Akció",
  bonus: "Bónuszakció",
  reaction: "Reakció",
  free: "Ingyenes",
};
const featureSourceColors: Record<DerivedFeature["ownerType"], string> = ({ class: "#C9A05B", subclass: "#A78BFA", species: "#5FBF91", feat: "#6495ED", item: "#D99060", background: "#A8A29E", spell: "#67C8D0" });
const featureOwnerLabels: Record<DerivedFeature["ownerType"], string> = {
  class: "Kaszt",
  subclass: "Alkaszt",
  species: "Faj",
  background: "Háttér",
  feat: "Képesség",
  item: "Tárgy",
  spell: "Varázslat",
};
const EMPTY_CONTENT_PACK: ContentPack = {
  schemaVersion: 1,
  id: "custom-content",
  name: "Egyedi tartalom",
  source: "custom",
  classes: [],
  subclasses: [],
  species: [],
  backgrounds: [],
  feats: [],
  items: [],
  spells: [],
};
const entityCollections = [
  ["classes", "Kaszt"],
  ["subclasses", "Alkaszt"],
  ["species", "Faj"],
  ["backgrounds", "Háttér"],
  ["feats", "Képesség"],
  ["items", "Tárgy"],
  ["spells", "Varázslat"],
] as const;
type EntityCollection = (typeof entityCollections)[number][0];

interface PreserveLifeTargetDraft {
  id: number;
  name: string;
  currentHp: string;
  maxHp: string;
  healing: string;
  isSelf: boolean;
}

let localOwlbearModalQueue: Promise<void> = Promise.resolve();

function spellBaseTargetCount(spell: SpellRule): number | undefined {
  switch (spell.id) {
    case "bless": return 3;
    case "command":
    case "blindness-deafness":
    case "enhance-ability":
    case "animal-friendship":
    case "jump":
    case "longstrider":
    case "hold-person": return 1;
    default: return undefined;
  }
}

function spellTargetCountForSlot(spell: SpellRule, slotLevel: number): number | undefined {
  const baseTargetCount = spellBaseTargetCount(spell);
  return baseTargetCount === undefined ? undefined : spellTargetCountAtLevel(spell, slotLevel, baseTargetCount);
}

function uniqueRules<T extends { id: string }>(lists: T[][]): T[] {
  const rules = new Map<string, T>();
  for (const rule of lists.flat()) rules.set(rule.id, rule);
  return [...rules.values()];
}

function selectedClassSkills(character: Character, classes = CLASSES): string[] {
  const options = classes.find((item) => item.id === character.classId)?.skillOptions;
  return !options || options === "any" ? SKILLS.map((skill) => skill.id) : options;
}

function Index() {
  const [destination, setDestination] = useState<AdventureDestination | null>(null);
  const [entered, setEntered] = useState(false);
  const [returnRoom,setReturnRoom]=useState<AdventureRoom>("player");
  if (!destination) return <AdventureEntrance initiallyEntered={entered} initialRoom={returnRoom} onSelect={(next, room)=>{setReturnRoom(room??"player");setEntered(true);setDestination(next);}} />;
  return <CharacterSheet initialPage={destination} onReturn={() => { setDestination(null); setEntered(true); window.scrollTo(0, 0); }} />;
}

function CharacterSheet({ initialPage, onReturn }: { initialPage: AdventureDestination; onReturn: () => void }) {
  const [character, setCharacter] = useState(defaultCharacter);
  const [newDefenseKind, setNewDefenseKind] = useState<DefenseKind>("resistance");
  const [newDefenseDamageType, setNewDefenseDamageType] = useState<DamageType>("fire");
  const hpDialog = useRef<HTMLDialogElement>(null);
  const hpInput = useRef<HTMLInputElement>(null);
  const [hpAdjustmentAmount, setHpAdjustmentAmount] = useState("");
  const hpAmount = Number(hpAdjustmentAmount);
  const [hunterType,setHunterType]=useState<DamageType|undefined>();
  const [archPending,setArchPending]=useState<"woven"|"step"|null>(null);
  const [shieldSource,setShieldSource]=useState(true);
  const [shieldNotice,setShieldNotice]=useState("");
  const [archNotice,setArchNotice]=useState("");
  const [hunterReact,setHunterReact]=useState(false);
  const [huntTarget,pickHunt]=useState("");
  const [huntFeet,setHuntFeet]=useState("");
  const mageTier=mageLevel(character);
  const [wildChoice,setWildChoice]=useState(-1);
  function logWild(result:RollResult){
    setRollLog(prev=>[result,...prev].slice(0,20));
  }
  function triggerWild(repeat:boolean){
    const note=resolveWild({c:character,repeat,forced:!!character.tidesSpent,choice:wildChoice,
      max:derived.hitPoints.max,slots:derived.spellSlots,log:logWild,update:setCharacter,ask:msg=>window.confirm(msg)});
    if(note){
      setSpellCastNotice(note);
      if(!repeat)setWildChoice(-1);
    }
  }
  const [metaPlan,planMeta]=useState<string[]>([]);
  const [metaElement,setMetaElement]=useState("tűz");
  const [mageNotice,noteMage]=useState("");
  const rogueLevel=rogueTier(character);
  const thief=thiefLevel(character);
  const [scrollId,setScrollId]=useState("");
  const [quickScroll,setQuickScroll]=useState(false);
  const [thiefNote,noteThief]=useState("");
  const [rendReady,setRendReady]=useState(false);
  const [alchemyDefense,setAlchemyDefense]=useState("");
  const alchemyLevel=alchemistLevel(character);
  const alchemyBlocked=character.hp.current<=0||hasIncapacitatingCondition(character.conditions);
  const smithArmor=forgeArmor(character);
  function incomingDamage(){
    const saved=tower(character)>=10&&alchemyDefense.startsWith("con-")?evade(hpAmount,alchemyDefense.slice(4),alchemyBlocked):daggerTier(character)>=10&&alchemyDefense!=="own"
      ?evade(hpAmount,alchemyDefense,alchemyBlocked)
      :alchemistDamage(alchemyLevel,hpAmount,alchemyDefense,alchemyBlocked);
    const reduced=incoming(character,hunterType,saved);
    return reduced===saved?forgeMitigate(character,hunterType,saved).damage:reduced;
  }
  const [rogueDefense,setRogueDefense]=useState("");
  const [sneakPlan,setSneakPlan]=useState(blankSneak);
  const hunterTier=hunterLevel(character);
  const validHpAmount = Number.isSafeInteger(hpAmount) && hpAmount > 0;
  function showHpControls() {
    setAlchemyDefense("");setRogueDefense("");setHunterType(character.hunterWard);setHunterReact(false);
    setShieldSource(true);setShieldNotice("");
    setHpAdjustmentAmount("");
    hpDialog.current?.showModal();
    hpInput.current?.focus();
  }
  function applyHpChange(type: "damage" | "healing") {
    if (!validHpAmount || !hpDialog.current?.open) return;
    const adjusted=type==="damage"?incomingDamage():hpAmount;
    const guard=type==="damage"&&character.lionGuard&&window.confirm(character.lionGuard+" kihívott ellenfél találata? A Bosszúálló csel ellenállása csak erre a támadásra érvényes.");
    const amount=guard&&adjusted===hpAmount?Math.floor(hpAmount/2):adjusted===hpAmount&&type==="damage"&&character.dynamo?.counter&&window.confirm("Az Ellenkisüléssel kivédett varázslat sebzése? Csak akkor felezd, ha még nem alkalmaztál ellenállást.")?Math.floor(hpAmount/2):adjusted;
    const applyChange=(current:Character)=>type==="damage"&&rogueLevel>=5&&rogueDefense?rogueDamage(current,maxHp,amount,rogueDefense):type==="damage"&&hunterTier>=15?hunterDamage(current,maxHp,amount,hunterType,hunterReact):adjustHitPoints(current, maxHp, type, amount);
    const preview=applyChange(character);
    const protect=type==="damage"&&preventZero(character,preview,maxHp)!==preview&&window.confirm("Nekromantikus szervek · 0 helyett "+Math.min(maxHp,2*xeno(character))+" ÉP-re kerülsz. Felhasználod?");
    setCharacter(current=>protect?preventZero(current,applyChange(current),maxHp):applyChange(current));
    if(type==="damage"&&forgeMitigate(character,hunterType,hpAmount).consume&&amount>0)
      setCharacter(p=>({...p,equipment:p.equipment?.map(e=>e.id===smithArmor.suit?.id?{...e,reinforced:false}:e)}));
    if(guard)setCharacter(prev=>({...prev,lionGuard:undefined}));
    hpDialog.current.close();
  }
  const [obr, setObr] = useState<OBR | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [spellTab, setSpellTab] = useState(false);
  const [druidWildCompanionPayment, setDruidWildCompanionPayment] = useState("wild-shape");
  const [druidWildResurgenceSlotId, setDruidWildResurgenceSlotId] = useState("");
  const [archdruidUsesToConvert, setArchdruidUsesToConvert] = useState("1");
  const [moonlightStepSlotId, setMoonlightStepSlotId] = useState("");
  const [druidNaturalRecoverySlotId, setDruidNaturalRecoverySlotId] = useState("");
  const [druidNaturalRecoverySpellId, setDruidNaturalRecoverySpellId] = useState("");
  const [druidWrathOfSeaTargetName, setDruidWrathOfSeaTargetName] = useState("");
  const [starryArcherCritical, setStarryArcherCritical] = useState(false);
  const [cosmicOmenTargetName, setCosmicOmenTargetName] = useState("");
  const [activePage, setActivePage] = useState<"overview" | "combat" | "spells" | "equipment" | "wild-shape" | "other" | "log">(initialPage);
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [levelUpClassId, setLevelUpClassId] = useState(character.classId);
  const [levelUpHpMethod, setLevelUpHpMethod] = useState<"fixed" | "roll">("fixed");
  const [levelUpReward, setLevelUpReward] = useState<"asi" | "feat">("asi");
  const [levelUpAsiMode, setLevelUpAsiMode] = useState<"single" | "split">("single");
  const [levelUpAbilityOne, setLevelUpAbilityOne] = useState<AbilityId>("str");
  const [levelUpAbilityTwo, setLevelUpAbilityTwo] = useState<AbilityId>("dex");
  const [levelUpFeatId, setLevelUpFeatId] = useState("");
  const [levelUp19Reward, setLevelUp19Reward] = useState<"epic-boon" | "feat">("epic-boon");
  const [contentEditorOpen, setContentEditorOpen] = useState(false);
  const [draft, setDraft] = useState<Character | null>(null);
  const [step, setStep] = useState(0);
  const [importMessage, setImportMessage] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const contentImportRef = useRef<HTMLInputElement>(null);
  const [contentPacks, setContentPacks] = useState<ContentPack[]>([]);
  const [contentErrors, setContentErrors] = useState<string[]>([]);
  const [contentMessage, setContentMessage] = useState("");
  const [contentJson, setContentJson] = useState(JSON.stringify(EMPTY_CONTENT_PACK, null, 2));
  const [editingPackId, setEditingPackId] = useState<string | null>(null);
  const [contentId, setContentId] = useState(EMPTY_CONTENT_PACK.id);
  const [contentName, setContentName] = useState(EMPTY_CONTENT_PACK.name);
  const [contentSource, setContentSource] = useState(EMPTY_CONTENT_PACK.source);
  const [entityCollection, setEntityCollection] = useState<EntityCollection>("feats");
  const [entityId, setEntityId] = useState("");
  const [entityName, setEntityName] = useState("");
  const [entityClassId, setEntityClassId] = useState("fighter");
  const [rollMode, setRollMode] = useState<RollMode>("normal");
  const [ambushPayment, setAmbushPayment] = useState<"die" | "relentless" | null>(null);
  const battleMasterAmbushArmed = ambushPayment !== null;
  const [skillManeuver, setSkillManeuver] = useState<{ id: "commanding-presence" | "tactical-assessment"; payment: "die" | "relentless" } | null>(null);
  const lungingDieSides = character.fighterBattleMasterLungingDieSides ?? null;
  const [diceStatus, setDiceStatus] = useState<DiceStatus>(getDiceStatus);
  const [pendingRolls, setPendingRolls] = useState(0);
  const [rollError, setRollError] = useState("");
  const [divineSparkOpen, setDivineSparkOpen] = useState(false);
  const [radianceOfDawnOpen, setRadianceOfDawnOpen] = useState(false);
  const [radianceOfDawnMessage, setRadianceOfDawnMessage] = useState("");
  const [coronaOfLightActive, setCoronaOfLightActive] = useState(false);
  const [coronaOfLightMessage, setCoronaOfLightMessage] = useState("");
  const [wardingFlareOpen, setWardingFlareOpen] = useState(false);
  const [wardingFlareTargetType, setWardingFlareTargetType] = useState<"self" | "ally">("self");
  const [wardingFlareTargetName, setWardingFlareTargetName] = useState("");
  const [pendingWardingFlareTempHp, setPendingWardingFlareTempHp] = useState<{ amount: number; targetName: string; isSelf: boolean } | null>(null);
  const [wardingFlareMessage, setWardingFlareMessage] = useState("");
  const [guidedStrikeOpen, setGuidedStrikeOpen] = useState(false);
  const [guidedStrikeTargetType, setGuidedStrikeTargetType] = useState<"self" | "ally">("self");
  const [guidedStrikeTargetName, setGuidedStrikeTargetName] = useState("");
  const [guidedStrikeMessage, setGuidedStrikeMessage] = useState("");
  const [warGodsBlessingOpen, setWarGodsBlessingOpen] = useState(false);
  const [warGodsBlessingSpell, setWarGodsBlessingSpell] = useState<"shield-of-faith" | "spiritual-weapon">("shield-of-faith");
  const [warGodsBlessingTargetType, setWarGodsBlessingTargetType] = useState<"self" | "ally">("self");
  const [warGodsBlessingTargetName, setWarGodsBlessingTargetName] = useState("");
  const [spiritualWeaponLocation, setSpiritualWeaponLocation] = useState("");
  const [spiritualWeaponTarget, setSpiritualWeaponTarget] = useState("");
  const [spiritualWeaponCritical, setSpiritualWeaponCritical] = useState(false);
  const [warGodsBlessingMessage, setWarGodsBlessingMessage] = useState("");
  const [tricksterBlessingOpen, setTricksterBlessingOpen] = useState(false);
  const [invokeDuplicityOpen, setInvokeDuplicityOpen] = useState(false);
  const [invokeDuplicityLocationDraft, setInvokeDuplicityLocationDraft] = useState("");
  const [invokeDuplicityMessage, setInvokeDuplicityMessage] = useState("");
  const [tricksterBlessingTargetType, setTricksterBlessingTargetType] = useState<"self" | "ally">("self");
  const [tricksterBlessingTargetName, setTricksterBlessingTargetName] = useState("");
  const [tricksterBlessingMessage, setTricksterBlessingMessage] = useState("");
  const [preserveLifeOpen, setPreserveLifeOpen] = useState(false);
  const [preserveLifeTargets, setPreserveLifeTargets] = useState<PreserveLifeTargetDraft[]>([]);
  const [preserveLifeError, setPreserveLifeError] = useState("");
  const [preserveLifeMessage, setPreserveLifeMessage] = useState("");
  const [divineInterventionOpen, setDivineInterventionOpen] = useState(false);
  const [divineSparkTarget, setDivineSparkTarget] = useState("");
  const [divineSparkDamageType, setDivineSparkDamageType] = useState<"Sugárzó" | "Nekrotikus">("Sugárzó");
  const [turnUndeadMessage, setTurnUndeadMessage] = useState("");
  const [searUndeadEnabled, setSearUndeadEnabled] = useState(true);
  const [lastResourceUse, setLastResourceUse] = useState<{ id: string; name: string; max: number } | null>(null);
  const [rollLog, setRollLog] = useState<RollResult[]>([]);
  const [remarkableAthleteMovement, setRemarkableAthleteMovement] = useState<{ attackName: string; distance: number; rollTime: number } | null>(null);
  const [heroicRerollDraft, setHeroicRerollDraft] = useState<{ result: DiceRollResult; adjustments: { greatWeaponRoll?:boolean; starryDragonApplies: boolean; applyIndomitable: boolean; barbarianLevel: number; indomitableTarget: string; strengthScore: number } } | null>(null);
  const [heroicRerollMessage, setHeroicRerollMessage] = useState<string | null>(null);
  const [selectedHeroicRerollDie, setSelectedHeroicRerollDie] = useState<{ dieIndex: number; valueIndex: number } | null>(null);
  const [fighterTacticalMindDc, setFighterTacticalMindDc] = useState("10");
  const [fighterIndomitableDc, setFighterIndomitableDc] = useState("10");
  const [monkSurvivorDc, setMonkSurvivorDc] = useState("10");
  const [peerlessTargetDraft, setPeerlessTargetDraft] = useState<{ result: RollResult; targetNumber: string } | null>(null);
  const [peerlessSkillMessage, setPeerlessSkillMessage] = useState<string | null>(null);
  const [psiNotice, setPsiNotice] = useState("");
  const [psiProtectSelf, setPsiProtectSelf] = useState(true);
  const [psiProtectDamage, setPsiProtectDamage] = useState("");
  const [psiProtectTarget, setPsiProtectTarget] = useState("");
  const [psiTargetConfirmed, setPsiTargetConfirmed] = useState(false);
  const [psiMovementTarget, setPsiMovementTarget] = useState("");
  const [psiMovementConfirmed, setPsiMovementConfirmed] = useState(false);
  const [psiMovementTargetDistance, setPsiMovementTargetDistance] = useState("");
  const [psiMovementDistance, setPsiMovementDistance] = useState("");
  const [psiMovementHand, setPsiMovementHand] = useState<"space" | "to-hand" | "from-hand">("space");
  const [psiBulwarkSelf, setPsiBulwarkSelf] = useState(true);
  const [psiBulwarkTargets, setPsiBulwarkTargets] = useState("");
  const [psiBulwarkConfirmed, setPsiBulwarkConfirmed] = useState(false);
  const [psiStrikeOpportunity, setPsiStrikeOpportunity] = useState<{ attack: string } | null>(null);
  const [psiStrikeTarget, setPsiStrikeTarget] = useState("");
  const [psiThrustPending, setPsiThrustPending] = useState(false);
  const [supportManeuver, setSupportManeuver] = useState<SupportManeuver | "">("");
  const [supportTarget, setSupportTarget] = useState("");
  const [supportConfirmed, setSupportConfirmed] = useState(false);
  const [parryDamage, setParryDamage] = useState("");
  const [parryAbility, setParryAbility] = useState<"str" | "dex">("str");
  const [baitRecipient, setBaitRecipient] = useState<"self" | "other">("self");
  const [battleMasterAcBonuses, setBattleMasterAcBonuses] = useState<{ bait: number; evasive: number }>({ bait: 0, evasive: 0 });
  const [supportNotice, setSupportNotice] = useState("");
  const [openingManeuverDrafts, setOpeningManeuverDrafts] = useState<Record<string, { id: OpeningManeuver | ""; target: string; confirmed: boolean }>>({});
  const [hitManeuverConfirmations, setHitManeuverConfirmations] = useState<Record<string, { confirmed: boolean; target: string; ac: string }>>({});
  const [hitManeuverSelections, setHitManeuverSelections] = useState<Record<string, HitManeuver | "">>({});
  const [hitManeuverNotice, setHitManeuverNotice] = useState("");
  const [precisionRolls, setPrecisionRolls] = useState<Record<string, { total: number; natural: number; adjusted?: number }>>({});
  const [battleMasterAttackOutcome, setBattleMasterAttackOutcome] = useState<Record<string, "hit" | "miss" | undefined>>({});
  const [pendingCritical, setPendingCritical] = useState<Record<string, boolean>>({});
  const [sacredChoice,chooseSacred]=useState("");
  const [pactHit,setPactHit]=useState<{id:string;critical:boolean;time:number}|null>(null);
  const [smiteHit,setSmiteHit]=useState<{id:string;great:boolean;critical:boolean;time:number}|null>(null);
  const [battlement,setBattlement]=useState(false);
  const [siegeChoice,pickSiege]=useState<Record<string,string>>({});
  const coverSpell=()=>tower(character)>=3&&window.confirm("Távolsági varázstámadás fél- vagy háromnegyedes fedezékből?")?2:0;
  const [throwMode,setThrowMode]=useState<Record<string,boolean>>({});
  const [pendingAttackContexts, setPendingAttackContexts] = useState<Record<string, { opening?:boolean;rogueMode?:RollMode;rogueMiss?:boolean; thrown?:number;great?:boolean;strike?:Character["attacks"][number]; actionType: "action" | "bonusAction" | "reaction"; isOnOwnTurn: boolean; usesBrutalStrike: boolean; brutalStrikeEffect: "forceful-blow" | "hamstring-blow" | "staggering-blow" | "sundering-blow"; brutalStrikeSecondEffect: "forceful-blow" | "hamstring-blow" | "staggering-blow" | "sundering-blow"; appliedManeuver?: { id: OpeningManeuver | "sweeping-attack"; dieSides: number } }>>({});
  const [warMagicSourceChoice, setWarMagicSourceChoice] = useState<EldritchKnightAttackChoice>("normal");
  const [umbral,setUmbral]=useState(false);
  const [dodgePending,setDodgePending]=useState(false);
  const [ambushOrigin,setAmbushOrigin]=useState("");
  const [extraVictim,setExtraVictim]=useState("");
  const [manualSudden,setManualSudden]=useState(false);
  const [ambush,setAmbush]=useState<"off"|"none"|"fear"|"attack">("off");
  const gloomTier=gloomLevel(character);
  useEffect(()=>{if(!character.turnActionUsage?.reaction)setDodgePending(false);},[character.turnActionUsage?.reaction]);
  const [feyGuest,setFeyGuest]=useState("");
  const [briefFey,setBriefFey]=useState(false);
  const [feyTarget,setFeyTarget]=useState("");
  const [mindWard,setMindWard]=useState(false);
  const [feyWard,setFeyWard]=useState(false);
  const [vowId,setVowId]=useState("");
  const [vowName,setVowName]=useState("");
  const [vowFeet,setVowFeet]=useState("");
  const [attackActionTypes, setAttackActionTypes] = useState<Record<string, "action" | "bonusAction" | "reaction">>({});
  const [reactionAttacksOnOwnTurn, setReactionAttacksOnOwnTurn] = useState<Record<string, boolean>>({});
  const [brutalStrikeAttackId, setBrutalStrikeAttackId] = useState<string | null>(null);
  const [brutalStrikeEffect, setBrutalStrikeEffect] = useState<"forceful-blow" | "hamstring-blow" | "staggering-blow" | "sundering-blow">("forceful-blow");
  const [brutalStrikeSecondEffect, setBrutalStrikeSecondEffect] = useState<"forceful-blow" | "hamstring-blow" | "staggering-blow" | "sundering-blow">("hamstring-blow");
  const [brutalStrikeMessage, setBrutalStrikeMessage] = useState<string | null>(null);
  const [divineStrikeUsed, setDivineStrikeUsed] = useState(false);
  const [pendingBlessedTempHp, setPendingBlessedTempHp] = useState<number | null>(null);
  const [pendingBlessedHealer, setPendingBlessedHealer] = useState<{ spellName: string; bonus: number } | null>(null);
  const [clericSpellSearch, setClericSpellSearch] = useState("");
  const [clericSpellLevelFilter, setClericSpellLevelFilter] = useState("all");
  const [expandedClericSpellId, setExpandedClericSpellId] = useState<string | null>(null);
  const [selectedClericSpellId, setSelectedClericSpellId] = useState("");
  const [spellCastNotice, setSpellCastNotice] = useState<string | null>(null);
  const [initiativeFocus, setInitiativeFocus] = useState<number | null>(null);
  const monkUncannyMetabolismOffered = initiativeFocus !== null;
  const [monkDeflectIncomingDamage, setMonkDeflectIncomingDamage] = useState(0);
  const [monkSlowFallIncomingDamage, setMonkSlowFallIncomingDamage] = useState(0);
  const [monkEvasionIncomingDamage, setMonkEvasionIncomingDamage] = useState(0);
  const [monkEvasionSaveSuccess, setMonkEvasionSaveSuccess] = useState(true);
  const [monkEvasionRemainingDamage, setMonkEvasionRemainingDamage] = useState<number | null>(null);
  const [monkShadowMapBusy, setMonkShadowMapBusy] = useState(false);
  const [spellVisualEffectsEnabled, setSpellVisualEffectsEnabled] = useState(true);
  const [spellVisualEffectsReduceMotion, setSpellVisualEffectsReduceMotion] = useState(false);
  const [monkShadowMapNotice, setMonkShadowMapNotice] = useState("");
  const [monkShadowMapPoint, setMonkShadowMapPoint] = useState<{sceneId: string; position: {x:number;y:number}} | null>(null);
  const [monkShadowStartDim, setMonkShadowStartDim] = useState(false);
  const [monkShadowManualDistance, setMonkShadowManualDistance] = useState("");
  const [monkShadowDestinationDim, setMonkShadowDestinationDim] = useState(false);
  const [monkShadowDestinationVisible, setMonkShadowDestinationVisible] = useState(false);
  const [monkShadowDestinationFree, setMonkShadowDestinationFree] = useState(false);
  const [monkShadowImprovedStep, setMonkShadowImprovedStep] = useState(false);
  const [monkShadowTeleportTarget, setMonkShadowTeleportTarget] = useState<MapToken | null>(null);
  const [monkShadowTeleportDistance, setMonkShadowTeleportDistance] = useState<number | null>(null);
  const [monkShadowNotice, setMonkShadowNotice] = useState("");
  const [monkShadowBusy, setMonkShadowBusy] = useState(false);
  const [monkMercyDeathHours, setMonkMercyDeathHours] = useState("0");
  const [monkMercyDeathConfirmed, setMonkMercyDeathConfirmed] = useState(false);
  const [monkMercyHealSelf, setMonkMercyHealSelf] = useState(false);
  const [monkMercyCure, setMonkMercyCure] = useState("");
  useEffect(()=>{
    if((character.dragonBanner||character.wallRounds||character.auraRounds)&&(character.hp.current<=0||hasIncapacitatingCondition(character.conditions)))
      setCharacter(prev=>prev.hp.current<=0||hasIncapacitatingCondition(prev.conditions)?{...prev,dragonBanner:undefined,wallRounds:0,auraRounds:0,auraChoice:false}:prev);
  },[character.dragonBanner,character.wallRounds,character.auraRounds,character.hp.current,character.conditions]);
  const [monkMercyPoison, setMonkMercyPoison] = useState(false);
  useEffect(()=>{
    if((character.monkShadowStrikePending||character.monkCloakRounds||character.monkElementRounds||character.monkSuperiorDefenseRounds)&&hasIncapacitatingCondition(character.conditions)){
      setCharacter(prev => hasIncapacitatingCondition(prev.conditions)
        ? {...prev, monkStrideTargets:undefined, monkShadowStrikePending:false, monkCloakRounds: 0, monkElementRounds: 0, monkSuperiorDefenseRounds: 0}
        : prev);
    }
  },[character.monkShadowStrikePending,character.conditions,character.monkCloakRounds,character.monkElementRounds,character.monkSuperiorDefenseRounds]);
  const [enhancedMercy,enhanceMercy]=useState(false);
  const [shadowLight,setShadowLight]=useState(false);
  const [mercyHit, setMercyHit] = useState<ReturnType<typeof mercyStrike> | undefined>();
  const monkMercyHarmFromFlurry = mercyHit?.free === true;
  const [reviveOnMap, setReviveOnMap] = useState(false);
  const [monkMercyHarmHitConfirmed, setMonkMercyHarmHitConfirmed] = useState(false);
  const [monkStunningHitConfirmed, setMonkStunningHitConfirmed] = useState(false);
  const [strikeSource,sourceStrike]=useState<string|null>(null);
  const [stunName,nameStun]=useState("");
  const [stunVictim,lockVictim]=useState("");
  const [redirectId,pickRedirect]=useState("");
  const [redirectName,nameRedirect]=useState("");
  const [redirectFeet,measureRedirect]=useState("");
  const [monkStunningPendingSave, setMonkStunningPendingSave] = useState(false);
  const [monkSlowFallRemainingDamage, setMonkSlowFallRemainingDamage] = useState<number | null>(null);
  const [monkDeflectDamageType, setMonkDeflectDamageType] = useState("bludgeoning");
  const [monkDeflectAttackKind, setMonkDeflectAttackKind] = useState<"melee" | "ranged">("melee");
  const [characterTokenNotice, setCharacterTokenNotice] = useState<string | null>(null);
  const [characterTokenBusy, setCharacterTokenBusy] = useState(false);
  const [assignableTokens, setAssignableTokens] = useState<{ sceneId: string; tokens: MapToken[] } | null>(null);
  const [assignableTokenId, setAssignableTokenId] = useState("");
  const characterTokenOperation = useRef(false);
  const [characterTokenMatches, setCharacterTokenMatches] = useState<MapToken[]>([]);
  const [characterTokenPreferredId, setCharacterTokenPreferredId] = useState<string | null>(null);
  const [characterTokenActiveSceneId, setCharacterTokenActiveSceneId] = useState<string | null>(null);
  const [characterTokenSceneState, setCharacterTokenSceneState] = useState<"loading" | "ready" | "missing" | "ambiguous">("loading");
  const characterTokenLastSceneRef = useRef<string | null>(null);
  const [monkMapTargetToken, setMonkMapTargetToken] = useState<MapToken | null>(null);
  const [monkMapDistanceFeet, setMonkMapDistanceFeet] = useState<number | null>(null);
  const [monkMapTargetNotice, setMonkMapTargetNotice] = useState<string | null>(null);
  const [monkMapTargetBusy, setMonkMapTargetBusy] = useState(false);
  const [monkRedirectTargetVisible, setMonkRedirectTargetVisible] = useState(false);
  const [monkRedirectTargetTotalCover, setMonkRedirectTargetTotalCover] = useState(false);
  const [monkDeflectCanRedirect, setMonkDeflectCanRedirect] = useState(false);
  const [monkDeflectRemainingDamage, setMonkDeflectRemainingDamage] = useState<number | null>(null);
  const [monkDeflectRedirectRoll, setMonkDeflectRedirectRoll] = useState<{ total: number; damageType: string; saveDC: number; targetName: string } | null>(null);
  const [pendingSpellDamage, setPendingSpellDamage] = useState<{
    spellName: string;
    formula: string;
    damageType: string;
    saveDC?: number;
    saveAbility?: string;
    saveSuccess?: "half" | "none";
    saveTargetName?: string;
    blessedTempHp?: number;
    critical?: boolean;
    stage?: "attack-result" | "primary" | "secondary";
    secondaryFormula?: string;
    secondaryDamageType?: string;
    secondarySaveDC?: number;
    secondarySaveAbility?: string;
    secondarySaveSuccess?: "half" | "none";
    lightningArrow?: boolean;
    missedArrow?: boolean;
    potentAttack?:boolean;
    potentMiss?:boolean;
    potentSave?:boolean;
    maximized?:boolean;
    sculpted?:string[];
    evocationBonus?:number;
    primaryDamageTotal?: number;
    empoweredUsed?: boolean;
    affinityUsed?: boolean;
  } | null>(null);
  const [pendingSpellDamageRoll, setPendingSpellDamageRoll] = useState<RollResult | null>(null);
  const [steelWindStrike, setSteelWindStrike] = useState<{
    spellName: string;
    formula: string;
    attackBonus: number;
    maximized?:boolean;
    beam: number;
    totalDamage: number;
    phase: "attack" | "result" | "damage";
    critical?: boolean;
  } | null>(null);
  const [countercharmTriggerConfirmed, setCountercharmTriggerConfirmed] = useState(false);
  const [beguilingMagicPendingSpell, setBeguilingMagicPendingSpell] = useState<string | null>(null);
  const [beguilingMagicTarget, setBeguilingMagicTarget] = useState("");
  const [beguilingMagicCondition, setBeguilingMagicCondition] = useState<"charmed" | "frightened">("charmed");
  const [mantleOfInspirationTargets, setMantleOfInspirationTargets] = useState("");
  const [danceInspiringMovementEnemyConfirmed, setDanceInspiringMovementEnemyConfirmed] = useState(false);
  const [danceInspiringMovementAlly, setDanceInspiringMovementAlly] = useState("");

  const [tollTheDeadTargetMissingHp, setTollTheDeadTargetMissingHp] = useState(false);
  const [selectedSpellSlotLevels, setSelectedSpellSlotLevels] = useState<Record<string, number>>({});
  const reservedResources = useRef(new Set<string>());

  const isRolling = pendingRolls > 0;
  const rollReady = !diceStatus.loading;
  const loadedContent = [BUILTIN_CONTENT, ...contentPacks];
  const classes = uniqueRules(loadedContent.map((pack) => pack.classes)).map(toClassDef);
  const subclasses = uniqueRules(loadedContent.map((pack) => pack.subclasses));
  const feats = uniqueRules(loadedContent.map((pack) => pack.feats));
  const contentSpells = uniqueRules(loadedContent.map((pack) => pack.spells)).map(spell =>
    spell.id==="summon-dragon" && dragonLevel(character)>=18
      ? {...spell,components:{...spell.components,material:false,materialDescription:""}}
      : spell);
  const clericCantrips = contentSpells.filter((spell) => isClericSpell(spell) && spell.level === 0 && !(character.spellIds ?? []).includes(spell.id));
  const speciesRules = uniqueRules(loadedContent.map((pack) => pack.species)).map(toSpeciesDef);
  const contentForBackgrounds = {
    ...BUILTIN_CONTENT,
    feats: uniqueRules(loadedContent.map((pack) => pack.feats)),
  };
  const backgrounds = uniqueRules(loadedContent.map((pack) => pack.backgrounds)).map((rule) =>
    toBackgroundDef(rule, contentForBackgrounds),
  );

  useEffect(() => {
    let cancelled = false;
    const initialize = async () => {
      const stored = loadContentPacks();
      const allPacks = [BUILTIN_CONTENT, ...stored.packs];
      const OBR = new URLSearchParams(window.location.search).get("owlbear") === "1" ? await getOBR() : null;
      if (cancelled) return;
      // Window sizing is optional: don't let a failed resize prevent the integration from loading.
      if (OBR) void Promise.all([OBR.action.setWidth(440), OBR.action.setHeight(720)]).catch(error => console.warn("Az Owlbear ablakméret nem állítható be.", error));
      setContentPacks(stored.packs);
      setContentErrors(stored.errors);
      const metadata = OBR ? await OBR.player.getMetadata() : null;
      if (cancelled) return;
      setObr(OBR);
      setCharacter(metadata ? applyPlayerTokenRecord(normalizeCharacter(metadata[PLAYER_CHARACTER_KEY], allPacks) ?? defaultCharacter(), readPlayerTokenRecord(metadata)) : loadCharacter(allPacks) ?? defaultCharacter());
      const editorPack = stored.packs.at(-1) ?? EMPTY_CONTENT_PACK;
      setEditingPackId(stored.packs.at(-1)?.id ?? null);
      setContentJson(JSON.stringify(editorPack, null, 2));
      setContentId(editorPack.id);
      setContentName(editorPack.name);
      setContentSource(editorPack.source);
      setHydrated(true);
    };
    void initialize().catch((error) => {
      console.error("Az Owlbear integráció inicializálása nem sikerült.", error);
      if (!cancelled) {
        const stored = loadContentPacks();
        setContentPacks(stored.packs);
        setContentErrors(stored.errors);
        setCharacter(loadCharacter([BUILTIN_CONTENT, ...stored.packs]) ?? defaultCharacter());
        setHydrated(true);
      }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => subscribeToDiceStatus(setDiceStatus), []);

  // The token context menu is in another iframe. Merge only the token link,
  // never replace HP, spell resources or in-progress sheet edits.
  useEffect(() => {
    if (!obr || !hydrated) return;
    let cancelled = false;
    let previousRecord: string | undefined;
    const syncLink = (metadata: Record<string, unknown>) => {
      if (cancelled || !(PLAYER_TOKEN_LINK_KEY in metadata)) return;
      const record = readPlayerTokenRecord(metadata);
      setCharacter(current => applyPlayerTokenRecord(current, record));
      setDraft(current => current ? applyPlayerTokenRecord(current, record) : current);
      const serialized = JSON.stringify(record);
      if (serialized !== previousRecord) {
        previousRecord = serialized;
        setCharacterTokenNotice(record?.linkedToken ? `Hozzárendelve: ${record.linkedToken.name}.` : "A token leválasztva.");
        setMonkMapTargetToken(null);
        setMonkMapDistanceFeet(null);
        setMonkShadowTeleportTarget(null);
        setMonkShadowTeleportDistance(null);
      }
    };
    const off = obr.player.onChange(player => syncLink(player.metadata));
    void obr.player.getMetadata().then(syncLink).catch(error => console.warn("A tokenkapcsolat szinkronizálása sikertelen.", error));
    return () => { cancelled = true; off(); };
  }, [obr, hydrated]);

  // A scene can be unloaded and replaced while the sheet remains mounted.
  // Refresh from Owlbear rather than relying on a token ID cached in React.
  useEffect(() => {
    if (!obr || !hydrated) return;
    let cancelled = false;
    let request = 0;
    const invalidateMapTarget = () => {
      setMonkMapTargetToken(null);
      setMonkMapDistanceFeet(null);
      setMonkMapTargetNotice(null);
      setMonkRedirectTargetVisible(false);
      setMonkDeflectCanRedirect(false);
      setMonkDeflectRedirectRoll(null);
      setMonkDeflectRemainingDamage(null);
    };
    const refresh = async (sceneIsLoading = false) => {
      const currentRequest = ++request;
      if (sceneIsLoading) setCharacterTokenSceneState("loading");
      try {
        const status = await inspectLinkedTokenScene(obr, character, findAssignedCharacterTokens);
        if (cancelled || currentRequest !== request) return;
        if (resetTargetForSceneChange(characterTokenLastSceneRef.current, status.sceneId)) {
          characterTokenLastSceneRef.current = status.sceneId;
          setAssignableTokens(null);
          setAssignableTokenId("");
          invalidateMapTarget();
        }
        setCharacterTokenActiveSceneId(status.sceneId);
        setCharacterTokenMatches(previous =>
          previous.length === status.matches.length && previous.every((item, index) =>
            item.id === status.matches[index].id && item.name === status.matches[index].name)
            ? previous : status.matches);
        const preferred = status.preferredId ?? (status.matches.length === 1 ? status.matches[0].id : null);
        setCharacterTokenPreferredId(preferred);
        setCharacterTokenSceneState(status.matches.length === 0 ? "missing" : preferred ? "ready" : "ambiguous");
      } catch (error) {
        if (cancelled || currentRequest !== request) return;
        setCharacterTokenSceneState("missing");
        setCharacterTokenActiveSceneId(null);
        setCharacterTokenMatches([]);
        setCharacterTokenPreferredId(null);
        invalidateMapTarget();
        setCharacterTokenNotice(error instanceof Error ? error.message : "A térképi karaktertoken ellenőrzése nem sikerült.");
      }
    };
    void refresh(true);
    const offReady = obr.scene.onReadyChange((ready) => {
      if (!ready) {
        ++request;
        setCharacterTokenSceneState("loading");
        setCharacterTokenActiveSceneId(null);
        setCharacterTokenMatches([]);
        setCharacterTokenPreferredId(null);
        characterTokenLastSceneRef.current = null;
        setAssignableTokens(null);
        setAssignableTokenId("");
        invalidateMapTarget();
      } else {
        void refresh(true);
      }
    });
    const offItems = obr.scene.items.onChange(() => { void refresh(); });
    return () => { cancelled = true; ++request; offReady(); offItems(); };
  }, [obr, hydrated, character.linkedToken, character.linkedTokenSceneChoices]);

  const firstSheet = useRef(true);
  useEffect(() => {
    if (!hydrated) return;
    if (firstSheet.current && activeHero()) {
      firstSheet.current = false;
      if (startCharacterEditor()) openEditor();
      return;
    }
    if (obr) void savePlayerCharacter(obr, character).catch((error) => {
      console.error("Karakter mentése Owlbear metaadatba nem sikerült.", error);
      if (character.linkedToken) setCharacterTokenNotice("A karakterlap mentése az Owlbearbe sikertelen. A tokenkapcsolat újratöltéskor elveszhet.");
    });
    else saveCharacter(character);
  }, [character, hydrated, obr]);

  useEffect(() => {
    if (!obr) return;
    let off: (() => void) | undefined;
    let cancelled = false;
    void obr.player.getConnectionId().then((connectionId) => {
      if (cancelled) return;
      off = obr.broadcast.onMessage(ROLL_CHANNEL, (event) => {
        if (event.connectionId === connectionId) return;
        const shared = event.data as DiceRollResult;
        const incoming: RollResult = {
          label: shared.who ? `${shared.who} · ${shared.label}` : shared.label,
          playerName: shared.who || "Játékos",
          formula: shared.formula,
          dice: shared.dice.map((die, index) => ({ ...die, values: shared.values[index] ?? [] })),
          modifier: shared.modifier,
          total: shared.total,
          kind: shared.sheetKind && ["attack","damage","initiative","check","skill","save","heal"].includes(shared.sheetKind) ? shared.sheetKind : shared.kind,
          characterName: typeof shared.characterName === "string" ? shared.characterName : undefined,
          criticalThreshold: shared.criticalThreshold === 16 || shared.criticalThreshold === 17 || shared.criticalThreshold === 18 || shared.criticalThreshold === 19 ? shared.criticalThreshold : 20,
          mode: shared.mode === "adv" ? "advantage" : shared.mode === "dis" ? "disadvantage" : "normal",
          critical: shared.crit,
          ...(shared.natural === undefined ? {} : { natural: shared.natural }),
          time: shared.time,
        };
        setRollLog((previous) => {
          const sharedRollId = event.connectionId + ":" + shared.id;
          const existingIndex = previous.findIndex(entry => entry.sharedRollId === sharedRollId);
          const withId = { ...incoming, sharedRollId };
          if (existingIndex < 0) return [withId, ...previous].slice(0, 20);
          return previous.map((entry, index) => index === existingIndex ? withId : entry);
        });
      });
    }).catch((error) => console.error("Közös dobások figyelése nem sikerült.", error));
    return () => { cancelled = true; off?.(); };
  }, [obr]);

  const characterClass = classes.find((item) => item.id === character.classId) ?? classes[0]!;
  const barbarianClassLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
  const brutalStrikeUsedThisTurn = character.barbarianBrutalStrikeUsedThisTurn === true;
  const hasWildHeartRitualSpells = character.subclasses?.barbarian === "path-of-the-wild-heart" && barbarianClassLevel >= 3;
  const canUseSpellbook = (character.subclasses?.monk === "warrior-of-shadow" && (character.classLevels.find(entry => entry.classId === "monk")?.level ?? 0) >= 3) || hasWildHeartRitualSpells ||
    (character.subclasses?.fighter === "psi-warrior" && (character.classLevels.find(entry => entry.classId === "fighter")?.level ?? 0) >= 18) ||
    (character.subclasses?.fighter === "eldritch-knight" && (character.classLevels.find(entry => entry.classId === "fighter")?.level ?? 0) >= 3) ||
    character.classLevels.some(entry => entry.level > 0 && classes.some(rule => rule.id === entry.classId && rule.casterType !== "none"));
  const classSubclasses = subclasses.filter((item) => item.classId === character.classId);
  const characterSubclass = classSubclasses.find(
    (item) => item.id === character.subclasses?.[character.classId],
  );
  const species = speciesRules.find((item) => item.id === character.speciesId) ?? speciesRules[0]!;
  const background =
    backgrounds.find((item) => item.id === character.backgroundId) ?? backgrounds[0]!;
  const derived = deriveSheet(character, loadedContent);
  // The exception is rule-scoped: it never changes the map's shared fog or
  // grants visibility to any other player. Verify ownership against the live
  // Owlbear marker rather than trusting persisted character flags alone.
  const [monkShadowMarkerVerified, setMonkShadowMarkerVerified] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setMonkShadowMarkerVerified(false);
    if (!obr || !hydrated || !character.monkShadowDarknessActive ||
        character.concentrationSpell?.spellId !== "darkness" ||
        !character.monkShadowDarknessMapMarkerId || !character.monkShadowDarknessMapSceneId ||
        !character.linkedToken) return;
    const expectedOwner = character.linkedToken.characterId ?? character.linkedToken.id;
    void (async () => {
      try {
        if (!await obr.scene.isReady() || await getSceneIdentity(obr) !== character.monkShadowDarknessMapSceneId) return;
        const marker = (await obr.scene.items.getItems([character.monkShadowDarknessMapMarkerId!]))
          .find(item => item.id === character.monkShadowDarknessMapMarkerId);
        if (!cancelled) setMonkShadowMarkerVerified(
          !!marker && marker.type === "SHAPE" &&
          marker.metadata?.["hu.dnd5e-karakterlap/shadow-darkness-owner"] === expectedOwner
        );
      } catch {
        if (!cancelled) setMonkShadowMarkerVerified(false);
      }
    })();
    return () => { cancelled = true; };
  }, [obr, hydrated, character.monkShadowDarknessActive,
      character.monkShadowDarknessMapMarkerId, character.monkShadowDarknessMapSceneId,
      character.concentrationSpell?.spellId, character.linkedToken, characterTokenActiveSceneId]);
  const monkShadowOwnDarknessSight = monkShadowMarkerVerified && monkShadowSeesOwnDarkness(
    character.classLevels.find(entry => entry.classId === "monk")?.level ?? 0,
    character.subclasses?.monk === "warrior-of-shadow",
    character.monkShadowDarknessActive === true && !hasIncapacitatingCondition(character.conditions),
    character.concentrationSpell?.spellId,
    characterTokenActiveSceneId,
    character.monkShadowDarknessMapSceneId,
    character.monkShadowDarknessMapMarkerId,
    character.linkedToken?.characterId ?? character.linkedToken?.id,
    character.linkedToken?.characterId ?? character.linkedToken?.id,
  );

  // Animate only our existing Sötétség shape, at a restrained 2 FPS.
  // Stop immediately when concentration, scene, ownership, or preferences change.
  useEffect(() => {
    if (!obr || !hydrated || !character.monkShadowDarknessActive ||
        character.concentrationSpell?.spellId !== "darkness" ||
        !character.monkShadowDarknessMapMarkerId || !character.monkShadowDarknessMapSceneId ||
        !character.linkedToken || hasIncapacitatingCondition(character.conditions)) return;
    const target = {
      markerId: character.monkShadowDarknessMapMarkerId,
      sceneId: character.monkShadowDarknessMapSceneId,
      ownerId: character.linkedToken.characterId ?? character.linkedToken.id,
    };
    let stopped = false;
    let pending = false;
    let elapsedMs = 0;
    const frame = async () => {
      if (stopped || pending || !document.visibilityState || document.visibilityState === "hidden") return;
      pending = true;
      try {
        const updated = await updateDarknessVfxFrame(obr, target, elapsedMs, spellVisualEffectsEnabled, spellVisualEffectsReduceMotion || motionPreference.matches);
        if (!updated) { stopped = true; stopTimer(); }
      } catch (error) {
        console.warn("Sötétség vizuális animációjának frissítése nem sikerült.", error);
        stopped = true;
        stopTimer();
      } finally { pending = false; }
      elapsedMs += 500;
    };
    // Static preferences need a single update, not continuous scene traffic.
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const stopTimer = () => { if (timer !== undefined) window.clearInterval(timer); timer = undefined; };
    const refresh = () => {
      stopTimer();
      if (stopped || document.visibilityState === "hidden") return;
      void frame();
      if (spellVisualEffectsEnabled && !spellVisualEffectsReduceMotion && !motionPreference.matches) {
        timer = window.setInterval(() => { void frame(); }, 500);
      }
    };
    motionPreference.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();
    return () => {
      stopped = true;
      stopTimer();
      motionPreference.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [obr, hydrated, character.monkShadowDarknessActive,
      character.monkShadowDarknessMapMarkerId, character.monkShadowDarknessMapSceneId,
      character.concentrationSpell?.spellId, character.linkedToken, character.conditions,
      characterTokenActiveSceneId, spellVisualEffectsEnabled, spellVisualEffectsReduceMotion]);

  useEffect(() => {
    if (!character.monkShadowDarknessActive ||
        (character.concentrationSpell?.spellId === "darkness" &&
         !hasIncapacitatingCondition(character.conditions))) return;
    // Keep the rules-only cast in sync when another spell replaces concentration,
    // a duration expires, or the character becomes incapacitated.
    setCharacter(current => current.monkShadowDarknessActive &&
      (current.concentrationSpell?.spellId !== "darkness" ||
       hasIncapacitatingCondition(current.conditions))
      ? { ...current, monkShadowDarknessActive: false, monkShadowDarknessMoveAvailable: false,
          concentrationSpell: current.concentrationSpell?.spellId === "darkness" ? undefined : current.concentrationSpell }
      : current);
  }, [character.monkShadowDarknessActive, character.concentrationSpell?.spellId, character.conditions]);
  useEffect(() => {
    if (!obr) return;
    const offReady = obr.scene.onReadyChange(ready => {
      if (!ready) {
        cancelMapPointPicker(obr);
        setMonkShadowMapPoint(null);
      }
    });
    return () => { offReady(); cancelMapPointPicker(obr); };
  }, [obr]);
  // Remove only this character's drawing, and only on its original scene.
  useEffect(() => {
    if (!hydrated || !obr || !character.monkShadowDarknessMapMarkerId || !character.monkShadowDarknessMapSceneId) return;
    if (character.concentrationSpell?.spellId === "darkness" && character.monkShadowDarknessActive === true && !hasIncapacitatingCondition(character.conditions)) return;
    let cancelled = false;
    const markerId = character.monkShadowDarknessMapMarkerId;
    const originalSceneId = character.monkShadowDarknessMapSceneId;
    void (async () => {
      try {
        if (!await obr.scene.isReady() || await getSceneIdentity(obr) !== originalSceneId) return;
        // Retry orphaned decorations if the main marker was already deleted.
        const target = { markerId, sceneId: originalSceneId, ownerId: character.linkedToken?.characterId ?? character.linkedToken?.id ?? "" };
        await removeOwnedDarknessEffect(obr, target);
        if (!cancelled) setCharacter(current => current.monkShadowDarknessMapMarkerId === markerId ? { ...current, monkShadowDarknessActive: false, monkShadowDarknessMoveAvailable: false, monkShadowDarknessMapMarkerId: undefined, monkShadowDarknessMapSceneId: undefined } : current);
      } catch (error) {
        console.error("Sötétség területének eltávolítása sikertelen.", error);
      }
    })();
    return () => { cancelled = true; };
  }, [obr, hydrated, character.monkShadowDarknessActive, character.monkShadowDarknessMapMarkerId, character.monkShadowDarknessMapSceneId, character.concentrationSpell?.spellId, character.conditions, character.linkedToken, characterTokenActiveSceneId]);
  useEffect(() => {
    if (!character.activeWildShapeFormId || !shouldEndWildShapeOnCondition(character.conditions)) return;
    setCharacter((current) => ({
      ...current,
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
    }));
  }, [character.activeWildShapeFormId, character.conditions]);

  useEffect(() => {
    if (!shouldEndDruidFormsOnZeroHitPoints(character.hp.current)) return;
    if (
      !character.activeWildShapeFormId &&
      character.druidNatureSanctuaryActive !== true &&
      character.druidWrathOfSeaActive !== true &&
      character.druidStarryFormActive !== true
    ) return;
    setCharacter((current) => ({
      ...current,
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
      druidNatureSanctuaryActive: false,
      druidNatureSanctuaryRemainingSeconds: 0,
      druidNatureSanctuaryLocation: undefined,
      druidWrathOfSeaActive: false,
      druidWrathOfSeaRemainingSeconds: 0,
      druidStarryFormActive: false,
      druidStarryFormRemainingSeconds: 0,
    }));
  }, [
    character.hp.current,
    character.activeWildShapeFormId,
    character.druidNatureSanctuaryActive,
    character.druidWrathOfSeaActive,
    character.druidStarryFormActive,
  ]);

  useEffect(() => {
    if (character.barbarianZealotRageOfTheGodsActive && character.hp.current <= 0) {
      setCharacter((current) => ({
        ...current,
        barbarianZealotRageOfTheGodsActive: false,
        barbarianZealotRageOfTheGodsRoundsElapsed: 0,
        // Rage of the Gods ends at 0 HP, but Relentless Rage may keep the underlying Rage active.
        barbarianWorldTreeFreeTeleportAvailable: false,
        barbarianWorldTreeTeleportUsedThisTurn: false,
      }));
    }
  }, [character.hp.current, character.barbarianZealotRageOfTheGodsActive]);
  useEffect(() => {
    const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
    const rageEndingCondition = shouldEndBarbarianRage(barbarianLevel, character.conditions);
    if (
      character.barbarianRageActive &&
      (character.wearingHeavyArmor === true || rageEndingCondition)
    ) {
      setCharacter((current) => ({
        ...current,
        barbarianRageActive: false,
        barbarianRageExtensionDue: false,
        barbarianRageExtendedThisTurn: false,
        barbarianWorldTreeFreeTeleportAvailable: false,
        barbarianWorldTreeTeleportUsedThisTurn: false,
        barbarianWorldTreeTravel150UsedThisRage: false,
        barbarianWildHeartWolfTargetNearby: false,
        barbarianWildHeartEagleBonusActionUsedThisTurn: false,
        barbarianWildHeartLionAuraApplied: false,
        barbarianWildHeartRamTargetEligible: false,
        barbarianWildHeartRamProneApplied: false,
        barbarianWorldTreeLifeGivingForceUsedThisTurn: false,
        barbarianWorldTreeVitalitySurgeAvailable: false,
        barbarianInstinctivePounceAvailable: false,
        barbarianZealotFanaticalFocusUsedThisRage: false,
      }));
    }
  }, [character.barbarianRageActive, character.wearingHeavyArmor, character.conditions, character.classLevels]);
  const clericLevel = getClericClassLevel(character);
  const bardLevel = bardClassLevel(character);
  const fighterLevel = eldritchKnightLevel(character);
  const monkLevel = character.classLevels.find((entry) => entry.classId === "monk")?.level ?? (character.classId === "monk" ? character.level : 0);
  const [strikeAbility,setStrikeAbility]=useState<"auto"|"str"|"dex">("auto");
  const [strikeDice,setStrikeDice]=useState<"best"|"normal"|"arts">("best");
  const [strikeType,setStrikeType]=useState("normal"); 
  const [handHit,setHandHit]=useState<ReturnType<typeof handOpportunity>>(null);
  const [handTarget,setHandTarget]=useState("");
  const [palmPlane,setPalmPlane]=useState(false);
  const [burstType,setBurstType]=useState<keyof typeof strikeElements>("fire");
  const [strideName,setStrideName]=useState("");
  const [strideId,setStrideId]=useState("");
  const [elementHit,setElementHit]=useState<{type:string;critical:boolean;own:boolean;confirmed:boolean}|null>(null);
  const strikeBlock=artsBlock(character);
  const strikes=pactAttacks(character,[...monkStrikes(character,activeAttacks(character),monkLevel,derived.abilities.str.modifier,derived.abilities.dex.modifier,{ability:strikeAbility,dice:strikeDice,type:strikeType})]);
  const charmWard=archLevel(character)>=10||devoted(character,7)&&derived.paladinAura.active;
  const nimbus=devoted(character,20)&&derived.paladinAura.active&&!!character.nimbusRounds;
  const fifthSlot=derived.spellSlots.find(s=>s.level===5);
  const rangerLevel=character.classLevels.find(row=>row.classId==="ranger")?.level??0;
  const paladinLevel=character.classLevels.find(row=>row.classId==="paladin")?.level??0;
  useEffect(()=>{
    if(character.paladinSenseRounds && (paladinLevel<3 || character.hp.current<=0 || hasIncapacitatingCondition(character.conditions))){
      setCharacter(prev=>({...prev,paladinSenseRounds:0}));
    }
  },[paladinLevel,character.paladinSenseRounds,character.hp.current,character.conditions]);
  if((paladinLevel||bannerTier(character)>=3) && !monkLevel && !character.activeWildShapeFormId){
    strikes.push({id:fistId,name:"Pusztakezes csapás",ability:"str",attackType:"melee",proficient:true,bonus:0,damage:paladinStyleActive(character,"unarmed-fighting")?(character.usingShield||character.equipment?.some(e=>e.equipped&&(e.kind==="weapon"||e.slot==="shield"))?"1d6":"1d8"):"1",damageType:"zúzó"});
  }
  const shadowFist = strikes.find(attack => attack.id === fistId);
  const flurryAvailable=(character.monkFlurryRemaining??0)>0;
  const fistBonusBlocked=hasIncapacitatingCondition(character.conditions)||(!flurryAvailable&&(!!strikeBlock||character.turnActionUsage?.bonusAction===true));
  const wizardLevel = character.classLevels.find((entry) => entry.classId === "wizard")?.level ?? (character.classId === "wizard" ? character.level : 0);
  const isEldritchKnight = character.subclasses?.fighter === "eldritch-knight" && fighterLevel >= 3;
  const hasWarMagic = hasEldritchKnightWarMagic(character);
  const warMagicSource = warMagicSourceChoice === "surge" && !character.fighterActionSurgeUsedThisTurn ? "normal" : warMagicSourceChoice;
  const warMagicOwnTurn = hasWarMagic && character.fighterChampionTurnStarted === true;
  const trackMonk= (warlockLevel(character)>0||monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0)&&!hasWarMagic&&character.fighterChampionTurnStarted===true;
  const budget=attackBudget(character,strikes.some(a=>bonded(character,a.id)));
  useEffect(()=>{
    if(character.concentrationSpell?.spellId==="hunters-mark"&&(character.hp.current<=0||hasIncapacitatingCondition(character.conditions)))
      setCharacter(prev=>prev.concentrationSpell?.spellId==="hunters-mark"?{...prev,concentrationSpell:undefined}:prev);
  },[character.concentrationSpell?.spellId,character.hp.current,character.conditions]);
  useEffect(()=>{
    if(character.companion&&fallen(character))
      setCharacter(prev=>fallen(prev)?{...prev,companion:undefined,beastSwap:false}:prev);
  },[character.companion,character.resources.deathSaves?.instantDeath,character.resources.deathSaves?.failures]);
  const ambushLeft=derived.resources.find(r=>r.id===ambushId)?.current??0;
  const targets=recentTargets(character.linkedMiniId);
  const validSudden=(a:Character["attacks"][number],id:string)=>{
    const row=recentTargets(character.linkedMiniId).find(t=>t.id===id);
    return !!row&&suddenTarget(character,a,row,targetSeparation(character.linkedMiniId,character.gloomOrigin??"",id),!!throwMode[a.id]);
  };
  const huntKey=huntTarget.startsWith("manual:")?(huntTarget.slice(7).trim()?"manual:"+huntTarget.slice(7).trim().toLowerCase():""):targets.find(t=>t.id===huntTarget)?.id??"";
  const hordeRange=(a:Character["attacks"][number])=>{
    if(huntKey.startsWith("manual:"))return true;
    const candidate=recentTargets(character.linkedMiniId).find(t=>t.id===huntKey);
    return !!candidate&&hunterReach(a,candidate.distance,!!throwMode[a.id]);
  };
  const hordeFeet=targetSeparation(character.linkedMiniId,character.hunterOpening?.target??"",huntKey)??(huntFeet.trim()?Number(huntFeet):NaN);
  const vowTarget=vowId?targets.find(t=>t.id===vowId):vowName.trim()?{id:"manual:"+vowName.trim(),name:vowName.trim(),distance:vowFeet.trim()?Number(vowFeet):NaN}:undefined;
  const clearVowChoice=()=>{setVowId("");setVowName("");setVowFeet("");};
  const chosen=targets.find(t=>t.id===redirectId);
  const localTarget=chosen?.name??redirectName.trim();
  const localFeet=chosen?.distance??(redirectFeet.trim()?Number(redirectFeet):NaN);
  const redirectReady=!!localTarget&&monkCanRedirectDeflectedAttack(monkDeflectAttackKind,localFeet,monkRedirectTargetVisible,monkRedirectTargetTotalCover);
  const isPsiWarrior = character.subclasses?.fighter === "psi-warrior" && fighterLevel >= 3;
  const psiEnergy = derived.resources.find(resource => resource.id === PSI_ENERGY_RESOURCE);
  const psiDie = psiWarriorEnergyDieSides(fighterLevel);
  const psiDc = psiWarriorSavingThrowDc(fighterLevel, derived.proficiencyBonus, derived.abilities.int.modifier);
  const psiTelekinesisActive = isPsiWarrior && fighterLevel >= 18 && character.concentrationSpell?.spellId === "telekinesis" && !hasIncapacitatingCondition(character.conditions) && character.hp.current > 0;
  const psiBulwarkNames = [...new Set(psiBulwarkTargets.split(",").map(name => name.trim()).filter(Boolean))].filter(name => !(psiBulwarkSelf && name.toLocaleLowerCase() === character.name.trim().toLocaleLowerCase()));
  const psiBulwarkLimit = psiWarriorBulwarkTargetCount(derived.abilities.int.modifier);
  const psiMovementEligible = psiMovementConfirmed && !!psiMovementTarget.trim()
    && psiWarriorMovementDistancesValid(psiMovementTargetDistance.trim() ? Number(psiMovementTargetDistance) : NaN, psiMovementDistance.trim() ? Number(psiMovementDistance) : NaN, psiMovementHand !== "space");
  const psiPowerAvailable = (power: PsiRestorablePower) => (derived.resources.find(resource => resource.id === "psi-warrior." + power)?.current ?? 0) > 0;
  useEffect(() => {
    if (!isPsiWarrior || character.hp.current <= 0 || hasIncapacitatingCondition(character.conditions)) {
      if (!(character.psiWarriorBulwarkRounds || character.psiWarriorLeapActive || (isPsiWarrior && character.concentrationSpell?.spellId === "telekinesis"))) return;
      setCharacter(current => ({ ...current, psiWarriorBulwarkRounds: 0, psiWarriorBulwarkSelf: false, psiWarriorBulwarkTargets: [], psiWarriorLeapActive: false, ...(isPsiWarrior && current.concentrationSpell?.spellId === "telekinesis" ? { concentrationSpell: undefined } : {}) }));
    }
  }, [isPsiWarrior, character.hp.current, character.conditions, character.psiWarriorBulwarkRounds, character.psiWarriorLeapActive, character.concentrationSpell?.spellId]);
  const bardLoreDiscoveryIds = loreMagicalDiscoverySpellIds(character, contentSpells);
  const bardSpellList = contentSpells.filter((spell) => canChooseBardSpell(spell, bardLevel, character.subclasses?.bard, bardLoreDiscoveryIds)).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "hu"));
  useEffect(() => {
    if (!canUseSpellbook && spellTab) setSpellTab(false);
  }, [canUseSpellbook, spellTab]);
  const clericSpellList = contentSpells.filter(isClericSpell).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "hu"));
  const clericDomainIds = clericDomainSpellIds(character);
  const clericAutomaticSpellIds = [...new Set([
    ...clericDomainIds,
    ...derived.spells
      .filter((spell) => isClericSpell(spell) && !clericDomainIds.includes(spell.id) && !(character.spellIds ?? []).includes(spell.id) && spell.id !== character.divineOrderCantripId)
      .map((spell) => spell.id),
  ])];
  const selectedCantripIds = selectedClericCantrips(character, clericSpellList);
  const preparedSpellIds = preparedClericSpells(character, clericSpellList, clericAutomaticSpellIds);
  const clericCantripMax = clericCantripLimit(clericLevel);
  const clericPreparedMax = clericPreparationLimit(clericLevel);
  const clericMaxSpellLevel = maximumSpellLevelForCaster("full", clericLevel);
  const filteredClericSpells = clericSpellList.filter((spell) => {
    if (spell.level > clericMaxSpellLevel) return false;
    const query = clericSpellSearch.trim().toLocaleLowerCase("hu-HU");
    const matchesQuery = !query || [spellDisplayName(spell), spell.description, spell.school].some((value) => value?.toLocaleLowerCase("hu-HU").includes(query));
    const matchesLevel = clericSpellLevelFilter === "all" || spell.level === Number(clericSpellLevelFilter);
    return matchesQuery && matchesLevel;
  });
  const formulaContext = formulaContextFor(character, derived);
  const scores = Object.fromEntries(
    ABILITY_IDS.map((ability) => [ability, derived.abilities[ability].score]),
  ) as Record<AbilityId, number>;
  const maxHp = derived.hitPoints.max;
  const currentLevelXp = experienceForLevel(character.level);
  const nextLevelXp = experienceForNextLevel(character.level);
  const levelUpEligible =
    character.level < 20 &&
    (character.advancementMode === "milestone" ||
      (nextLevelXp !== null && character.experiencePoints >= nextLevelXp));
  const classLevels = character.classLevels?.length
    ? character.classLevels
    : [{ classId: character.classId, level: character.level }];
  const selectedLevelUpClass =
    classes.find((item) => item.id === levelUpClassId) ?? classes.find((item) => item.id === character.classId);
  const selectedClassLevel =
    classLevels.find((item) => item.classId === (selectedLevelUpClass?.id ?? character.classId))?.level ?? 0;
  const nextClassLevel = selectedClassLevel + 1;
  const levelUpGrantsAsi = Boolean(
    selectedLevelUpClass && grantsAbilityScoreImprovement(selectedLevelUpClass.id, nextClassLevel),
  );
  const levelUpGrantsEpicBoon = Boolean(selectedLevelUpClass && grantsEpicBoon(selectedLevelUpClass.id, nextClassLevel));
  const epicBoonFeats = feats.filter((feat) =>
    feat.category === "epic-boon" &&
    (feat.id !== "boon-spell-recall" || selectedLevelUpClass?.casterType !== "none"),
  );
  const otherLevelUpFeats = feats.filter((feat) => feat.category !== "epic-boon");
  const canApplySelectedAsi = (() => {
    const currentScores = derived.abilities;
    if (levelUpReward !== "asi" || !levelUpGrantsAsi) return true;
    if (levelUpAsiMode === "split" && levelUpAbilityOne === levelUpAbilityTwo) return false;
    const increments = levelUpAsiMode === "single"
      ? { [levelUpAbilityOne]: 2 }
      : { [levelUpAbilityOne]: 1, [levelUpAbilityTwo]: 1 };
    return Object.entries(increments).every(
      ([ability, amount]) => currentScores[ability as AbilityId].score + amount <= 20,
    );
  })();
  const canCompleteLevelUp =
    levelUpEligible &&
    character.level < 20 &&
    (!levelUpGrantsAsi ||
      (levelUpReward === "asi" ? canApplySelectedAsi : Boolean(levelUpFeatId))) &&
    (!levelUpGrantsEpicBoon || Boolean(levelUpFeatId && (levelUp19Reward === "epic-boon"
      ? epicBoonFeats.some((feat) => feat.id === levelUpFeatId)
      : otherLevelUpFeats.some((feat) => feat.id === levelUpFeatId))));
  const xpProgress =
    nextLevelXp === null
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            ((character.experiencePoints - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100,
          ),
        );
  const armorClass = derived.armorClass + (character.subclasses?.fighter === "battle-master" ? battleMasterAcBonuses.bait + battleMasterAcBonuses.evasive : 0);
  const activeWildShapeForm = derived.activeWildShapeForm;
  const druidLevel = character.classLevels.find((entry) => entry.classId === "druid")?.level ?? 0;
  const isCircleOfTheMoon = character.subclasses?.druid === "circle-of-the-moon";
  const wildShapeLimits = druidWildShapeLimits(druidLevel, isCircleOfTheMoon);
  const wildShapeResource = derived.resources.find((resource) => resource.id === "druid.wild-shape");
  const moonlightStepMaximum = moonlightStepMaximumUses(derived.abilities.wis.modifier);
  const moonlightStepRemaining = Math.min(moonlightStepMaximum, character.druidMoonlightStepUses ?? moonlightStepMaximum);
  const deathSaves = character.resources?.deathSaves ?? { successes: 0, failures: 0 };

  function completeLevelUp() {
    if (!selectedLevelUpClass || !canCompleteLevelUp) return;
    const hitDie = selectedLevelUpClass.hitDie;
    const dieResult =
      levelUpHpMethod === "roll" ? Math.floor(Math.random() * hitDie) + 1 : Math.floor(hitDie / 2) + 1;
    const nextClassLevels = [...classLevels];
    const existingIndex = nextClassLevels.findIndex((item) => item.classId === selectedLevelUpClass.id);
    if (existingIndex >= 0) {
      nextClassLevels[existingIndex] = {
        ...nextClassLevels[existingIndex]!,
        level: nextClassLevels[existingIndex]!.level + 1,
      };
    } else {
      nextClassLevels.push({ classId: selectedLevelUpClass.id, level: 1 });
    }
    const hitPointGains = { ...(character.hitPointGains ?? {}) };
    const classGains = [...(hitPointGains[selectedLevelUpClass.id] ?? [])];
    classGains[selectedClassLevel] = dieResult;
    hitPointGains[selectedLevelUpClass.id] = classGains;
    const hitDice = { ...(character.resources?.hitDice ?? {}) };
    hitDice[selectedLevelUpClass.id] = (hitDice[selectedLevelUpClass.id] ?? selectedClassLevel) + 1;
    const abilities = { ...character.abilities };
    const featIds = [...(character.featIds ?? [])];
    if (levelUpGrantsAsi) {
      if (levelUpReward === "feat") {
        if (!feats.some((feat) => feat.id === levelUpFeatId)) return;
        featIds.push(levelUpFeatId);
      } else {
        const increments: Partial<Record<AbilityId, number>> =
          levelUpAsiMode === "single"
            ? { [levelUpAbilityOne]: 2 }
            : { [levelUpAbilityOne]: 1, [levelUpAbilityTwo]: 1 };
        for (const [ability, amount] of Object.entries(increments)) {
          abilities[ability as AbilityId] += amount ?? 0;
        }
      }
    }
    if (levelUpGrantsEpicBoon) {
      const validLevel19Feats = levelUp19Reward === "epic-boon" ? epicBoonFeats : otherLevelUpFeats;
      if (!validLevel19Feats.some((feat) => feat.id === levelUpFeatId)) return;
      featIds.push(levelUpFeatId);
    }
    const levelDraft: Character = {
      ...character,
      abilities,
      featIds,
      classId: nextClassLevels[0]!.classId,
      classLevels: nextClassLevels,
      dynamo:nextClassLevels.some(x=>x.classId==="alchemist"&&x.level>engineer(character))&&engineer(character)?{...bank(character)!,swap:true}:character.dynamo,
      studySwap:!!character.studyIds?.length&&character.discoveries?.includes("arcane"),
      discoverySwap:nextClassLevels.some(x=>x.classId==="alchemist"&&x.level>(character.classLevels.find(y=>y.classId==="alchemist")?.level??0)&&x.level>5)&&!!character.discoveries?.length||character.discoverySwap,
      level: nextClassLevels.reduce((sum, item) => sum + item.level, 0),
      hitPointGains,
      resources: { ...character.resources, hitDice },
    };
    const candidate=reconcilePrayers(reconcileMage(reconcileRanger(purgePoison(levelDraft))));
    const leveledSheet=deriveSheet(candidate,loadedContent);
    const updated=pactCapacity(rangerCapacity(character,candidate,derived,leveledSheet),derived,leveledSheet);
    const newMax = leveledSheet.hitPoints.max;
    const hpIncrease = newMax - derived.hitPoints.max;
    updated.hp = {
      ...character.hp,
      max: newMax,
      current: Math.min(newMax, character.hp.current + hpIncrease),
    };
    setCharacter(updated);
    setLevelUpOpen(false);
  }

  async function assignCharacterMapToken(picked?: MapToken, pickedSceneId?: string) {
    if (!obr || !hydrated || characterTokenOperation.current) return;
    characterTokenOperation.current = true;
    setCharacterTokenBusy(true);
    setCharacterTokenNotice("Token kijelölésének ellenőrzése…");
    try {
      const sceneId = pickedSceneId ?? await getSceneIdentity(obr);
      const token = picked ?? await captureSelectedMapToken(obr);
      const assigned = await assignCharacterTokenOnMap(obr, character, token,
        character.linkedToken?.characterId ?? createOwlbearIdentity(), sceneId);
      const chosen = selectTokenForScene(assigned, sceneId, token, [token]);
      await savePlayerTokenRecord(obr, chosen);
      setCharacter(current => ({
        ...current,
        linkedToken: chosen.linkedToken,
        linkedTokenSceneChoices: chosen.linkedTokenSceneChoices,
      }));
      setCharacterTokenMatches([token]);
      setCharacterTokenActiveSceneId(sceneId);
      setCharacterTokenPreferredId(token.id);
      setCharacterTokenSceneState("ready");
      setAssignableTokens(null);
      setAssignableTokenId("");
      setMonkMapTargetToken(null);
      setMonkMapDistanceFeet(null);
      setMonkShadowTeleportTarget(null);
      setMonkShadowTeleportDistance(null);
      setCharacterTokenNotice(`Hozzárendelve: ${token.name}. A token karakterazonosítója új térképeken is felismerhető.`);
    } catch (error) {
      setCharacterTokenNotice(error instanceof Error ? error.message : "A token nem rendelhető hozzá.");
    } finally {
      characterTokenOperation.current = false;
      setCharacterTokenBusy(false);
    }
  }

  async function showAssignableTokens() {
    if (!obr || !hydrated || characterTokenOperation.current) return;
    characterTokenOperation.current = true;
    setCharacterTokenBusy(true);
    setAssignableTokens(null);
    setAssignableTokenId("");
    setCharacterTokenNotice("Hozzárendelhető tokenek keresése…");
    try {
      const result = await listAssignableCharacterTokens(obr, character.linkedToken);
      setAssignableTokens(result);
      setCharacterTokenNotice(result.tokens.length ? "Válaszd ki a saját karaktertokenedet a listából." : "Nincs hozzárendelhető, látható karaktertoken ezen a térképen.");
    } catch (error) {
      setCharacterTokenNotice(error instanceof Error ? error.message : "A tokenek keresése sikertelen.");
    } finally {
      characterTokenOperation.current = false;
      setCharacterTokenBusy(false);
    }
  }

  function openEditor() {
    setDraft({
      ...character,
      abilities: { ...character.abilities },
      skills: { ...character.skills },
      saves: { ...character.saves },
    });
    setStep(0);
    setEditing(true);
  }

  function finishEditing(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    {setPactHit(null);setSmiteHit(null);}
    const candidate=reconcilePrayers(reconcileMage(reconcileRanger(purgePoison(reconcileMonkState(draft, character)))));
    const editedSheet=deriveSheet(candidate,loadedContent);
    const updated=pactCapacity(rangerCapacity(character,candidate,derived,editedSheet),derived,editedSheet);
    if(character.subclasses?.ranger!==updated.subclasses?.ranger||character.classId!==updated.classId){
      setFeyGuest("");setFeyTarget("");setBriefFey(false);setFeyWard(false);setMindWard(false);
      setAmbush("off");setAmbushOrigin("");setExtraVictim("");setManualSudden(false);
      setDodgePending(false);setUmbral(false);pickHunt("");setHuntFeet("");setHunterReact(false);
    }
    if (draft.subclasses?.monk !== character.subclasses?.monk || draft.classId !== character.classId || draft.level !== character.level) {
      clearMonkPrompts();
    }
    if(character.subclasses?.sorcerer!==updated.subclasses?.sorcerer || mageLevel(character)!==mageLevel(updated)){
      setMindWard(false);setWildChoice(-1);planMeta([]);noteMage("");
    }
    const newMax = editedSheet.hitPoints.max;
    setCharacter({
      ...updated,
      linkedToken: character.linkedToken,
      linkedTokenSceneChoices: character.linkedTokenSceneChoices,
      speed: speciesRules.find((item) => item.id === draft.speciesId)?.speed ?? 30,
      hp: {
        ...draft.hp,
        max: newMax,
        current:
          draft.hp.current >= deriveSheet(character, loadedContent).hitPoints.max
            ? newMax
            : Math.min(draft.hp.current, newMax),
      },
    });
    setEditing(false);
    setDraft(null);
  }

  function updateClass(classId: string) {
    if (!draft) return;
    const nextClass = classes.find((item) => item.id === classId);
    if (!nextClass) return;
    const backgroundSkills =
      backgrounds.find((item) => item.id === draft.backgroundId)?.skills ?? [];
    const options =
      nextClass.skillOptions === "any" ? SKILLS.map((skill) => skill.id) : nextClass.skillOptions;
    const nextSkills = options
      .filter((skill) => !backgroundSkills.includes(skill))
      .slice(0, nextClass.skillChoices);
    setDraft({
      ...draft,
      classId,
      classLevels: [{ classId, level: draft.level }],
      classSkills: nextSkills,
      saves: Object.fromEntries(
        ABILITY_IDS.map((ability) => [ability, nextClass.saves.includes(ability) ? 1 : 0]),
      ) as Character["saves"],
      skills: updateTraining(draft.skills, draft.classSkills, nextSkills, backgroundSkills),
    });
  }

  function updateSubclass(subclassId: string) {
    if (!draft) return;
    const selected = { ...(draft.subclasses ?? {}) };
    if (subclassId) selected[draft.classId] = subclassId;
    else delete selected[draft.classId];
    setDraft({ ...draft, subclasses: selected });
  }

  function updateBackground(backgroundId: string) {
    if (!draft) return;
    const nextBackground = backgrounds.find((item) => item.id === backgroundId);
    if (!nextBackground) return;
    const previousBackgroundSkills =
      backgrounds.find((item) => item.id === draft.backgroundId)?.skills ?? [];
    const options = selectedClassSkills(draft, classes);
    const nextClassSkills = draft.classSkills.filter(
      (skill) => options.includes(skill) && !nextBackground.skills.includes(skill),
    );
    const nextClass = classes.find((item) => item.id === draft.classId)!;
    const filledClassSkills = [
      ...nextClassSkills,
      ...options.filter(
        (skill) => !nextBackground.skills.includes(skill) && !nextClassSkills.includes(skill),
      ),
    ].slice(0, nextClass.skillChoices);
    setDraft({
      ...draft,
      backgroundId,
      backgroundBoosts: nextBackground.abilities.slice(0, draft.boostMode === "three" ? 3 : 2),
      classSkills: filledClassSkills,
      skills: updateTraining(
        draft.skills,
        draft.classSkills,
        filledClassSkills,
        nextBackground.skills,
        previousBackgroundSkills,
      ),
    });
  }

  function updateTraining(
    current: Character["skills"],
    previousClassSkills: string[],
    nextClassSkills: string[],
    backgroundSkills: string[],
    previousBackgroundSkills: string[] = backgroundSkills,
  ): Character["skills"] {
    const next = { ...current };
    for (const skill of new Set([...previousClassSkills, ...previousBackgroundSkills])) {
      if (
        !backgroundSkills.includes(skill) &&
        !nextClassSkills.includes(skill) &&
        next[skill] === 1
      ) {
        next[skill] = 0;
      }
    }
    for (const skill of backgroundSkills) next[skill] = Math.max(next[skill] ?? 0, 1) as ProfLevel;
    for (const skill of nextClassSkills) next[skill] = Math.max(next[skill] ?? 0, 1) as ProfLevel;
    return next;
  }

  function activateWildShape(formId: string) {
    if (character.druidStarryFormActive === true) {
      setSpellCastNotice("Előbb szüntesd meg a Csillagformát; egyszerre csak egy Alakváltás-forma lehet aktív.");
      return;
    }
    const form = (character.wildShapeForms ?? []).find((entry) => entry.id === formId);
    if (!form) return;
    const invalid = validateWildShapeForm(form, wildShapeLimits);
    if (invalid) {
      setSpellCastNotice(invalid);
      return;
    }
    if (character.turnActionUsage?.bonusAction === true) {
      setSpellCastNotice("Már felhasználtad a bónuszakciódat ebben a körben.");
      return;
    }
    if (!wildShapeResource || wildShapeResource.current <= 0) {
      setSpellCastNotice("Nincs több Alakváltás-használatod. Rövid vagy hosszú pihenővel szerezhetsz vissza használatokat.");
      return;
    }
    const temporaryHitPoints = isCircleOfTheMoon ? druidLevel * 3 : druidLevel;
    setCharacter((current) => {
      const currentUses = current.resources?.featureUses?.["druid.wild-shape"] ?? wildShapeResource.current;
      if (currentUses <= 0 || current.turnActionUsage?.bonusAction === true) return current;
      return {
        ...current,
        activeWildShapeFormId: formId,
        wildShapeRemainingSeconds: wildShapeDurationSeconds(druidLevel),
        hp: { ...current.hp, temp: Math.max(current.hp.temp, temporaryHitPoints) },
        resources: {
          ...current.resources,
          featureUses: { ...(current.resources?.featureUses ?? {}), "druid.wild-shape": currentUses - 1 },
        },
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
      };
    });
    setSpellCastNotice(`Alakváltás: ${form.name}. Elköltöttél 1 használatot, és ${temporaryHitPoints} ideiglenes ÉP-t kaptál. Az alak legfeljebb ${Math.max(1, Math.floor(druidLevel / 2))} óráig tarthat.`);
  }

  function summonWildCompanion() {
    const selectedSlot = derived.spellSlots.find((slot) => slot.id === druidWildCompanionPayment);
    const usingWildShape = druidWildCompanionPayment === "wild-shape";
    const paymentAvailable = usingWildShape
      ? Boolean(wildShapeResource && wildShapeResource.current > 0)
      : Boolean(selectedSlot && selectedSlot.level >= 1 && selectedSlot.current > 0);
    if (!canSummonWildCompanion(
      character.druidWildCompanionActive === true,
      character.turnActionUsage?.action === true,
      paymentAvailable,
    )) {
      setSpellCastNotice(
        character.druidWildCompanionActive
          ? "A Vad társ ismerősöd már aktív."
          : character.turnActionUsage?.action === true
            ? "Ebben a körben már felhasználtad a cselekvésedet."
            : "Nincs elérhető Alakváltás-használatod vagy legalább 1. szintű varázshelyed a Vad társ megidézéséhez.",
      );
      return;
    }
    setCharacter((current) => {
      if (current.druidWildCompanionActive || current.turnActionUsage?.action === true) return current;
      const turnActionUsage = { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true };
      if (usingWildShape && wildShapeResource) {
        const featureUses = current.resources?.featureUses ?? {};
        const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
        if (currentUses <= 0) return current;
        return {
          ...current,
          druidWildCompanionActive: true,
          resources: { ...current.resources, featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - 1 } },
          turnActionUsage,
        };
      }
      if (!selectedSlot) return current;
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentSlots = spellSlots[selectedSlot.id] ?? selectedSlot.max;
      if (currentSlots <= 0) return current;
      return {
        ...current,
        druidWildCompanionActive: true,
        resources: { ...current.resources, spellSlots: { ...spellSlots, [selectedSlot.id]: currentSlots - 1 } },
        turnActionUsage,
      };
    });
    setSpellCastNotice("Vad társ: megidéztél egy Tündér típusú ismerőst. Az ismerős a következő hosszú pihenőd végén eltűnik.");
  }

  function restoreWildShapeWithSpellSlot() {
    const selectedSlot = derived.spellSlots.find((slot) => slot.id === druidWildResurgenceSlotId)
      ?? derived.spellSlots.find((slot) => slot.level >= 1 && slot.current > 0);
    if (!wildShapeResource || !selectedSlot || !canWildResurgenceRestoreShape(
      wildShapeResource.current,
      selectedSlot.current,
      character.druidWildResurgenceUsedThisTurn === true,
    )) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      const currentSlots = spellSlots[selectedSlot.id] ?? selectedSlot.max;
      if (!canWildResurgenceRestoreShape(currentUses, currentSlots, current.druidWildResurgenceUsedThisTurn === true)) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: { ...featureUses, [wildShapeResource.id]: currentUses + 1 },
          spellSlots: { ...spellSlots, [selectedSlot.id]: currentSlots - 1 },
        },
        druidWildResurgenceUsedThisTurn: true,
      };
    });
    setSpellCastNotice("Vad megújulás: elköltöttél egy varázshelyet, és visszanyertél egy Alakváltás-használatot.");
  }

  function restoreFirstLevelSlotWithWildShape() {
    const slot = derived.spellSlots.find((entry) => entry.level === 1);
    if (!wildShapeResource || !slot || !canWildResurgenceRestoreSpellSlot(
      wildShapeResource.current,
      slot.current,
      slot.max,
      character.druidWildResurgenceUsedSinceLongRest === true,
    )) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      const currentSlots = spellSlots[slot.id] ?? slot.max;
      if (!canWildResurgenceRestoreSpellSlot(
        currentUses,
        currentSlots,
        slot.max,
        current.druidWildResurgenceUsedSinceLongRest === true,
      )) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - 1 },
          spellSlots: { ...spellSlots, [slot.id]: currentSlots + 1 },
        },
        druidWildResurgenceUsedSinceLongRest: true,
      };
    });
    setSpellCastNotice("Vad megújulás: elköltöttél egy Alakváltás-használatot, és visszanyertél egy 1. szintű varázshelyet.");
  }

  function useArchdruidNatureMagician() {
    const usesToConvert = Math.floor(Number(archdruidUsesToConvert));
    const slotLevel = archdruidNatureMagicianSlotLevel(usesToConvert);
    const slot = slotLevel === null ? undefined : derived.spellSlots.find((entry) => entry.level === slotLevel);
    if (!wildShapeResource || !slot || !canUseArchdruidNatureMagician(
      wildShapeResource.current,
      slot.current,
      slot.max,
      character.druidArchdruidNatureMagicianUsedSinceLongRest === true,
      usesToConvert,
    )) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      const currentSlots = spellSlots[slot.id] ?? slot.max;
      if (!canUseArchdruidNatureMagician(
        currentUses,
        currentSlots,
        slot.max,
        current.druidArchdruidNatureMagicianUsedSinceLongRest === true,
        usesToConvert,
      )) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - usesToConvert },
          spellSlots: { ...spellSlots, [slot.id]: currentSlots + 1 },
        },
        druidArchdruidNatureMagicianUsedSinceLongRest: true,
      };
    });
    setSpellCastNotice(`Fődruida · Természetmágus: ${usesToConvert} Alakváltás-használatot átváltottál egy ${slotLevel}. szintű varázshelyre. Hosszú pihenőig nem használhatod újra.`);
  }

  function recoverNaturalRecoverySlot() {
    const slot = derived.spellSlots.find((entry) => entry.id === druidNaturalRecoverySlotId);
    const levelsAlreadyRecovered = character.druidNaturalRecoveryLevelsRecovered ?? 0;
    if (!slot || !canRecoverDruidNaturalRecoverySlot(druidLevel, character.druidNaturalRecoveryAvailable === true, levelsAlreadyRecovered, slot.level, slot.current, slot.max)) return;
    setCharacter((current) => {
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentSlots = spellSlots[slot.id] ?? slot.max;
      const recovered = current.druidNaturalRecoveryLevelsRecovered ?? 0;
      if (!canRecoverDruidNaturalRecoverySlot(druidLevel, current.druidNaturalRecoveryAvailable === true, recovered, slot.level, currentSlots, slot.max)) return current;
      const nextRecovered = recovered + slot.level;
      return {
        ...current,
        resources: { ...current.resources, spellSlots: { ...spellSlots, [slot.id]: currentSlots + 1 } },
        druidNaturalRecoveryUsedSinceLongRest: true,
        druidNaturalRecoveryLevelsRecovered: nextRecovered,
        druidNaturalRecoveryAvailable: nextRecovered < druidNaturalRecoveryBudget(druidLevel),
      };
    });
    setSpellCastNotice(`Természetes felépülés: visszanyertél egy ${slot.level}. szintű varázshelyet.`);
  }

  function finishNaturalRecovery() {
    setCharacter((current) => ({ ...current, druidNaturalRecoveryAvailable: false }));
  }

  async function rollStarryArcherAttack(consumeBonusAction: boolean, duringManifestation = false) {
    if ((!duringManifestation && character.druidStarryFormActive !== true) ||
      (character.druidStarryFormConstellation ?? "archer") !== "archer" ||
      !rollReady) return;
    if (consumeBonusAction) {
      if (character.turnActionUsage?.bonusAction === true) return;
      setCharacter((current) => ({
        ...current,
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
      }));
    }
    const spellAttackBonus = derived.proficiencyBonus + derived.abilities.wis.modifier;
    const result = await performRoll(
      `1d20${signed(spellAttackBonus)}`,
      "Csillagforma · Íjász · Távolsági varázstámadás (60 láb)",
      "attack",
      false,
      undefined,
      undefined,
      false,
      false,
    );
    if (result) setStarryArcherCritical(result.natural === 20);
  }

  async function rollStarryArcherDamage() {
    if (!rollReady || character.druidStarryFormActive !== true || (character.druidStarryFormConstellation ?? "archer") !== "archer") return;
    const formula = druidStarryArcherDamageFormula(druidLevel, derived.abilities.wis.modifier);
    const result = await performRoll(formula, "Csillagforma · Íjász · Sugárzó sebzés", "damage", starryArcherCritical);
    if (result) setStarryArcherCritical(false);
  }

  async function rollStarryChaliceHealing() {
    if (!rollReady || character.druidStarryFormActive !== true || (character.druidStarryFormConstellation ?? "archer") !== "chalice") return;
    const formula = druidStarryChaliceHealingFormula(druidLevel, derived.abilities.wis.modifier);
    await performRoll(formula, "Csillagforma · Kehely · Gyógyítás", "damage");
  }

  async function rollStarryDragonConcentrationSave() {
    if (!character.concentrationSpell || !rollReady || character.druidStarryFormActive !== true || character.druidStarryFormConstellation !== "dragon") return;
    await performRoll(
      `1d20${signed(derived.savingThrows.con.bonus)}`,
      `Csillagforma · Sárkány · Összpontosítási mentődobás · ${character.concentrationSpell.name}`,
      "save",
      false,
      "save.con",
      undefined,
      false,
      false,
      true,
    );
  }

  async function manifestDruidStarryForm() {
    if (!wildShapeResource || !canManifestDruidStarryForm(
      druidLevel,
      character.subclasses?.druid,
      wildShapeResource.current,
      character.turnActionUsage?.bonusAction === true,
      Boolean(character.activeWildShapeFormId),
    ) || !rollReady) return;
    const constellation = character.druidStarryFormConstellation ?? "archer";
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      if (!canManifestDruidStarryForm(
        druidLevel,
        current.subclasses?.druid,
        currentUses,
        current.turnActionUsage?.bonusAction === true,
        Boolean(current.activeWildShapeFormId),
      )) return current;
      return {
        ...current,
        resources: { ...current.resources, featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - 1 } },
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
        druidStarryFormActive: true,
        druidStarryFormRemainingSeconds: 600,
        druidStarryFormConstellation: constellation,
      };
    });
    setSpellCastNotice(`Csillagforma: ${constellation === "archer" ? "Íjász" : constellation === "chalice" ? "Kehely" : "Sárkány"} alak. 10 percig tart; 10 láb fény és további 10 láb félhomály.`);
    if (constellation === "archer") await rollStarryArcherAttack(false, true);
  }

  function dismissDruidStarryForm() {
    setCharacter((current) => ({ ...current, druidStarryFormActive: false, druidStarryFormRemainingSeconds: 0 }));
    setStarryArcherCritical(false);
    setSpellCastNotice("A Csillagformát megszüntetted (nem igényel akciót).");
  }

  async function rollDruidCosmicOmen() {
    if (character.druidCosmicOmenResult || !rollReady || druidLevel < 6 || character.subclasses?.druid !== "circle-of-the-stars") return;
    const result = await performRoll("1d6", "Kozmikus előjel · hosszú pihenő utáni dobás", "check", false, "cosmic-omen");
    if (!result) return;
    const omen = resolveDruidCosmicOmen(result.total);
    const uses = druidCosmicOmenMaximumUses(derived.abilities.wis.modifier);
    setCharacter((current) => ({ ...current, druidCosmicOmenResult: omen, druidCosmicOmenUses: uses }));
    setSpellCastNotice(`Kozmikus előjel: ${omen === "weal" ? "Áldás" : "Balsors"}. ${uses} reakcióhasználatod van a következő hosszú pihenőig.`);
  }

  async function useDruidCosmicOmen() {
    if (!character.druidCosmicOmenResult || (character.druidCosmicOmenUses ?? 0) <= 0 ||
      character.turnActionUsage?.reaction === true || !rollReady) return;
    const result = await performRoll("1d6", "Kozmikus előjel · módosító kocka", "check", false, "cosmic-omen");
    if (!result) return;
    const omen = character.druidCosmicOmenResult;
    const targetName = cosmicOmenTargetName.trim() || "a kiválasztott lény";
    setCharacter((current) => {
      const uses = current.druidCosmicOmenUses ?? 0;
      if (uses <= 0 || current.turnActionUsage?.reaction === true) return current;
      return {
        ...current,
        druidCosmicOmenUses: uses - 1,
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), reaction: true },
      };
    });
    setSpellCastNotice(`Kozmikus előjel · ${omen === "weal" ? "Áldás" : "Balsors"}: ${targetName} ${omen === "weal" ? "hozzáadja" : "levonja"} a d20-próbájához a ${result.total} eredményt. Hatótáv: 30 láb.`);
  }

  async function manifestDruidWrathOfSea() {
    const mode = druidLevel >= 14 ? character.druidWrathOfSeaManifestMode ?? "self" : "self";
    const usesRequired = mode === "both" ? 2 : 1;
    if (!wildShapeResource || !canManifestDruidWrathOfSea(druidLevel, character.subclasses?.druid, wildShapeResource.current, character.turnActionUsage?.bonusAction === true, usesRequired) || !rollReady) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      if (!canManifestDruidWrathOfSea(druidLevel, current.subclasses?.druid, currentUses, current.turnActionUsage?.bonusAction === true, usesRequired)) return current;
      return {
        ...current,
        resources: { ...current.resources, featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - usesRequired } },
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
        druidWrathOfSeaActive: true,
        druidWrathOfSeaRemainingSeconds: 600,
        druidWrathOfSeaManifestMode: mode,
        druidWrathOfSeaCenterName: character.druidWrathOfSeaCenterName,
      };
    });
    const centerText = mode === "self" ? "körülötted" : mode === "ally" ? `${character.druidWrathOfSeaCenterName || "a választott társ"} körül` : `körülötted és ${druidWrathOfSeaCenterName || "a választott társ"} körül`;
    const radius = druidLevel >= 6 ? 10 : 5;
    const dc = 8 + derived.proficiencyBonus + derived.abilities.wis.modifier;
    setSpellCastNotice(`A tenger haragja megjelent ${centerText}: ${radius} láb sugarú Emanáció, 10 percig. Mentő DC ${dc}; sikertelen Alkotmány-mentő esetén ${druidWrathOfSeaDamageDice(derived.abilities.wis.modifier)} hideg sebzés, Large vagy kisebb célpont legfeljebb 15 lábbal hátralökhető.`);
    if (druidWrathOfSeaTargetName.trim()) {
      await performRoll(druidWrathOfSeaDamageDice(derived.abilities.wis.modifier), `A tenger haragja · ${druidWrathOfSeaTargetName.trim()} · hideg sebzés · CON mentő DC ${dc}`, "damage");
    }
  }

  async function useDruidWrathOfSea() {
    if (!canUseDruidWrathOfSea(character.druidWrathOfSeaActive === true, character.turnActionUsage?.bonusAction === true) || !rollReady) return;
    setCharacter((current) => {
      if (!canUseDruidWrathOfSea(current.druidWrathOfSeaActive === true, current.turnActionUsage?.bonusAction === true)) return current;
      return { ...current, turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true } };
    });
    const dc = 8 + derived.proficiencyBonus + derived.abilities.wis.modifier;
    const target = druidWrathOfSeaTargetName.trim() || "a választott célpont";
    await performRoll(druidWrathOfSeaDamageDice(derived.abilities.wis.modifier), `A tenger haragja · ${target} · hideg sebzés · CON mentő DC ${dc}`, "damage");
    setSpellCastNotice(`A tenger haragja: ${target} Alkotmány-mentőt dob DC ${dc} ellen; sikertelenség esetén hideg sebzést szenved és Large vagy kisebb méret esetén legfeljebb 15 lábbal hátralökhető.`);
  }

  function dismissDruidWrathOfSea() {
    setCharacter((current) => ({ ...current, druidWrathOfSeaActive: false, druidWrathOfSeaRemainingSeconds: 0 }));
    setSpellCastNotice("A tenger haragját megszüntetted.");
  }

  function manifestDruidNatureSanctuary() {
    if (!wildShapeResource || !canManifestDruidNatureSanctuary(
      druidLevel,
      character.subclasses?.druid,
      wildShapeResource.current,
      character.turnActionUsage?.action === true,
    )) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      if (!canManifestDruidNatureSanctuary(
        druidLevel,
        current.subclasses?.druid,
        currentUses,
        current.turnActionUsage?.action === true,
      )) return current;
      return {
        ...current,
        resources: { ...current.resources, featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - 1 } },
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true },
        druidNatureSanctuaryActive: true,
        druidNatureSanctuaryRemainingSeconds: 60,
      };
    });
    setSpellCastNotice("A Természet szentélye megjelent: 15 láb oldalú kocka, legfeljebb 120 lábra. Te és szövetségeseid félfedezéket kaptok; szövetségeseid a Természet őrzése aktuális ellenállását is megkapják.");
  }

  function moveDruidNatureSanctuary() {
    if (!canMoveDruidNatureSanctuary(character.druidNatureSanctuaryActive === true, character.turnActionUsage?.bonusAction === true)) return;
    setCharacter((current) => ({
      ...current,
      turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
    }));
    setSpellCastNotice("A Természet szentélyét bónuszakcióval legfeljebb 60 lábbal arrébb helyezheted, egy tőled legfeljebb 120 lábra lévő talajpontra. Frissítsd a középpont helyét.");
  }

  async function useLandsAid() {
    if (!wildShapeResource || wildShapeResource.current <= 0 || character.turnActionUsage?.action === true || !rollReady) return;
    const dice = druidLandsAidDamageDice(druidLevel);
    const spellSaveDc = 8 + derived.proficiencyBonus + derived.abilities.wis.modifier;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
      if (currentUses <= 0 || current.turnActionUsage?.action === true) return current;
      return {
        ...current,
        resources: { ...current.resources, featureUses: { ...featureUses, [wildShapeResource.id]: currentUses - 1 } },
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true },
      };
    });
    setSpellCastNotice(`A föld segítsége: válassz egy pontot 60 lábon belül. 10 láb sugarú gömb; Alkotmány mentő DC ${spellSaveDc}; sebzés ${dice}, siker esetén fele. Egy általad választott lény ${dice} ÉP-t gyógyul.`);
    await performRoll(dice, `A föld segítsége · Nekrotikus sebzés · CON mentő DC ${spellSaveDc}`, "damage");
    await performRoll(dice, "A föld segítsége · Gyógyítás", "damage");
  }

  function useMoonlightStep() {
    if (!canUseMoonlightStep(moonlightStepRemaining, character.turnActionUsage?.bonusAction === true)) return;
    setCharacter((current) => {
      const currentMaximum = moonlightStepMaximumUses(Math.floor((current.abilities.wis - 10) / 2));
      const currentUses = Math.min(currentMaximum, current.druidMoonlightStepUses ?? currentMaximum);
      if (!canUseMoonlightStep(currentUses, current.turnActionUsage?.bonusAction === true)) return current;
      return {
        ...current,
        druidMoonlightStepUses: currentUses - 1,
        druidMoonlightStepAdvantageUntilTurnEnd: true,
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
      };
    });
    setSpellCastNotice("Holdfénylépés: teleportálj legfeljebb 30 lábra egy általad látott üres helyre. A következő támadódobásod előnnyel történik.");
  }

  function restoreMoonlightStepUse() {
    const slot = derived.spellSlots.find((entry) => entry.id === moonlightStepSlotId)
      ?? derived.spellSlots.find((entry) => entry.level >= 2 && entry.current > 0);
    if (!slot || !canRestoreMoonlightStepUse(moonlightStepRemaining, moonlightStepMaximum, slot.level, slot.current)) return;
    setCharacter((current) => {
      const currentMaximum = moonlightStepMaximumUses(Math.floor((current.abilities.wis - 10) / 2));
      const currentUses = Math.min(currentMaximum, current.druidMoonlightStepUses ?? currentMaximum);
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentSlots = spellSlots[slot.id] ?? slot.max;
      if (!canRestoreMoonlightStepUse(currentUses, currentMaximum, slot.level, currentSlots)) return current;
      return {
        ...current,
        druidMoonlightStepUses: currentUses + 1,
        resources: { ...current.resources, spellSlots: { ...spellSlots, [slot.id]: currentSlots - 1 } },
      };
    });
    setSpellCastNotice(`Holdfénylépés: elköltöttél egy ${slot.level}. szintű varázshelyet, és visszanyertél egy használatot.`);
  }

  async function rollLunarFormDamage() {
    if (!canUseLunarForm(Boolean(activeWildShapeForm), character.druidLunarFormUsedThisTurn === true) || !rollReady) return;
    const result = await performRoll("2d10", "Holdforma · Sugárzó sebzés", "damage");
    if (!result) return;
    setCharacter((current) => ({ ...current, druidLunarFormUsedThisTurn: true }));
    setSpellCastNotice(`Holdforma: ${result.total} további sugárzó sebzés.`);
  }

  function advanceWildShapeTime(seconds: number) {
    const hasWildShapeTimer = Boolean(character.activeWildShapeFormId) && typeof character.wildShapeRemainingSeconds === "number";
    const hasSanctuaryTimer = character.druidNatureSanctuaryActive === true && typeof character.druidNatureSanctuaryRemainingSeconds === "number";
    const hasWrathOfSeaTimer = character.druidWrathOfSeaActive === true && typeof character.druidWrathOfSeaRemainingSeconds === "number";
    const hasStarryFormTimer = character.druidStarryFormActive === true && typeof character.druidStarryFormRemainingSeconds === "number";
    if (!hasWildShapeTimer && !hasSanctuaryTimer && !hasWrathOfSeaTimer && !hasStarryFormTimer) return;
    const nextWildShape = hasWildShapeTimer
      ? advanceWildShapeDuration(character.wildShapeRemainingSeconds as number, seconds)
      : undefined;
    const nextSanctuary = hasSanctuaryTimer
      ? advanceDruidNatureSanctuaryDuration(character.druidNatureSanctuaryRemainingSeconds as number, seconds)
      : undefined;
    const nextWrathOfSea = hasWrathOfSeaTimer
      ? advanceDruidWrathOfSeaDuration(character.druidWrathOfSeaRemainingSeconds as number, seconds)
      : undefined;
    const nextStarryForm = hasStarryFormTimer
      ? advanceDruidStarryFormDuration(character.druidStarryFormRemainingSeconds as number, seconds)
      : undefined;
    setCharacter((current) => ({
      ...current,
      ...(nextWildShape !== undefined ? {
        wildShapeRemainingSeconds: nextWildShape,
        ...(nextWildShape === 0 ? { activeWildShapeFormId: undefined } : {}),
      } : {}),
      ...(nextSanctuary !== undefined ? {
        druidNatureSanctuaryRemainingSeconds: nextSanctuary,
        ...(nextSanctuary === 0 ? { druidNatureSanctuaryActive: false } : {}),
      } : {}),
      ...(nextWrathOfSea !== undefined ? {
        druidWrathOfSeaRemainingSeconds: nextWrathOfSea,
        ...(nextWrathOfSea === 0 ? { druidWrathOfSeaActive: false } : {}),
      } : {}),
      ...(nextStarryForm !== undefined ? {
        druidStarryFormRemainingSeconds: nextStarryForm,
        ...(nextStarryForm === 0 ? { druidStarryFormActive: false } : {}),
      } : {}),
    }));
    if (nextWildShape === 0) setSpellCastNotice("Az Alakváltás időtartama lejárt; visszatértél a normál alakodba.");
    if (nextSanctuary === 0) setSpellCastNotice("A Természet szentélyének időtartama lejárt.");
    if (nextWrathOfSea === 0) setSpellCastNotice("A tenger haragjának időtartama lejárt.");
    if (nextStarryForm === 0) setSpellCastNotice("A Csillagforma időtartama lejárt.");
  }

  function endWildShape() {
    if (!character.activeWildShapeFormId) return;
    if (character.turnActionUsage?.bonusAction === true) {
      setSpellCastNotice("Már felhasználtad a bónuszakciódat ebben a körben.");
      return;
    }
    setCharacter((current) => ({
      ...current,
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
      turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
    }));
    setSpellCastNotice("Visszatértél a normál alakodba. Az ideiglenes ÉP megmarad, amíg el nem fogy vagy új ideiglenes ÉP-t nem kapsz.");
  }

  function clearMonkPrompts() {
    setInitiativeFocus(null);
    setElementHit(null);setStrideName("");setStrideId("");
    setMonkStunningPendingSave(false);setMonkStunningHitConfirmed(false);sourceStrike(null);
    setMonkDeflectCanRedirect(false);setMonkDeflectRedirectRoll(null);setMonkDeflectRemainingDamage(null);
    setMonkShadowImprovedStep(false);enhanceMercy(false);
    setMonkMercyPoison(false);setMonkMercyCure("");
    setHandHit(null);setHandTarget("");setPalmPlane(false);
    setMercyHit(undefined);setMonkMercyHarmHitConfirmed(false);setMonkMercyDeathConfirmed(false);
  }

  function takeRest(rest: "short" | "long") {
    if((mageTier||diviner(character))&&pendingRolls>0)return;
    const recoverMage=rest==="short"&&restoreSorcery(character)!==character&&window.confirm("Mágikus megújulás · Visszanyersz "+Math.min(character.sorcerySpent??0,Math.floor(mageTier/2))+" pontot? Hosszú pihenőnként egyszer használható.");
    planMeta([]);noteMage("");
    if ((hasWarMagic || monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0) && pendingRolls > 0) return;
    clearMonkPrompts();




    setWarMagicSourceChoice("normal");
    setPsiStrikeOpportunity(null);
    setPsiThrustPending(false);
    setPsiNotice("");
    setBattleMasterAcBonuses({ bait: 0, evasive: 0 });
    setSupportNotice("");
    setSupportConfirmed(false);
    setOpeningManeuverDrafts({});
    setHitManeuverConfirmations({});
    setRendReady(false);setPendingAttackContexts({});
    setBattleMasterAttackOutcome({});
    setPrecisionRolls({});
    setPendingCritical({});
    {setPactHit(null);setSmiteHit(null);}
    setLastResourceUse(null);
    const count=rest==="long"?portentCount(character):0;
    const predictions=count?secureRandomValues([{qty:count,sides:20}])[0]:[];
    if(count)logWild({label:"Jóslat · "+predictions.join(" · "),formula:count+"d20",dice:[{qty:count,sides:20,values:predictions}],modifier:0,total:predictions.reduce((a,b)=>a+b,0),kind:"check",mode:"normal",critical:false,time:Date.now()});
    setCharacter((current) => ({
      ...applyRest(recoverMage?restoreSorcery(current):current, deriveSheet(current, loadedContent), rest,predictions),
      ...(rest === "short" ? {
        druidNaturalRecoveryAvailable:
          current.subclasses?.druid === "circle-of-the-land" &&
          (current.classLevels.find((item) => item.classId === "druid")?.level ?? 0) >= 6 &&
          current.druidNaturalRecoveryUsedSinceLongRest !== true,
        druidNaturalRecoveryLevelsRecovered: current.druidNaturalRecoveryUsedSinceLongRest === true
          ? current.druidNaturalRecoveryLevelsRecovered ?? 0
          : 0,
      } : {}),
      ...(rest === "long" ? {
        monkMercyUltimateUsedSinceLongRest: false,
        druidNaturalRecoveryAvailable: false,
        druidNaturalRecoveryUsedSinceLongRest: false,
        druidNaturalRecoveryLevelsRecovered: 0,
        druidNaturalRecoveryFreeCastUsedSinceLongRest: false,
        druidNatureSanctuaryActive: false,
        druidNatureSanctuaryRemainingSeconds: 0,
        druidNatureSanctuaryLocation: undefined,
        druidWrathOfSeaActive: false,
        druidWrathOfSeaRemainingSeconds: 0,
        druidStarryFormActive: false,
        druidStarryFormRemainingSeconds: 0,
        druidCosmicOmenResult: undefined,
        druidCosmicOmenUses: 0,
        ...wildShapeAfterLongRest(current.activeWildShapeFormId, current.wildShapeRemainingSeconds),
        druidSpellPreparationAvailable: true,
        druidWildShapeFormChangedSinceLongRest: false,
        druidWildShapeFormReplacementAvailable: true,
        druidWildCompanionActive: false,
        druidWildResurgenceUsedThisTurn: false,
        druidWildResurgenceUsedSinceLongRest: false,
        druidPrimalStrikeUsedThisTurn: false,
        druidArchdruidNatureMagicianUsedSinceLongRest: false,
        druidMoonlightStepUses: undefined,
        druidMoonlightStepAdvantageUntilTurnEnd: false,
        druidLunarFormUsedThisTurn: false,
        ...(current.subclasses?.druid === "circle-of-the-land" ? { druidLandChoiceAvailable: true } : {}),
      } : {}),
      // A rest lasts longer than Rage's 10-minute maximum duration.
      barbarianRageActive: false,
      barbarianRageExtensionDue: false,
      fighterActionSurgeUsedThisTurn: false, fighterEldritchKnightArcaneChargeUsedThisTurn: false, fighterEldritchKnightAttackActions: {},
      fighterBattleMasterRelentlessUsedThisTurn: false,
      barbarianRageExtendedThisTurn: false,
      barbarianWorldTreeFreeTeleportAvailable: false,
      barbarianWorldTreeTeleportUsedThisTurn: false,
      barbarianWorldTreeTravel150UsedThisRage: false,
      barbarianRecklessAttackActive: false,
      barbarianFirstAttackRollMadeThisTurn: false,
      guildStrike:undefined,guildShield:false,turnActionUsage: { action: false, bonusAction: false, reaction: false },
      // A rest ends combat-time Rage effects and clears per-turn/reaction trackers.
      barbarianFrenzyUsedThisTurn: false,
      barbarianDivineFuryUsedThisTurn: false,
      barbarianBrutalStrikeUsedThisTurn: false,
      barbarianWorldTreeLifeGivingForceUsedThisTurn: false,
      barbarianWorldTreeBranchesReactionUsed: false,
      barbarianZealotRescueReactionUsedThisRound: false,
      barbarianBerserkerRetaliationUsedThisRound: false,
      barbarianWildHeartWolfTargetNearby: false,
      barbarianWildHeartEagleBonusActionUsedThisTurn: false,
      barbarianWildHeartLionAuraApplied: false,
      barbarianWildHeartRamTargetEligible: false,
      barbarianWildHeartRamProneApplied: false,
      barbarianInstinctivePounceAvailable: false,
      barbarianWorldTreeVitalitySurgeAvailable: false,
      barbarianZealotRageOfTheGodsActive: false,
      barbarianZealotRageOfTheGodsRoundsElapsed: 0,
      barbarianRelentlessRageDc: 10,
      ...(rest === "long" ? {
        barbarianWildHeartAspectLockedUntilLongRest: false,
        barbarianZealotHealingDiceSpent: 0,
        barbarianPersistentRageUsedSinceLongRest: false,
        barbarianPersistentRageRestorationAvailable: false,
        barbarianWeaponMasteryChangedSinceLongRest: false,
        fighterWeaponMasteryChangedSinceLongRest: false,
        barbarianZealotZealousPresenceUsedSinceLongRest: false,
        barbarianZealotRageOfTheGodsActive: false,
        barbarianZealotRageOfTheGodsUsedSinceLongRest: false,
      } : {}),
    }));
  }

  function toggleCondition(condition: ConditionId) {
    setCharacter((current) => {
      if(((condition==="charmed"&&charmWard)||(condition==="frightened" && derived.paladinAura.courage)) && !current.conditions.includes(condition))return current;
      const druidLevel = current.classLevels.find((item) => item.classId === "druid")?.level ?? 0;
      if (condition === "poisoned" && (venomLevel(current)>=10||druidNatureWardPoisonedImmunity(druidLevel, current.subclasses?.druid))) return purgePoison(current);
      const barbarianLevel = current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
      if (isMindlessRageImmuneCondition(
        barbarianLevel,
        current.subclasses?.barbarian === "path-of-the-berserker",
        current.barbarianRageActive === true,
        condition,
      )) return current;
      const nextConditions = current.conditions.includes(condition)
        ? current.conditions.filter((item) => item !== condition)
        : [...current.conditions, condition];
      const sanctuaryEnds = nextConditions.some(endsDruidNatureSanctuaryOnCondition);
      return {
        ...current,
        conditions: nextConditions,
        ...(hasIncapacitatingCondition(nextConditions) ? { psiWarriorBulwarkRounds: 0, psiWarriorBulwarkSelf: false, psiWarriorBulwarkTargets: [], psiWarriorLeapActive: false, ...(current.concentrationSpell?.spellId === "telekinesis" && current.subclasses?.fighter === "psi-warrior" ? { concentrationSpell: undefined } : {}) } : {}),
        ...(sanctuaryEnds ? { druidNatureSanctuaryActive: false, druidNatureSanctuaryRemainingSeconds: 0 } : {}),
        ...(nextConditions.some(endsDruidNatureSanctuaryOnCondition)
          ? {
              activeWildShapeFormId: undefined,
              wildShapeRemainingSeconds: undefined,
              druidNatureSanctuaryActive: false,
              druidNatureSanctuaryRemainingSeconds: 0,
              druidNatureSanctuaryLocation: undefined,
              druidWrathOfSeaActive: false,
              druidWrathOfSeaRemainingSeconds: 0,
              druidStarryFormActive: false,
              druidStarryFormRemainingSeconds: 0,
            }
          : {}),
      };
    });
  }

  function startCharacterTurn() {
    if ((hasWarMagic||craftTier(character)>0||captainTier(character)>0||character.classLevels.some(x=>x.classId==="alchemist")||wizardLevel>0||warlockLevel(character)>0||mageTier>0||monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0) && pendingRolls > 0) return;
    {setPactHit(null);setSmiteHit(null);}



    if (character.fighterChampionTurnStarted === true) {
      setSpellCastNotice("Ezt a körkezdetet már rögzítetted. Előbb zárd le az előző körödet.");
      return;
    }
    setArchPending(null);
    if(wildLevel(character)){
      setCharacter(prev=>({...prev,...tickWild(prev,derived.hitPoints.max)}));
      if(character.wildRepeat)triggerWild(true);
    }
    setElementHit(null);setStrideName("");setStrideId("");
    setHandHit(null);setHandTarget("");setPalmPlane(false);
    setWarMagicSourceChoice("normal");
    setMonkSlowFallRemainingDamage(null);
    setMonkEvasionRemainingDamage(null);
    setMercyHit(undefined);
    setMonkMercyHarmHitConfirmed(false);
    setMonkStunningHitConfirmed(false);
    sourceStrike(null);nameStun("");lockVictim("");
    setMonkDeflectCanRedirect(false);setMonkDeflectRedirectRoll(null);setMonkDeflectRemainingDamage(null);
    setMonkRedirectTargetVisible(false);setMonkRedirectTargetTotalCover(false);
    if(monkUncannyMetabolismOffered){setCharacter(prev=>recoverPerfectFocus(prev,monkLevel,initiativeFocus ?? undefined));setInitiativeFocus(null);}
    setMonkShadowImprovedStep(false);
    setMonkStunningPendingSave(false);
    setPsiStrikeOpportunity(null);
    setPsiThrustPending(false);
    setBattleMasterAcBonuses({ bait: 0, evasive: 0 });
    setSupportNotice("");
    setSupportConfirmed(false);
    const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
    const isChampion = character.subclasses?.fighter === "champion";
    const rallyHealing = championHeroicRallyHealing(
      character.hp.current,
      character.hp.max,
      derived.abilities.con.modifier,
      fighterLevel,
      character.subclasses?.fighter,
    );
    const gainsInspiration = isChampion && fighterLevel >= 10 && character.combatActive === true && character.heroicInspiration !== true;
    setCharacter((current) => ({
      ...tickMutation(current),...startDagger(current),...holyStart(current),...pirateTurn(current,true),craftFlight:false,integratedUsed:false,wallRounds:tickWall(current),lionTarget:undefined,lionHit:undefined,lionGuard:undefined,lionRefund:false,dragonBanner:tickDragon(current),miracleSerum:false,bombTurn:undefined,timedBombs:startTimers(current),eagleEyeUsed:false,captainLeader:false,captainBlitz:false,captainStrike:false,xeno:advanceXeno(current),ranch:advanceRanch(current,6),
      realObjects:tickReality(current),paladinGuard:undefined,paladinLightSources:[],paladinLightUsed:false,fighterChampionTurnStarted: true,portentUsed:false,archVeil:false,
        paladinSenseRounds:tickDivineSense(current),...tickDevotion(current),...tickGlory(current),...tickVengeance(current),...resetRogue,...mageTurn,soulSecond:false,...resetShots(current),...beastTick(current),...beginGloom(current),...clearHunter,feyHits:[],rangerVeil:Math.max(0,(current.rangerVeil??0)-1),...tickElder(current,derived.hitPoints.max),
      hurlTurn:false,radiantUsed:false,pactUsed:[],ordinaryWeaponUsed:false,monkAttacksUsed:0,monkOtherAction:false,
      fighterEldritchStrikeTargets: (current.fighterEldritchStrikeTargets ?? []).map(mark => ({ ...mark, turnStartsRemaining: mark.turnStartsRemaining - 1 })).filter(mark => mark.turnStartsRemaining > 0),
      psiWarriorStrikeUsedThisTurn: false,
      monkStunningStrikeUsedThisTurn: false,
      monkMercyHandOfHarmUsedThisTurn: false,
      monkSelfRestorationUsedThisTurn: false,
      monkMercyFlurryHealingAvailable: false,
      monkFlurryRemaining: 0, monkMercyFlurryHealingRemaining: 0,
      monkMercyFlurryHarmWindowActive: false,
      monkShadowStepMeleeAdvantage: false, monkShadowStrikePending:false,
      monkShadowDarknessMoveAvailable: current.concentrationSpell?.spellId === "darkness" && current.monkShadowDarknessActive === true && !!current.monkShadowDarknessMapMarkerId,
      monkCloakRounds:hasIncapacitatingCondition(current.conditions)?0:Math.max(0,(current.monkCloakRounds??0)-1),
      monkFleetClosed:false,monkStrideTargets:undefined,monkEpitomeUsed:false,monkElementRounds:hasIncapacitatingCondition(current.conditions)?0:Math.max(0,(current.monkElementRounds??0)-1),
      monkSuperiorDefenseRounds: hasIncapacitatingCondition(current.conditions) ? 0 : Math.max(0, (current.monkSuperiorDefenseRounds ?? 0) - 1),
      psiWarriorGuardedMindAvailable: isPsiWarrior && fighterLevel >= 10 && current.conditions.some(condition => condition === "charmed" || condition === "frightened"),
      psiWarriorLeapActive: false,
      psiWarriorBulwarkRounds: Math.max(0, (current.psiWarriorBulwarkRounds ?? 0) - 1),
      ...(current.subclasses?.fighter === "psi-warrior" && current.concentrationSpell?.spellId === "telekinesis" ? { concentrationSpell: (current.concentrationSpell.remainingSeconds ?? 600) > 6 ? { ...current.concentrationSpell, remainingSeconds: (current.concentrationSpell.remainingSeconds ?? 600) - 6 } : undefined } : {}),
      homunculus:tickPet(current,6,true),
      bladeUsed:false,plate:current.plate?{...current.plate,guard:0,slam:false,challenge:false}:undefined,guildStrike:undefined,guildShield:false,turnActionUsage: { action: false, bonusAction: false, reaction: false },
      fighterActionSurgeUsedThisTurn: false, fighterEldritchKnightArcaneChargeUsedThisTurn: false, fighterEldritchKnightAttackActions: {},
      fighterBattleMasterRelentlessUsedThisTurn: false,
      ...(rallyHealing>0?{hp:{...current.hp,current:Math.min(derived.hitPoints.max,current.hp.current+rallyHealing)}}:{}),
      ...(gainsInspiration ? { heroicInspiration: true } : {}),
    }));
    const notices = [];
    if (rallyHealing > 0) notices.push(`Hősies talpra állás: ${rallyHealing} ÉP visszanyerve.`);
    if (gainsInspiration) notices.push("Hősies harcos: Hősi ihletet kaptál.");
    setSpellCastNotice(notices.length > 0 ? notices.join(" ") : "A köröd elkezdődött; az akciójelölők visszaálltak.");
  }

  function endCharacterTurn() {
    setArchPending(null);
    if ((hasWarMagic||craftTier(character)>0||captainTier(character)>0||character.classLevels.some(x=>x.classId==="alchemist")||wizardLevel>0||warlockLevel(character)>0||mageTier>0||monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0) && pendingRolls > 0) return;
    {setPactHit(null);setSmiteHit(null);}
    setWarMagicSourceChoice("normal");
    if (character.fighterChampionTurnStarted !== true) return;
    setPendingSpellDamage(p=>p?.maximized?{...p,maximized:false}:p);
    setSteelWindStrike(p=>p?.maximized?{...p,maximized:false}:p);
    setCharacter((current) => ({ ...current,...endDagger(current),craftFlight:false,...pirateTurn(current,false),lionHit:undefined,dragonBanner:endDragon(current),portentUsed:false,...thiefEnd(current),...tickBond(current),...endGazeTurn(current),
      ...(current.concentrationSpell?.thrallHit?{concentrationSpell:{...current.concentrationSpell,thrallHit:false}}:{}),...tickAberrant(current,1),wildChecked:false,wildExtra:false,wingRounds:Math.max(0,(current.wingRounds??0)-1),orderRounds:Math.max(0,(current.orderRounds??0)-1),innateRounds:Math.max(0,(current.innateRounds??0)-1),...resetRogue,...mageTurn,soulSecond:false,...resetShots(current),...clearHunter,gloomOrigin:undefined,gloomLeap:false,gloomUsed:false,gloomExtra:undefined,feyHits:[],rangerVeil:current.rangerVeil===1?0:current.rangerVeil,paladinLightSources:[], monkFleetClosed:false,monkStrideTargets:undefined,monkEpitomeUsed:false, monkShadowStrikePending:false, monkShadowDarknessMoveAvailable:false, hurlTurn:false,radiantUsed:false,pactUsed:[],ordinaryWeaponUsed:false,monkAttacksUsed:0,monkOtherAction:false,monkStunningStrikeUsedThisTurn:false, monkShadowStepMeleeAdvantage: false, fighterChampionTurnStarted: false, psiWarriorLeapActive: false, psiWarriorGuardedMindAvailable: false, monkMercyFlurryHealingAvailable: false, monkFlurryRemaining: 0, monkMercyFlurryHealingRemaining: 0, monkMercyFlurryHarmWindowActive: false }));
    sourceStrike(null);setMonkStunningHitConfirmed(false);
    setElementHit(null);setStrideName("");setStrideId("");
    setHandHit(null);setHandTarget("");setPalmPlane(false);
    setMercyHit(undefined);
    setMonkMercyHarmHitConfirmed(false);
    setPsiStrikeOpportunity(null);
    setPsiThrustPending(false);
    setSpellCastNotice("A kör lezárva. A következő kör kezdetét most már rögzítheted.");
  }

  async function rollDeathSavingThrow() {
    if (character.hp.current > 0 || deathSaves.successes >= 3 || deathSaves.failures >= 3) return;
    const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
    const isChampionSurvivor = character.subclasses?.fighter === "champion" && fighterLevel >= 18;
    const result = await performRoll(
      "1d20",
      "Halálmentő",
      "save",
      false,
      "death-save",
      isChampionSurvivor ? "advantage" : "normal",
    );
    if (!result || result.natural === undefined) return;
    const countsAsTwenty = result.natural === 20 || (isChampionSurvivor && result.natural >= 18);
    if (countsAsTwenty) {
      setCharacter((current) => ({
        ...current,
        hp: { ...current.hp, current: Math.min(current.hp.max, current.hp.current + 1) },
        resources: {
          ...current.resources,
          deathSaves: { successes: 0, failures: 0 },
        },
      }));
      setSpellCastNotice(
        isChampionSurvivor && result.natural < 20
          ? "Túlélő: a halálmentő 20-as eredménynek számít. 1 ÉP-t visszanyertél."
          : "Természetes 20-as halálmentő: 1 ÉP-t visszanyertél.",
      );
      return;
    }
    if (result.natural === 1) {
      updateDeathSave("failures", Math.min(3, deathSaves.failures + 2));
      return;
    }
    if (result.total >= 10) {
      updateDeathSave("successes", deathSaves.successes + 1);
      return;
    }
    updateDeathSave("failures", deathSaves.failures + 1);
  }

  function updateDeathSave(type: "successes" | "failures", value: number) {
    setCharacter((current) => {
      const deathSaves = current.resources?.deathSaves ?? { successes: 0, failures: 0 };
      const nextFailures = type === "failures" ? Math.min(3, Math.max(0, value)) : deathSaves.failures;
      return {
        ...current,
        resources: {
          ...current.resources,
          deathSaves: {
            ...deathSaves,
            [type]: type === "failures" ? nextFailures : Math.min(3, Math.max(0, value)),
          },
        },
        ...(endsDruidNatureSanctuaryOnDeath(nextFailures)
          ? {
              activeWildShapeFormId: undefined,
              wildShapeRemainingSeconds: undefined,
              druidNatureSanctuaryActive: false,
              druidNatureSanctuaryRemainingSeconds: 0,
              druidNatureSanctuaryLocation: undefined,
              druidWrathOfSeaActive: false,
              druidWrathOfSeaRemainingSeconds: 0,
              druidStarryFormActive: false,
              druidStarryFormRemainingSeconds: 0,
            }
          : {}),
      };
    });
  }

  function featureResource(entry: DerivedFeature) {
    const usesId = `${entry.ownerId}.${entry.feature.id}`;
    return (
      derived.resources.find((resource) => resource.id === usesId) ??
      entry.feature.effects
        .filter((effect) => effect.type === "grantResource")
        .map((effect) => derived.resources.find((resource) => resource.id === effect.id))
        .find((resource) => resource !== undefined)
    );
  }

  function spendFeatureResource(resource: NonNullable<ReturnType<typeof featureResource>>) {
    setLastResourceUse({ id: resource.id, name: resource.name, max: resource.max });
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentValue = featureUses[resource.id] ?? resource.max;
      if (currentValue <= 0) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: { ...featureUses, [resource.id]: currentValue - 1 },
        },
      };
    });
  }

  function undoLastResourceUse() {
    if (!lastResourceUse) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const currentValue = featureUses[lastResourceUse.id] ?? lastResourceUse.max;
      if (currentValue >= lastResourceUse.max) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: {
            ...featureUses,
            [lastResourceUse.id]: Math.min(lastResourceUse.max, currentValue + 1),
          },
        },
      };
    });
    setLastResourceUse(null);
  }

  function restoreMantleOfMajestyWithSlot(slot: DerivedSpellSlot) {
    const resource = derived.resources.find((item) => item.id === "bard.mantle-of-majesty");
    const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
    if (!resource || bardLevel < 6 || slot.level < 5 || slot.current <= 0 || resource.current >= resource.max) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentUses = featureUses[resource.id] ?? resource.max;
      const currentSlot = spellSlots[slot.id] ?? slot.max;
      if (currentUses >= resource.max || currentSlot <= 0) return current;
      return { ...current, resources: { ...current.resources,
        featureUses: { ...featureUses, [resource.id]: currentUses + 1 },
        spellSlots: { ...spellSlots, [slot.id]: currentSlot - 1 },
      } };
    });
  }

  function spendSpellSlot(slot: DerivedSpellSlot) {
    setCharacter((current) => {
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentValue = spellSlots[slot.id] ?? slot.max;
      if (currentValue <= 0) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          spellSlots: { ...spellSlots, [slot.id]: currentValue - 1 },
        },
      };
    });
  }

  function restoreBardicInspirationWithSlot(slot: DerivedSpellSlot) {
    const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
    const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
    if (!inspiration || bardLevel < 5 || inspiration.current >= inspiration.max || slot.current <= 0) return;
    setCharacter((current) => {
      const featureUses = current.resources?.featureUses ?? {};
      const spellSlots = current.resources?.spellSlots ?? {};
      const currentInspiration = featureUses[inspiration.id] ?? inspiration.max;
      const currentSlot = spellSlots[slot.id] ?? slot.max;
      if (currentInspiration >= inspiration.max || currentSlot <= 0) return current;
      return {
        ...current,
        resources: {
          ...current.resources,
          featureUses: { ...featureUses, [inspiration.id]: currentInspiration + 1 },
          spellSlots: { ...spellSlots, [slot.id]: currentSlot - 1 },
        },
      };
    });
  }

  function reserveResource(id: string): boolean {
    if (reservedResources.current.has(id)) return false;
    reservedResources.current.add(id);
    return true;
  }

  function releaseResource(id: string) {
    reservedResources.current.delete(id);
  }

  async function executeRollEffect(
    effect: Extract<FeatureEffect, { type: "roll" }>,
    prefix: string,
    context = formulaContext,
  ) {
    const dc = effect.saveDC ? Math.floor(evaluateFormula(effect.saveDC, context)) : undefined;
    const label = `${prefix}${effect.label}${dc === undefined ? "" : ` · Mentő DC ${dc}`}`;
    if (effect.attackBonus) {
      const bonus = Math.floor(evaluateFormula(effect.attackBonus, context));
      const attack = await performRoll(
        `1d20${signed(bonus)}`,
        `${label} · Támadás`,
        "attack",
        false,
        "attack",
      );
      if (effect.damageType) {
        await performRoll(
          resolveFormula(effect.formula, context),
          `${label} · Sebzés${effect.damageType ? ` (${effect.damageType})` : ""}`,
          "damage",
          attack?.natural === 20,
        );
      }
      return;
    }
    await performRoll(
      resolveFormula(effect.formula, context),
      label,
      effect.damageType ? "damage" : "check",
      false,
      dc === undefined ? "ability-check" : "save",
    );
  }

  function openPreserveLife() {
    setPreserveLifeTargets([{
      id: 1,
      name: "",
      currentHp: "",
      maxHp: "",
      healing: "",
      isSelf: false,
    }]);
    setPreserveLifeError("");
    setPreserveLifeMessage("");
    setPreserveLifeOpen(true);
  }

  function addPreserveLifeTarget() {
    setPreserveLifeTargets((current) => [
      ...current,
      {
        id: Math.max(0, ...current.map((target) => target.id)) + 1,
        name: "",
        currentHp: "",
        maxHp: "",
        healing: "",
        isSelf: false,
      },
    ]);
  }

  function updatePreserveLifeTarget(id: number, patch: Partial<PreserveLifeTargetDraft>) {
    setPreserveLifeTargets((current) =>
      current.map((target) => {
        if (target.id === id) return { ...target, ...patch };
        return patch.isSelf ? { ...target, isSelf: false } : target;      }),
    );
  }

  function applyPreserveLife() {
    const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0;
    const pool = preserveLifeHealingPool(clericLevel);
    const channelEntry = derived.features.find(
      (feature) => feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "channel-divinity",
    );
    const resource = channelEntry ? featureResource(channelEntry) : undefined;
    if (clericLevel < 3 || character.subclasses?.cleric !== "life-domain" || !resource || resource.current <= 0) {
      setPreserveLifeError("Az Élet megőrzése most nem használható: nincs elérhető Isteni Energia töltet.");
      return;
    }
    if (!preserveLifeTargets.length) {
      setPreserveLifeError("Adj hozzá legalább egy célpontot.");
      return;
    }
    const allocations = preserveLifeTargets.map((target) => {
      const currentHp = target.isSelf ? derived.hitPoints.current : Number(target.currentHp);
      const maxHp = target.isSelf ? derived.hitPoints.max : Number(target.maxHp);
      const healing = Number(target.healing);
      return { ...target, currentHp, maxHp, healing, limit: preserveLifeTargetLimit(currentHp, maxHp) };
    });
    for (const target of allocations) {
      if (!target.name.trim()) {
        setPreserveLifeError("Minden célpontnak adj meg nevet.");
        return;
      }
      if (!Number.isInteger(target.currentHp) || !Number.isInteger(target.maxHp) || target.maxHp <= 0 || target.currentHp < 0 || target.currentHp > target.maxHp) {
        setPreserveLifeError(`Érvénytelen ÉP-adat ennél a célpontnál: ${target.name}.`);
        return;
      }
      if (target.currentHp > target.maxHp / 2) {
        setPreserveLifeError(`${target.name} nem Vérző állapotú; csak legfeljebb fél életerőn lévő célpont választható.`);
        return;
      }
      if (!Number.isInteger(target.healing) || target.healing <= 0 || target.healing > target.limit) {
        setPreserveLifeError(`${target.name} legfeljebb ${target.limit} ÉP-t kaphat ezzel a képességgel.`);
        return;
      }
    }
    const total = allocations.reduce((sum, target) => sum + target.healing, 0);
    if (total > pool) {
      setPreserveLifeError(`Az elosztott ${total} ÉP meghaladja a rendelkezésre álló ${pool} ÉP-t.`);
      return;
    }
    if (allocations.filter((target) => target.isSelf).length > 1) {
      setPreserveLifeError("A saját karakter csak egyszer szerepelhet a célpontok között.");
      return;
    }
    if (!reserveResource(resource.id)) {
      setPreserveLifeError("Az Isteni Energia töltet használata már folyamatban van.");
      return;
    }
    try {
      spendFeatureResource(resource);
      const selfHealing = allocations.find((target) => target.isSelf)?.healing ?? 0;
      if (selfHealing > 0) {
        setCharacter((current) => ({
          ...current,
          hp: { ...current.hp, current: Math.min(current.hp.max, current.hp.current + selfHealing) },
        }));
      }
      setPreserveLifeMessage(
        `Élet megőrzése: ${allocations.map((target) => `${target.name}: +${target.healing} ÉP`).join(", ")} · összesen ${total}/${pool} ÉP. A többi karakter ÉP-jét a saját karakterlapján kell frissíteni.`,
      );
      setPreserveLifeError("");
      setPreserveLifeOpen(false);
    } finally {
      releaseResource(resource.id);
    }
  }

  async function activateDivineSpark(mode: "heal" | "damage") {
    if (!rollReady) return;
    const entry = derived.features.find((feature) =>
      feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "channel-divinity",
    );
    if (!entry) return;
    const resource = featureResource(entry);
    if (!resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("Nincs felhasználható Isteni Energia.");
      return;
    }
    if (!divineSparkTarget.trim()) {
      releaseResource(resource.id);
      setRollError("Add meg a célpont nevét.");
      return;
    }
    spendFeatureResource(resource);
    try {
      const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1;
      let formula = divineSparkDiceAtLevel(clericLevel) + signed(derived.abilities.wis.modifier);
      if (mode === "heal") {
        if (character.subclasses?.cleric === "life-domain" && clericLevel >= 17) {
          formula = maximizeHealingFormula(formula);
        }
        await performRoll(formula, "Isteni Szikra · Gyógyítás" + (divineSparkTarget.trim() ? " · " + divineSparkTarget.trim() : ""), "check");
      } else {
        const saveDc = spellSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier);
        await performRoll(formula, "Isteni Szikra · " + divineSparkTarget.trim() + " · " + divineSparkDamageType + " sebzés · CON mentő DC " + saveDc + " (siker esetén fele)", "damage");
      }
      setDivineSparkOpen(false);
      setDivineSparkTarget("");
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }
  async function activateRadianceOfTheDawn() {
    if (!rollReady) return;
    const channelDivinityEntry = derived.features.find((feature) =>
      feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "channel-divinity",
    );
    const resource = channelDivinityEntry ? featureResource(channelDivinityEntry) : undefined;
    if (!resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("Nincs felhasználható Isteni Energia.");
      return;
    }
    try {
      const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1;
      const saveDc = spellSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier);
      const formula = radianceOfTheDawnDamageFormula(clericLevel);
      const result = await performRoll(formula, "Hajnal ragyogása · sugárzó sebzés", "damage");
      if (!result) return;
      spendFeatureResource(resource);
      setRadianceOfDawnMessage(
        "A 30 lábon belüli, általad választott ellenséges lények Állóképesség-mentőt dobnak DC " +
          saveDc +
          " ellen. Sikertelen mentés: " +
          result.total +
          " sugárzó sebzés; sikeres mentés: ennek fele (lefelé kerekítve). A területen lévő mágikus sötétség eloszlik. " +
          (coronaOfLightActive ? "A Fénykorona miatt a ragyogó fényben lévő ellenségek hátránnyal dobják ezt a mentőt. " : "") +
          "A célpontok és a mentődobások kezelését a mesélő végzi.",
      );
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }

  async function activateTurnUndead() {
    const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1;
    const applySearUndead = searUndeadEnabled && clericLevel >= 5;
    if (applySearUndead && !rollReady) return;
    const entry = derived.features.find((feature) =>
      feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "channel-divinity",
    );
    if (!entry) return;
    const resource = featureResource(entry);
    if (!resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("Nincs felhasználható Isteni Energia.");
      return;
    }
    try {
      spendFeatureResource(resource);
      const saveDc = spellSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier);
      const searFormula = searUndeadDamageFormula(derived.abilities.wis.modifier);
      const searRoll = applySearUndead
        ? await performRoll(searFormula, "Élőholtak felperzselése · minden sikertelen mentőre", "damage")
        : null;
      const searText = applySearUndead
        ? searRoll
          ? " Élőholtak felperzselése: minden sikertelen mentőt dobó élőholt " + searRoll.total + " sugárzó sebzést kap. Ez a sebzés nem szünteti meg az elűzés hatását."
          : " Élőholtak felperzselése sebzésképlete: " + searFormula + " sugárzó sebzés minden sikertelen mentőt dobó élőholtnak; a sebzés nem szünteti meg az elűzés hatását."
        : "";
      setTurnUndeadMessage(
        "A 30 lábon belüli, általad választott összes élőholt Bölcsesség-mentőt dob DC " + saveDc + " ellen. Sikertelen mentés: 1 percig Rémült és Cselekvőképtelen, és a köre alatt igyekszik minél messzebb kerülni tőled. A hatás korábban véget ér, ha sebzést szenved, te Cselekvőképtelenné válsz vagy meghalsz. A mentődobásokat a mesélő kezeli." + searText,
      );
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }
  function activateGuidedStrike(channelDivinityResource: NonNullable<typeof derived.resources[number]>) {
    const targetName = guidedStrikeTargetType === "self" ? character.name : guidedStrikeTargetName.trim();
    const latestAttack = rollLog[0];
    if (!latestAttack || latestAttack.kind !== "attack") {
      setRollError("Előbb végezz el egy támadódobást, majd csak elhibázott támadásnál használd az Irányított csapást.");
      return;
    }
    if (guidedStrikeTargetType === "ally" && !targetName) {
      setRollError("Add meg a szövetséges nevét.");
      return;
    }
    if (channelDivinityResource.current <= 0 || !reserveResource(channelDivinityResource.id)) return;
    try {
      spendFeatureResource(channelDivinityResource);
      const adjustedTotal = latestAttack.total + 10;
      setGuidedStrikeMessage(
        guidedStrikeTargetType === "self"
          ? `Az Irányított csapás felhasználva. A legutóbbi támadódobásod módosított eredménye: ${latestAttack.total} + 10 = ${adjustedTotal}. A mesélő ellenőrzi, hogy ez már találat-e.`
          : `Az Irányított csapást ${targetName} támadására használtad fel. Módosított eredmény: ${latestAttack.total} + 10 = ${adjustedTotal}. A használathoz a reakciódat is elköltötted; a mesélő ellenőrzi, hogy ez már találat-e.`,
      );
      setGuidedStrikeOpen(false);
      setRollError("");
    } finally {
      releaseResource(channelDivinityResource.id);
    }
  }

  function activateWarGodsBlessing(resource: NonNullable<typeof derived.resources[number]>) {
    if (resource.current <= 0 || !reserveResource(resource.id)) { setRollError("Nincs felhasználható Isteni Energia."); return; }
    const targetName = warGodsBlessingTargetType === "self" ? character.name : warGodsBlessingTargetName.trim();
    if (warGodsBlessingSpell === "shield-of-faith" && !targetName) { releaseResource(resource.id); setRollError("Add meg a szövetséges nevét."); return; }
    try {
      spendFeatureResource(resource);
      if (warGodsBlessingSpell === "shield-of-faith") {
        setCharacter(current => ({ ...current, warGodsBlessing: { ...current.warGodsBlessing, shieldOfFaith: { targetName, targetIsSelf: warGodsBlessingTargetType === "self", roundsRemaining: 10 } } }));
        setWarGodsBlessingMessage(warGodsBlessingTargetType === "self" ? "A Hit Pajzsa aktív rajtad: +2 Páncélosztály 10 körig. Nem igényel összpontosítást." : "A Hit Pajzsát " + targetName + " kapta: +2 Páncélosztály 10 körig. A hatást a célpont karakterlapján kell vezetni.");
      } else {
        const location = spiritualWeaponLocation.trim() || "a karakter közelében";
        setCharacter(current => ({ ...current, warGodsBlessing: { ...current.warGodsBlessing, spiritualWeapon: { location, roundsRemaining: 10 } } }));
        setWarGodsBlessingMessage("A Szellemfegyver megjelent " + location + ". 10 körig aktív, nem igényel összpontosítást.");
      }
      setWarGodsBlessingOpen(false); setRollError("");
    } finally { releaseResource(resource.id); }
  }

  function endWarGodsBlessingRound(spell: "shield-of-faith" | "spiritual-weapon") {
    setCharacter(current => {
      const state = current.warGodsBlessing ?? {};
      if (spell === "shield-of-faith") { const active = state.shieldOfFaith; if (!active) return current; const remaining = active.roundsRemaining - 1; return { ...current, warGodsBlessing: { ...state, shieldOfFaith: remaining > 0 ? { ...active, roundsRemaining: remaining } : undefined } }; }
      const active = state.spiritualWeapon; if (!active) return current; const remaining = active.roundsRemaining - 1; return { ...current, warGodsBlessing: { ...state, spiritualWeapon: remaining > 0 ? { ...active, roundsRemaining: remaining } : undefined } };
    });
  }

  function endWarGodsBlessing(spell: "shield-of-faith" | "spiritual-weapon") {
    setCharacter(current => { const next = { ...(current.warGodsBlessing ?? {}) }; if (spell === "shield-of-faith") delete next.shieldOfFaith; else delete next.spiritualWeapon; return { ...current, warGodsBlessing: next }; });
  }

  async function rollSpiritualWeaponAttack() {
    if (!rollReady) return; if (!spiritualWeaponTarget.trim()) { setRollError("Add meg a Szellemfegyver célpontját."); return; }
    const bonus = derived.proficiencyBonus + derived.abilities.wis.modifier;
    const result = await performRoll("1d20" + signed(bonus), "Szellemfegyver támadása · " + spiritualWeaponTarget.trim(), "attack");
    setSpiritualWeaponCritical(result?.natural === 20);
  }

  async function rollSpiritualWeaponDamage() {
    if (!rollReady) return; if (!spiritualWeaponTarget.trim()) { setRollError("Add meg a Szellemfegyver célpontját."); return; }
    const formula = "1d8" + signed(derived.abilities.wis.modifier);
    const result = await performRoll(formula, "Szellemfegyver sebzése · " + spiritualWeaponTarget.trim() + " · erő", "damage", spiritualWeaponCritical);
    if (result) setSpiritualWeaponCritical(false);
  }

  function activateInvokeDuplicity() {
    const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0;
    const entry = derived.features.find((feature) => feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "channel-divinity");
    const resource = entry ? featureResource(entry) : undefined;
    const location = invokeDuplicityLocationDraft.trim();
    if (clericLevel < 3 || !location || !resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError(!location ? "Add meg az illúzió helyét." : "Nincs felhasználható Isteni Energia.");
      return;
    }
    try {
      spendFeatureResource(resource);
      setCharacter((current) => ({ ...current, invokeDuplicityActive: true, invokeDuplicityLocation: location }));
      setInvokeDuplicityMessage("A Kettőzés megidézése aktív. Az illúzió 1 percig marad fenn; a mozgását és a varázslatok kiindulási pontját a játékasztalnál kövesd.");
      setInvokeDuplicityOpen(false);
      setRollError("");
    } finally { releaseResource(resource.id); }
  }
  function moveInvokeDuplicity() {
    const location = invokeDuplicityLocationDraft.trim();
    if (!location) { setRollError("Add meg az illúzió új helyét."); return; }
    setCharacter((current) => ({ ...current, invokeDuplicityLocation: location }));
    setInvokeDuplicityMessage("Az illúzió új helye rögzítve. Ez bónuszakciót használ; 6. szinttől az áthelyezéskor helyet is cserélhetsz vele.");
    setRollError("");
  }

  function activateTricksterBlessing() {
    const targetName = tricksterBlessingTargetType === "self" ? character.name : tricksterBlessingTargetName.trim();
    if (!targetName) {
      setRollError("Add meg a szövetséges nevét.");
      return;
    }
    setCharacter((current) => ({
      ...current,
      tricksterBlessingActive: tricksterBlessingTargetType === "self",
    }));
    setTricksterBlessingMessage(
      tricksterBlessingTargetType === "self"
        ? "A szemfényvesztő áldása aktív: előnyöd van az Ügyesség (Lopakodás) próbákra a következő hosszú pihenődig, vagy amíg újra nem használod ezt a képességet."
        : `A szemfényvesztő áldását ${targetName} kapta. A saját karakterlapján kell rögzíteni az előnyt az Ügyesség (Lopakodás) próbákra. Az áldás a következő hosszú pihenődig vagy a képesség újbóli használatáig tart.`,
    );
    setTricksterBlessingOpen(false);
    setRollError("");
  }

  async function activateWardingFlare(grantTempHp: boolean) {
    if (!rollReady) return;
    const entry = derived.features.find((feature) =>
      feature.ownerType === "subclass" && feature.ownerId === "light-domain" && feature.feature.id === "warding-flare",
    );
    const resource = entry ? featureResource(entry) : undefined;
    const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0;
    if (clericLevel < 6 || !resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("A Védelmező felvillanás jelenleg nem használható.");
      return;
    }
    const targetName = wardingFlareTargetType === "self" ? character.name : wardingFlareTargetName.trim();
    if (grantTempHp && !targetName) {
      releaseResource(resource.id);
      setRollError("Add meg a támadás célpontjának nevét.");
      return;
    }
    try {
      if (grantTempHp) {
        const formula = improvedWardingFlareTempHpFormula(derived.abilities.wis.modifier);
        const result = await performRoll(formula, "Továbbfejlesztett védelmező felvillanás · ideiglenes életerő", "check");
        if (!result) return;
        spendFeatureResource(resource);
        setPendingWardingFlareTempHp({
          amount: Math.max(0, result.total),
          targetName,
          isSelf: wardingFlareTargetType === "self",
        });
        setWardingFlareMessage("");
      } else {
        spendFeatureResource(resource);
        setPendingWardingFlareTempHp(null);
        setWardingFlareMessage("A Védelmező felvillanás használva. A mesélő hátrányt ad a kiváltó támadódobásra; ideiglenes életerőt most nem osztottál.");
      }
      setWardingFlareOpen(false);
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }

  function activateCoronaOfLight() {
    if (coronaOfLightActive) {
      setCoronaOfLightActive(false);
      setCoronaOfLightMessage("A Fénykoronát megszüntetted. Ez nem igényel akciót.");
      return;
    }
    const entry = derived.features.find((feature) =>
      feature.ownerType === "subclass" && feature.ownerId === "light-domain" && feature.feature.id === "corona-of-light",
    );
    const resource = entry ? featureResource(entry) : undefined;
    if (!resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("Nincs felhasználható Fénykorona-használatod.");
      return;
    }
    try {
      spendFeatureResource(resource);
      setCoronaOfLightActive(true);
      setCoronaOfLightMessage("A Fénykorona aktív: 1 percig 60 láb sugarú ragyogó fényt és további 30 láb félhomályt árasztasz. A ragyogó fényben lévő ellenségek hátránnyal dobják a mentőket a Hajnal ragyogása és a tűz- vagy sugárzósebzést okozó varázslataid ellen. Az időtartamot a játékasztalnál kövesd.");
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }

  function activateUnbreakableMajesty() {
    const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
    if (character.unbreakableMajestyActive) {
      setCharacter((current) => ({ ...current, unbreakableMajestyActive: false, unbreakableMajestyTriggeredThisTurn: false }));
      setSpellCastNotice("A Törhetetlen fenség hatását befejezted.");
      return;
    }
    const entry = derived.features.find((feature) => feature.ownerType === "subclass" && feature.ownerId === "college-of-glamour" && feature.feature.id === "unbreakable-majesty");
    const resource = entry ? featureResource(entry) : undefined;
    if (bardLevel < 14 || !resource || resource.current <= 0 || character.turnActionUsage?.bonusAction === true || hasIncapacitatingCondition(character.conditions) || !reserveResource(resource.id)) return;
    try {
      spendFeatureResource(resource);
      setCharacter((current) => ({
        ...current,
        unbreakableMajestyActive: true,
        unbreakableMajestyTriggeredThisTurn: false,
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
      }));
      setSpellCastNotice("A Törhetetlen fenség aktív 1 percig, vagy amíg Cselekvőképtelenné nem válsz. Körönként az első támadódobásos találatodnál a támadónak Karizma mentőt kell tennie a varázslatmentő DC-d ellen; sikertelenség esetén a támadás elhibáz. A körönkénti kiváltást az alábbi vezérlővel jelöld.");
    } finally {
      releaseResource(resource.id);
    }
  }

  function markUnbreakableMajestyTrigger() {
    const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
    if (!canTriggerUnbreakableMajesty(bardLevel, character.subclasses?.bard, character.unbreakableMajestyActive === true, character.unbreakableMajestyTriggeredThisTurn === true, hasIncapacitatingCondition(character.conditions))) return;
    const dc = spellSaveDC(derived.proficiencyBonus, derived.abilities.cha.modifier);
    setCharacter((current) => ({ ...current, unbreakableMajestyTriggeredThisTurn: true }));
    setSpellCastNotice(`Törhetetlen fenség: a támadónak Karizma mentőt kell tennie DC ${dc} ellen. Sikertelen mentés esetén az első találat elhibáz. A kör további részében a képesség már nem vált ki újra.`);
  }

  function resetUnbreakableMajestyTurn() {
    if (!character.unbreakableMajestyActive) return;
    setCharacter((current) => ({ ...current, unbreakableMajestyTriggeredThisTurn: false }));
    setSpellCastNotice("A Törhetetlen fenség körönkénti kiváltása újra elérhető.");
  }

  function applyWardingFlareTempHpToSelf() {
    if (!pendingWardingFlareTempHp?.isSelf) return;
    setCharacter((current) => ({
      ...current,
      hp: { ...current.hp, temp: Math.max(current.hp.temp, pendingWardingFlareTempHp.amount) },
    }));
    setWardingFlareMessage(
      pendingWardingFlareTempHp.amount > 0
        ? `A saját karaktered ideiglenes életereje ${Math.max(character.hp.temp, pendingWardingFlareTempHp.amount)} lett. Az ideiglenes életerő nem adódik össze.`
        : "A dobás nem adott pozitív ideiglenes életerőt.",
    );
    setPendingWardingFlareTempHp(null);
  }

  async function activateFeature(entry: DerivedFeature) {
    if(entry.feature.id==="innate-sorcery"){
      if(!pendingRolls&&!character.innateRounds&&character.hp.current>0&&!hasIncapacitatingCondition(character.conditions))setCharacter(awakenMage);
      return;
    }
    if (!rollReady || entry.feature.activation === "passive") return;
    if (entry.feature.id === "second-wind" && character.turnActionUsage?.bonusAction === true) return;
    if (entry.feature.id === "action-surge" && character.fighterActionSurgeUsedThisTurn === true) return;
    const resource = featureResource(entry);
    if (resource && (resource.current <= 0 || !reserveResource(resource.id))) return;
    if (resource) spendFeatureResource(resource);
    try {
      const rollEffects = entry.feature.effects.filter(
        (effect): effect is Extract<FeatureEffect, { type: "roll" }> => effect.type === "roll",
      );
      for (const effect of rollEffects) {
        await executeRollEffect(effect, `${entry.feature.name} · `);
      }
      if (entry.feature.id === "action-surge") {
        setCharacter((current) => ({ ...current, fighterActionSurgeUsedThisTurn: true }));
      }
      if (entry.feature.id === "second-wind") {
        setCharacter((current) => ({
          ...current,
          turnActionUsage: {
            ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }),
            bonusAction: true,
          },
        }));
        const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
        if (fighterLevel >= 5) {
          setSpellCastNotice("Taktikus helyezkedés: az Új lendület aktiválásakor a sebességed felével mozoghatsz anélkül, hogy lehetőség szerinti támadást váltanál ki. A mozgást külön vezesd a játékban.");
        }
      }
    } finally {
      if (resource) releaseResource(resource.id);
    }
  }

  const rangerPrayers=rangerBook(character);
  const rangerIds=new Set([...rangerPrayers.manual,...rangerPrayers.automatic]);
  if(rangerLevel>=2&&character.rangerStyle==="druidic-warrior"){
    for(const sp of contentSpells)if(sp.level===0&&isDruidSpell(sp)&&character.rangerCantrips?.includes(sp.id))rangerIds.add(sp.id);
  }
  const trickster = trickLevel(character);
  const trickMaxSlot = Math.max(0,...derived.spellSlots.map(s=>s.level));
  const trickDC = 8 + derived.proficiencyBonus + derived.abilities.int.modifier;
  const tricks = trickIds(character,contentSpells,trickMaxSlot);
  const mageIds=new Set([...dragonIds(character),...clockIds(character),...psionicIds(character),...mageBook(character,"cantrip").chosen,...mageBook(character,"prepared").chosen]);
  const pactIds=new Set([...oldSpells(character),...fiendSpells(character),...skySpells(character),...archSpells(character),...(character.pactPrepared??[]),...(warlockLevel(character)>=9?[contactId]:[]),...(character.pactTricks??[]),...(character.tomeTricks??[]),...(character.tomeRituals??[])]);
  const wizardChoices=wizardBook(character,contentSpells);
  const wizardIds=new Set([...wizardChoices.tricks,...wizardChoices.prepared,...wizardChoices.always]);
  const classSpellIds = new Set<string>([...wizardIds,...rangerIds,...tricks,...mageIds,...pactIds]);
  if(warlockLevel(character)>=9)classSpellIds.add(contactId);
  const prayerBook=paladinBook(character);
  const paladinIds=new Set([...prayerBook.manual,...prayerBook.automatic]);
  for(const id of paladinIds)classSpellIds.add(id);
  const guildIds=new Set(guildSpells(character,derived.spells).map(s=>s.id));
  const blessedIds=new Set(paladinStyleActive(character,"blessed-warrior")?
    derived.spells.filter(sp=>isClericCantrip(sp) && character.blessedCantrips?.includes(sp.id)).map(sp=>sp.id):[]);
  for(const id of guildIds)classSpellIds.add(id);
  for(const id of blessedIds)classSpellIds.add(id);
  if (clericLevel > 0) {
    for (const spell of clericSpellList) {
      if (canCastClericSpell(character, spell, clericAutomaticSpellIds)) classSpellIds.add(spell.id);
    }
  }
  if (druidLevel > 0) {
    const automatic = druidAutomaticSpellIds(druidLevel, character.subclasses?.druid, character.druidLandType);
    for (const spell of contentSpells) {
      if (canCastDruidSpell(character, spell, automatic)) classSpellIds.add(spell.id);
    }
  }
  if (bardLevel > 0) {
    for (const id of [...selectedBardCantrips(character, bardSpellList), ...preparedBardSpells(character, bardSpellList)]) classSpellIds.add(id);
  }
  if (isEldritchKnight) {
    for (const id of [...selectedEldritchKnightCantrips(character, contentSpells), ...manuallyPreparedEldritchKnightSpells(character, contentSpells)]) classSpellIds.add(id);
  }
  const wildRitualIds = new Set(hasWildHeartRitualSpells
    ? ["speak-with-animals", "beast-sense", ...(barbarianClassLevel >= 10 ? ["commune-with-nature"] : [])] : []);
  const ritualOnly = (spell: SpellRule) => (wildRitualIds.has(spell.id)||(wizardChoices.rituals.includes(spell.id)&&!derived.spells.some(s=>s.id===spell.id))) && !classSpellIds.has(spell.id);
  const knownIds = new Set([...classSpellIds,...wizardChoices.rituals, ...wildRitualIds, ...derived.spells
    .filter(spell => !hasWildHeartRitualSpells || spell.id !== "commune-with-nature" || barbarianClassLevel >= 10)
    .map(spell => spell.id)]);
  const readySpells = contentSpells.filter(spell => knownIds.has(spell.id)).map(spell=>silentPact(character,feySpell(character,spell,false),pactIds.has(spell.id)));
  const starMap = character.subclasses?.druid === "circle-of-the-stars"
    ? derived.features.find(entry => entry.ownerType === "subclass" && entry.ownerId === "circle-of-the-stars" && entry.feature.id === "star-map")
    : undefined;

  function availableSpellSlots(spell: SpellRule): DerivedSpellSlot[] {
    if (spell.level === 0) return [];
    return derived.spellSlots
      .filter((slot) => slot.level >= spell.level && slot.current > 0 && !reservedResources.current.has(slot.id))
      .sort((a, b) => a.level - b.level);
  }

  function availableSpellSlot(spell: SpellRule, preferredLevel?: number): DerivedSpellSlot | undefined {
    if (spell.level === 0) return undefined;
    const available = availableSpellSlots(spell);
    return (preferredLevel === undefined ? undefined : available.find((slot) => slot.level === preferredLevel))
      ?? lowestAvailableSlot(derived.spellSlots, spell.level, reservedResources.current);
  }

  async function castGreaterDivineIntervention() {
    if (!rollReady) return;
    const clericLevel = character.classLevels.find((entry) => entry.classId === "cleric")?.level ?? 0;
    const entry = derived.features.find(
      (feature) => feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "divine-intervention",
    );
    const resource = entry ? featureResource(entry) : undefined;
    if (clericLevel < 20 || !resource || resource.current <= 0 || !reserveResource(resource.id)) {
      setRollError("A Nagyobb isteni közbeavatkozás jelenleg nem használható.");
      return;
    }
    try {
      const result = await performRoll("2d4", "Nagyobb isteni közbeavatkozás · hosszú pihenők", "check");
      if (!result) return;
      spendFeatureResource(resource);
      setCharacter((current) => ({
        ...current,
        divineInterventionCooldown: result.total,
        resources: {
          ...current.resources,
          featureUses: {
            ...(current.resources?.featureUses ?? {}),
            [resource.id]: 0,
          },
        },
      }));
      setDivineInterventionOpen(false);
      setRollError("");
    } finally {
      releaseResource(resource.id);
    }
  }

  async function castMonkShadowDarkness() {
    const focus = derived.resources.find(resource => resource.id === "monk.monks-focus");
    const mode = monkShadowDarknessCastMode(
      monkLevel, character.subclasses?.monk === "warrior-of-shadow",
      focus?.current ?? 0, character.turnActionUsage?.action === true,
      hasIncapacitatingCondition(character.conditions),
      character.monkShadowDarknessActive === true, !!character.monkShadowDarknessMapMarkerId,
      !!obr && !!character.linkedToken && characterTokenSceneState === "ready",
    );
    if (!focus || !rollReady || monkShadowMapBusy || reservedResources.current.has(focus.id) || mode === "unavailable") {
      setRollError("A Sötétséghez 1 fókuszpont és egy szabad akció szükséges; aktív Sötétség mellett nem kezdhető újabb.");
      return;
    }
    if (!reserveResource(focus.id)) return;
    setMonkShadowMapBusy(true);
    try {
      // A linked token is optional. No token means rules-only casting with
      // concentration and Focus, without creating any shared map item.
      if (mode === "rules-only") {
        setCharacter(current => {
          const uses = current.resources?.featureUses ?? {};
          const remaining = uses[focus.id] ?? focus.max;
          if (remaining < 1 || current.turnActionUsage?.action ||
              current.monkShadowDarknessActive || !!current.monkShadowDarknessMapMarkerId ||
              hasIncapacitatingCondition(current.conditions)) return current;
          return {
            ...current,
            monkShadowDarknessActive: true,
            monkShadowDarknessMapMarkerId: undefined,
            monkShadowDarknessMapSceneId: undefined,
            monkShadowDarknessMoveAvailable: false,
            concentrationSpell: { spellId: "darkness", name: "Sötétség", duration: "Összpontosítás, legfeljebb 10 perc", remainingSeconds: 600 },
            resources: { ...current.resources, featureUses: { ...uses, [focus.id]: remaining - 1 } },
            turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true },
          };
        });
        setMonkShadowMapNotice("Sötétség elmondva token nélkül. A területet a mesélővel egyeztesd; nem készült térképes jelölő.");
        setSpellCastNotice("Sötétség · Árnyművészet: 1 fókuszpont, összpontosítás legfeljebb 10 percig. Token nélkül nincs automatikus térképes effekt.");
        return;
      }
      if (!obr || !character.linkedToken) return;
      const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
      setMonkShadowMapNotice("Kattints a térképre a Sötétség középpontjához.");
      setSpellCastNotice("Árnyművészet: kattints a térképre a Sötétség középpontjának kijelöléséhez.");
      const choice = await pickMapPoint(obr);
      const [sceneId, scale, dpi] = await Promise.all([getSceneIdentity(obr), obr.scene.grid.getScale(), obr.scene.grid.getDpi()]);
      if (choice.sceneId !== sceneId) throw new Error("A térkép megváltozott.");
      const distance = await readMapPointDistance(obr, source.id, choice.position);
      if (distance > 60) throw new Error("A Sötétség középpontja legfeljebb 60 lábra lehet.");
      const feetPerCell = /^(m|meter|meters|metre|metres)$/i.test(scale.parsed.unit) ? scale.parsed.multiplier * 3.280839895 : /^(ft|foot|feet)$/i.test(scale.parsed.unit) ? scale.parsed.multiplier : NaN;
      const diameter = monkShadowSphereDiameterPixels(15, dpi, feetPerCell);
      if (!diameter || !sceneId) throw new Error("A gömbhöz láb/méter alapú térképrács szükséges.");
      // Build a valid SDK shape with all required item fields.
      const sdk = await import("@owlbear-rodeo/sdk");
      const darknessVfx = resolveSpellEffectStyle("darkness", spellVisualEffectsEnabled);
      const marker = sdk.buildShape()
        .name("Árnyművészet · Sötétség (15 láb sugár)")
        .position({ x: choice.position.x - diameter/2, y: choice.position.y - diameter/2 })
        .width(diameter).height(diameter).shapeType("CIRCLE")
        .fillColor(darknessVfx.color).fillOpacity(darknessVfx.opacity)
        .strokeColor(darknessVfx.glowColor).strokeOpacity(0.95).strokeWidth(3)
        .metadata({ "hu.dnd5e-karakterlap/shadow-darkness-owner": character.linkedToken.characterId ?? character.linkedToken.id })
        .disableHit(true).build();
      await obr.scene.items.addItems([marker]);
      if (spellVisualEffectsEnabled && !spellVisualEffectsReduceMotion) {
        void createDarknessVfxRings(obr, { markerId: marker.id, sceneId, ownerId: character.linkedToken.characterId ?? character.linkedToken.id }).catch(error => console.warn("Sötétség díszítő effektje nem hozható létre.", error));
      }
      setCharacter(current => {
        const uses = current.resources?.featureUses ?? {};
        const remaining = uses[focus.id] ?? focus.max;
        if (remaining < 1 || current.turnActionUsage?.action || hasIncapacitatingCondition(current.conditions)) return current;
        return { ...current, monkShadowDarknessActive: true, monkShadowDarknessMapMarkerId: marker.id, monkShadowDarknessMapSceneId: sceneId, monkShadowDarknessMoveAvailable: false, concentrationSpell: { spellId: "darkness", name: "Sötétség", duration: "Összpontosítás, legfeljebb 10 perc", remainingSeconds: 600 }, resources: { ...current.resources, featureUses: { ...uses, [focus.id]: remaining - 1 } }, turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true } };
      });
      setMonkShadowMapNotice("Sötétség-gömb létrehozva a térképen (15 láb sugár).");
      setSpellCastNotice("Sötétség elmondva Árnyművészettel: 1 fókuszpont felhasználva, 15 láb sugarú terület, legfeljebb 10 perc összpontosítás.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "A Sötétség térképes létrehozása sikertelen.";
      setMonkShadowMapNotice(message);
      setRollError(message);
    } finally { setMonkShadowMapBusy(false); releaseResource(focus.id); }

  }

  async function castSpell(spell: SpellRule, viaDivineIntervention = false, asRitual = false, preferredSlotLevel?: number|{artisan:true;name:string;detail:string;store:boolean}|{dynamo:number}|"wizard-free"|"phantasm"|"study"|"study-slot", viaMantleOfMajesty = false, viaNaturalRecovery = false, warMagicAttackSource?: EldritchKnightAttackSource, warMagicMode?: "cantrip" | "improved",freeFey=false,quickHand=false,scroll=false,psionic=false,freeDragon=false,invocation="",familiar?:Familiar,archMode?:StepMode,holy=false,guildStrike=false) {
    if(guildStrike&&(!canStrike(character)||!isOneActionCastingTime(spell.castingTime)||spell.level!==0||!(guildIds.has(spell.id)||wizardIds.has(spell.id)||tricks.has(spell.id))))return;
    if(holy&&(holyTier(character)<3||!character.holyCantrips?.includes(spell.id)||spell.level!==0||!isClericSpell(spell)))return;
    if(archMode){
      if(spell.id!=="misty-step"||!stepAllowed(character,derived.abilities.cha.modifier,archMode)||!rollReady||pendingRolls>0||
        hasIncapacitatingCondition(character.conditions)||archMode==="woven"&&archPending!=="woven")return;
      if(archMode==="escape"||archMode==="paidEscape")spell={...spell,castingTime:"1 reakció"};
    }
    const archFree=!!archMode&&archMode!=="paidEscape";
    const freePhantasm=preferredSlotLevel==="phantasm";
    const artisan=typeof preferredSlotLevel==="object"&&"artisan" in preferredSlotLevel?preferredSlotLevel:undefined;
    if(artisan){
      const known=artisanSpell(character,spell.id);
      if(!known||!artisan.name.trim()||character.hp.current<=0||hasIncapacitatingCondition(character.conditions))return;
      spell=known;
    }
    const device=typeof preferredSlotLevel==="object"&&"dynamo" in preferredSlotLevel?preferredSlotLevel.dynamo:undefined;
    const deviceRank=device===undefined?undefined:castRank(character,device,spell.id);
    if(device!==undefined&&(deviceRank===undefined||character.hp.current<=0||hasIncapacitatingCondition(character.conditions)))return;
    if(device===-1)spell={...spell,components:{verbal:false,somatic:false,material:false,materialDescription:""}};
    const study=preferredSlotLevel==="study"||preferredSlotLevel==="study-slot";
    const studySlot=preferredSlotLevel==="study-slot";
    if(study&&(!canStudyCast(character,spell,studySlot)||character.hp.current<=0||hasIncapacitatingCondition(character.conditions)))return;
    const freeWizard=!!artisan||preferredSlotLevel==="wizard-free"||freePhantasm||study||device!==undefined;
    if(freePhantasm&&!canSummon(character,spell.id))return;
    if(freeWizard&&(!artisan&&device===undefined&&!study&&!freePhantasm&&!wizardFreeCast(character,wizardChoices,spell.id)||asRitual||pendingRolls>0||character.barbarianRageActive))return;
    const arcanum=invocation==="arcanum";
    if(arcanum){
      if(useArcanum(character,spell.id)===character||pendingRolls>0||!rollReady||hasIncapacitatingCondition(character.conditions))return;
    }else if(invocation){
      if(!character.prayers?.includes(invocation)||invocationRule(invocation)?.spell!==spell.id||character.barbarianRageActive||pendingRolls>0||!rollReady)return;
      if(invocation==="depths"&&character.depthsSpent)return;
      if(invocation==="shadow"&&!window.confirm("Félhomályban vagy sötétségben állsz?"))return;
      if(invocation==="chain")spell={...spell,castingTime:"1 akció"};
    }
    if(scroll&&(thief<13||pendingRolls>0))return;
    if (!rollReady) return;
    const poolId=artisan||scroll||device!==undefined||study||freePhantasm?undefined:feyPool(character,spell.id);
    const travelling=poolId&&spell.id==="misty-step"?feyGuest:"";
    const guestName=travelling==="manual:guest"?"Kézzel kijelölt társ":passenger(character,targets,travelling)?.name;
    if(travelling&&!guestName){
      setRollError("A kiválasztott társ már nincs 5 lábon belül. Válassz másik utast a Tündérvándor panelen, vagy utazz egyedül.");
      return;
    }
    const feyResource=freeFey&&poolId?derived.resources.find(r=>r.id===poolId):undefined;
    if(freeFey&&(!feyResource?.current||character.barbarianRageActive||pendingRolls>0))return;
    setRollError("");
    // Shadow Arts supplies a class-feature casting path; it consumes Focus, not spell slots.
    // Reuse the same map point picker and area marker as the combat-panel button.
    if (device===undefined && !study && spell.id === "darkness" && monkLevel >= 3 &&
        character.subclasses?.monk === "warrior-of-shadow" &&
        !viaDivineIntervention && !asRitual && !viaMantleOfMajesty &&
        !viaNaturalRecovery && !warMagicAttackSource) {
      await castMonkShadowDarkness();
      return;
    }
    const normalEldritchKnightActionSpell = !scroll && hasWarMagic && character.fighterChampionTurnStarted === true && !warMagicAttackSource && !asRitual && !viaMantleOfMajesty && isOneActionCastingTime(spell.castingTime);
    const warMagicEligible = warMagicMode === "improved"
      ? canUseEldritchKnightImprovedWarMagic(character, spell, warMagicAttackSource ?? "normal")
      : canUseEldritchKnightWarMagic(character, spell, warMagicAttackSource ?? "normal");
    if (warMagicAttackSource && (pendingRolls > 0 || pendingSpellDamage || viaDivineIntervention || asRitual || viaMantleOfMajesty || viaNaturalRecovery || !warMagicEligible)) {
      setRollError(warMagicMode === "improved"
        ? "A Fejlesztett háborús mágia csak saját köröd Támadás akciójából használható: ismert 1. vagy 2. szintű, egyakciós Varázsló-varázslat és legalább két támadás szükséges."
        : "A Háborús mágia csak saját köröd Támadás akciójának támadása helyett mondott, ismert egyakciós Varázsló-varázstrükkre használható.");
      return;
    }
    if (hasWarMagic && character.combatActive && !character.fighterChampionTurnStarted && !asRitual && isOneActionCastingTime(spell.castingTime)) {
      setRollError("Az akcióként elmondott varázslathoz jelöld a saját köröd kezdetét.");
      return;
    }
    if (normalEldritchKnightActionSpell && (character.turnActionUsage?.action || character.fighterEldritchKnightAttackActions?.normal)) {
      setRollError("A normál akciódat már felhasználtad. A Háborús mágiát a Támadások panelen válaszd; az Akcióhullám nem használható Mágia akcióra.");
      return;
    }
    if (character.activeWildShapeFormId) {
      const canCastMoonCircleSpell = canCastMoonCircleSpellWhileWildShaped(
        druidLevel,
        character.subclasses?.druid,
        spell.id,
        druidAutomaticSpellIds(druidLevel, "circle-of-the-moon"),
      );
      if (druidLevel < 18 && !canCastMoonCircleSpell) {
        setRollError("Állatformában nem varázsolhatsz. A Hold köre varázslatai kivételt képeznek; más varázslatokhoz a druida 18. szintjén megszerzett Bestia varázslatok képesség szükséges.");
        return;
      }
      if (!canCastMoonCircleSpell && hasBeastSpellsMaterialRestriction(spell.components)) {
        setRollError("Állatformában a Bestia varázslatok képesség ellenére sem mondhatsz el olyan varázslatot, amelynek meghatározott értékű vagy elfogyasztott anyagi összetevője van.");
        return;
      }
    }
    if (character.barbarianRageActive) {
      setRollError("Dühöngés közben nem varázsolhatsz, és nem tarthatsz fenn összpontosítást.");
      return;
    }
    const isWildHeartRitualSpell = !scroll && !freeWizard && ritualOnly(spell);
    if (isWildHeartRitualSpell && !asRitual) {
      setRollError("Ezt a varázslatot jelenleg csak rituáléként mondhatod el.");
      return;
    }
    if (asRitual && (viaDivineIntervention || !spell.ritual || spell.level === 0)) {
      setRollError("Ezt a varázslatot nem lehet rituáléként elmondani.");
      return;
    }
    if (!freeWizard && !invocation && !scroll && !viaDivineIntervention && !classSpellIds.has(spell.id) && !isWildHeartRitualSpell && isEldritchKnight && wizardLevel === 0 && isWizardSpell(spell)) {
      const selectedForEldritchKnight = spell.level === 0
        ? selectedEldritchKnightCantrips(character, contentSpells).includes(spell.id)
        : manuallyPreparedEldritchKnightSpells(character, contentSpells).includes(spell.id);
      if (!selectedForEldritchKnight) {
        setRollError("Ezt a varázslatot előbb ki kell választanod vagy elő kell készítened a Boszorkánylovag varázskönyvében.");
        return;
      }
    }
    if (!freeWizard && !invocation && !scroll && !viaDivineIntervention && !classSpellIds.has(spell.id) && !isWildHeartRitualSpell && bardLevel > 0 && canChooseBardSpell(spell, bardLevel, character.subclasses?.bard, bardLoreDiscoveryIds)) {
      const selectedForBard = spell.level === 0
        ? selectedBardCantrips(character, bardSpellList).includes(spell.id) || preparedBardSpells(character, bardSpellList).includes(spell.id)
        : preparedBardSpells(character, bardSpellList).includes(spell.id);
      if (!selectedForBard) {
        setRollError("Ezt a bárdvarázslatot előbb ki kell választanod vagy elő kell készítened.");
        return;
      }
    }
    const preparedAsBardSpell = bardLevel > 0 && canChooseBardSpell(spell, bardLevel, character.subclasses?.bard, bardLoreDiscoveryIds) && preparedBardSpells(character, bardSpellList).includes(spell.id);
    if (!freeWizard && !invocation && !scroll && !viaDivineIntervention && !classSpellIds.has(spell.id) && !isWildHeartRitualSpell && clericLevel > 0 && isClericSpell(spell) && !preparedAsBardSpell && !canCastClericSpell(character, spell, clericAutomaticSpellIds)) {
      setRollError("Ezt a papi varázslatot előbb ki kell választanod vagy elő kell készítened.");
      return;
    }
    const preparedAsClericSpell = clericLevel > 0 && isClericSpell(spell) && canCastClericSpell(character, spell, clericAutomaticSpellIds);
    const preparedAsDruidSpell = druidLevel > 0 && canCastDruidSpell(character, spell, druidAutomaticSpellIds(druidLevel, character.subclasses?.druid, character.druidLandType));
    const naturalRecoveryCircleSpellIds = druidLandCircleSpellIds(druidLevel, character.druidLandType);
    if (viaNaturalRecovery && (
      druidLevel < 6 ||
      character.subclasses?.druid !== "circle-of-the-land" ||
      spell.level < 1 ||
      !naturalRecoveryCircleSpellIds.includes(spell.id) ||
      character.druidNaturalRecoveryFreeCastUsedSinceLongRest === true
    )) {
      setRollError("A Természetes felépülés ingyenes varázslata csak a Föld köre 1. szintű vagy magasabb körvarázslatai közül választható, hosszú pihenőnként egyszer.");
      return;
    }
    const starMapEntry = character.subclasses?.druid === "circle-of-the-stars"
      ? derived.features.find((feature) => feature.ownerType === "subclass" && feature.ownerId === "circle-of-the-stars" && feature.feature.id === "star-map")
      : undefined;
    const starMapResource = starMapEntry ? featureResource(starMapEntry) : undefined;
    const useFreeGuidingBolt = !scroll && spell.id === "guiding-bolt" && !!starMapResource && starMapResource.current > 0;
    if (!freeWizard && !invocation && !scroll && !viaDivineIntervention && !classSpellIds.has(spell.id) && !isWildHeartRitualSpell && druidLevel > 0 && isDruidSpell(spell) && !preparedAsDruidSpell && !preparedAsBardSpell && !preparedAsClericSpell) {
      setRollError("Ezt a druida varázslatot előbb ki kell választanod vagy elő kell készítened.");
      return;
    }
    const interventionEntry = viaDivineIntervention
      ? derived.features.find((feature) => feature.ownerType === "class" && feature.ownerId === "cleric" && feature.feature.id === "divine-intervention")
      : undefined;
    const interventionResource = interventionEntry ? featureResource(interventionEntry) : undefined;
    if (viaDivineIntervention && (!interventionResource || interventionResource.current <= 0)) {
      setRollError("Az Isteni közbeavatkozás már felhasználásra került. Hosszú pihenő után töltődik vissza.");
      return;
    }
    if (viaDivineIntervention && (spell.level > 5 || /reakció|reaction/i.test(spell.castingTime))) {
      setRollError("Az Isteni közbeavatkozás csak legfeljebb 5. szintű, nem reakcióként elmondott varázslatra használható.");
      return;
    }
    const smiting=paladinIds.has(spell.id)&&spell.id.endsWith("-smite");
    const elderAction=!scroll&&ancientOath(character,20)&&!!character.elderRounds&&!asRitual&&!viaDivineIntervention&&isOneActionCastingTime(spell.castingTime);
    const swift=elderAction&&!character.turnActionUsage?.bonusAction&&window.confirm("Az ősök bajnoka · Bónuszakcióval mondod el? A Mégse a normál akciót választja.");
    const pactCast=!holy&&!freeWizard&&(!!invocation||!scroll&&pactIds.has(spell.id));
      const mageCast=!holy&&!freeWizard&&!scroll&&mageIds.has(spell.id);
    const dragonCast=mageCast&&companion(character,spell.id,freeDragon,false);
    if(freeDragon&&(!dragonCast||character.barbarianRageActive||pendingRolls>0))return;
    if(dragonCast){
      const brief=window.confirm("Sárkánytárs · Egy percig koncentráció nélkül idézel? A Mégse egyórás, koncentrációs idézést választ.");
      const option=companion(character,spell.id,freeDragon,brief)!;
      spell={...spell,concentration:option.concentration,duration:option.duration,
        components:{...spell.components,material:false,materialDescription:""}};
    }
    if(dragonLevel(character)>=6 && character.dragonElement &&
        ["chromatic-orb","dragons-breath","sorcerous-burst"].includes(spell.id) &&
        window.confirm(spellDisplayName(spell)+" · A választott sebzéstípus az affinitásod eleme ("+elements[character.dragonElement]+")?")){
      spell={...spell,damageType:elements[character.dragonElement]};
    }
    const spectral=freePhantasm||illusionist(character)>=6&&phantasms.includes(spell.id)&&
      window.confirm("Káprázatlények · Illúzióként idézed meg a lényt teljes ÉP-vel? A Mégse a normál idézést választja.");
    spell=improved(character,spell,spectral);
    const innate=mageCast&&!!character.innateRounds;
    const mods=mageTier&&!scroll&&!asRitual?metaPlan:[];
    const pricing=metaQuote(character,mods);
    const mindCost=psionic?psiCost(character,spell,pricing.cost):0;
    if(mindCost===null){setRollError("A pszionikus varázslat és a metamágia együtt több pontot igényel.");return;}
    const quick=mods.includes("quick");
    const duration=spellDurationSeconds(spell.duration);
    const extended=mods.includes("extended");
    const seconds=extended&&duration?Math.min(86400,duration*2):duration;
    const element=mods.includes("transmuted");
    if(pactCast)spell={...spell,range:pactRange(character,spell)};
    const distance=spell.range.match(/^(\d+)\s*(láb|ft\.?|mérföld)/i);
    const reach=mods.includes("distant")?(/érintés|touch/i.test(spell.range)?"30 láb":distance&&(Number(distance[1])>=5||distance[2]==="mérföld")?Number(distance[1])*2+" "+distance[2]:undefined):undefined;
    if(mods.includes("distant")&&!reach){setRollError("Ez a hatótáv nem növelhető.");return;}
    if(reach)spell={...spell,range:reach};
    const twin=mods.includes("twinned");
    if(mageTier&&character.sorceryQuick&&spell.level>0){setRollError("Gyorsítás után ebben a körben már csak varázstrükköt mondhatsz el.");return;}
    if(!pricing.valid||quick&&(!isOneActionCastingTime(spell.castingTime)||character.sorceryLeveled)||
      extended&&(!duration||duration<60)||element&&(!["sav","hideg","tűz","villám","méreg","mennydörgés"].includes(spell.damageType??"")||spell.damageType===metaElement)||
      (mods.includes("careful")||mods.includes("heightened"))&&spell.saveOrAttack?.type!=="save"||
      twin&&!canTwin(spell.id,spell.targetUpcast)){
       setRollError("A kiválasztott metamágia most nem használható. Ellenőrizd a varázslatot és a pontokat.");return;
    }
    if(element)spell={...spell,damageType:metaElement};
    if(illusionist(character)>=3&&spell.id==="minor-illusion"&&!quick&&!character.turnActionUsage?.bonusAction&&
      window.confirm("Kisebb illúzió · Bónuszakcióként mondod el? A Mégse a normál akciót választja."))spell={...spell,castingTime:"1 bónuszakció"};
    if(abjurer(character)>=10&&spell.id==="dispel-magic"&&!asRitual&&!scroll&&!character.turnActionUsage?.bonusAction&&
      window.confirm("Varázstörő · Bónuszakcióként mondod el? A Mégse a normál akciót választja."))spell={...spell,castingTime:"1 bónuszakció"};
    const standardPrayer=(guildStrike||guildIds.has(spell.id)||holy||freeWizard||wizardIds.has(spell.id)||pactCast||mageCast||quick||scroll||tricks.has(spell.id)||rangerIds.has(spell.id)||paladinIds.has(spell.id)||blessedIds.has(spell.id)||elderAction)&&
      !viaDivineIntervention&&!viaMantleOfMajesty&&!viaNaturalRecovery&&!warMagicAttackSource&&!normalEldritchKnightActionSpell;
    const wildBonus=!!wildLevel(character)&&!!character.wildQuick&&isOneActionCastingTime(spell.castingTime);
    const cost=guildStrike?"action":archMode==="woven"?null:archMode==="escape"||archMode==="paidEscape"?"reaction":(standardPrayer||wildBonus)?prayerCost(character,spell.castingTime,asRitual,swift||quickHand||quick||wildBonus):null;
    if(cost==="blocked"){
      setRollError("0 HP-val vagy cselekvésképtelenül nem varázsolhatsz.");
      return;
    }
    const prayer=cost;
    if(prayer&&character.turnActionUsage?.[prayer]){
      setRollError(prayer==="action"?"Az akciódat már felhasználtad.":prayer==="reaction"?"A reakciódat már felhasználtad.":"A bónuszakciódat már felhasználtad.");
      return;
    }
    if ((spell.id==="ensnaring-strike" || spell.id==="hail-of-thorns") &&
      !window.confirm(spell.id==="hail-of-thorns"?"Most találtál el egy lényt távolsági fegyverrel?":"Most találtál el egy lényt fegyverrel?")) return;
    if(smiting && (!smiteHit || !window.confirm("Megerősíted a legutóbbi közelharci találatot?"))){
      setRollError("Sújtáshoz előbb találj el egy célpontot közelharcban a Harc fülön.");
      return;
    }
    const extraRadiant=smiting && spell.id==="divine-smite" && window.confirm("Élőholt vagy démoni lény a célpont? (+1d8)");
    const tollTheDeadTargetWasMissingHp = spell.id === "toll-the-dead" && tollTheDeadTargetMissingHp;
    const mantleActive = character.concentrationSpell?.spellId === "mantle-of-majesty";
    const mantleResource = derived.resources.find((item) => item.id === "bard.mantle-of-majesty");
    if (viaMantleOfMajesty && (spell.id !== "command" || bardLevel < 6 || character.subclasses?.bard !== "college-of-glamour")) {
      setRollError("A Fenség köpenyével csak a Káprázat kollégiumának 6. szintű vagy magasabb bárdja mondhatja el így a Parancsot.");
      return;
    }
    if (viaMantleOfMajesty && character.turnActionUsage?.bonusAction === true) {
      setRollError("Ebben a körben már felhasználtad a bónuszakciódat.");
      return;
    }
    if (viaMantleOfMajesty && !mantleActive && (!mantleResource || mantleResource.current <= 0)) {
      setRollError("A Fenség köpenye használata már elfogyott. Hosszú pihenővel vagy legalább 5. szintű varázshely elköltésével töltheted vissza.");
      return;
    }
    const slot = (freeWizard && !studySlot) || archFree || invocation || freeDragon || psionic || scroll || freeFey || viaDivineIntervention || asRitual || viaMantleOfMajesty || useFreeGuidingBolt || viaNaturalRecovery ? undefined : availableSpellSlot(spell, typeof preferredSlotLevel==="number"?preferredSlotLevel:undefined);
    if(studySlot&&!slot)return;
    if(spell.id==="lightning-arrow"&&!window.confirm("Most dobtál távolsági fegyveres támadást? A Villámnyíl a támadás eredeti sebzését és egyéb hatásait helyettesíti. Ne alkalmazd azokat külön."))return;
    const cordonMax=2*(deviceRank??slot?.level??spell.level);
    const arrowsLeft=spell.id==="cordon-of-arrows"?Number(window.prompt("Hány vesszőt állítasz őrségbe? (1–"+cordonMax+")",String(cordonMax))):undefined;
    if(arrowsLeft!==undefined&&(!Number.isInteger(arrowsLeft)||arrowsLeft<1||arrowsLeft>cordonMax))return;
    if (!freeWizard && !archFree && !invocation && !freeDragon && !psionic && !scroll && !viaDivineIntervention && !asRitual && !viaMantleOfMajesty && !freeFey && !useFreeGuidingBolt && !viaNaturalRecovery && spell.level > 0 && !slot) {
      setRollError("Nincs elérhető varázslathely ehhez a varázslathoz.");
      return;
    }
    if(poolId&&spell.id==="summon-fey")spell=feySpell(character,spell,briefFey);
    if(slot&&abjurer(character)>=10&&breakers.includes(spell.id)&&character.breakerSlot){
      setRollError("Előbb rögzítsd az előző megszakítás eredményét a Védelmező panelen.");return;
    }
    if(scroll){
      const dc=scrollDC(spell.level);
      if(dc){
        const check=await performRoll("1d20"+signed(derived.skills.arcana?.bonus??derived.abilities.int.modifier),spellDisplayName(spell)+" · Tekercs · NF "+dc,"skill",false,"skill.arcana");
        if(!check)return;
        if(check.total<dc){
          if(wizardLevel>0)setCharacter(prev=>({...prev,wizardPrepareOpen:false,wizardMasterySwap:false,wizardSwap:false,wizardTrickSwap:false,wizardRecoverOpen:false}));
          if(prayer)setCharacter(prev=>guildStrike?{...spendPrayer(prev,prayer),guildStrike:spell.name}:spendPrayer(prev,prayer));
          noteThief("Sikertelen próba · A tekercs hatás nélkül elporlad.");
          return;
        }
      }
      noteThief(spellDisplayName(spell)+" · Tekercs felhasználva. Vezesd át a felszerelésben.");
    }
    const oldPact=pactCast&&!scroll&&!viaDivineIntervention&&!viaMantleOfMajesty&&!viaNaturalRecovery&&!freeFey&&!psionic;
    const temp=thrallHp(character,spell.id,derived.abilities.cha.modifier);
    const thrall=temp!==undefined&&window.confirm("Szolga teremtése · 1 perc koncentráció nélkül · "+temp+" ideiglenes ÉP. A Mégse a szokásos idézést választja.");
    if(thrall)spell={...spell,concentration:false,duration:"1 perc"};
    let hexAbility:string|undefined;
    if(spell.id==="hex"&&warlockLevel(character)>0){
      if(character.turnActionUsage?.bonusAction){setSpellCastNotice("A bónuszakciódat már felhasználtad.");return;}
      const choice=window.prompt("Rontás · Add meg a tulajdonság számát!\n"+hexAbilities.map((a,i)=>(i+1)+" · "+a).join("\n"));
      if(!choice||! /^[1-6]$/.test(choice.trim()))return;
      hexAbility=hexAbilities[Number(choice)-1];
      spell={...spell,concentration:true,duration:hexHours(deviceRank??slot?.level??1)+" óra"};
    }
    spell=silentPact(character,spell,oldPact);
    const converted=psychicCast(character,spell,oldPact);
    const usePsychic=converted!==spell&&window.confirm(spellDisplayName(spell)+" · Pszichikai sebzésre váltasz ennél a varázslásnál? A Mégse megtartja az eredeti típust.");
    if(usePsychic)spell=converted;
    if(feyResource&&!reserveResource(feyResource.id))return;
    if (slot && !reserveResource(slot.id)) return;
    if (useFreeGuidingBolt && starMapResource && !reserveResource(starMapResource.id)) {
      if (slot) releaseResource(slot.id);
      return;
    }
    if (viaDivineIntervention && interventionResource && !reserveResource(interventionResource.id)) return;
    const warMagicLock = warMagicAttackSource || normalEldritchKnightActionSpell ? `eldritch-knight-attack-${warMagicAttackSource ?? "normal"}` : undefined;
    if (warMagicLock && !reserveResource(warMagicLock)) {
      if (slot) releaseResource(slot.id);
      if(feyResource)releaseResource(feyResource.id);
      if (useFreeGuidingBolt && starMapResource) releaseResource(starMapResource.id);
      if (viaDivineIntervention && interventionResource) releaseResource(interventionResource.id);
      return;
    }
    if (warMagicAttackSource) setCharacter(current => warMagicMode === "improved" ? consumeEldritchKnightImprovedWarMagic(current, warMagicAttackSource, spell) : consumeEldritchKnightAttack(current, warMagicAttackSource, spell));
    else if (normalEldritchKnightActionSpell) setCharacter(current => ({ ...current, turnActionUsage: { action: true, bonusAction: current.turnActionUsage?.bonusAction ?? false, reaction: current.turnActionUsage?.reaction ?? false } }));
    if(device!==undefined)setCharacter(prev=>castDynamo(prev,device,spell.id));
    if(study&&!studySlot)setCharacter(prev=>useStudy(prev,spell));
    if(freePhantasm)setCharacter(prev=>({...prev,phantasmSpent:[...new Set([...(prev.phantasmSpent??[]),spell.id])]}));
    if(device===undefined&&freeWizard&&!freePhantasm&&spell.level===3)setCharacter(prev=>spendSignature(prev,contentSpells,spell.id));
    if(arcanum)setCharacter(prev=>useArcanum(prev,spell.id));
    if(invocation==="chain"&&familiar)setCharacter(prev=>({...prev,familiar}));
    if(invocation==="depths")setCharacter(prev=>({...prev,depthsSpent:true}));
      const effectiveLevel=(deviceRank??slot?.level??spell.level)+Number(twin);
    if(mageTier){
      setCharacter(prev=>({...prev,...(freeDragon?{dragonSummonSpent:true}:{}),sorcerySpent:(prev.sorcerySpent??0)+pricing.cost+mindCost,
        sorceryFree:prev.sorceryFree||pricing.free,sorceryQuick:prev.sorceryQuick||quick,
        sorceryLeveled:prev.sorceryLeveled||spell.level>0}));
      noteMage((reach?"Hatótáv · "+reach+" · ":"")+mageOptions.filter(([id])=>mods.includes(id)).map(([,name,,rule])=>name+" · "+rule).join(" "));
      planMeta([]);
    }
    const realityReady=illusionist(character)>=14&&!!slot&&illusion(spell);
    const spectralHp=spectral?summonHP(spell.id,effectiveLevel,spell.id==="summon-beast"&&window.confirm("Légi alak? A Mégse szárazföldi vagy vízi alakot jelent."),freePhantasm):undefined;
    const targetCount = mageTargets(spell.id,spell.level,effectiveLevel,spellTargetCountForSlot(spell,effectiveLevel));
    setSpellCastNotice(
      spectral ? spell.name+" · Illúzió · "+spell.range+" · "+spectralHp+" ÉP"+(freePhantasm?" · varázshely nélkül":"") :
      device!==undefined ? (device===-1?"Spektrumelemző":"Varázsdinamó · "+deviceRank+". szint")+" · "+spellDisplayName(spell) :
      study ? "Arkán tanulmányok · "+spell.name+(slot?" · "+slot.level+". szintű hely":" · varázshely nélkül") :
      artisan ? spell.name+" · "+artisan.name+" · varázshely és komponensek nélkül" :
      freeWizard ? wizardFreeCast(character,wizardChoices,spell.id)+" · "+spell.name+" · varázshely nélkül" :
      archFree ? "Főtündér · Ködlépés varázshely nélkül" :
      arcanum ? "Misztikus arkánum · "+spell.name+" · varázshely nélkül" :
      invocation ? invocationRule(invocation)?.name+" · "+spell.name+" · varázshely nélkül" :
      freeDragon ? "Sárkánytárs · varázshely nélkül · "+spell.duration+(spell.concentration?" · koncentráció":" · koncentráció nélkül") :
      psionic ? spellDisplayName(spell)+" · Pszionikus varázslás · "+(mindCost+pricing.cost)+" pont" : scroll ? spellDisplayName(spell)+" · Varázstekercs, varázshely nélkül" : freeFey ? spell.name+" · Tündérvándor, varázslathely nélkül" :
      warMagicAttackSource ? (warMagicMode === "improved" ? `${spellDisplayName(spell)}: Fejlesztett háborús mágiával elmondva, két támadás helyett; a varázshely felhasználva.` : `${spellDisplayName(spell)}: Háborús mágiával elmondva, egy támadás helyett; nincs külön akció vagy varázshely.`) :
      viaNaturalRecovery
        ? `${spellDisplayName(spell)}: elmondva a Természetes felépüléssel, varázshely felhasználása nélkül.`
        : viaMantleOfMajesty
        ? mantleActive
          ? "Parancs (Command): bónuszakcióként, varázshely nélkül elmondva a Fenség köpenyével. Ha a célpont Bűvölt állapotban van általad, automatikusan elbukja a mentődobást."
          : "Fenség köpenye aktiválva: Parancs (Command) bónuszakcióként, varázshely nélkül. 1 percig összpontosítást tartasz fenn, és ezalatt további Parancsokat mondhatsz el bónuszakcióként, varázshely nélkül. Az általad Bűvölt célpont automatikusan elbukja a mentődobást."
        : asRitual
        ? `${spellDisplayName(spell)}: rituáléként elmondva, varázshely felhasználása nélkül (+10 perc elmondási idő).`
        : viaDivineIntervention
          ? `${spellDisplayName(spell)}: elmondva az Isteni közbeavatkozással.`
          : slot
            ? `${spellDisplayName(spell)}: elmondva, ${slot.level}. szintű varázshely felhasználásával${targetCount === undefined ? "" : ` · legfeljebb ${targetCount} célpont`}.`
            : `${spellDisplayName(spell)}: varázstrükk elmondva.`,
    );
    if (viaNaturalRecovery) {
      setCharacter((current) => ({ ...current, druidNaturalRecoveryFreeCastUsedSinceLongRest: true }));
    }
    if(feyResource)spendFeatureResource(feyResource);
    if(poolId&&spell.id==="summon-fey")setBriefFey(false);
    if(travelling&&guestName){
      setSpellCastNotice("Ködvándor · "+guestName+" veled utazik. Helyezd az érkezési helyedtől legfeljebb 5 lábra, üres mezőre.");
      setFeyGuest("");
    }
    if (useFreeGuidingBolt && starMapResource) spendFeatureResource(starMapResource);
    if (slot) {
      spendSpellSlot(slot);
      if(diviner(character)>=6){
        const choices=derived.spellSlots.filter(s=>regain(character,spell,slot.level,s)!==character);
        if(choices.length){
          const index=choices.length===1?0:Number(window.prompt("Mesteri jóslás · Melyik varázshelyet nyered vissza?\n"+choices.map((s,i)=>(i+1)+" · "+s.level+". szint"+(s.casterType==="pact"?" · paktum":"")).join("\n"),"1"))-1;
          const restored=choices[index]??choices[0];
          setCharacter(prev=>regain(prev,spell,slot.level,restored));
          setSpellCastNotice("Mesteri jóslás · Visszanyertél egy "+restored.level+". szintű varázshelyet.");
        }
      }
      if(abjurer(character)>=10&&breakers.includes(spell.id))setCharacter(prev=>({...prev,breakerSlot:slot.id}));
      if(abjurer(character)>=3&&abjuration(spell)&&(character.arcaneWard!==undefined||window.confirm("Létrehozod az Arkán védőburkot?"))){
        setCharacter(prev=>wardCast(prev,slot.level,derived.abilities.int.modifier));
      }
      if(mageCast&&wildLevel(character))triggerWild(false);
      if (canTriggerBeguilingMagic(bardLevel, character.subclasses?.bard, spell.level, spell.school, true)) {
        setBeguilingMagicPendingSpell(spellDisplayName(spell));
        setBeguilingMagicTarget("");
        setBeguilingMagicCondition("charmed");
      }
    }
    if (viaDivineIntervention && interventionResource) spendFeatureResource(interventionResource);
    if (viaMantleOfMajesty) {
      if (!mantleActive && mantleResource) spendFeatureResource(mantleResource);
      setCharacter((current) => ({
        ...current,
        ...(!mantleActive ? { concentrationSpell: { spellId: "mantle-of-majesty", name: "Fenség köpenye", duration: "1 perc", remainingSeconds: 60 } } : {}),
        turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
      }));
    }
    if(smiting){setPactHit(null);setSmiteHit(null);}
    if(spell.id==="divine-smite"&&glory(character,3))setCharacter(prev=>({...prev,inspiringReady:true}));
    if(spell.id==="divine-smite"&&devoted(character,15))setCharacter(prev=>({...prev,devotionCover:true}));
    if(character.soulVeil&&spell.saveOrAttack?.type==="save")setCharacter(prev=>({...prev,soulVeil:false}));
    if(wizardLevel>0)setCharacter(prev=>({...prev,wizardPrepareOpen:false,wizardMasterySwap:false,wizardSwap:false,wizardTrickSwap:false,wizardRecoverOpen:false}));
    if(prayer)setCharacter(prev=>guildStrike?{...spendPrayer(prev,prayer),guildStrike:spell.name}:spendPrayer(prev,prayer));
    if(archLevel(character)>=3){
      if(character.archVeil||archMode==="free"||archMode==="escape")setCharacter(prev=>({...prev,archVeil:false,
        archSpent:(prev.archSpent??0)+Number(archMode==="free"||archMode==="escape")}));
      setArchPending(spell.id==="misty-step"?"step":
        bewitch(character,spell.school,isOneActionCastingTime(spell.castingTime)&&!swift&&!quick&&!quickHand&&!wildBonus&&!warMagicAttackSource,!!slot)?"woven":null);
    }
    if(trickster && spell.id==="mage-hand")setCharacter(prev=>({...prev,trickHand:true}));
    let shareTimed=false;
    if(beastLevel(character)>=15&&character.companion&&!fallen(character)){
      const pet=character.companion;
      const measured=targets.find(t=>t.id===pet.token)?.distance;
      if((measured===undefined||measured<=30)&&window.confirm(spellDisplayName(spell)+" · Magadat célzod és megosztod a hatást a társaddal ("+pet.name+")?")){
        const feet=measured===undefined?window.prompt("A társ távolsága lábban (legfeljebb 30)")?.trim():String(measured);
        if(feet&&share(character,Number(feet),spell.name)!==character){
          shareTimed=["darkvision","barkskin"].includes(spell.id);
          if(!shareTimed)setCharacter(prev=>share(prev,Number(feet),spell.name));
        }
        else setRollError("A megosztáshoz élő társ és 0–30 láb közötti távolság szükséges. A varázslatot csak magadra alkalmazd.");
      }
    }
    const hours=spell.id==="animal-messenger"?messengerHours(deviceRank??slot?.level??2):undefined;
    const timedDurationSeconds = spell.concentration ? undefined : thrall?60:hours?hours*3600:seconds;
    if (spell.concentration || timedDurationSeconds) {
      setCharacter((current) => {
        const previousConcentration = current.concentrationSpell;
        const nextConcentration = spell.concentration
          ? {
              spellId: spell.id,
              ...(realityReady?{realityReady:true}:{}),
              ...(spectralHp?{spectralHp}:{}),
              ...(usePsychic?{psychicCast:true}:{}),
              ...(hexAbility?{hexAbility}:{}),
              ...(spell.id==="swift-quiver"?{quiverShots:2}:{}),
              name: spellDisplayName(spell),
              slotLevel: effectiveLevel,
              ...(targetCount === undefined ? {} : { targetLimit: targetCount }),
              ...(spell.duration ? { duration: spell.duration } : {}),
              ...(hexAbility?{remainingSeconds:Math.min(86400,hexHours(effectiveLevel)*3600*(extended?2:1))}:seconds ? { remainingSeconds: seconds } : {}), ...(extended?{extended:true}:{}),
              ...(previousConcentration?.spellId === spell.id && previousConcentration.targetIsSelf
                ? { targetIsSelf: true }
                : {}),
              ...(previousConcentration?.spellId === spell.id && previousConcentration.damageType
                ? { damageType: previousConcentration.damageType }
                : {}),
              ...(["bless", "bane"].includes(spell.id) ? { targetLimit: 3 + Math.max(0, effectiveLevel - 1) } : {}),
              ...(["protection-from-energy", "locate-creature", "scrying", "bestow-curse", "clairvoyance", "silence", "insect-plague", "blade-barrier", "summon-celestial", "locate-object", "control-water", "find-the-path", "sunbeam", "dispel-evil-and-good", "control-weather", "earthquake", "gate"].includes(spell.id) ? { targetLimit: 1 } : {}),
              ...(["enhance-ability", "hold-person"].includes(spell.id) ? { targetLimit: 1 + Math.max(0, effectiveLevel - 2) } : {}),
              ...(spell.id === "banishment" ? { targetLimit: 1 + Math.max(0, effectiveLevel - 4) } : {}),
              ...(!hexAbility && previousConcentration?.spellId === spell.id && previousConcentration.targetNames?.length
                ? { targetNames: spell.id === "beacon-of-hope" ? previousConcentration.targetNames : previousConcentration.targetNames.slice(0, ["bless", "bane"].includes(spell.id) ? 3 + Math.max(0, effectiveLevel - 1) : ["enhance-ability", "hold-person"].includes(spell.id) ? 1 + Math.max(0, effectiveLevel - 2) : ["protection-from-energy", "locate-creature", "scrying", "bestow-curse", "clairvoyance", "silence", "insect-plague", "blade-barrier", "summon-celestial", "locate-object", "control-water", "find-the-path", "sunbeam", "dispel-evil-and-good", "control-weather", "earthquake"].includes(spell.id) ? 1 : spell.id === "banishment" ? 1 + Math.max(0, effectiveLevel - 4) : 20) }
                : {}),
            }
          : current.concentrationSpell;
        const tracksGlyph = spell.id === "glyph-of-warding";
        const nextEffects = timedDurationSeconds || tracksGlyph
          ? addActiveSpellEffect(current.activeSpellEffects ?? [], {
              spellId: spell.id,
              name: spellDisplayName(spell),
              ...(spell.duration ? { duration: spell.duration } : {}),
              ...(realityReady?{realityReady:true}:{}),
              ...(thrall?{thrallTemp:temp,slotLevel:effectiveLevel,name:"Szolga teremtése"}:{}),
              ...(shareTimed?{sharedWithBeast:true,targetIsSelf:true}:{}),
              ...(hours?{duration:hours+" óra"}:{}),
              ...(arrowsLeft?{arrowsLeft,slotLevel:deviceRank??slot?.level??2}:{}),
              remainingSeconds: timedDurationSeconds ?? 315360000,
              ...(tracksGlyph ? { permanent: true, slotLevel: deviceRank ?? slot?.level ?? spell.level, glyphMode: "explosive" as const, glyphTrigger: "", glyphTriggered: false } : {}),
              ...(spell.id === "aid" ? { slotLevel: deviceRank ?? slot?.level ?? spell.level, hpBonus: aidHitPointBonus(effectiveLevel) } : {}),
              ...(spell.id === "fire-shield" ? { targetIsSelf: true } : {}),
              ...(spell.id === "forbiddance" ? { damageType: "radiant" as DamageType, creatureTypes: [] as Array<"aberration" | "celestial" | "elemental" | "fey" | "fiend" | "undead"> } : {}),
              ...(spell.id === "guardian-of-faith" ? { damageDealt: 0 } : {}),
              ...(spell.id === "geas" ? { dailyDamageUsed: false } : {}),
              ...(spell.id === "bestow-curse" ? { curseOption: "ability" as const, curseAbility: "wis" as const } : {}),
            })
          : current.activeSpellEffects;
        const refreshedEffect = timedDurationSeconds || tracksGlyph
          ? nextEffects?.find((effect) => effect.spellId === spell.id)
          : undefined;
        let activeDefenses = current.activeDefenses ?? [];
        if (spell.concentration && previousConcentration && previousConcentration.spellId !== spell.id) {
          activeDefenses = removeSpellDefenses(activeDefenses, previousConcentration.spellId);
        }
        if (spell.concentration && (nextConcentration?.targetIsSelf || (nextConcentration?.spellId === "aura-of-life" || nextConcentration?.spellId === "aura-of-purity"))) {
          activeDefenses = syncSpellDefenses(activeDefenses, {
            spellId: nextConcentration.spellId,
            name: nextConcentration.name,
            remainingSeconds: nextConcentration.remainingSeconds ?? spellDurationSeconds(nextConcentration.duration) ?? 3600,
            targetIsSelf: nextConcentration.targetIsSelf,
            damageType: nextConcentration.damageType,
          });
        }
        if (refreshedEffect) activeDefenses = syncSpellDefenses(activeDefenses, refreshedEffect);
        return {
          ...current,
          ...(hexAbility?{turnActionUsage:{action:false,reaction:false,...current.turnActionUsage,bonusAction:true}}:{}),
          ...(spell.concentration ? { concentrationSpell: nextConcentration } : {}),
          ...(timedDurationSeconds ? { activeSpellEffects: nextEffects } : {}),
          ...(spell.id === "aid" && refreshedEffect?.targetIsSelf
            ? { hp: adjustAidHitPoints(current.hp, (refreshedEffect.hpBonus ?? 0) - ((current.activeSpellEffects ?? []).find((effect) => effect.spellId === "aid")?.hpBonus ?? 0)) }
            : {}),
          activeDefenses,
        };
      });
    }
    try {
      const classRulesForCasting = loadedContent.flatMap((pack) => pack.classes);
      const hasClericSpellcasting = character.classLevels.some((entry) => entry.classId === "cleric" && entry.level > 0);
      const clericCastingClass = isClericSpell(spell) && hasClericSpellcasting
        ? classRulesForCasting.find((rule) => rule.id === "cleric")
        : undefined;
      const casterClass = clericCastingClass ?? character.classLevels
        .filter((entry) => !spell.classIds?.length || spell.classIds.includes(entry.classId))
        .map((entry) =>
          classRulesForCasting
            .slice()
            .reverse()
            .find((item) => item.id === entry.classId),
        )
        .find((rule) => rule?.spellcasting?.casterType !== "none");
      const ability = guildIds.has(spell.id)?"int":holy?"cha":freeWizard?"int":pactCast||mageCast?"cha":scroll||tricks.has(spell.id)||wizardIds.has(spell.id)||wizardChoices.rituals.includes(spell.id)?"int":rangerIds.has(spell.id)?"wis":(blessedIds.has(spell.id)||paladinIds.has(spell.id)) ? "cha" : isWildHeartRitualSpell ? "wis" : isEldritchKnight && isWizardSpell(spell) ? "int" : casterClass?.spellcasting?.ability;
      const abilityModifier =
        ability && ABILITY_IDS.includes(ability as AbilityId)
          ? derived.abilities[ability as AbilityId].modifier
          : 0;
      const slotLevel = effectiveLevel;
      const clericLevel = character.classLevels.find((entry) => entry.classId === "cleric")?.level ?? 0;
      const canGrantBlessedTempHp =
        !warMagicAttackSource && clericLevel >= 14 &&
        character.blessedStrikes === "potent-spellcasting" &&
        !blessedIds.has(spell.id) && spell.level === 0 &&
        isClericCantrip(spell);
      const blessedTempHp = improvedPotentSpellcastingTempHp(derived.abilities.wis.modifier);
      const spellContext = formulaContextFor(character, derived, slotLevel);
      const damageFormula = spellDamageFormulaAtLevel(spell, slotLevel);
      const totalCharacterLevel = character.classLevels.reduce((total, entry) => total + entry.level, 0) || character.level;
      const formulaForCaster = damageFormula?.includes("@spell.mod")
        ? (ability ? damageFormula.replaceAll("@spell.mod", `@${ability}.mod`) : undefined)
        : damageFormula;
      let formula = spell.id === "toll-the-dead"
        ? tollTheDeadDamageFormula(totalCharacterLevel, tollTheDeadTargetWasMissingHp)
        : formulaForCaster ? resolveFormula(spell.level === 0 ? scaleCantripDamageFormula(formulaForCaster, totalCharacterLevel) : formulaForCaster, spellContext) : undefined;
      if (spell.id === "toll-the-dead") setTollTheDeadTargetMissingHp(false);
      if (spell.rollOptions?.length) formula = undefined;
      const agony=pactCast&&character.prayers?.includes("agonizing:"+spell.id)?signed(abilityModifier):"";
      if(formula&&agony)formula+=agony;
      const isLifeDomain = character.subclasses?.cleric === "life-domain";
      const isHealingSpell = /gyógyítás|healing/i.test(spell.damageType ?? "");
      const beaconOfHopeAffectsSelf = character.concentrationSpell?.spellId === "beacon-of-hope"
        && (character.concentrationSpell.targetNames ?? []).some((name) => name.trim().toLocaleLowerCase() === character.name.trim().toLocaleLowerCase());
      if (formula && slot && !viaDivineIntervention && isLifeDomain && isHealingSpell && spell.level > 0) {
        formula = lifeDomainHealingFormula(formula, slotLevel);
      }
      if (formula && isHealingSpell && (beaconOfHopeAffectsSelf || (isLifeDomain && clericLevel >= 17))) {
        formula = maximizeHealingFormula(formula);
      }
      if (!blessedIds.has(spell.id) && !warMagicAttackSource && formula && isClericCantrip(spell) && character.blessedStrikes === "potent-spellcasting") {
        formula = potentSpellcastingDamageFormula(formula, derived.abilities.wis.modifier);
      }
      if (
        !warMagicAttackSource && formula &&
        druidLevel >= 7 &&
        character.druidElementalFuryChoice === "potent-spellcasting" &&
        !blessedIds.has(spell.id) && spell.level === 0 &&
        isDruidSpell(spell)
      ) {
        formula = potentSpellcastingDamageFormula(formula, derived.abilities.wis.modifier);
      }
      const saveLabel =
        spell.saveOrAttack?.type === "save"
          ? ` · Mentő DC ${8 + derived.proficiencyBonus + abilityModifier + Number(innate)}${
              spell.saveOrAttack.ability ? ` (${spell.saveOrAttack.ability})` : ""
            }`
          : "";
      const spellRollFeatures = derived.features
        .filter((entry) => entry.ownerType === "spell" && entry.ownerId === spell.id)
        .flatMap((entry) =>
          entry.feature.effects.filter(
            (effect): effect is Extract<FeatureEffect, { type: "roll" }> => effect.type === "roll",
          ),
        );

      const wizardSource=wizardIds.has(spell.id)&&!scroll&&!pactCast&&!mageCast;
      const bonus=empower(character,spell,wizardSource,derived.abilities.int.modifier);
      const costDice=backlash(character,wizardSource,slot?.level);
      const missiles=spell.id==="magic-missile"&&evoker(character)>=3;
      const maximized=costDice!==undefined&&(missiles||!!formula&&!!spell.damageType)&&!isHealingSpell&&!spellRollFeatures.length&&
        window.confirm(spell.name+" · Túlcsatornázás? Maximális sebzés ebben a körben. "+(costDice?costDice+"d12 nekrotikus sebzést szenvedsz.":"Az első használat ingyenes."));
      if(maximized){
        setCharacter(prev=>({...prev,overchannelUses:(prev.overchannelUses??0)+1}));
        for(let left=costDice??0;left>0;left-=50){
          const recoil=await roll(Math.min(50,left)+"d12","Túlcsatornázás · nekrotikus önsebzés",{kind:"damage"});
          logWild(recoil);
          setCharacter(prev=>adjustHitPoints(prev,maxHp,"damage",recoil.total));
        }
      }
      let sculpted:string[]=[];
      if(evoker(character)>=6&&evocation(spell)&&spell.saveOrAttack?.type==="save"){
        const names=window.prompt("Varázslatformálás · Legfeljebb "+(slotLevel+1)+" másik látható lény neve, vesszővel elválasztva. Üresen kihagyod."+
          (targets.length?"\nTérképen: "+targets.map(t=>t.name).join(", "):""));
        sculpted=shape(character,spell,slotLevel,(names??"").split(","));
        if(sculpted.length)setSpellCastNotice("Automatikus sikeres mentő, sebzés nélkül · "+sculpted.join(", "));
      }
      if(missiles){
        const count=slotLevel+2;
        const chosen=bonus&&window.confirm("Felerősített evokáció · "+signed(bonus)+" sebzés egy lövedékre?")?
          Math.max(1,Math.min(count,Math.trunc(Number(window.prompt("Melyik lövedékre? 1–"+count,"1"))||1))):0;
        const result=await performRoll(maximized?String(count*5+(chosen?bonus:0)):count+"d4"+signed(count+(chosen?bonus:0)),
          spell.name+(maximized?" · Túlcsatornázás":"")+" · "+count+" lövedék · erő","damage");
        if(result){
          const hits=Array.from({length:count},(_,i)=>(maximized?5:1+(result.dice[0]?.values[i]??0))+(chosen===i+1?bonus:0));
          setSpellCastNotice("Mágikus lövedék · "+hits.join(" + ")+" = "+result.total+" erősebzés. Oszd el a lövedékeket a célpontok között.");
        }
      } else if(spell.id==="cordon-of-arrows"){
        setSpellCastNotice("Nyílvesszők őrsége · "+arrowsLeft+" vessző. Az aktív hatásnál kezeld a kiváltásokat.");
      } else if(spell.id==="animal-messenger"||spell.id==="gust-of-wind"){
        setSpellCastNotice(spell.name+" · "+(spell.id==="animal-messenger"?"Karizma":"Erő")+"-mentő NF "+(8+derived.proficiencyBonus+abilityModifier)+(spell.id==="animal-messenger"?". CR 0 felett automatikus siker.":". A vonalban befejezett kör végén ismételd meg."));
      } else if (spell.id==="ensnaring-strike") {
        setSpellCastNotice("Gúzsba kötő csapás · Erő-mentő NF "+(8+derived.proficiencyBonus+abilityModifier)+". Nagy vagy nagyobb lény előnnyel dob. Siker esetén zárd le a koncentrációt. Kudarc esetén a célpont Megkötözött, a sebzést a köre elején dobd.");
      } else if (spell.id==="entangle" || spell.id==="animal-friendship") {
        const dc=8+derived.proficiencyBonus+abilityModifier+Number(innate);
        setSpellCastNotice(spell.id==="entangle"?"Indafonat · Rajtad kívül minden érintett lény Erő-mentőt dob (NF "+dc+"). Kudarc esetén Megkötözött.":"Állati barátság · Legfeljebb "+slotLevel+" bestia, Bölcsesség-mentő NF "+dc+". Kudarc esetén Bűvölt.");
      } else if (spell.id==="fog-cloud") {
        setSpellCastNotice("Ködfelhő · "+(20*slotLevel)+" láb sugarú gömb. Erős szél eloszlatja.");
      } else if(spell.id==="armor-of-agathys"){
        const frost=5*slotLevel;
        setCharacter(prev=>({...prev,hp:{...prev.hp,temp:Math.max(prev.hp.temp,frost)}}));
        setSpellCastNotice("Agathys vértje · "+frost+" ideiglenes ÉP · Közelharci találatkor "+frost+" hidegsebzés a támadónak.");
      } else if(invocation==="vigor"){
        setCharacter(prev=>({...prev,hp:{...prev.hp,temp:Math.max(prev.hp.temp??0,12)}}));
        setSpellCastNotice("Pokoli életerő · 12 ideiglenes ÉP. A magasabb érték marad.");
      } else if(spell.id==="eldritch-blast"){
        const count=1+[5,11,17].filter(n=>totalCharacterLevel>=n).length;
        const range=Number.parseInt(spell.range,10)||120;
        const push=character.prayers?.includes("repel:"+spell.id)?" · Nagy vagy kisebb célpontot 10 lábbal eltolhatsz.":"";
        for(let i=1;i<=count;i++){
          const label="Túlvilági csapás · "+i+"/"+count+" · "+range+" láb";
          const hit=await performRoll("1d20"+signed(derived.proficiencyBonus+abilityModifier+coverSpell()),label,"attack");
          if(!hit)break;
          if(hit.natural!==1&&(hit.natural===20||window.confirm(label+" · "+hit.total+" · Talált?")))
            await performRoll("1d10"+agony,label+" · erő"+push,"damage",hit.natural===20);
        }
      } else if (spellRollFeatures.length > 0) {
        for (const effect of spellRollFeatures) {
          await executeRollEffect(effect, `${spellDisplayName(spell)} · `, spellContext);
        }
      } else if (spell.id === "steel-wind-strike" && formula && spell.damageType) {
        setSteelWindStrike({
          maximized,
          spellName: spellDisplayName(spell),
          formula: resolveFormula(formula, spellContext),
          attackBonus: derived.proficiencyBonus + abilityModifier,
          beam: 1,
          totalDamage: 0,
          phase: "attack",
        });
      } else if (formula && spell.damageType && !isHealingSpell) {
        const attackResult = spell.saveOrAttack?.type === "attack"
          ? await performRoll(`1d20${signed(derived.proficiencyBonus + abilityModifier + coverSpell())}`, `${spellDisplayName(spell)} · Támadás`, "attack", false, {
              target: innate ? "attack.innate" : "attack",
              after: async original => {
                const price = metaQuote({...character,
                  sorcerySpent: (character.sorcerySpent ?? 0) + pricing.cost + mindCost,
                  sorceryFree: character.sorceryFree || pricing.free}, ["seeking"]);
                if (!price.valid || original.natural === undefined || original.natural === 20 ||
                    !window.confirm(original.label + " · " + original.total +
                      "\nElhibáztad? Célkereső varázslattal újradobhatod a d20-at (" + price.cost + " pont). Az új dobás kötelező.")) return original;
                const replacement = await roll("1d20", "Célkereső varázslat", {kind:"attack", mode:"normal"});
                const natural = replacement.natural;
                if (natural === undefined) return original;
                const total = original.total - original.natural + natural;
                payReroll(price);
                return {...original, natural, total, mode:"normal" as const,
                  dice: original.dice.map(d => d.sides === 20 ? {...d, qty:1, values:[natural]} : d),
                  formula: original.formula + " → " + total,
                  label: original.label + " · Célkereső (" + original.total + " → " + total + ")"};
              }
            })
          : null;
        if (spell.saveOrAttack?.type === "attack" && !attackResult) return;
        if(pactCast&&attackResult&&attackResult.natural!==1&&character.prayers?.includes("repel:"+spell.id))setSpellCastNotice("Taszító csapás · Találatkor a Nagy vagy kisebb célpontot legfeljebb 10 lábbal eltolhatod.");
        const twoStage = (spell.id==="ice-knife"||spell.id==="lightning-arrow") && spell.secondaryDamage;
        const secondaryUpcast = spell.secondaryDamage?.upcast;
        const secondaryFormula = spell.secondaryDamage
          ? [
              spell.secondaryDamage.formula,
              ...Array.from(
                { length: Math.max(0, slotLevel - (secondaryUpcast?.startsAtLevel ?? slotLevel + 1)) },
                () => secondaryUpcast?.formulaPerLevel ?? "",
              ).filter(Boolean),
            ].join("+")
          : undefined;
        const potentAttack=potent(character,spell)&&!!attackResult;
        const potentSave=potent(character,spell)&&spell.saveOrAttack?.type==="save";
        setPendingSpellDamage({
          maximized,sculpted,evocationBonus:bonus,potentAttack,potentSave,
          ...(potentAttack&&attackResult?.natural!==20?{stage:"attack-result" as const}:{}),
          spellName: spellDisplayName(spell),
          formula:extraRadiant?formula+"+1d8":formula,
          damageType: spell.damageType,
          ...(spell.saveOrAttack?.type === "save"
            ? {
                saveDC: 8 + derived.proficiencyBonus + abilityModifier + Number(innate),
                ...(spell.saveOrAttack.ability ? { saveAbility: spell.saveOrAttack.ability } : {}),
                ...(potentSave?{saveSuccess:"half" as const}:spell.saveSuccess ? { saveSuccess: spell.saveSuccess } : {}),
              }
            : {}),
          ...(twoStage && secondaryFormula
            ? {
                lightningArrow:spell.id==="lightning-arrow",
                stage: "attack-result" as const,
                secondaryFormula: resolveFormula(secondaryFormula, spellContext),
                secondaryDamageType: spell.secondaryDamage!.damageType,
                secondarySaveDC: 8 + derived.proficiencyBonus + abilityModifier + Number(innate),
                secondarySaveAbility: spell.secondaryDamage!.saveAbility,
                secondarySaveSuccess: spell.secondaryDamage!.saveSuccess,
              }
            : {}),
          ...(attackResult?.natural === 20 || (smiting && smiteHit?.critical) ? { critical: true } : {}),
          ...(canGrantBlessedTempHp ? { blessedTempHp } : {}),
        });
        setPendingSpellDamageRoll(null);
      } else if (formula) {
        const damage = await performRoll(
          formula,
          `${spellDisplayName(spell)}${saveLabel}${spell.damageType ? ` · ${spell.damageType}` : ""}${spell.id === "toll-the-dead" ? tollTheDeadTargetWasMissingHp ? " · a célpontnak hiányzik ÉP-je (d12)" : " · a célpont teljes ÉP-n van (d8)" : ""}`,
          spell.damageType ? "damage" : "check",
          false,
          saveLabel ? "save" : "ability-check",
        );
        if (damage && spell.damageType && canGrantBlessedTempHp) setPendingBlessedTempHp(blessedTempHp);
        if (damage && slot && !viaDivineIntervention && isLifeDomain && clericLevel >= 6 && isHealingSpell) {
          setPendingBlessedHealer({ spellName: spellDisplayName(spell), bonus: blessedHealerBonus(spell.level) });
        }
      }
      if(artisan){
        const id=crypto.randomUUID();
        setCharacter(p=>{
          const next=recordWork(p,spell.id,artisan.name,artisan.detail);
          if(spell.id!=="fabricate"||!artisan.store||(p.equipment?.length??0)>=200)return next;
          return {...next,equipment:[...p.equipment??[],{id,name:artisan.name,description:artisan.detail,slot:"other",kind:"gear",quantity:1,weight:0,equipped:false}]};
        });
      }
      if (spell.healingMode === "full") {
        setSpellCastNotice(`${spellDisplayName(spell)}: a célpont teljes ÉP-re gyógyul. A Megbénult, Megsüketült és Megvakult állapot megszűnik; a Fekvő célpont felállhat.`);
      }
      if (spell.healingMode === "pool") {
        setSpellCastNotice(`${spellDisplayName(spell)}: legfeljebb 700 ÉP osztható szét tetszőleges számú, általad látott, 60 lábon belüli lény között. A gyógyított célpontokon megszűnik a Megvakult, Megsüketült és Mérgezett állapot. A célpontonként kiosztott mennyiséget a KM-mel egyeztetve vezesd fel; a fel nem használt keret elvész.`);
      }
    } finally {
      if (slot) releaseResource(slot.id);
      if(feyResource)releaseResource(feyResource.id);
      if (useFreeGuidingBolt && starMapResource) releaseResource(starMapResource.id);
      if (viaDivineIntervention && interventionResource) releaseResource(interventionResource.id);
      if (warMagicLock) releaseResource(warMagicLock);
    }
  }


  async function rollSteelWindStrikeAttack() {
    const pending = steelWindStrike;
    if (!pending || pending.phase !== "attack" || !rollReady) return;
    const result = await performRoll(
      `1d20${signed(pending.attackBonus)}`,
      `${pending.spellName} · ${pending.beam}. célpont támadása`,
      "attack",
      false,
      "attack",
    );
    if (!result) return;
    setSteelWindStrike({ ...pending, phase: "result", critical: result.natural === 20 });
  }

  function resolveSteelWindStrikeAttack(hit: boolean) {
    if (!steelWindStrike || steelWindStrike.phase !== "result") return;
    if (hit) {
      setSteelWindStrike({ ...steelWindStrike, phase: "damage" });
      return;
    }
    const nextBeam = steelWindStrike.beam + 1;
    if (nextBeam > 5) {
      setSpellCastNotice(`${steelWindStrike.spellName}: ${steelWindStrike.totalDamage} összes erősebzés ${steelWindStrike.beam} célpont ellen.`);
      setSteelWindStrike(null);
      return;
    }
    setSteelWindStrike({ ...steelWindStrike, beam: nextBeam, phase: "attack", critical: false });
  }

  async function rollSteelWindStrikeDamage() {
    const pending = steelWindStrike;
    if (!pending || pending.phase !== "damage" || !rollReady) return;
    const result = await performRoll(
      pending.maximized?String(maximum(pending.formula,!!pending.critical)):pending.formula,
      `${pending.spellName} · ${pending.beam}. célpont sebzése (erő)${pending.maximized?" · Túlcsatornázás":""}`,
      "damage",
      pending.critical === true,
    );
    if (!result) return;
    const totalDamage = pending.totalDamage + result.total;
    const nextBeam = pending.beam + 1;
    if (nextBeam > 5) {
      setSpellCastNotice(`${pending.spellName}: ${totalDamage} összes erősebzés 5 célpont ellen.`);
      setSteelWindStrike(null);
      return;
    }
    setSteelWindStrike({ ...pending, beam: nextBeam, totalDamage, phase: "attack", critical: false });
    setSpellCastNotice(`${pending.beam}. célpont: ${result.total} erősebzés. Következik a ${nextBeam}. célpont.`);
  }

  function finishSteelWindStrike() {
    if (!steelWindStrike) return;
    setSpellCastNotice(`${steelWindStrike.spellName}: ${steelWindStrike.totalDamage} összes erősebzés ${steelWindStrike.beam} célpont feldolgozása után.`);
    setSteelWindStrike(null);
  }

  function payReroll(price: ReturnType<typeof metaQuote>) {
    setCharacter(prev => ({...prev, sorcerySpent: (prev.sorcerySpent ?? 0) + price.cost,
      sorceryFree: prev.sorceryFree || price.free}));
  }

  async function rollPendingSpellDamage() {
    const pending = pendingSpellDamage;
    if (!pending || !rollReady || pendingSpellDamageRoll) return;
    const isSecondary = pending.stage === "secondary";
    let formula = isSecondary ? pending.secondaryFormula : pending.formula;
    const damageType = isSecondary ? pending.secondaryDamageType : pending.damageType;
    if (!formula || !damageType) return;
    const chaBonus=derived.abilities.cha.modifier;
    const soulBonus=chaBonus>0&&radiantSoul(character,damageType)&&window.confirm(pending.spellName+" · Sugárzó lélek · +"+chaBonus+" sebzés egyetlen célpontra?");
    const applyAffinity=!pending.affinityUsed && chaBonus!==0 && affinity(character,damageType) &&
      window.confirm(pending.spellName+" · Elemi affinitás: "+signed(chaBonus)+" sebzés ehhez a dobáshoz?");
    const addInt=!!pending.evocationBonus&&window.confirm("Felerősített evokáció · "+signed(pending.evocationBonus)+" sebzés ehhez a dobáshoz?");
    if(addInt)formula+=signed(pending.evocationBonus!);
    if(applyAffinity||soulBonus)formula+=signed(chaBonus*(Number(applyAffinity)+Number(soulBonus)));
    if(pending.maximized)formula=String(maximum(formula,!isSecondary&&!!pending.critical));
    let empoweredUsed = pending.empoweredUsed;
    const price = metaQuote(character, ["empowered"]);
    const result = await performRoll(
      formula,
      `${pending.spellName}${pending.maximized?" · Túlcsatornázás":""}${addInt?" · Felerősített evokáció":""}${pending.potentMiss?" · Tévesztés · fél sebzés":""}${soulBonus?" · Sugárzó lélek (1 célpont)":""}${applyAffinity?" · Elemi affinitás":""} · ${isSecondary ? "Robbanás" : "Sebzés"} (${damageType})`,
      "damage",
      !isSecondary && pending.critical === true,
      pending.potentMiss?{target:"damage",after:async original=>({...original,total:Math.floor(original.total/2)})}:
      pending.maximized || empoweredUsed || !price.valid ? "damage" : {
        target: "damage",
        after: async original => {
          const updated = await empowerDamage(original, derived.abilities.cha.modifier,
            message => window.prompt("Felerősített varázslat · " + price.cost + " pont\n" + message),
            async formula => (await roll(formula, "Felerősített varázslat", {kind:"damage"})).dice.flatMap(d => d.values));
          if (updated !== original) {
            payReroll(price);
            empoweredUsed = true;
          }
          return updated;
        }
      },
    );
    if (!result) return;
    if(soulBonus)setCharacter(prev=>({...prev,radiantUsed:true}));
    if (pending.stage === "primary" && pending.secondaryFormula) {
      setPendingSpellDamage({ ...pending, evocationBonus:addInt?0:pending.evocationBonus, empoweredUsed, affinityUsed:!!applyAffinity, primaryDamageTotal: arrowImpact(result.total,!!pending.missedArrow), stage: "secondary" });
      return;
    }
    if (isSecondary || pending.saveSuccess) {
      setPendingSpellDamageRoll(result);
      return;
    }
    setSpellCastNotice(`${pending.spellName}: ${result.total} ${damageType} sebzés.${pending.potentMiss?" Tévesztés · nincs további hatás.":""}`);
    if (pending.blessedTempHp !== undefined) setPendingBlessedTempHp(pending.blessedTempHp);
    setPendingSpellDamage(null);
  }

  function resolvePendingSpellDamage(successfulSave: boolean) {
    if (!pendingSpellDamage || !pendingSpellDamageRoll) return;
    const rawDamage = pendingSpellDamageRoll.total;
    const saveSuccess = pendingSpellDamage.secondarySaveSuccess ?? pendingSpellDamage.saveSuccess;
    const damageType = pendingSpellDamage.secondaryDamageType ?? pendingSpellDamage.damageType;
    const finalDamage = successfulSave ? (saveSuccess === "half" ? Math.floor(rawDamage / 2) : 0) : rawDamage;
    const outcomeLabel = successfulSave ? (saveSuccess === "half" ? "sikeres mentő · fél sebzés" : "sikeres mentő · nincs sebzés") : "sikertelen mentő · teljes sebzés";
    const primary = pendingSpellDamage.primaryDamageTotal !== undefined
      ? ` Elsődleges sebzés · ${pendingSpellDamage.primaryDamageTotal} ${pendingSpellDamage.damageType}.`
      : "";
    const eldritchStrikeApplied = hasEldritchStrikeTarget(character, pendingSpellDamage.saveTargetName);
    setSpellCastNotice(`${pendingSpellDamage.spellName}${pendingSpellDamage.secondaryFormula?" robbanása":""}${successfulSave&&pendingSpellDamage.potentSave?" · nincs további hatás":""}: ${finalDamage} ${damageType} sebzés (${outcomeLabel}).${primary}${eldritchStrikeApplied ? " Eldritch Strike felhasználva: a célpont mentője hátránnyal történt." : ""}`);
    if (eldritchStrikeApplied) setCharacter(current => consumeEldritchStrikeTarget(current, pendingSpellDamage.saveTargetName));
    if (pendingSpellDamage.blessedTempHp !== undefined) setPendingBlessedTempHp(pendingSpellDamage.blessedTempHp);
    setPendingSpellDamage(null);
    setPendingSpellDamageRoll(null);
  }

  async function rollActiveSpellOption(spellId: string, optionId: string) {
    if (!rollReady || character.concentrationSpell?.spellId !== spellId) return;
    const spell = derived.spells.find((entry) => entry.id === spellId);
    const activeSpell=spell&&character.concentrationSpell.psychicCast?psychicCast(character,spell,true):spell;
    const option = activeSpell?.rollOptions?.find((entry) => entry.id === optionId);
    if (!spell || !option) return;
    const slotLevel = character.concentrationSpell.slotLevel ?? selectedSpellSlotLevels[spellId] ?? spell.level;
    let formula = resolveFormula(
      spellRollOptionFormulaAtLevel(option, slotLevel),
      formulaContextFor(character, derived, slotLevel),
    );
    const isHealing = /gyógyítás|healing/i.test(option.damageType ?? "");
    const isLifeDomain = character.subclasses?.cleric === "life-domain";
    const clericLevel = character.classLevels.find((entry) => entry.classId === "cleric")?.level ?? 0;
    const beaconOfHopeAffectsSelf = character.concentrationSpell?.spellId === "beacon-of-hope"
      && (character.concentrationSpell.targetNames ?? []).some((name) => name.trim().toLocaleLowerCase() === character.name.trim().toLocaleLowerCase());
    if (isHealing && isLifeDomain) formula = lifeDomainHealingFormula(formula, slotLevel);
    if (isHealing && (beaconOfHopeAffectsSelf || (isLifeDomain && clericLevel >= 17))) formula = maximizeHealingFormula(formula);
    if (
      druidLevel >= 7 &&
      character.druidElementalFuryChoice === "potent-spellcasting" &&
      !blessedIds.has(spell.id) && spell.level === 0 &&
      isDruidSpell(spell)
    ) {
      formula = potentSpellcastingDamageFormula(formula, derived.abilities.wis.modifier);
    }
    if (option.damageType && !isHealing) {
      const spellcastingAbilityByClass: Record<string, keyof typeof derived.abilities> = {
        barbarian: "str", bard: "cha", cleric: "wis", druid: "wis",
        fighter: "int", monk: "wis", paladin: "cha", ranger: "wis",
        rogue: "int", sorcerer: "cha", warlock: "cha", wizard: "int",
      };
      const spellcastingAbilities = [...new Set(
        (spell.classIds ?? [])
          .filter((classId) => character.classLevels.some((entry) => entry.classId === classId && entry.level > 0))
          .map((classId) => spellcastingAbilityByClass[classId])
          .filter((ability): ability is keyof typeof derived.abilities => Boolean(ability)),
      )];
      const spellcastingAbility = guildIds.has(spell.id)?"int":pactIds.has(spell.id)||mageIds.has(spell.id)?"cha":tricks.has(spell.id)?"int":rangerIds.has(spell.id)?"wis":(blessedIds.has(spell.id)||paladinIds.has(spell.id)) ? "cha" : spellcastingAbilities.length === 1 ? spellcastingAbilities[0] : undefined;
      const saveDC = spellcastingAbility
        ? 8 + derived.proficiencyBonus + derived.abilities[spellcastingAbility].modifier+Number(mageIds.has(spell.id)&&!!character.innateRounds)
        : undefined;
      setPendingSpellDamage({
        spellName: `${spellDisplayName(spell)} · ${option.label}`,
        formula,
        damageType: option.damageType,
        ...(spell.saveOrAttack?.type === "save"
          ? {
              ...(saveDC !== undefined ? { saveDC } : {}),
              ...(spell.saveOrAttack.ability ? { saveAbility: spell.saveOrAttack.ability } : {}),
              ...(spell.saveSuccess ? { saveSuccess: spell.saveSuccess } : {}),
            }
          : {}),
      });
      setPendingSpellDamageRoll(null);
      return;
    }
    const result = await performRoll(
      formula,
      `${spellDisplayName(spell)} · ${option.label} (${option.damageType ?? "hatás"})`,
      "damage",
    );
    if (result && isHealing && isLifeDomain && clericLevel >= 6) {
      setPendingBlessedHealer({
        spellName: spellDisplayName(spell),
        bonus: blessedHealerBonus(spell.level),
      });
    }
  }

  async function rollTriggeredSpellDamage(spellId: string) {
    if (!rollReady) return;
    const effect = (character.activeSpellEffects ?? []).find((item) => item.spellId === spellId);
    if (!effect) return;
    if (spellId === "glyph-of-warding") {
      if (effect.glyphTriggered) {
        setRollError("Ez a rúna már aktiválódott.");
        return;
      }
      if (effect.glyphMode === "explosive") {
        const dice = 5 + Math.max(0, (effect.slotLevel ?? 3) - 3);
        await performRoll(`${dice}d8`, `Őrző rúna · Robbanó rúna · ${dice}d8 ${effect.damageType ?? "acid"} sebzés · ÜGY mentő, siker esetén fele`, "damage");
      } else {
        const stored = derived.spells.find((spell) => spell.id === effect.glyphSpellId);
        if (!stored) {
          setRollError("Válaszd ki a rúnába tárolt, előkészített varázslatot.");
          return;
        }
        setSpellCastNotice(`Őrző rúna aktiválva: ${spellDisplayName(stored)}. A tárolt varázslatot a célpont vagy a terület szabályai szerint kell feloldani.`);
      }
      setCharacter((current) => ({
        ...current,
        activeSpellEffects: (current.activeSpellEffects ?? []).map((item) =>
          item.spellId === spellId ? { ...item, glyphTriggered: true } : item,
        ),
      }));
      return;
    }
    if (spellId === "guardian-of-faith") {
      await performRoll(
        "20",
        "Hit őrzője · 20 sugárzó sebzés · ÜGY mentő, siker esetén fele",
        "damage",
      );
      return;
    }
    if (spellId === "forbiddance") {
      if (!effect.creatureTypes?.length) {
        setRollError("A Tiltott területhez előbb válassz legalább egy lénytípust.");
        return;
      }
      await performRoll(
        "5d10",
        `Tiltott terület · ${effect.damageType === "necrotic" ? "nekrotikus" : "sugárzó"} sebzés`,
        "damage",
      );
      return;
    }
    if (spellId === "fire-shield") {
      if (effect.damageType !== "cold" && effect.damageType !== "fire") {
        setRollError("A Tűzpajzsnál előbb válaszd ki a meleg vagy hideg pajzsot.");
        return;
      }
      const damageType = effect.damageType === "cold" ? "tűz" : "hideg";
      await performRoll("2d8", `Tűzpajzs · 2d8 ${damageType} sebzés`, "damage");
      return;
    }
    if (spellId === "bestow-curse") {
      if (effect.curseOption !== "extraDamage") {
        setRollError("Az Átok sújtása extra sebzéséhez előbb válaszd ki a negyedik átokhatást.");
        return;
      }
      await performRoll("1d8", "Átok sújtása · 1d8 nekrotikus sebzés", "damage");
      return;
    }
    if (spellId === "geas") {
      if (effect.dailyDamageUsed) {
        setRollError("A Kényszerítő parancs napi sebzése már aktiválódott.");
        return;
      }
      const result = await performRoll("5d10", "Kényszerítő parancs · 5d10 pszichikus sebzés", "damage");
      if (result) {
        setCharacter((current) => ({
          ...current,
          activeSpellEffects: (current.activeSpellEffects ?? []).map((item) =>
            item.spellId === "geas" ? { ...item, dailyDamageUsed: true } : item,
          ),
        }));
      }
    }
  }

  async function usePeerlessSkill() {
    const draft = peerlessTargetDraft;
    if (!draft) return;
    const bardLevel = bardClassLevel(character);
    const resource = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
    const targetNumber = Number(draft.targetNumber);
    if (!Number.isInteger(targetNumber) || targetNumber < 1) {
      setPeerlessSkillMessage("Adj meg érvényes, pozitív célszámot (DC vagy AC).");
      return;
    }
    if (!resource || resource.current <= 0 ||
      !canUsePeerlessSkill(bardLevel, character.subclasses?.bard, draft.result.kind, draft.result.total, targetNumber, true)) {
      setPeerlessSkillMessage("Ehhez a dobáshoz a Páratlan képesség nem használható, vagy nincs elérhető Bárdi inspirációd.");
      return;
    }
    if (!reserveResource(resource.id)) {
      setPeerlessSkillMessage("A Bárdi inspiráció éppen használatban van.");
      return;
    }
    try {
      setPeerlessSkillMessage("Bárdi inspiráció dobása…");
      const inspirationRoll = await performRoll(
        bardicInspirationDieAtLevel(bardLevel),
        "Páratlan képesség · Bárdi inspiráció",
        "check",
      );
      if (!inspirationRoll) {
        setPeerlessSkillMessage("A dobás nem sikerült; a Bárdi inspiráció megmaradt.");
        return;
      }
      const total = peerlessSkillTotal(draft.result.total, inspirationRoll.total);
      if (total >= targetNumber) {
        spendFeatureResource(resource);
        setPeerlessSkillMessage(`Sikerült! ${draft.result.total} + ${inspirationRoll.total} = ${total} (célszám: ${targetNumber}). A Bárdi inspiráció felhasználva.`);
      } else {
        setPeerlessSkillMessage(`Továbbra is sikertelen: ${draft.result.total} + ${inspirationRoll.total} = ${total} (célszám: ${targetNumber}). A Bárdi inspiráció nem fogyott el.`);
      }
    } finally {
      releaseResource(resource.id);
    }
  }

  async function performRoll(
    formula: string,
    label: string,
    kind: RollKind,
    critical = false,
    requestTarget: string | { target: string; after: (result: RollResult) => Promise<RollResult> } = kind,
    modeOverride?: RollMode,
    isReactionAttack = false,
    countsAsOwnTurnAttack = !isReactionAttack,
    isConcentrationSave = false,
    criticalThreshold = 20,
    battleMasterAdvantage = false,
    shadowStepAdvantage = false,
    greatWeaponRoll = false,
    vowAttack = false,
    eagleShot?:{high:boolean;far:boolean},
    craftAdvantage?:string,
    viciousChoice?:{weapon:Character["attacks"][number];used:boolean},
  ): Promise<RollResult | null> {
    const target = typeof requestTarget === "string" ? requestTarget : requestTarget.target;
    if (!rollReady) return null;
    if(isConcentrationSave&&relentless(character)&&window.confirm("Sebzés miatt dobnál? A Rendíthetetlen vadász megőrzi a Vadász jelét."))return null;
    const fighterLevelForAmbush = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
    const strengthStealth = character.barbarianRageActive && barbarianClassLevel >= 3;
    const ambushRollType = kind === "initiative" ? "initiative" : target === "skill.stealth" && !strengthStealth ? "stealth-check" : "other";
    const skillManeuverEligible = kind === "check" && skillManeuver !== null && (skillManeuver.id === "commanding-presence" ? ["skill.intimidation", "skill.performance", "skill.persuasion"] : ["skill.history", "skill.investigation", "skill.insight"]).includes(target);
    const ambushResource = (battleMasterAmbushArmed || skillManeuverEligible)
      ? resolveBattleMasterManeuverResource({
          fighterLevel: fighterLevelForAmbush,
          subclass: character.subclasses?.fighter,
          superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(fighterLevelForAmbush) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
          relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
          useRelentless: (skillManeuverEligible ? skillManeuver?.payment : ambushPayment) === "relentless",
          superiorityDieSides: battleMasterSuperiorityDieSides(fighterLevelForAmbush),
        })
      : null;
    const ambushDieSides = ambushResource?.dieSides ?? battleMasterSuperiorityDieSides(fighterLevelForAmbush);
    const ambushResolution = battleMasterAmbushArmed
      ? resolveBattleMasterAmbush({
          rollType: ambushRollType,
          maneuverKnown: character.subclasses?.fighter === "battle-master" && knownBattleMasterManeuvers(fighterLevelForAmbush, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes("ambush") && fighterLevelForAmbush >= 3,
          incapacitated: hasIncapacitatingCondition(character.conditions),
          superiorityDiceAvailable: ambushResource ? 1 : 0,
          superiorityDieResult: 1,
          superiorityDieSides: ambushDieSides,
        })
      : null;
    const skillManeuverResolution = skillManeuverEligible && skillManeuver && ambushResource && !hasIncapacitatingCondition(character.conditions) && knownBattleMasterManeuvers(fighterLevelForAmbush, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes(skillManeuver.id);
    if (skillManeuverEligible && !skillManeuverResolution) {
      setRollError("A kiválasztott manőver most nem használható.");
      setSkillManeuver(null);
      return null;
    }
    const maneuverApplied = ambushResolution || skillManeuverResolution;
    const maneuverLabel = skillManeuverResolution ? (skillManeuver?.id === "commanding-presence" ? "Parancsoló jelenlét" : "Taktikai értékelés") : "Rajtaütés";
    const fatigue=character.exhaustion??0;
    const rollFormula=(maneuverApplied?formula+"+1d"+ambushDieSides:formula)+
      (fatigue&&/d20\b/i.test(formula)&&["attack","check","save","skill","initiative"].includes(kind)?"-"+2*fatigue:"");
    if (battleMasterAmbushArmed && ambushRollType !== "other" && !ambushResolution) {
      setRollError("A Rajtaütés most nem használható: ellenőrizd a manővert, a Cselekvőképtelen állapotot és a Fölénykockákat.");
      setAmbushPayment(null);
      return null;
    }
    if (kind === "save" && automaticallyFailsSavingThrow(character.conditions ?? [], target)) {
      setRollError(`${label}: a jelenlegi állapotod miatt ezt a mentődobást automatikusan elbukod.`);
      return null;
    }
    const index=character.portentIndex;
    const dice=parseFormula(rollFormula)?.dice.filter(d=>d.sides===20);
    const prediction=index!==undefined&&kind!=="damage"&&kind!=="heal"&&dice?.length===1&&dice[0].qty===1?portent(character,index):undefined;
    const chosen=prediction&&window.confirm(label+" · Felhasználod a kijelölt jóslatot ("+prediction+") a d20 helyett?")?prediction:undefined;
    if (maneuverApplied && !reserveResource("battle-master-ambush")) return null;
    if(chosen&&!reserveResource("portent")){
      if(maneuverApplied)releaseResource("battle-master-ambush");
      return null;
    }
    setHeroicRerollDraft(null);
    setHeroicRerollMessage(null);
    setSelectedHeroicRerollDie(null);
    setPendingRolls((count) => count + 1);
    setRollError("");
    try {
      const holyWard=nimbus&&kind==="save"&&!isConcentrationSave&&target.startsWith("save.")&&window.confirm("Élőholt vagy démoni lény kényszeríti ki a mentődobást? Igen esetén a Szent ragyogás előnyt ad.");
      const aimed=rogueLevel>=3&&character.rogueAim&&kind==="attack";
      const opening=assassination(character,sneakPlan.first,sneakPlan.before);
      const openingEdge=kind==="initiative"&&opening.initiative||kind==="attack"&&opening.advantage;
      const psychicSave=kind==="save"&&!isConcentrationSave&&mindWard&&aberrantLevel(character)>=6;
      const spellGuard=abjurer(character)>=14&&kind==="save"&&!isConcentrationSave&&target.startsWith("save.")&&window.confirm("Varázslat ellen teszel mentődobást? Ilyenkor előnyöd van.");
      const counterSave=character.dynamo?.counter&&kind==="save"&&!isConcentrationSave&&window.confirm("Az Ellenkisüléssel kivédett varázslat ellen mentesz?");
      const mageEdge=counterSave||spellGuard||isConcentrationSave&&character.prayers?.includes("mind")||psychicSave||target==="attack.innate"||isConcentrationSave&&character.concentrationSpell?.extended;
      const rollAdjustments = mageEdge?[...derived.rollAdjustments,{type:"advantage" as const,on:target,source:"Mágus"}]:openingEdge?[...derived.rollAdjustments,{type:"advantage" as const,on:target,source:"Orgyilkosság"}]:aimed?[...derived.rollAdjustments,{type:"advantage" as const,on:target,source:"Biztos célzás"}]:holyWard?[...derived.rollAdjustments,{type:"advantage" as const,on:target,source:"Szent ragyogás"}]:kind === "attack" && character.druidMoonlightStepAdvantageUntilTurnEnd === true
        ? [...derived.rollAdjustments, { type: "advantage" as const, on: "attack", source: "Holdfénylépés" }]
        : derived.rollAdjustments;
      const sworn=kind==="attack"&&vengeance(character,3)&&(vowAttack||!!character.enmity&&window.confirm("Az Ellenségeskü célpontját támadod? "+character.enmity.name));
      const terror=kind==="attack"&&!sworn&&vengeance(character,20)&&!!character.angelRounds&&window.confirm("A Bosszúálló angyal aurájától megrémült célpontot támadsz?");
      const quarry=markedName(character);
      const tracking=target==="skill.perception"||target==="skill.survival";
      const hunt=quarry&&!sworn&&!terror&&((kind==="attack"&&rangerLevel>=17)||tracking)&&window.confirm(quarry+" · "+(tracking?"A megjelölt lényt keresed?":"A megjelölt lényt támadod?"));
      const feySave=kind==="save"&&!isConcentrationSave&&feyWard&&feyLevel(character)>=7;
      const hiddenAttack=umbral&&gloomTier>=3&&kind==="attack";
      const linkedFoe=sightTarget(character,kind);
      const foresight=linkedFoe&&window.confirm("Harc előrelátással · "+linkedFoe+" a támadás célpontja? Igen esetén előnnyel támadsz.");
      const attackAdjustments = foresight?[...rollAdjustments,{type:"advantage" as const,on:target,source:"Harc előrelátással"}]:hiddenAttack?[...rollAdjustments,{type:"advantage" as const,on:target,source:"Homálylátás"}]:feySave?[...rollAdjustments,{type:"advantage" as const,on:target,source:"Bűvös fordulat"}]:hunt?[...rollAdjustments,{type:"advantage" as const,on:target,source:"Vadász jele"}]:sworn||terror ? [...rollAdjustments,{type:"advantage" as const,on:target,source:sworn?"Ellenségeskü":"Bosszúálló angyal"}] : shadowStepAdvantage ? [...rollAdjustments, { type: "advantage" as const, on: target, source: "Árnyéklépés" }] : rollAdjustments;
      const tides=wildLevel(character)&&character.tidesReady&&!character.tidesSpent&&kind!=="damage"&&kind!=="heal"&&/d20\b/i.test(rollFormula);
      const modeAdjustments=battleMasterAdvantage||tides?
        [...attackAdjustments,{type:"advantage" as const,on:target,source:tides?"A káosz árja":"Cseles támadás"}]:attackAdjustments;
      const shotAdjustments=[...modeAdjustments];
      if(craftAdvantage)shotAdjustments.push({type:"advantage",on:target,source:craftAdvantage});
      if(eagleShot?.high)shotAdjustments.push({type:"advantage",on:target,source:"Magaslati előny"});
      if(eagleShot?.far)shotAdjustments.push({type:"disadvantage",on:target,source:"Nagy távolság"});
      let mode = kind === "damage" || kind === "heal" ? "normal" : resolveRollMode(shotAdjustments, target, modeOverride ?? rollMode);
      const orderLevel = clockLevel(character);
      const orderCha = derived.abilities.cha.modifier;
      const balance = !chosen && orderLevel && mode !== "normal" && /d20\b/i.test(rollFormula)
        && !hasIncapacitatingCondition(character.conditions)
        && clockMove(character,"balance",orderCha)!==character
        && window.confirm(label+" · Egyensúly helyreállítása? Reakcióval semlegesítheted az előnyt vagy hátrányt.");
      if (balance) mode="normal";
      if(chosen)mode="normal";
      if(viciousChoice&&viciousStrike(character,viciousChoice.weapon,mode)&&window.confirm("Kíméletlen csapás · előny helyett hátránnyal dobsz, de találat esetén kritikust érsz el. Használod?")){
        mode="disadvantage";viciousChoice.used=true;
      }
      const rollLabel=(viciousChoice?.used?"Kíméletlen csapás · ":"")+(maneuverApplied?label+" · "+maneuverLabel:label)+(chosen?" · Jóslat "+chosen:"");
      let rolledResult = await roll(rollFormula,rollLabel,{kind,mode,critical,greatWeapon:greatWeaponRoll,portent:chosen});
      if(chosen&&index!==undefined)setCharacter(prev=>usePortent(prev,index));
      if(foresight)rolledResult.label+=" · Harc előrelátással";
      if(tides){
        setCharacter(prev=>({...prev,tidesReady:false,tidesSpent:true}));
        rolledResult.label+=" · A káosz árja";
      }
      if (balance) {
        setCharacter(prev=>clockMove(prev,"balance",orderCha));
        rolledResult.label+=" · Egyensúly";
      }
      if (typeof requestTarget !== "string") {
        try {
          rolledResult = await requestTarget.after(rolledResult);
        } catch {
          setRollError("Az újradobás sikertelen. Az eredeti eredmény érvényes, pontot nem költöttél.");
        }
      }
      if (orderLevel>=14 && character.orderRounds && kind!=="damage" && kind!=="heal" &&
          rolledResult.natural!==undefined && rolledResult.natural<10 &&
          window.confirm(label+" · A rend transza: "+rolledResult.natural+" helyett 10-et használsz?")) {
        rolledResult={...rolledResult,total:tranceTotal(rolledResult.total,rolledResult.natural),
          label:rolledResult.label+" · A rend transza ("+rolledResult.natural+" → 10)",natural:10};
      }
      if(character.archVeil&&(kind==="attack"||kind==="damage"&&rolledResult.total>0))setCharacter(prev=>({...prev,archVeil:false}));
      if(kind==="attack")setRendReady(false);
      if(kind==="damage"&&rolledResult.total>0&&character.soulVeil)setCharacter(prev=>({...prev,soulVeil:false}));
      if(kind==="attack"&&opening.sneakBonus)setSneakPlan(prev=>({...prev,first:false,before:false}));
      if(aimed)setCharacter(prev=>({...prev,rogueAim:false}));
      if(hiddenAttack)setUmbral(false);
      if(feySave)setFeyWard(false);
      if(psychicSave)setMindWard(false);
      if (maneuverApplied && ambushResource) {
        setCharacter((current) => ({
          ...current,
          ...(ambushResource.expendsSuperiorityDie
            ? { fighterBattleMasterSuperiorityDiceUsed: Math.min(
                battleMasterSuperiorityDiceCount(current.classLevels.find((item) => item.classId === "fighter")?.level ?? 0),
                (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1,
              ) }
            : {}),
          ...(ambushResource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
        }));
        setAmbushPayment(null);
        setSkillManeuver(null);
      }
      if (kind === "attack" && character.druidMoonlightStepAdvantageUntilTurnEnd === true) {
        setCharacter((current) => ({ ...current, druidMoonlightStepAdvantageUntilTurnEnd: false }));
      }
      if (kind === "attack" && countsAsOwnTurnAttack) {
        setCharacter((current) => ({
          ...current,
          barbarianFirstAttackRollMadeThisTurn: true,
          ...(current.barbarianRageActive === true &&
            (current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) < 15 &&
            current.barbarianRageExtensionDue === true
            ? { barbarianRageExtendedThisTurn: true }
            : {}),
        }));
      }
      if (kind === "initiative") {
        if(bladeLevel(character)>=3)setCharacter(prev=>resetBlades(prev));
        if(armigerTier(character)>=6)setCharacter(armigerOpening);
        
        if(captainTier(character))setCharacter(prev=>recoverCaptain(prev,true));
        if(alchemyLevel>=20)setCharacter(regenerateReagents);
        if(gloomTier>=3)setCharacter(initiativeGloom);
        const monkMetabolism = derived.resources.find((resource) => resource.id === "monk.uncanny-metabolism");
        const offered = monkCanOfferUncannyMetabolism(monkLevel, monkMetabolism?.current ?? 0, true);

        const focus = derived.resources.find(resource => resource.id === "monk.monks-focus");
        setInitiativeFocus(offered && focus ? focus.current : null);
        if (!offered && monkLevel >= 15 && focus && focus.current < 4) {
                    setCharacter(prev=>recoverPerfectFocus(prev,monkLevel));



        }
      }
      const bardLevelForSuperiorInspiration = bardClassLevel(character);
      const bardInspirationResource = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
      if (kind === "initiative" && bardInspirationResource) {
        const restoredUses = superiorInspirationUsesAfterInitiative(
          bardInspirationResource.current,
          bardLevelForSuperiorInspiration,
        );
        if (restoredUses > bardInspirationResource.current) {
          setCharacter((current) => {
            const featureUses = current.resources?.featureUses ?? {};
            const currentUses = featureUses[bardInspirationResource.id] ?? bardInspirationResource.current;
            const nextUses = superiorInspirationUsesAfterInitiative(currentUses, bardLevelForSuperiorInspiration);
            return nextUses > currentUses
              ? {
                  ...current,
                  resources: {
                    ...current.resources,
                    featureUses: { ...featureUses, [bardInspirationResource.id]: nextUses },
                  },
                }
              : current;
          });
        }
      }
      if (kind === "initiative" && wildShapeResource && canArchdruidEvergreenWildShape(druidLevel, wildShapeResource.current)) {
        setCharacter((current) => {
          const featureUses = current.resources?.featureUses ?? {};
          const currentUses = featureUses[wildShapeResource.id] ?? wildShapeResource.max;
          if (currentUses > 0) return current;
          return {
            ...current,
            resources: {
              ...current.resources,
              featureUses: { ...featureUses, [wildShapeResource.id]: currentUses + 1 },
            },
          };
        });
        setSpellCastNotice("Fődruida · Örökzöld Alakváltás: kezdeményezésdobáskor visszanyertél egy Alakváltás-használatot.");
      }
      const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
      const rageResourceForPersistentRage = derived.resources.find((item) => item.id === "barbarian.rage");
      if (
        kind === "initiative" &&
        barbarianLevel >= 15 &&
        character.barbarianPersistentRageUsedSinceLongRest !== true &&
        rageResourceForPersistentRage &&
        rageResourceForPersistentRage.current < rageResourceForPersistentRage.max
      ) {
        setCharacter((current) => current.barbarianPersistentRageUsedSinceLongRest === true
          ? current
          : { ...current, barbarianPersistentRageRestorationAvailable: true });
      }
      const primalKnowledgeActive = character.barbarianRageActive === true && barbarianLevel >= 3;
      const indomitableTarget = indomitableMightTarget(target, primalKnowledgeActive);
      const starryDragonApplies = character.druidStarryFormActive === true &&
        character.druidStarryFormConstellation === "dragon" &&
        isStarryDragonEligibleRoll(kind, target, isConcentrationSave);
      const reliable=rogueLevel>=7&&kind==="skill"&&target.startsWith("skill.")&&(derived.skills[target.slice(6)]?.proficiency??0)>=1;
      const starryNatural = (starryDragonApplies||reliable) ? starryDragonMinimumD20(rolledResult.natural) : rolledResult.natural;
      const starryDragonAdjustedTotal = starryNatural !== undefined && rolledResult.natural !== undefined && starryNatural > rolledResult.natural
        ? rolledResult.total + (starryNatural - rolledResult.natural)
        : rolledResult.total;
      const starryDragonApplied = starryDragonAdjustedTotal !== rolledResult.total;
      const starryAdjustedResult: RollResult = starryDragonApplied
        ? {
            ...rolledResult,
            total: starryDragonAdjustedTotal,
            label: `${rolledResult.label} · ${reliable?"Megbízható tehetség":"Csillagforma (Sárkány)"} · minimum 10`,
            formula: `${rolledResult.formula} → ${starryDragonAdjustedTotal} (${reliable?"Zsivány":"Sárkány"})`,
          }
        : rolledResult;
      const adjustedTotal = kind === "check" || kind === "skill" || kind === "save"
        ? indomitableMightTotal(starryDragonAdjustedTotal, derived.abilities.str.score, barbarianLevel, indomitableTarget)
        : starryDragonAdjustedTotal;
      const indomitableMightApplies = adjustedTotal !== starryDragonAdjustedTotal;
      let rawResult: RollResult = indomitableMightApplies
        ? {
            ...starryAdjustedResult,
            total: adjustedTotal,
            label: `${starryAdjustedResult.label} · Legyőzhetetlen erő (${adjustedTotal})`,
            formula: `${starryAdjustedResult.formula} → ${adjustedTotal} (Legyőzhetetlen erő)`,
          }
        : starryAdjustedResult;
      if(rogueLevel>=20&&rawResult.natural!==undefined&&rawResult.natural<20&&kind!=="damage"&&kind!=="heal"&&
          derived.resources.some(r=>r.id===luckId&&r.current>0)&&window.confirm(label+" · "+rawResult.total+" — Sikertelen d20-próba volt? Elhasználod a Szerencsés fordulatot?")){
        const total=rolledResult.total+20-rawResult.natural;
        rawResult={...rawResult,natural:20,total,label:rawResult.label+" · Szerencsés fordulat",formula:rolledResult.formula+" → "+total};
        setCharacter(prev=>({...prev,resources:{...prev.resources,featureUses:{...prev.resources.featureUses,[luckId]:0}}}));
      }
      const darkLeft=darkLuck(character,derived.abilities.cha.modifier);
      if(darkLeft&&luckyRoll(kind,rawResult.natural)&&!(target==="death-save"&&(rawResult.natural===1||rawResult.natural===20))&&
        window.confirm(label+" · "+rawResult.total+" · Hozzáadsz 1d10-et a Sötét Úr szerencséjével? ("+darkLeft+" maradt)")){
        const extra=await roll("1d10","A Sötét Úr szerencséje",{kind:"check",mode:"normal"});
        rawResult={...rawResult,total:rawResult.total+extra.total,dice:[...rawResult.dice,...extra.dice],
          formula:rawResult.formula+"+1d10",label:rawResult.label+" · A Sötét Úr szerencséje +"+extra.total};
        setCharacter(prev=>({...prev,darkSpent:(prev.darkSpent??0)+1}));
      }
      let result: RollResult = kind === "save" ? { ...rawResult, target } : rawResult;
      const localRollId = globalThis.crypto.randomUUID();
      result = { ...result, localRollId, characterName: character.name, criticalThreshold };
      if (obr) {
        const [who, rollerId, color] = await Promise.all([getPlayerName(obr), obr.player.getConnectionId(), obr.player.getColor()]);
        result = { ...result, playerName: who, label: `${who} · ${rawResult.label}` };
        const parsed = parseFormula(rollFormula);
        if (!parsed) throw new Error("Érvénytelen dobásképlet.");
        const sharedRequest: RollRequest = {
          id: localRollId, characterName: character.name, sheetKind: kind, criticalThreshold,
          rollerId,
          who,
          color,
          label: rawResult.label,
          kind: kind === "attack" || kind === "damage" ? kind : "check",
          mode: mode === "advantage" ? "adv" : mode === "disadvantage" ? "dis" : "normal",
          crit: rawResult.critical,
          dice: rawResult.dice.map(({qty,sides})=>({qty,sides})),
          modifier: parsed.modifier,
        };
        const sharedResult: DiceRollResult = {
          ...sharedRequest,
          dice: rawResult.dice.map(({ qty, sides }) => ({ qty, sides })),
          values: rawResult.dice.map((die) => die.values),
          ...(rawResult.natural === undefined ? {} : { natural: rawResult.natural }),
          total: rawResult.total,
          formula: rawResult.formula,
          time: rawResult.time,
        };
        if (character.heroicInspiration === true && rawResult.dice.some((die) => die.values.length > 0)) {
          setHeroicRerollDraft({
            result: sharedResult,
            adjustments: {
              starryDragonApplies, greatWeaponRoll,
              applyIndomitable: kind === "check" || kind === "skill" || kind === "save",
              barbarianLevel,
              indomitableTarget,
              strengthScore: derived.abilities.str.score,
            },
          });
        }
        await obr.broadcast.sendMessage(ROLL_CHANNEL, sharedResult, { destination: "ALL" });
        await appendRoomLog(obr, sharedResult).catch((error) =>
          console.warn("A közös dobás naplózása nem sikerült.", error),
        );
        localOwlbearModalQueue = localOwlbearModalQueue.then(async () => {
          await openDiceModal(obr, "show", sharedResult);
          await new Promise((resolve) => setTimeout(resolve, 3700));
        }).catch((error) => console.error("A saját dobás megjelenítése nem sikerült.", error));
        await localOwlbearModalQueue;
      } else if (character.heroicInspiration === true && rawResult.dice.some((die) => die.values.length > 0)) {
        const parsed = parseFormula(formula);
        if (parsed) {
          const standaloneResult: DiceRollResult = {
          id: localRollId, characterName: character.name, sheetKind: kind, criticalThreshold,
            rollerId: "standalone",
            who: character.name || "Játékos",
            color: "",
            label,
            kind: kind === "attack" || kind === "damage" ? kind : "check",
            mode: mode === "advantage" ? "adv" : mode === "disadvantage" ? "dis" : "normal",
            crit: rawResult.critical,
            dice: rawResult.dice.map(({ qty, sides }) => ({ qty, sides })),
            modifier: parsed.modifier,
            values: rawResult.dice.map((die) => die.values),
            ...(rawResult.natural === undefined ? {} : { natural: rawResult.natural }),
            total: rawResult.total,
            formula: rawResult.formula,
            time: rawResult.time,
          };
          setHeroicRerollDraft({
            result: standaloneResult,
            adjustments: {
              starryDragonApplies, greatWeaponRoll,
              applyIndomitable: kind === "check" || kind === "skill" || kind === "save",
              barbarianLevel,
              indomitableTarget,
              strengthScore: derived.abilities.str.score,
            },
          });
        }
      }
      setRollLog((previous) => [result, ...previous].slice(0, 20));
      if(kind==="initiative"&&thief>=17)setCharacter(prev=>({...prev,thiefInitiative:result.total,thiefFirstDone:false}));
      if(kind!=="damage"&&target!=="pact.heal"){setPactHit(null);setSmiteHit(null);}
      if(character.inspiringReady&&kind!=="damage"&&label!=="Ösztönző sújtás · ideiglenes HP")
        setCharacter(prev=>({...prev,inspiringReady:false}));
      if(kind==="save"&&!label.startsWith("Élő legenda · ")&&gloryPower(character,"save")!==character&&
        window.confirm(label+" · "+result.total+"\nSikertelen mentő? Reakcióval újradobhatod. Az új eredmény kötelező.")){
        const again=await performRoll(formula,"Élő legenda · "+label,kind,false,target,mode,false,false,isConcentrationSave);
        if(again){
          setCharacter(prev=>gloryPower(prev,"save"));
          return again;
        }
      }
      if (character.monkShadowStrikePending) setCharacter(current => closeShadowStrike(current, false));
      return result;
    } catch (error) {
      console.error("A dobás nem sikerült.", error);
      setRollError(error instanceof Error ? error.message : "A dobás nem sikerült.");
      return null;
    } finally {
      if(chosen)releaseResource("portent");
      if (maneuverApplied) releaseResource("battle-master-ambush");
      setPendingRolls((count) => Math.max(0, count - 1));
    }
  }

  async function rerollWithHeroicInspiration(dieIndex: number, valueIndex: number) {
    const currentDraft = heroicRerollDraft;
    if (!currentDraft || character.heroicInspiration !== true || pendingRolls > 0) return;
    const die = currentDraft.result.dice[dieIndex];
    if (!die || currentDraft.result.values[dieIndex]?.[valueIndex] === undefined) return;
    setPendingRolls((count) => count + 1);
    setHeroicRerollMessage("Hősi ihlet · újradobás folyamatban…");
    try {
      const replacementRoll = await roll("1d" + die.sides, "Hősi ihlet · egyetlen kocka újradobása", { kind: "check" });
      const replaced = replaceRolledDie(currentDraft.result, dieIndex, valueIndex, Math.max(currentDraft.adjustments.greatWeaponRoll?3:1,replacementRoll.dice[0]?.values[0] ?? 1));
      if (!replaced) throw new Error("A kiválasztott kocka nem cserélhető.");
      let total = replaced.total;
      let natural = replaced.natural;
      if (currentDraft.adjustments.starryDragonApplies && natural !== undefined) {
        const adjustedNatural = starryDragonMinimumD20(natural);
        total += adjustedNatural - natural;
        natural = adjustedNatural;
      }
      if (currentDraft.adjustments.applyIndomitable && natural !== undefined) {
        total = indomitableMightTotal(total, currentDraft.adjustments.strengthScore, currentDraft.adjustments.barbarianLevel, currentDraft.adjustments.indomitableTarget);
      }
      const updated: DiceRollResult = {
        ...replaced,
        total,
        ...(natural === undefined ? {} : { natural }),
        formula: currentDraft.result.formula,
        time: Date.now(),
      };
      if (obr) {
        await obr.broadcast.sendMessage(ROLL_CHANNEL, updated, { destination: "ALL" });
        await appendRoomLog(obr, updated).catch((error) => console.warn("A módosított dobás naplózása nem sikerült.", error));
        localOwlbearModalQueue = localOwlbearModalQueue.then(async () => {
          await openDiceModal(obr, "show", updated);
          await new Promise((resolve) => setTimeout(resolve, 3700));
        }).catch((error) => console.error("Az újradobás megjelenítése nem sikerült.", error));
        await localOwlbearModalQueue;
      }
      setRollLog((previous) => previous.map((entry) => {
        if (entry.localRollId !== currentDraft.result.id) return entry;
        return {
          ...entry,
          dice: updated.dice.map((term, index) => ({ ...term, values: updated.values[index] ?? [] })),
          total: updated.total,
          ...(updated.natural === undefined ? {} : { natural: updated.natural }),
          formula: updated.formula,
          time: updated.time,
        };
      }));
      setCharacter((current) => ({ ...current, heroicInspiration: false }));
      setHeroicRerollDraft(null);
      setSelectedHeroicRerollDie(null);
      setHeroicRerollMessage("Hősi ihlet felhasználva. Az új eredményt kell használnod.");
    } catch (error) {
      console.error("A Hősi ihlet újradobása nem sikerült.", error);
      setHeroicRerollMessage(error instanceof Error ? error.message : "Az újradobás nem sikerült.");
    } finally {
      setPendingRolls((count) => Math.max(0, count - 1));
    }
  }

  async function performAttackRoll(attack: Character["attacks"][number], opening?: { id: OpeningManeuver; payment: ManeuverPayment; target: string; confirmed: boolean }, psiBonusAttack = false, monkBonusAttack = false, shadowFollowUp = false, extraLight = false, vengeanceReaction=false, sudden=false, quiver=false) {
    if(quiver&&(!firesQuiver(attack)||!remainingShots(character)||hasIncapacitatingCondition(character.conditions)))return;
    if (!rollReady || pendingRolls > 0) return;
    const follow=extraLight?lightFollowUp(character,attack):undefined;
    if(extraLight && (!follow || hasIncapacitatingCondition(character.conditions)))return;
    const thrown=thrownBonus(character,attack,!!throwMode[attack.id]);
    const great=greatWeapon(character,attack);
    if (shadowFollowUp && (attack.id !== fistId || !canShadowStrike(character))) return;
    if (psiBonusAttack && (!psiTelekinesisActive || !attack.weaponId || character.turnActionUsage?.bonusAction === true)) return;
    setPsiStrikeOpportunity(null);
    setPsiThrustPending(false);
    setRemarkableAthleteMovement(null);
    setHitManeuverNotice("");
    setHitManeuverSelections(previous => ({ ...previous, [attack.id]: "" }));
    if(vengeanceReaction&&(!vengeance(character,15)||!character.enmity||attack.attackType!=="melee"||throwMode[attack.id]||hasIncapacitatingCondition(character.conditions)))return;
    const breaking=sudden&&!!attack.weaponId&&hordeRange(attack)&&horde(character,attack.id,huntKey,
      targetSeparation(character.linkedMiniId,character.hunterOpening?.target??"",huntKey)??(huntFeet.trim()?Number(huntFeet):NaN));
    if(sudden&&!breaking&&!(character.gloomOrigin?validSudden(attack,extraVictim):manualSudden))return;
    if(sudden&&!breaking&&(gloomTier<11||!attack.weaponId||character.gloomExtra!==attack.id||hasIncapacitatingCondition(character.conditions)||character.hp.current<=0))return;
    const psychicBlade=attack.weaponId==="psychic-blade";
    const bladeCost=attack.id==="soul-reaction"?"reaction":attack.id==="soul-bonusAction"?"bonusAction":"action";
    if(psychicBlade&&(!soul(character).n||character.turnActionUsage?.[bladeCost]||
      bladeCost==="bonusAction"&&!character.soulSecond||character.hp.current<=0||hasIncapacitatingCondition(character.conditions)))return;
    const attackActionType = psychicBlade?bladeCost:quiver?"bonusAction":sudden?"action":vengeanceReaction?"reaction":follow==="nick"?"action":follow==="bonus" || shadowFollowUp || psiBonusAttack || monkBonusAttack ? "bonusAction" : opening?.id === "riposte" ? "reaction" : opening?.id === "feinting-attack" ? "action" : attackActionTypes[attack.id] ?? "action";
    if((paladinLevel>0||rangerLevel>0||rogueLevel>0) && attackActionType==="reaction" && character.turnActionUsage?.reaction){
      setRollError("A reakciót már felhasználtad.");return;
    }
    if(!quiver&&paladinStyleActive(character,"two-weapon-fighting") && !extraLight && !psiBonusAttack &&
      attackActionType==="bonusAction" && attack.weaponProperties?.includes("light")){
      setRollError("A Könnyű fegyver extra támadásához használd a Második fegyver gombot.");return;
    }
    const fistBonus=!shadowFollowUp && attack.id===fistId&&attackActionType==="bonusAction";
    if(fistBonus&&fistBonusBlocked)return;
    const isReactionAttack = attackActionType === "reaction";
    const mark=!sudden&&vengeance(character,3)&&attackActionType==="action"&&!extraLight?vowTarget:undefined;
    if(vengeance(character,3)&&attackActionType==="action"&&!extraLight&&(vowId||vowName.trim())&&(!mark||vow(character,mark)===character)){
      setRollError("Az eskühöz válassz 30 lábon belüli célpontot és ellenőrizd a közvetítési keretet, vagy töröld a kijelölést.");return;
    }
    const blessWeapon=!sudden&&sacredChoice===attack.id&&attackActionType==="action"&&!extraLight&&!psiBonusAttack&&!shadowFollowUp;
    const coverBonus=towerCover(character,attack,!!throwMode[attack.id],battlement);
    const replacement=siege(character,attack)?siegeChoice[attack.id]:"";
    const attacker=blessWeapon?sanctify(character,attack):character;
    if(blessWeapon&&attacker===character){setRollError("A Szent fegyver most nem aktiválható.");return;}
    const countMonk=!sudden&&!extraLight&&trackMonk&&attackActionType==="action";
    if(countMonk&&!canAttack(character,!!bonded(character,attack.id))){setRollError("Nincs több támadásod ebben az akcióban.");return;}
    const trackedEldritchKnightAction = !sudden && !extraLight && warMagicOwnTurn && attackActionType === "action";
    const countedWarMagicSource = trackedEldritchKnightAction && warMagicSource !== "extra" ? warMagicSource : undefined;
    if (hasWarMagic && character.combatActive && attackActionType === "action" && !warMagicOwnTurn) {
      setRollError("Előbb jelöld a saját köröd kezdetét."); return;
    }
    if (countedWarMagicSource && !canUseEldritchKnightAttackAction(character, countedWarMagicSource)) {
      setRollError("A kiválasztott Támadás akcióban nincs szabad támadás."); return;
    }
    const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
    const isOnOwnTurn = !isReactionAttack || reactionAttacksOnOwnTurn[attack.id] === true;
    const usesShadowStepAdvantage = character.monkShadowStepMeleeAdvantage === true && isOnOwnTurn && attack.attackType === "melee";
    const usesBrutalStrike = brutalStrikeAttackId === attack.id && isOnOwnTurn && !opening;
    const target = `attack.${attack.ability}`;
    const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
    const criticalThreshold = Math.min(dragonThreshold(character,attack),championCriticalThreshold(
      fighterLevel,
      character.subclasses?.fighter,
      isChampionCriticalEligibleAttack(attack),
    )??20);
    if (usesBrutalStrike) {
      if (brutalStrikeUsedThisTurn) {
        setRollError("Ebben a körben már kiválasztottad a Brutális csapást.");
        return;
      }
      if (barbarianLevel < 9 || attack.ability !== "str" || !character.barbarianRecklessAttackActive) {
        setRollError("A Brutális csapáshoz 9. szintű barbár, aktív Vakmerő támadás és Erő-alapú támadás szükséges.");
        return;
      }
      if (resolveRollMode(derived.rollAdjustments, target, rollMode) !== "advantage") {
        setRollError("A Brutális csapás csak akkor használható, ha ezen a támadáson ténylegesen előnyöd van, amelyről lemondhatsz.");
        return;
      }
    }
    const openingResource = opening && opening.confirmed && opening.target.trim() && !hasIncapacitatingCondition(character.conditions) && pendingRolls === 0
      && knownBattleMasterManeuvers(fighterLevel, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes(opening.id)
      && (opening.id === "feinting-attack" ? !character.turnActionUsage?.bonusAction : !character.turnActionUsage?.reaction && attack.attackType === "melee" && isWeaponOrUnarmedStrike(attack))
      ? resolveBattleMasterManeuverResource({
          fighterLevel, subclass: character.subclasses?.fighter,
          superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(fighterLevel) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
          relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
          useRelentless: opening.payment === "relentless", superiorityDieSides: battleMasterSuperiorityDieSides(fighterLevel),
        }) : null;
    if (opening && (!openingResource || !reserveResource("battle-master-ambush"))) return;
    const warMagicAttackLock = countedWarMagicSource ? `eldritch-knight-attack-${countedWarMagicSource}` : undefined;
    if (warMagicAttackLock && !reserveResource(warMagicAttackLock)) { if (opening) releaseResource("battle-master-ambush"); return; }
    try {
    const bladeEdge=isOnOwnTurn&&!usesBrutalStrike&&bladeAvailable(character,attack)&&window.confirm(attack.name+" · Felhasználod erre a fegyvertípusra a Sokoldalú fegyverforgató előnyét?");
    const bladeChoice={weapon:attack,used:false};
    const result = await performRoll(
      `1d20${signed(attackBonus(attacker, attack)+coverBonus)}`,
      `${attack.name} támadása${coverBonus?" · Fedezék +2":""}${replacement?" · "+replacement:""}${breaking?" · Hordatörő → "+(targets.find(t=>t.id===huntKey)?.name??huntKey.slice(7)):""}${sudden&&!breaking?" · Hirtelen csapás → "+(targets.find(t=>t.id===extraVictim)?.name??"kézi célpont"):""}${follow?" · Könnyű fegyver extra támadása":""}${opening ? " · " + (opening.id === "feinting-attack" ? "Cseles támadás" : "Visszavágás") + " · " + opening.target.trim() : ""}${usesBrutalStrike ? " · Brutális csapás (előny nélkül)" : ""}`,
      "attack",
      false,
      target,
      usesBrutalStrike ? "normal" : undefined,
      isReactionAttack,
      isOnOwnTurn,
      false,
      criticalThreshold ?? 20,
      opening?.id === "feinting-attack" && !usesBrutalStrike,
      usesShadowStepAdvantage && !usesBrutalStrike,
      false,vengeanceReaction||!!mark,
      eagleLevel(character)>=6&&attack.attackType==="ranged"&&!usesBrutalStrike?
        {high:window.confirm("Magaslati előny · legalább 15 lábbal a célpont fölött vagy?"),far:false}:undefined,
      bladeEdge?"Sokoldalú fegyverforgató":attack.honed&&craftTier(character)>=7&&!usesBrutalStrike?"Élezés":undefined,
      bladeChoice,
    );
    if (result) {
      if(bladeEdge)setCharacter(prev=>spendBlade(prev,attack));
      if(replacement)pickSiege(old=>({...old,[attack.id]:""}));
      if(lion(character)>=3)setCharacter(prev=>({...prev,lionHit:lionHit(attack,result.natural,criticalThreshold??20)}));
      if(pirate(character)>=3)setCharacter(prev=>recordAttack(prev,attack,!!throwMode[attack.id],result.natural));
      if(mark){setCharacter(prev=>vow(prev,mark));clearVowChoice();}
      if(!vengeanceReaction&&isReactionAttack&&attack.attackType==="melee"&&vengeance(character,7)&&result.natural!==1&&window.confirm("Találó alkalmi támadás volt? A Könyörtelen bosszúálló hatását alkalmazod?")){
        setSpellCastNotice("A célpont sebessége a kör végéig 0. Legfeljebb "+Math.floor(derived.speed/2)+" lábat mozoghatsz alkalmi támadás kiváltása nélkül.");
      }
      if(blessWeapon){setCharacter(prev=>sanctify(prev,attack));chooseSacred("");}
      if (character.subclasses?.monk === "warrior-of-mercy") {
        setMercyHit(mercyStrike(attack.id, result.natural, fistBonus && flurryAvailable, !!character.monkMercyFlurryHarmWindowActive));
        setMonkMercyHarmHitConfirmed(false);
        setMonkMercyPoison(false);
      }
      if(monkLevel>=5){
        sourceStrike(eligibleStun(attack,result.natural)?attack.name:"");
        setMonkStunningHitConfirmed(false);
      }
      setHitManeuverConfirmations(previous => ({ ...previous, [attack.id]: { confirmed: false, target: "", ac: "" } }));
      if (opening) setOpeningManeuverDrafts(previous => ({ ...previous, [attack.id]: { id: "", target: "", confirmed: false } }));
      setBattleMasterAttackOutcome(previous => ({ ...previous, [attack.id]: character.subclasses?.fighter === "battle-master" ? result.natural === 1 ? "miss" : result.natural === 20 ? "hit" : undefined : undefined }));
      setPrecisionRolls(previous => ({ ...previous, [attack.id]: { total: result.total, natural: result.natural ?? 0 } }));
      const scoredCriticalHit = result.natural !== undefined &&
        (result.natural >= (criticalThreshold ?? 20)||bladeChoice.used&&result.natural!==1&&window.confirm("Kíméletlen csapás · "+result.total+" · eltaláltad a célpontot? Találat esetén kritikus sebzést dobsz."));
      if(scoredCriticalHit&&bannerTier(character)>=3)
        setCharacter(prev=>triggerDragon(prev,attack.attackType==="melee"&&isOnOwnTurn));
      const legendHit=isOnOwnTurn&&!!attack.weaponId&&result.natural!==undefined&&!scoredCriticalHit&&gloryPower(character,"hit")!==character&&
        window.confirm(attack.name+" · "+result.total+"\nElvétetted? Az Élő legenda ebben a körben egyszer találattá teheti.");
      if(legendHit){
        setCharacter(prev=>gloryPower(prev,"hit"));
        setSpellCastNotice("Élő legenda · "+attack.name+" találat. A sebzést külön dobd.");
      }
      if(paladinLevel>=1 && isOnOwnTurn && result.natural!==undefined && (result.natural!==1||legendHit) && attack.attackType==="melee" && !character.activeWildShapeFormId)
        setSmiteHit({id:attack.id,great,critical:scoredCriticalHit,time:result.time});
      if(character.subclasses?.monk==="warrior-of-open-hand"){
        setHandHit(handOpportunity(attack.id,result.natural,fistBonus && flurryAvailable));
        setHandTarget("");
      }
      if(character.subclasses?.monk==="warrior-of-elements"){
        setElementHit(attack.id===fistId && result.natural!==1 && result.natural!==undefined && (character.monkElementRounds??0)>0
          ? {type:attack.damageType || "zúzó",critical:scoredCriticalHit,own:isOnOwnTurn,confirmed:false} : null);
      }
      setPendingCritical((previous) => ({
        ...previous,
        [attack.id]: scoredCriticalHit,
      }));
      const movementDistance = championRemarkableAthleteMovementDistance(
        fighterLevel,
        character.subclasses?.fighter,
        scoredCriticalHit,
        derived.speed,
      );
      if (movementDistance !== undefined) {
        setRemarkableAthleteMovement({
          attackName: attack.name,
          distance: movementDistance,
          rollTime: result.time,
        });
      }
      setPendingAttackContexts((previous) => ({
        ...previous,
        [attack.id]: {
          opening:sneakPlan.first,rogueMode:result.mode,rogueMiss:result.natural===1,actionType: attackActionType,
          thrown,great,...(monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0?{strike:attack}:{}),
          isOnOwnTurn,
          usesBrutalStrike,
          brutalStrikeEffect,
          brutalStrikeSecondEffect,
          ...(opening && openingResource ? { appliedManeuver: { id: opening.id, dieSides: openingResource.dieSides } } : {}),
        },
      }));
      if (isReactionAttack && brutalStrikeAttackId === attack.id) setBrutalStrikeAttackId(null);
      setCharacter((current) => {
        const tracked = countedWarMagicSource ? consumeEldritchKnightAttack(current, countedWarMagicSource) : current;
        return {
          ...recordMonkAttack(closeShadowStrike(tracked, usesShadowStepAdvantage), countMonk, fistBonus && flurryAvailable),
          ...(countMonk&&warlockLevel(tracked)>0&&!bonded(tracked,attack.id)?{ordinaryWeaponUsed:true}:{}),
          ...(psychicBlade&&isOnOwnTurn?{soulSecond:attackActionType==="action"}:{}),
          ...(quiver?fireShot(tracked,attack):{}),
          ...(sudden?{gloomExtra:undefined,gloomOrigin:undefined}:{}),
          ...(attack.weaponId&&isOnOwnTurn?hunterAttack(tracked,attack.id,huntKey,breaking):{}),
          ...((!sudden&&attackActionType==="action"||extraLight) ? afterLightAttack(tracked,attack,extraLight) : {}),
          monkShadowDarknessMoveAvailable:false,
          ...(tracked.turnActionUsage?.bonusAction && !fistBonus ? {monkFleetClosed:true}:{}),
        turnActionUsage: {
          action: (tracked.turnActionUsage?.action ?? false) || (!sudden && attackActionType === "action" && !trackedEldritchKnightAction),
          bonusAction: (tracked.turnActionUsage?.bonusAction ?? false) || attackActionType === "bonusAction" || opening?.id === "feinting-attack",
          reaction: (tracked.turnActionUsage?.reaction ?? false) || attackActionType === "reaction",
        },
        ...(openingResource?.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: Math.min(battleMasterSuperiorityDiceCount(fighterLevel), (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1) } : {}),
        ...(openingResource?.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
        };
      });
    }
    } finally { if (opening) releaseResource("battle-master-ambush"); if (warMagicAttackLock) releaseResource(warMagicAttackLock); }
  }

  function restorePsiPower(power: PsiRestorablePower) {
    if (!isPsiWarrior || pendingRolls > 0) return;
    setCharacter(current => {
      const level = current.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
      const uses = psiWarriorResourceTransition(level, current.subclasses?.fighter, current.resources?.featureUses ?? {}, "restore-power", power);
      return uses ? { ...current, resources: { ...current.resources, featureUses: uses } } : current;
    });
  }

  function usePsiPower(power: PsiRestorablePower) {
    if (!isPsiWarrior || pendingRolls > 0 || !psiPowerAvailable(power) || hasIncapacitatingCondition(character.conditions) || character.hp.current <= 0) return;
    const bonus = power === "psi-powered-leap" || power === "bulwark-of-force";
    if (bonus ? character.turnActionUsage?.bonusAction : character.turnActionUsage?.action) return;
    if (power === "telekinetic-movement" && !psiMovementEligible) return;
    if (power === "bulwark-of-force" && (!psiBulwarkConfirmed || psiBulwarkNames.length + Number(psiBulwarkSelf) < 1 || psiBulwarkNames.length + Number(psiBulwarkSelf) > psiBulwarkLimit)) return;
    setCharacter(current => {
      const level = current.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
      const uses = psiWarriorResourceTransition(level, current.subclasses?.fighter, current.resources?.featureUses ?? {}, "use-power", power);
      if (!uses || hasIncapacitatingCondition(current.conditions) || (bonus ? current.turnActionUsage?.bonusAction : current.turnActionUsage?.action)) return current;
      return {
        ...current, resources: { ...current.resources, featureUses: uses },
        turnActionUsage: { action: bonus ? current.turnActionUsage?.action ?? false : true, bonusAction: bonus || (current.turnActionUsage?.bonusAction ?? false), reaction: current.turnActionUsage?.reaction ?? false },
        psiWarriorGuardedMindAvailable: false,
        ...(power === "psi-powered-leap" ? { psiWarriorLeapActive: true } : {}),
        ...(power === "bulwark-of-force" ? { psiWarriorBulwarkRounds: 10, psiWarriorBulwarkSelf: psiBulwarkSelf, psiWarriorBulwarkTargets: psiBulwarkNames } : {}),
        ...(power === "telekinetic-master" ? { concentrationSpell: { spellId: "telekinesis", name: "Telekinézis", slotLevel: 5, duration: "10 perc", remainingSeconds: 600 }, activeDefenses: current.concentrationSpell ? removeSpellDefenses(current.activeDefenses ?? [], current.concentrationSpell.spellId) : current.activeDefenses } : {}),
      };
    });
    if (power === "telekinetic-movement") {
      const destination = psiMovementHand === "to-hand" ? "a kezedbe kerül" : psiMovementHand === "from-hand" ? "a kezedből a kiválasztott helyre kerül" : Number(psiMovementDistance) + " lábbal mozgatható a látható, szabad helyre";
      setPsiNotice(psiMovementTarget.trim() + ": " + destination + ". A térképen jelöld.");
      setPsiMovementConfirmed(false);
    }
    if (power === "psi-powered-leap") setPsiNotice("Pszionikus ugrás: repülési sebesség " + derived.speed * 2 + " láb a köröd végéig.");
    if (power === "bulwark-of-force") { setPsiNotice("Erőbástya: félfedezék 1 percig. A társak +2 AC és +2 Ügyesség mentő bónuszát a mesélő kezeli."); setPsiBulwarkConfirmed(false); }
    if (power === "telekinetic-master") setPsiNotice("Telekinézis aktív, összpontosítás legfeljebb 10 percig; körönként egy fegyveres bónusztámadás lehetséges.");
    setPsiStrikeOpportunity(null);
    setPsiThrustPending(false);
  }

  async function usePsiProtectiveField() {
    const damage = Number(psiProtectDamage);
    if (!isPsiWarrior || character.hp.current <= 0 || !psiEnergy?.current || !rollReady || pendingRolls > 0 || character.turnActionUsage?.reaction || hasIncapacitatingCondition(character.conditions)
      || !Number.isSafeInteger(damage) || damage <= 0 || !psiTargetConfirmed || (!psiProtectSelf && !psiProtectTarget.trim()) || !reserveResource(PSI_ENERGY_RESOURCE)) return;
    try {
      const result = await performRoll("1d" + psiDie, "Védőmező · " + (psiProtectSelf ? character.name : psiProtectTarget.trim()), "check", false, "psi.protective-field", "normal");
      if (!result) return;
      const reduction = Math.min(damage, psiWarriorProtectiveFieldReduction(result.total, derived.abilities.int.modifier));
      const remaining = damage - reduction;
      setCharacter(current => {
        const uses = psiWarriorResourceTransition(current.classLevels.find(item => item.classId === "fighter")?.level ?? 0, current.subclasses?.fighter, current.resources?.featureUses ?? {}, "spend-die");
        if (!uses || current.turnActionUsage?.reaction) return current;
        const updated = { ...current, resources: { ...current.resources, featureUses: uses }, turnActionUsage: { action: current.turnActionUsage?.action ?? false, bonusAction: current.turnActionUsage?.bonusAction ?? false, reaction: true } };
        return psiProtectSelf && remaining > 0 ? adjustHitPoints(updated, maxHp, "damage", remaining) : updated;
      });
      setPsiNotice("Védőmező: " + reduction + " sebzés megelőzve. " + remaining + " fennmaradó sebzés" + (psiProtectSelf ? " alkalmazva." : " – a társ karakterlapján jelöld."));
      setPsiTargetConfirmed(false); setPsiProtectDamage("");
    } finally { releaseResource(PSI_ENERGY_RESOURCE); }
  }

  async function usePsiStrike() {
    if (!isPsiWarrior || !psiEnergy?.current || !psiStrikeOpportunity || !psiStrikeTarget.trim() || character.psiWarriorStrikeUsedThisTurn || hasIncapacitatingCondition(character.conditions) || pendingRolls > 0 || !rollReady || !reserveResource(PSI_ENERGY_RESOURCE)) return;
    try {
      const result = await performRoll("1d" + psiDie + signed(derived.abilities.int.modifier), "Pszionikus csapás · " + psiStrikeTarget.trim() + " · Erő sebzés", "damage");
      if (!result) return;
      setCharacter(current => {
        const uses = psiWarriorResourceTransition(current.classLevels.find(item => item.classId === "fighter")?.level ?? 0, current.subclasses?.fighter, current.resources?.featureUses ?? {}, "spend-die");
        return uses ? { ...current, resources: { ...current.resources, featureUses: uses }, psiWarriorStrikeUsedThisTurn: true, psiWarriorGuardedMindAvailable: false } : current;
      });
      setPsiNotice(psiStrikeTarget.trim() + ": " + Math.max(0, result.total) + " erősebzés. A célpont sebzését kézzel jelöld.");
      setPsiThrustPending(fighterLevel >= 7 && result.total > 0);
      setPsiStrikeOpportunity(null);
    } finally { releaseResource(PSI_ENERGY_RESOURCE); }
  }

  function usePsiGuardedMind() {
    if (!isPsiWarrior || fighterLevel < 10 || !character.psiWarriorGuardedMindAvailable || !psiEnergy?.current || pendingRolls > 0 || character.turnActionUsage?.action || character.turnActionUsage?.bonusAction) return;
    setCharacter(current => {
      if (!current.psiWarriorGuardedMindAvailable || !current.conditions.some(condition => condition === "charmed" || condition === "frightened")) return current;
      const uses = psiWarriorResourceTransition(current.classLevels.find(item => item.classId === "fighter")?.level ?? 0, current.subclasses?.fighter, current.resources?.featureUses ?? {}, "spend-die");
      return uses ? { ...current, resources: { ...current.resources, featureUses: uses }, psiWarriorGuardedMindAvailable: false, conditions: current.conditions.filter(condition => condition !== "charmed" && condition !== "frightened") } : current;
    });
    setPsiNotice("Védett elme: a Bűvölt és Megrémült állapotokat okozó hatások megszűntek.");
  }

  async function useBattleMasterSupportManeuver(id: SupportManeuver, payment: "die" | "relentless") {
    const level = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
    const known = knownBattleMasterManeuvers(level, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes(id);
    const bonus = id === "rally" || id === "evasive-footwork";
    const reaction = id === "parry";
    const damage = Number(parryDamage);
    if (!known || pendingRolls > 0 || !rollReady || !supportConfirmed || hasIncapacitatingCondition(character.conditions)
      || (bonus && character.turnActionUsage?.bonusAction) || (reaction && character.turnActionUsage?.reaction)
      || ((id === "rally" || id === "bait-and-switch" || id === "commanders-strike") && !supportTarget.trim())
      || (reaction && (!Number.isSafeInteger(damage) || damage <= 0))) return;
    const resource = resolveBattleMasterManeuverResource({
      fighterLevel: level, subclass: character.subclasses?.fighter,
      superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(level) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
      relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
      useRelentless: payment === "relentless", superiorityDieSides: battleMasterSuperiorityDieSides(level),
    });
    if (!resource || !reserveResource("battle-master-ambush")) return;
    try {
      const name = BATTLE_MASTER_MANEUVER_OPTIONS.find(option => option[0] === id)?.[1] ?? id;
      const result = await performRoll("1d" + resource.dieSides, name + (id === "rally" || id === "bait-and-switch" || id === "commanders-strike" ? " · " + supportTarget.trim() : ""), "check", false, "battle-master.support", "normal");
      if (!result) return;
      const base = { fighterLevel: level, maneuverKnown: known, superiorityDiceAvailable: 1, superiorityDieResult: result.total, superiorityDieSides: resource.dieSides };
      const rally = id === "rally" ? resolveBattleMasterRally({ ...base, bonusActionAvailable: true, allyWithinRange: true, allyCanSeeOrHear: true }) : null;
      const parry = id === "parry" ? resolveBattleMasterParry({ ...base, damageFromAnotherCreature: true, damageFromMeleeAttackRoll: true, reactionAvailable: true, ability: parryAbility, strengthModifier: derived.abilities.str.modifier, dexterityModifier: derived.abilities.dex.modifier, incomingDamage: damage }) : null;
      const bait = id === "bait-and-switch" ? resolveBattleMasterBaitAndSwitch({ ...base, incapacitated: false, targetWilling: true, targetIncapacitated: false, targetWithinFiveFeet: true, movementAvailableFeet: 5, acBonusRecipient: baitRecipient }) : null;
      const evasive = id === "evasive-footwork" ? resolveBattleMasterEvasiveFootwork({ ...base, bonusActionAvailable: true }) : null;
      const commander = id === "commanders-strike" ? resolveBattleMasterCommandersStrike({ ...base, onOwnTurn: true, takingAttackAction: true, attackAvailableToReplace: true, companionWilling: true, companionCanSeeOrHear: true, companionReactionAvailable: true }) : null;
      if (!rally && !parry && !bait && !evasive && !commander) return;
      setCharacter(current => {
        const updated = {
          ...current,
          ...(resource.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: Math.min(battleMasterSuperiorityDiceCount(level), (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1) } : {}),
          ...(resource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
          turnActionUsage: { action: Boolean(commander) || (current.turnActionUsage?.action ?? false), bonusAction: bonus || (current.turnActionUsage?.bonusAction ?? false), reaction: reaction || (current.turnActionUsage?.reaction ?? false) },
        };
        return parry && parry.damageAfterReduction > 0 ? adjustHitPoints(updated, maxHp, "damage", parry.damageAfterReduction) : updated;
      });
      if (commander) setSupportNotice(supportTarget.trim() + " reakcióval támadhat. Találat esetén +" + commander.damageBonusOnHit + " sebzés; kritikus találatnál dobjon még egy d" + resource.dieSides + " kockát. A saját Támadás akciódból egy támadást felhasználtál; a támadásszámot és a társ reakcióját kézzel jelöld.");
      if (rally) setSupportNotice(supportTarget.trim() + ": " + rally.temporaryHitPoints + " ideiglenes ÉP. A társ karakterlapján jelöld.");
      if (parry) setSupportNotice("Hárítás: " + parry.damageReduction + " sebzés kivédve, " + parry.damageAfterReduction + " sebzés alkalmazva.");
      if (bait) {
        if (bait.acBonusRecipient === "self") setBattleMasterAcBonuses(previous => ({ ...previous, bait: Math.max(previous.bait, bait.acBonus) }));
        setSupportNotice("Helycsere: 5 láb mozgás felhasználva, alkalmi támadás nélkül. " + (bait.acBonusRecipient === "self" ? "Saját" : supportTarget.trim() + " karakterének") + " AC +" + bait.acBonus + " a következő köröd kezdetéig. A helycserét a térképen végezd.");
      }
      if (evasive) {
        setBattleMasterAcBonuses(previous => ({ ...previous, evasive: Math.max(previous.evasive, evasive.acBonus) }));
        setSupportNotice("Kitérő lábmunka: Elszakadás (Disengage), AC +" + evasive.acBonus + " a következő köröd kezdetéig.");
      }
      setSupportConfirmed(false);
      if (parry) setParryDamage("");
    } finally { releaseResource("battle-master-ambush"); }
  }

  async function performPrecisionAttack(attack: Character["attacks"][number], payment: "die" | "relentless") {
    const draft = precisionRolls[attack.id];
    const level = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
    if (!draft || draft.adjusted !== undefined || draft.natural <= 1 || draft.natural >= 20 || pendingAttackContexts[attack.id]?.appliedManeuver || battleMasterAttackOutcome[attack.id] !== "miss" || !pendingAttackContexts[attack.id] || hasIncapacitatingCondition(character.conditions) || !knownBattleMasterManeuvers(level, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes("precision-attack")) return;
    const resource = resolveBattleMasterManeuverResource({
      fighterLevel: level, subclass: character.subclasses?.fighter,
      superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(level) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
      relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
      useRelentless: payment === "relentless", superiorityDieSides: battleMasterSuperiorityDieSides(level),
    });
    if (!resource || !reserveResource("battle-master-ambush")) return;
    try {
      const result = await performRoll("1d" + resource.dieSides, "Pontos támadás · " + attack.name, "check");
      if (!result) return;
      setCharacter(current => ({ ...current,
        ...(resource.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1 } : {}),
        ...(resource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
      }));
      setPrecisionRolls(previous => previous[attack.id] === draft ? { ...previous, [attack.id]: { ...draft, adjusted: draft.total + result.total } } : previous);
      setBattleMasterAttackOutcome(previous => ({ ...previous, [attack.id]: undefined }));
    } finally { releaseResource("battle-master-ambush"); }
  }

  async function performSweepingAttack(attack: Character["attacks"][number], payment: ManeuverPayment) {
    const context = pendingAttackContexts[attack.id];
    const draft = precisionRolls[attack.id];
    const target = hitManeuverConfirmations[attack.id];
    const level = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
    const known = knownBattleMasterManeuvers(level, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes("sweeping-attack");
    const ac = Number(target?.ac);
    if (!known || !context || context.appliedManeuver || !draft || draft.adjusted !== undefined || battleMasterAttackOutcome[attack.id] !== "hit"
      || !target?.confirmed || !target.target.trim() || !target.ac.trim() || !Number.isSafeInteger(ac) || ac < 0
      || attack.attackType !== "melee" || !isWeaponOrUnarmedStrike(attack) || pendingRolls > 0 || !rollReady || hasIncapacitatingCondition(character.conditions)) return;
    const resource = resolveBattleMasterManeuverResource({
      fighterLevel: level, subclass: character.subclasses?.fighter,
      superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(level) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
      relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
      useRelentless: payment === "relentless", superiorityDieSides: battleMasterSuperiorityDieSides(level),
    });
    if (!resource || !reserveResource("battle-master-ambush")) return;
    try {
      const die = await performRoll("1d" + resource.dieSides, "Kaszáló támadás · " + target.target.trim(), "check", false, "battle-master.sweep", "normal");
      if (!die) return;
      const resolved = resolveBattleMasterSweepingAttack({
        fighterLevel: level, maneuverKnown: known, originalAttackHit: true,
        attackType: "melee-weapon", secondCreatureWithinFiveFeetOfOriginalTarget: true, secondCreatureWithinReach: true,
        originalAttackRollTotal: draft.total, secondCreatureArmorClass: draft.natural === 20 ? Math.min(ac, draft.total) : ac,
        originalDamageType: attack.damageType, superiorityDiceAvailable: 1, superiorityDieResult: die.total, superiorityDieSides: resource.dieSides,
      });
      if (!resolved) return;
      setCharacter(current => ({ ...current,
        ...(resource.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: Math.min(battleMasterSuperiorityDiceCount(level), (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1) } : {}),
        ...(resource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
      }));
      setPendingAttackContexts(previous => previous[attack.id] === context ? { ...previous, [attack.id]: { ...context, appliedManeuver: { id: "sweeping-attack", dieSides: 0 } } } : previous);
      setHitManeuverNotice("Kaszáló támadás · " + target.target.trim() + (resolved.secondaryTargetHit ? ": " + resolved.secondaryTargetDamage + " " + (DAMAGE_TYPE_LABELS[attack.damageType as DamageType] ?? attack.damageType) + " sebzés." : ": melléfogás, nincs sebzés.") + " Az eredeti célpont sebzését külön dobd.");
    } finally { releaseResource("battle-master-ambush"); }
  }

  async function performDamageRoll(attack: Character["attacks"][number], confirmLunging = false, hitManeuver?: { id: HitManeuver; payment: "die" | "relentless" }) {
    const attackContext = pendingAttackContexts[attack.id];
    if(attackContext?.strike)attack={...attackContext.strike,damageType:attack.damageType};
    if (!attackContext) {
      setRollError("Előbb dobd el a támadást, utána következhet a sebzés.");
      return;
    }
    const battleMaster = character.subclasses?.fighter === "battle-master";
    const bmLevel = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
    const outcome = battleMasterAttackOutcome[attack.id];
    const hasPrecision = precisionRolls[attack.id]?.adjusted !== undefined;
    if (battleMaster && outcome === "miss") return;
    if (confirmLunging && (hasPrecision || attackContext.appliedManeuver)) return;
    if (attackContext.appliedManeuver && outcome !== "hit") return;
    if (hitManeuver?.id === "sweeping-attack") return;
    if (hitManeuver?.id === "maneuvering-attack" && !hitManeuverConfirmations[attack.id]?.confirmed) return;
    const maneuverResource = hitManeuver && battleMaster && outcome === "hit" && !hasPrecision && !attackContext.appliedManeuver && !confirmLunging
      && !hasIncapacitatingCondition(character.conditions)
      && knownBattleMasterManeuvers(bmLevel, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes(hitManeuver.id)
      && (!(hitManeuver.id === "pushing-attack" || hitManeuver.id === "trip-attack") || isWeaponOrUnarmedStrike(attack))
      ? resolveBattleMasterManeuverResource({
          fighterLevel: bmLevel, subclass: character.subclasses?.fighter,
          superiorityDiceAvailable: Math.max(0, battleMasterSuperiorityDiceCount(bmLevel) - (character.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
          relentlessUsedThisTurn: character.fighterBattleMasterRelentlessUsedThisTurn === true,
          useRelentless: hitManeuver.payment === "relentless", superiorityDieSides: battleMasterSuperiorityDieSides(bmLevel),
        }) : null;
    if (hitManeuver && !maneuverResource) return;
    const isReactionAttack = attackContext.actionType === "reaction";
    const isOnOwnTurn = attackContext.isOnOwnTurn;
    const critical = pendingCritical[attack.id] ?? false;
    const clericLevel = character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0;
    const usesDivineStrike = !isReactionAttack && clericLevel >= 7 && character.blessedStrikes === "divine-strike" && !divineStrikeUsed;
    const rageLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
    const barbarianPath = character.subclasses?.barbarian;
    const rageBonus = character.barbarianRageActive && attack.ability === "str"
      ? rageLevel >= 16 ? 4 : rageLevel >= 9 ? 3 : 2
      : 0;
    const usesFrenzy = isOnOwnTurn && barbarianPath === "path-of-the-berserker" && rageLevel >= 3 && character.barbarianRageActive && character.barbarianRecklessAttackActive && attack.ability === "str" && !character.barbarianFrenzyUsedThisTurn;
    const usesDivineFury = isOnOwnTurn && barbarianPath === "path-of-the-zealot" && rageLevel >= 3 && character.barbarianRageActive && isWeaponOrUnarmedStrike(attack) && !character.barbarianDivineFuryUsedThisTurn;
    const usesBrutalStrike = isOnOwnTurn && attackContext.usesBrutalStrike && rageLevel >= 9 && attack.ability === "str" && character.barbarianRecklessAttackActive;
    const usesLunging = confirmLunging && lungingDieSides !== null && attackContext.actionType === "action" && isOnOwnTurn && attack.attackType === "melee" && character.subclasses?.fighter === "battle-master";
    if (confirmLunging && !usesLunging) {
      setRollError("A Kitörő támadás ehhez a sebzésdobáshoz nem használható.");
      return;
    }
    const reservationKeys: string[] = ["attack-damage:" + attack.id];
    if (maneuverResource) reservationKeys.push("battle-master-ambush");
    if (usesLunging) reservationKeys.push("battle-master-lunging-damage");
    if (usesFrenzy) reservationKeys.push("barbarian.berserker.frenzy-damage");
    if (usesDivineFury) reservationKeys.push("barbarian.zealot.divine-fury-damage");
    if (usesBrutalStrike) reservationKeys.push("barbarian.brutal-strike-damage");
    const acquiredReservations: string[] = [];
    for (const key of reservationKeys) {
      if (!reserveResource(key)) {
        acquiredReservations.forEach(releaseResource);
        return;
      }
      acquiredReservations.push(key);
    }

    try {
      if(sacred(character,attack)&&window.confirm("A Szent fegyver sebzése sugárzó legyen az eredeti helyett?"))attack={...attack,damageType:"sugárzó"};
      const damageParts = [damageFormula(character, attack)];
      const trySneak=rogueLevel>0&&sneakPlan.enabled&&!character.rogueUsed;
      const extraSneak=trySneak&&!attackContext.rogueMiss?sneak(character,attack,attackContext.rogueMode,sneakPlan.ally,sneakPlan.effects,sneakPlan.kit):undefined;
      if(trySneak&&!extraSneak){setRollError("Az Orvtámadás feltételei nem teljesülnek. Ellenőrizd a fegyvert, a dobást és a választott hatásokat, vagy kapcsold ki az Orvtámadást.");return;}
      const ambushHit=assassination(character,!!extraSneak&&!!attackContext.opening,false);
      if(ambushHit.sneakBonus)damageParts.push(String(ambushHit.sneakBonus));
      if(extraSneak?.dice)damageParts.push(extraSneak.dice+"d6");
      const victim=feyTarget.startsWith("manual:")?feyTarget.slice(7).trim().toLowerCase():targets.find(t=>t.id===feyTarget)?.id;
      const psychic=attack.weaponId&&victim?dread(character,victim):"";
      if(psychic)damageParts.push(psychic);
      const prey=hunterTier>=3&&character.hunterPrey==="slayer"&&!character.hunterUsed&&attack.weaponId;
      const injury=prey?wounded(encounterFor(character.linkedMiniId,huntKey)):undefined;
      const preyName=targets.find(t=>t.id===huntKey)?.name??(huntKey.startsWith("manual:")?huntKey.slice(7):"");
      const slayer=prey&&injury!==false&&window.confirm((preyName?preyName+" · ":"")+
        (injury?"Sérült célpont. ":"A célpontnak hiányzik HP-ja? ")+"Hozzáadod az Óriásölő +1d8 sebzését?");
      if(slayer)damageParts.push("1d8");
      const option=ambush==="off"?undefined:ambush;
      const stalker=option&&attack.weaponId?gloomStrike(character,attack.id,ambushLeft,option):null;
      const origin=targets.find(t=>t.id===ambushOrigin);
      if(stalker&&option!=="none"&&ambushOrigin&&!origin){
        setRollError("A rajtaütés célpontja már nem látható. Válassz új célpontot vagy kézi kezelést.");return;
      }
      const fearDC=8+derived.proficiencyBonus+derived.abilities.wis.modifier;
      const fearRows=stalker&&option==="fear"&&origin?fearGroup(origin,
        [...targets,{id:"self",name:character.name,distance:0}],
        id=>id==="self"?origin.distance:targetSeparation(character.linkedMiniId,origin.id,id),fearDC):[];
      if(stalker)damageParts.push(stalker.die);
      if(attackContext.thrown)damageParts.push(String(attackContext.thrown));
      const radiantStrike=paladinLevel>=11 && attack.attackType==="melee" && !character.activeWildShapeFormId;
      if(radiantStrike) damageParts.push("1d8");
      if (maneuverResource) damageParts.push("1d" + maneuverResource.dieSides);
      if (attackContext.appliedManeuver && attackContext.appliedManeuver.dieSides > 0) damageParts.push("1d" + attackContext.appliedManeuver.dieSides);
      if (usesLunging) damageParts.push(`1d${lungingDieSides}`);
      if (usesBrutalStrike) damageParts.push(rageLevel >= 17 ? "2d10" : "1d10");
      if (rageBonus) damageParts.push(String(rageBonus));
      if (usesFrenzy && rageBonus > 0) damageParts.push(barbarianFrenzyDamageFormula(rageBonus));
      if (usesDivineFury) damageParts.push(barbarianDivineFuryDamageFormula(rageLevel));
      const rageDamage = damageParts.join("+");
      const formula = usesDivineStrike
        ? divineStrikeDamageFormula(rageDamage, character.divineStrikeDamageType ?? "radiant", clericLevel)
        : rageDamage;
      const result = await performRoll(
        formula,
        `${attack.name} sebzése${ambushHit.sneakBonus?" · Orgyilkosság +"+ambushHit.sneakBonus+" "+attack.damageType:""}${extraSneak?" · Orvtámadás "+extraSneak.dice+"d6 "+extraSneak.effects.map(o=>o.name).join(", "):""}${slayer?" · Óriásölő +1d8 "+preyName:""}${stalker?" · Rettegett rajtaütő +"+stalker.die+" pszichikai":""}${psychic?" · Rémítő csapások +"+psychic+" pszichikai":""}${attackContext.great?" · Nagyfegyveres harc (minimum 3)":""}${attackContext.thrown?" · Dobófegyver +2":""}${radiantStrike?" · Sugárzó csapások +1d8":""}${attack.id===fistId||sacred(character,attack)?" · "+attack.damageType:""}${attackContext.appliedManeuver?.id === "feinting-attack" ? " · Cseles támadás" : attackContext.appliedManeuver?.id === "riposte" ? " · Visszavágás" : ""}${hitManeuver ? " · " + hitManeuverName(hitManeuver.id) : ""}${usesDivineStrike ? ` · Áldott csapás (${character.divineStrikeDamageType === "necrotic" ? "nekrotikus" : "sugárzó"})` : ""}${usesFrenzy ? " · Őrjöngés" : ""}${usesDivineFury ? ` · Isteni düh (${character.barbarianDivineFuryDamageType === "necrotic" ? "nekrotikus" : "sugárzó"})` : ""}${usesBrutalStrike ? ` · Brutális csapás (${rageLevel >= 17 ? "2d10" : "1d10"}; ${attackContext.brutalStrikeEffect === "forceful-blow" ? "Erőteljes ütés" : attackContext.brutalStrikeEffect === "hamstring-blow" ? "Térdgyengítő ütés" : attackContext.brutalStrikeEffect === "staggering-blow" ? "Megtántorító csapás" : "Páncéltörő csapás"})` : ""}`,
        "damage",
        critical,
        "damage", undefined, false, true, false, 20, false, false, !!attackContext.great,
      );
      if(result&&!attackContext.rogueMiss&&outcome!=="miss"&&bonded(character,attack.id))setPactHit({id:attack.id,critical,time:result.time});
      if(result&&soul(character).n>=17)setRendReady(attack.weaponId==="psychic-blade"&&!!extraSneak?.dice&&result.total>0);
      if(result&&extraSneak){
        setCharacter(prev=>({...prev,rogueUsed:true}));setSneakPlan(blankSneak);
        const strikeDC=8+derived.proficiencyBonus+derived.abilities.dex.modifier;
        const death=ambushHit.deathStrike?"Halálos csapás · Állóképesség-mentő NF "+strikeDC+" · Siker "+result.total+" · Kudarc "+(2*result.total)+" sebzés. ":"";
        if(death||extraSneak.effects.length)setSpellCastNotice(death+(extraSneak.effects.length?"Ravasz csapás · NF "+strikeDC+" · ":"")+extraSneak.effects.map(o=>o.name+" — "+o.rule+(o.id==="trip"&&trickster>=13&&character.trickHand?" A kéztől 5 lábon belül egy másik lény is buktatható.":"")).join(" "));
      }
      if(result&&slayer)setCharacter(prev=>({...prev,hunterUsed:true}));
      if(result&&stalker&&option){
        setCharacter(prev=>{
          const next=gloomStrike(prev,attack.id,ambushLeft,option)?.next;
          if(!next)return prev;
          return {...next,gloomOrigin:option==="attack"?origin?.id:undefined,
            gloomFear:[...(prev.gloomFear??[]).filter(e=>!fearRows.some(t=>t.id===e.id)),...fearRows]};
        });
        setAmbushOrigin("");setExtraVictim("");setManualSudden(false);
        setAmbush("off");
        if(option==="fear")setSpellCastNotice("Tömeges félelem · A célpont és a tőle 10 lábon belüli lények Bölcsesség-mentőt dobnak. NF "+(8+derived.proficiencyBonus+derived.abilities.wis.modifier)+". Kudarc esetén a következő köröd kezdetéig megrémülnek.");
      }
      if(result&&psychic&&victim){
        setCharacter(prev=>recordDread(prev,victim));
        setFeyTarget("");
      }
      if (result && maneuverResource && hitManeuver) {
        setCharacter(current => ({ ...current,
          ...(maneuverResource.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: Math.min(battleMasterSuperiorityDiceCount(bmLevel), (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1) } : {}),
          ...(maneuverResource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
        }));
        const dc = battleMasterSaveDc(bmLevel, derived.proficiencyBonus, derived.abilities.str.modifier, derived.abilities.dex.modifier, character.fighterBattleMasterSaveAbility ?? "str");
        setHitManeuverNotice(hitManeuverName(hitManeuver.id) + " · " + HIT_MANEUVER_EFFECTS[hitManeuver.id] + (hitManeuver.id === "distracting-strike" || hitManeuver.id === "maneuvering-attack" ? "" : " Mentési DC: " + dc));
      }
      if (result && usesLunging) setCharacter((current) => ({ ...current, fighterBattleMasterLungingDieSides: undefined }));
      if (usesDivineStrike && result) setDivineStrikeUsed(true);
      if (result && usesFrenzy) setCharacter((current) => ({ ...current, barbarianFrenzyUsedThisTurn: true }));
      if (result && usesDivineFury) setCharacter((current) => ({ ...current, barbarianDivineFuryUsedThisTurn: true }));
      if (result && usesBrutalStrike) {
        setCharacter((current) => ({ ...current, barbarianBrutalStrikeUsedThisTurn: true }));
        const effectDescriptions = {
          "forceful-blow": "Erőteljes ütés: a célpont 15 lábbal hátralökődik; ezután legfeljebb fél sebességgel egyenesen felé mozoghatsz alkalmi támadás kiváltása nélkül.",
          "hamstring-blow": "Térdgyengítő ütés: a célpont sebessége 15 lábbal csökken a következő köröd kezdetéig. Egy célponton egyszerre csak egy Térdgyengítő ütés hat; mindig a legutóbbi érvényesül.",
          "staggering-blow": "Megtántorító csapás: a célpont hátrányt kap a következő mentődobására, és nem hajthat végre alkalmi támadást a következő köröd kezdetéig.",
          "sundering-blow": "Páncéltörő csapás: a következő köröd kezdete előtt egy másik lény következő támadódobása +5 bónuszt kap a célpont ellen. Egy támadódobás legfeljebb egy Páncéltörő csapás bónuszt kaphat.",
        } as const;
        setBrutalStrikeMessage([effectDescriptions[attackContext.brutalStrikeEffect], ...(rageLevel >= 17 ? [effectDescriptions[attackContext.brutalStrikeSecondEffect]] : [])].join(" "));
        setBrutalStrikeAttackId(null);
      }
      if (result) {
        if(!attackContext.rogueMiss&&outcome!=="miss"&&bladeLevel(character)>=3&&attack.bane&&attack.masterwork&&attack.masterworkActive!==false&&
          window.confirm("Vesztőrúna · "+bladeFoes[attack.bane]+" típusú lény sérült ettől a fegyvertől?"))
          await performRoll("1d6",attack.name+" · Vesztőrúna · erősebzés","damage",critical);
        if(!attackContext.rogueMiss&&outcome!=="miss"&&craftTier(character)>=7){
          const extra=enchant(character,attack,attack.rune==="blessed"&&window.confirm("A célpont élőholt vagy fiend (alsóbb síkok lénye)?"));
          const rolled=extra?await performRoll(extra.formula,attack.name+" · "+extra.type+" bűvölés","damage",critical):null;
          if(attack.honed&&(result.total>0||(rolled?.total??0)>0))
            setCharacter(p=>({...p,attacks:p.attacks.map(w=>w.id===attack.id?{...w,honed:false}:w)}));
          if(extra?.vampire&&rolled&&rolled.total>0){
            const dealt=Number(window.prompt("Mennyi nekrotikus sebzést szenvedett az ellenség a bűvöléstől? Ennyi ÉP-t gyógyulsz.",String(rolled.total)));
            if(Number.isSafeInteger(dealt)&&dealt>0)setCharacter(p=>adjustHitPoints(p,maxHp,"healing",dealt));
          }
        }
        if (isPsiWarrior && isOnOwnTurn && attack.weaponId && result.total > 0 && !character.psiWarriorStrikeUsedThisTurn) { setPsiStrikeOpportunity({ attack: attack.name }); setPsiStrikeTarget(""); }
        if (critical) setPendingCritical((previous) => ({ ...previous, [attack.id]: false }));
        setPendingAttackContexts((previous) => {
          const next = { ...previous };
          delete next[attack.id];
          return next;
        });
        setAttackActionTypes((previous) => ({ ...previous, [attack.id]: "action" }));
        setReactionAttacksOnOwnTurn((previous) => ({ ...previous, [attack.id]: false }));
      }
    } finally {
      acquiredReservations.forEach(releaseResource);
    }
  }

  const portraitPicker = useRef<HTMLInputElement>(null);
  const portrait = useMemo(() => readPortrait(character.portraitId), [character.portraitId]);
  const [portraitBusy, setPortraitBusy] = useState(false);
  const [portraitError, setPortraitError] = useState("");
  const portraitRevision = useRef(0);

  async function changePortrait(file?: File) {
    const revision = ++portraitRevision.current;
    setPortraitBusy(true);
    setPortraitError("");
    try {
      const data = file ? await makePortrait(file) : undefined;
      if (revision !== portraitRevision.current) return;
      const portraitId = data ? storePortrait(data) : undefined;
      setCharacter(current => ({ ...current, portraitId }));
      setDraft(current => current ? { ...current, portraitId } : current);
      removePortrait(character.portraitId);
    } catch {
      setPortraitError("A portré módosítása nem sikerült. Ellenőrizd a tárhelyet, és válassz legfeljebb 12 MB-os JPG, PNG vagy WebP képet.");
    } finally {
      setPortraitBusy(false);
    }
  }

  function exportCharacter() {
    const blob = new Blob([JSON.stringify({ ...character, portraitId: undefined, portraitJpeg: portrait }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${character.name.trim().replace(/[^\w-]+/g, "-") || "karakter"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importCharacter(file?: File) {
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Érvénytelen karakteradat.");
      const { portraitJpeg, ...fields } = raw;
      const imported = normalizeCharacter({ ...fields, portraitId: undefined }, loadedContent);
      if (!imported) throw new Error("Érvénytelen karakteradat.");
      let message = "A karakter importálása sikerült.";
      if (portraitJpeg !== undefined) {
        try {
          if (!isPortrait(portraitJpeg)) throw new Error();
          imported.portraitId = storePortrait(portraitJpeg);
        } catch {
          message = "A karaktert betöltöttem, de a portrét nem sikerült menteni.";
        }
      }
      portraitRevision.current++;
      setPortraitError("");
      setDraft(null);
      setBattleMasterAcBonuses({ bait: 0, evasive: 0 });
      setSupportNotice("");
      setSupportConfirmed(false);
      if (obr) await savePlayerTokenRecord(obr, imported);
      setCharacter(imported);
      setImportMessage(message);
    } catch (error) {
      console.error("Karakter importálása nem sikerült.", error);
      setImportMessage("A fájl nem olvasható karakteradatként.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  function readEditorPack(): ContentPack | null {
    try {
      const raw: unknown = JSON.parse(contentJson);
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        setContentErrors(["A tartalomcsomag gyökere JSON-objektum legyen."]);
        return null;
      }
      const result = validateContentPack({
        ...(raw as Record<string, unknown>),
        id: contentId,
        name: contentName,
        source: contentSource,
      });
      if (!result.success) {
        setContentErrors(result.errors);
        return null;
      }
      setContentErrors([]);
      return result.data;
    } catch (error) {
      console.error("A tartalomcsomag JSON feldolgozása nem sikerült.", error);
      setContentErrors(["A JSON szintaktikailag hibás."]);
      return null;
    }
  }

  function saveContentPack(event: FormEvent) {
    event.preventDefault();
    const pack = readEditorPack();
    if (!pack) return;
    const next = [
      ...contentPacks.filter((item) => item.id !== editingPackId && item.id !== pack.id),
      pack,
    ];
    if (!saveContentPacks(next)) {
      setContentMessage("A tartalomcsomag mentése nem sikerült.");
      return;
    }
    setContentPacks(next);
    setEditingPackId(pack.id);
    setContentJson(JSON.stringify(pack, null, 2));
    setContentMessage("A tartalomcsomag mentése sikerült.");
  }

  async function importContentPack(file?: File) {
    if (!file) return;
    try {
      const raw: unknown = JSON.parse(await file.text());
      const result = validateContentPack(raw);
      if (!result.success) {
        setContentErrors(result.errors);
        setContentMessage("A tartalomcsomag nem felel meg a sémának.");
        return;
      }
      const pack = result.data;
      const next = [...contentPacks.filter((item) => item.id !== pack.id), pack];
      if (!saveContentPacks(next)) {
        setContentMessage("A tartalomcsomag mentése nem sikerült.");
        return;
      }
      setContentPacks(next);
      setEditingPackId(pack.id);
      setContentId(pack.id);
      setContentName(pack.name);
      setContentSource(pack.source);
      setContentJson(JSON.stringify(pack, null, 2));
      setContentErrors([]);
      setContentMessage("A tartalomcsomag importálása sikerült.");
    } catch (error) {
      console.error("Tartalomcsomag importálása nem sikerült.", error);
      setContentErrors(["A fájl nem olvasható érvényes JSON-ként."]);
      setContentMessage("A tartalomcsomag importálása nem sikerült.");
    } finally {
      if (contentImportRef.current) contentImportRef.current.value = "";
    }
  }

  function exportContentPack() {
    const pack = readEditorPack();
    if (!pack) return;
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${pack.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function selectContentPack(id: string) {
    const pack = contentPacks.find((item) => item.id === id);
    if (!pack) {
      setEditingPackId(null);
      setContentId(EMPTY_CONTENT_PACK.id);
      setContentName(EMPTY_CONTENT_PACK.name);
      setContentSource(EMPTY_CONTENT_PACK.source);
      setContentJson(JSON.stringify(EMPTY_CONTENT_PACK, null, 2));
      setContentErrors([]);
      setContentMessage("");
      return;
    }
    setEditingPackId(pack.id);
    setContentId(pack.id);
    setContentName(pack.name);
    setContentSource(pack.source);
    setContentJson(JSON.stringify(pack, null, 2));
    setContentErrors([]);
    setContentMessage("");
  }

  function deleteContentPack() {
    if (!editingPackId) return;
    const next = contentPacks.filter((pack) => pack.id !== editingPackId);
    try {
      deriveSheet(character, [BUILTIN_CONTENT, ...next]);
    } catch (error) {
      console.error("A használt tartalomcsomag nem törölhető.", error);
      setContentMessage(
        "A csomag a karakter által használt szabályt tartalmaz. Előbb módosítsd a karaktert.",
      );
      return;
    }
    if (!saveContentPacks(next)) {
      setContentMessage("A tartalomcsomag törlése nem sikerült.");
      return;
    }
    setContentPacks(next);
    selectContentPack("");
    setContentMessage("A helyi tartalomcsomag törölve.");
  }

  function addContentEntity() {
    if (!entityId.trim() || !entityName.trim()) {
      setContentErrors(["Az új elem azonosítója és neve kötelező."]);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(contentJson);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("A tartalomcsomag JSON-objektum legyen.");
      }
      const pack = parsed as Record<string, unknown>;
      const existing = pack[entityCollection];
      if (!Array.isArray(existing)) {
        throw new Error(`A(z) ${entityCollection} mezőnek tömbnek kell lennie.`);
      }
      if (
        existing.some(
          (entity) =>
            entity && typeof entity === "object" && "id" in entity && entity.id === entityId.trim(),
        )
      ) {
        setContentErrors(["Ez az azonosító már szerepel ebben a tartalomcsomagban."]);
        return;
      }
      const base = {
        id: entityId.trim(),
        name: entityName.trim(),
        source: contentSource,
        features: [],
      };
      const newEntity: Record<string, unknown> = {
        classes: {
          ...base,
          hitDie: 8,
          primaryAbilities: [],
          savingThrows: [],
          skillChoices: 0,
          skillOptions: [],
          spellcasting: { casterType: "none" },
        },
        subclasses: { ...base, classId: entityClassId },
        species: { ...base, size: "medium", speed: 30 },
        backgrounds: { ...base, abilityOptions: [], skills: [] },
        feats: base,
        items: { ...base, category: "other" },
        spells: {
          ...base,
          level: 0,
          castingTime: "1 akció",
          range: "Önmagad",
          components: { verbal: false, somatic: false, material: false, materialDescription: "" },
        },
      }[entityCollection] as Record<string, unknown>;
      setContentJson(
        JSON.stringify({ ...pack, [entityCollection]: [...existing, newEntity] }, null, 2),
      );
      setEntityId("");
      setEntityName("");
      setContentErrors([]);
      setContentMessage(
        "Az elem bekerült a JSON-szerkesztőbe. Mentés előtt egészítsd ki szükség szerint.",
      );
    } catch (error) {
      console.error("Az új tartalomelem hozzáadása nem sikerült.", error);
      setContentErrors([
        error instanceof Error ? error.message : "A tartalomelem hozzáadása nem sikerült.",
      ]);
    }
  }

  const savingThrowsPanel = (
              <div className="ddb-saving-grid">
                {ABILITIES.map(({ id, name }) => (
                  <div className="ddb-skill-row" key={id}>
                    <button
                      type="button"
                      className={`ddb-proficiency-toggle ${character.saves[id] ? "is-proficient" : ""}`}
                      aria-label={`${name} mentődobás jártasságának váltása`}
                      aria-pressed={character.saves[id] > 0}
                      onClick={() =>
                        setCharacter({
                          ...character,
                          saves: { ...character.saves, [id]: character.saves[id] ? 0 : 1 },
                        })
                      }
                    >
                      {character.saves[id] ? "J" : "·"}
                    </button>
                    <span>{name}</span>
                    <button
                      className="ddb-row-roll"
                      type="button"
                      disabled={!rollReady}
                      aria-label={`${name} mentődobás: ${signed(derived.savingThrows[id].bonus)}`}
                      onClick={() =>
                        void performRoll(
                          `1d20${signed(derived.savingThrows[id].bonus)}`,
                          `${name} mentődobás`,
                          "save",
                          false,
                          `save.${id}`,
                        )
                      }
                    >
                      {signed(derived.savingThrows[id].bonus)}
                    </button>
                  </div>
                ))}
              </div>
  );
  const shieldHit=thoughtShield(character,hpAmount,shieldSource);
  const defenseGroups = (Object.keys(DEFENSE_KIND_LABELS) as DefenseKind[]).map(kind => {
    const types = new Set<string>(kind === "resistance" ? derived.damageResistances : []);
    if(kind==="immunity"&&venomLevel(character)>=10)types.add("poison");
    for (const defense of character.activeDefenses ?? []) {
      if (defense.active && defense.kind === kind) types.add(defense.damageType);
    }
    return { kind, types: [...types] };
  });
  const activeClassTheme = getClassTheme(editing && draft ? draft.classId : character.classId); 
  const hasWildShapePage = character.classLevels.some((entry) => entry.classId === "druid");
  const tabs = [
    { id: "overview", label: "Áttekintés", icon: UserRound },
    { id: "combat", label: "Harc", icon: Swords },
    { id: "spells", label: "Varázslatok", icon: BookOpen },
    { id: "equipment", label: "Felszerelés", icon: Backpack },
    { id: "wild-shape", label: "Vad alak", icon: PawPrint },
    { id: "log", label: "Dobásnapló", icon: Dices },
    { id: "other", label: "Jegyzetek", icon: ScrollText },
  ] as const;
  const visibleTabs = tabs.filter(({ id }) =>
    (id !== "spells" || canUseSpellbook) && (id !== "wild-shape" || hasWildShapePage));
  const page = visibleTabs.some((tab) => tab.id === activePage) ? activePage : "overview";
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLButtonElement>('[aria-current="page"]');
    if (nav && current) nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, [page, editing, canUseSpellbook, hasWildShapePage]);

  return (
    <main
      className="ddb-app"
      data-spell-tab={spellTab && !editing ? "true" : "false"}
      data-character-page={page}
      data-class-theme={activeClassTheme.id}
    >
      <ClassAmbientLayer theme={activeClassTheme} />
      <header className="ddb-topbar">
        <div className="ddb-brand">
          <span className="ddb-brand-mark">
            <ClassIcon icon={activeClassTheme.icon} size={16} />
          </span>
          <span>
            Adventure’n’<b>Sheet</b>
          </span>
        </div>
        <button type="button" className="ans-sheet-return" onClick={() => { if (!editing || window.confirm("A nem mentett módosítások elvesznek. Visszatérsz a főmenübe?")) onReturn(); }}>‹ Főmenü</button>
      </header>
      <div className="sheet-dock">
        <nav ref={navRef} className="ddb-nav ddb-page-nav" aria-label="Karakterlap oldalai">
          {visibleTabs.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={!editing && page === id ? "active" : ""}
              aria-current={!editing && page === id ? "page" : undefined}
              onClick={() => {
                setActivePage(id);
                setSpellTab(false);
                setEditing(false);
                window.scrollTo(0, 0);
              }}>
              <Icon size={18} aria-hidden="true" />{label}
            </button>
          ))}
          <button type="button" aria-current={editing ? "page" : undefined} className={editing ? "active" : ""}
            onClick={() => { setSpellTab(false); if (!draft) openEditor(); else setEditing(true); window.scrollTo(0, 0); }}>
            <Pencil size={17} aria-hidden="true" />Karakteralkotó
          </button>
        </nav>
        <dialog ref={hpDialog} className="combat-hp-dialog" aria-labelledby="hp-dialog-title">
          <h2 id="hp-dialog-title">Életerő módosítása</h2>
          <p>{Math.min(character.hp.current, maxHp)} / {maxHp} ÉP · {character.hp.temp} ideiglenes ÉP</p>
          <label>Mennyiség
            <input ref={hpInput} type="number" step="1" min="1" inputMode="numeric" placeholder="0"
              value={hpAdjustmentAmount} onChange={event => setHpAdjustmentAmount(event.target.value)} />
          </label>
          {smithArmor.ward==="adamantine"&&<strong>Adamantin · normál találat sebzését add meg kritikus helyett.</strong>}
          {smithArmor.reinforced&&<small>Első zúzó, szúró vagy vágó sebzés · válaszd ki a típust és add meg a teljes sebzést.</small>}
          {smithArmor.resistance&&<small>Ellenállás · {DAMAGE_TYPE_LABELS[smithArmor.resistance]} · teljes sebzést adj meg.</small>}
          {(smithArmor.resistance||smithArmor.reinforced||hunterTier>=15||venomLevel(character)>=10||rancher(character)>0||bomber(character)>=10&&character.blastShield)&&<>
            <select aria-label="Beérkező sebzés típusa" value={hunterType??""} onChange={e=>{setHunterType((e.target.value||undefined) as DamageType|undefined);setHunterReact(false);}}>
              <option value="">Sebzéstípus nélkül</option>{DAMAGE_TYPES.map(t=><option key={t} value={t}>{DAMAGE_TYPE_LABELS[t]}</option>)}
            </select>
            {venomLevel(character)>=10&&<small>Méregsebzésre immunis</small>}
            {rancher(character)>0&&<small>Savellenállás · teljes savsebzést adj meg</small>}
            {bomber(character)>=10&&character.blastShield&&<small>Robbanáspajzs · {DAMAGE_TYPE_LABELS[character.blastShield]} · teljes sebzést adj meg</small>}
            {hunterTier>=15&&(character.hunterWard?<small>Ellenállás a kör végéig · {DAMAGE_TYPE_LABELS[character.hunterWard]}</small>:
              <label><input type="checkbox" disabled={!hunterType||character.turnActionUsage?.reaction||character.hp.current<=0||hasIncapacitatingCondition(character.conditions)}
                checked={hunterReact} onChange={e=>setHunterReact(e.target.checked)}/>Fejlett védelem · Reakció · Teljes sebzést adj meg</label>)}
          </>}
          {(tower(character)>=10||alchemyLevel>=7||daggerTier(character)>=10)&&<label>Mentődobás · teljes sebzést adj meg
            <select value={alchemyDefense} onChange={e=>{setAlchemyDefense(e.target.value);setRogueDefense("")}}>
              <option value="">Normál sebzés</option>
              {tower(character)>=10&&<>
               <option disabled={alchemyBlocked} value="con-success">Szívósság · sikeres felező Állóképesség-mentő (0)</option>
               <option disabled={alchemyBlocked} value="con-fail">Szívósság · elbukott felező Állóképesség-mentő (fél)</option>
              </>}
              {(alchemyLevel>=7||daggerTier(character)>=10)&&<>
              <option disabled={alchemyBlocked} value="success">Elkerülés · sikeres felező Ügyesség-mentő (0)</option>
              <option disabled={alchemyBlocked} value="fail">Elkerülés · elbukott felező Ügyesség-mentő (fél)</option>
              </>}
              {alchemyLevel>=11&&<option value="own">Saját bomba · automatikus siker, nincs sebzés</option>}
            </select></label>}
          {!alchemyDefense&&rogueLevel>=5&&character.hp.current>0&&!hasIncapacitatingCondition(character.conditions)&&<label>Zsivány · teljes sebzést adj meg
            <select value={rogueDefense} onChange={e=>setRogueDefense(e.target.value)}>
              <option value="">Normál</option>
              <option value="dodge" disabled={character.turnActionUsage?.reaction}>Látható támadó találata · Ösztönös kitérés (reakció)</option>
              {rogueLevel>=7&&<><option value="success">Felezhető sebzés · sikeres Ügyesség-mentő (0)</option><option value="fail">Felezhető sebzés · elbukott Ügyesség-mentő (fél)</option></>}
            </select></label>}
          <SentinelControl c={character} change={setCharacter}/>
          {oldLevel(character)>=10&&<fieldset>
            <legend>Gondolatpajzs · pszichikai sebzés</legend>
            <small>A fenti mezőbe az ellenállás előtti összeget írd.</small>
            <label><input type="checkbox" checked={shieldSource} onChange={e=>setShieldSource(e.target.checked)}/> Lény okozta</label>
            <button type="button" disabled={!shieldHit} onClick={()=>{
              if(!shieldHit||!hpDialog.current?.open)return;
              setCharacter(prev=>adjustHitPoints(prev,maxHp,"damage",shieldHit.taken));
              setShieldNotice("Gondolatpajzs · Elszenvedett sebzés: "+shieldHit.taken+
                (shieldSource?" · A támadónak felírandó sebzés: "+shieldHit.reflected:" · Nincs visszasebzés."));
              hpDialog.current.close();
            }}>Pszichikai sebzés alkalmazása{shieldHit?" · "+shieldHit.taken+(shieldSource?" · vissza "+shieldHit.reflected:""):""}</button>
          </fieldset>}
          {archLevel(character)>=10&&<button type="button" disabled={!validHpAmount||archWard(character)===character||hasIncapacitatingCondition(character.conditions)} onClick={()=>{
            if(!window.confirm("Most talált el egy látható támadó? A megadott teljes sebzést felezed."))return;
            const taken=Math.floor(hpAmount/2);
            const dc=8+derived.proficiencyBonus+derived.abilities.cha.modifier;
            setCharacter(prev=>{
              const ward=archWard(prev);
              return ward===prev||!taken?ward:adjustHitPoints(ward,maxHp,"damage",taken);
            });
            setArchNotice("Tündéri védelem · "+taken+" elszenvedett sebzés. A támadót BÖL mentőre kényszerítheted (NF "+dc+"). Kudarcra "+taken+" pszichikai sebzést kap.");
            hpDialog.current?.close();
          }}>Tündéri védelem · Reakció{validHpAmount?" · −"+Math.floor(hpAmount/2)+" ÉP":""}</button>}
          {abjurer(character)>=14&&<button type="button" disabled={!validHpAmount} onClick={()=>{
            setCharacter(prev=>adjustHitPoints(prev,maxHp,"damage",Math.floor(hpAmount/2)));
            hpDialog.current?.close();
          }}>Varázslat sebzése · ellenállással {validHpAmount?Math.floor(hpAmount/2):"–"} ÉP</button>}
          <div className="combat-hp-buttons">
            {(["damage", "healing"] as const).map(type => {
              const preview=type==="damage"?incomingDamage():hpAmount;
              const next = type==="damage"&&rogueLevel>=5&&rogueDefense?rogueDamage(character,maxHp,preview,rogueDefense):type==="damage"&&hunterTier>=15?hunterDamage(character,maxHp,preview,hunterType,hunterReact):adjustHitPoints(character, maxHp, type, preview);
              return <button type="button" key={type} disabled={!validHpAmount} onClick={() => applyHpChange(type)}>
                {type === "damage" ? "− Sebzés" : "+ Gyógyítás"}
                {validHpAmount && <small>{next.hp.current} ÉP · {next.hp.temp} ideiglenes</small>}
              </button>;
            })}
          </div>
          {abjurer(character)>=3&&character.arcaneWard!==undefined?<small>Arkán védőburok · {character.arcaneWard} ÉP. Az ellenállások után a burok, majd az ideiglenes ÉP fogy.</small>:<small>A sebzés először az ideiglenes ÉP-t csökkenti. A gyógyítás a maximális ÉP-ig hat.</small>}
          <button type="button" className="ddb-secondary-button" onClick={() => hpDialog.current?.close()}>Mégse</button>
        </dialog>
        {!editing&&oldLevel(character)>=10&&shieldNotice&&<button type="button" onClick={()=>setShieldNotice("")}>{shieldNotice} ×</button>}
      {!editing && <div className="sheet-vitals" role="group" aria-label="Harci értékek">
          <button type="button" className="sheet-life" onClick={showHpControls} aria-haspopup="dialog" disabled={!hydrated}>
            <Heart aria-hidden="true" size={17} /><span>ÉP ±</span>
            <strong>{Math.min(character.hp.current, maxHp)} / {maxHp}{character.hp.temp > 0 && <em> +{character.hp.temp}</em>}</strong>
            <progress aria-label="Életerő" max={Math.max(1, maxHp)} value={Math.max(0, Math.min(character.hp.current, maxHp))} />
          </button>
          <div><Shield size={17} aria-hidden="true" /><span>Páncél</span><strong>{armorClass}</strong></div>
          <button type="button" disabled={!rollReady || isRolling} aria-label={`Kezdeményezés dobása ${signed(derived.initiative)}`}
            onClick={() => void performRoll(`1d20${signed(derived.initiative)}`, "Kezdeményezés", "initiative")}>
            <Dices size={17} aria-hidden="true" /><span>Kezdeményezés</span><strong>{signed(derived.initiative)}</strong>
          </button>
          <div><Footprints size={17} aria-hidden="true" /><span>Sebesség</span><strong>{derived.speed} láb</strong></div>
        </div>}
      </div>

      {!editing && (
        <>
<section className="ddb-character-banner">
        <ClassBannerOrnaments theme={activeClassTheme} />
        <input ref={portraitPicker} type="file" hidden accept="image/jpeg,image/png,image/webp"
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void changePortrait(file);
          }} />
        <button type="button" className="ddb-avatar sheet-portrait" disabled={!hydrated || portraitBusy}
          aria-label={portrait ? "Portré cseréje" : "Portré feltöltése"}
          title={portrait ? "Portré cseréje" : "Portré feltöltése"}
          onClick={() => portraitPicker.current?.click()}>
          <ClassCrestFrame theme={activeClassTheme} />
          {portrait ? <img src={portrait} width={80} height={80} alt="" /> :
            (character.name.trim().charAt(0).toLocaleUpperCase("hu") || "?")}
          <span className="ddb-avatar-glyph" aria-hidden="true">
            <ClassIcon icon={activeClassTheme.icon} size={12} />
          </span>
        </button>
        <div className="ddb-character-title">
          {portraitError && <p role="alert">{portraitError}</p>}
          <span className="ddb-eyebrow">{characterClass.name} · {character.level}. szint</span>
          <h1>{character.name}</h1>
          <p>
            {character.alignment
              ? `${CHARACTER_OPTIONS.alignments.find((item) => item.id === character.alignment)?.name ?? character.alignment} · `
              : ""}
            {background.feat}
          </p>
          <span className="ddb-class-tagline">
            <ClassIcon icon={activeClassTheme.icon} size={11} />
            {activeClassTheme.tagline}
          </span>
        </div>
        <details className="sheet-profile"><summary>{levelUpEligible ? "Szintlépés elérhető" : "Karakteradatok és fejlődés"}</summary>
          <div className="ddb-character-token-panel" role="group" aria-label="Karaktertoken hozzárendelése" aria-busy={characterTokenBusy}>
            <strong>Karaktertoken</strong>
            <small className="ddb-token-status">{character.linkedToken ? `Hozzárendelve: ${character.linkedToken.name}` : "Nincs token hozzárendelve."}</small>
            <small>A térképen a token menüjében válaszd a „Karakterlaphoz rendelés” lehetőséget, vagy használd az alábbi gombokat. Csak a Karakterek réteg látható képtokenjei használhatók.</small>
            <button type="button" className="ddb-secondary-button" disabled={!obr || characterTokenBusy || !hydrated}
              onClick={() => void assignCharacterMapToken()}>{character.linkedToken ? "Kijelölt tokenre cserélés" : "Kijelölt token hozzárendelése"}</button>
            <button type="button" className="ddb-secondary-button" disabled={!obr || characterTokenBusy || !hydrated}
              onClick={() => void showAssignableTokens()}>Token választása listából</button>
            {assignableTokens && assignableTokens.tokens.length > 0 && <>
              <label htmlFor="character-token-picker">Saját karaktertoken</label>
              <select id="character-token-picker" value={assignableTokenId} disabled={characterTokenBusy}
                onChange={event => setAssignableTokenId(event.target.value)}>
                <option value="">Válassz tokent…</option>
                {assignableTokens.tokens.map(token => <option value={token.id} key={token.id}>{token.name} ({token.id.slice(0, 8)})</option>)}
              </select>
              <button type="button" className="ddb-secondary-button" disabled={characterTokenBusy || !assignableTokenId}
                onClick={() => {
                  const picked = assignableTokens.tokens.find(token => token.id === assignableTokenId);
                  if (picked) void assignCharacterMapToken(picked, assignableTokens.sceneId);
                }}>Kiválasztott token hozzárendelése</button>
            </>}
            <div className="ddb-token-feedback" role="status" aria-live="polite">{characterTokenNotice ?? (characterTokenBusy ? "Folyamatban…" : "A hozzárendelés eredménye itt jelenik meg.")}</div>
            {character.linkedToken && <button type="button" className="ddb-secondary-button" disabled={characterTokenBusy}
              onClick={async () => {
                setCharacterTokenBusy(true);
                try {
                  // Local unlink must succeed even if the old scene is unavailable.
                  let cleanupFailed = false;
                  if (obr) {
                    try { await unlinkCharacterTokenOnMap(obr, character.linkedToken); }
                    catch { cleanupFailed = true; }
                  }
                  const unlinked = unlinkCharacterToken(character);
                  if (obr) await savePlayerTokenRecord(obr, unlinked);
                  setCharacter(current => unlinkCharacterToken(current));
                  setAssignableTokens(null);
                  setAssignableTokenId("");
                  setCharacterTokenPreferredId(null);
                  setCharacterTokenMatches([]);
                  setCharacterTokenSceneState("missing");
                  setMonkMapTargetToken(null);
                  setMonkMapDistanceFeet(null);
                  setMonkShadowTeleportTarget(null);
                  setMonkShadowTeleportDistance(null);
                  setCharacterTokenNotice(cleanupFailed ? "A token leválasztva. A régi térképi jelölés törlése nem sikerült." : "A token leválasztva. Új token bármikor hozzárendelhető.");
                } catch (error) {
                  setCharacterTokenNotice(error instanceof Error ? error.message : "A token leválasztása sikertelen, a kapcsolat megmaradt.");
                } finally {
                  setCharacterTokenBusy(false);
                }
              }}>Token leválasztása</button>}
            {!obr && <small>A token hozzárendeléséhez az Owlbear Rodeón belül nyisd meg a karakterlapot.</small>}
            <small>Az állandó karakterazonosító a tokennel együtt másolódhat új térképre. Térképváltáskor automatikusan megkeressük a tokent. Leválasztáskor csak a megnyitott térkép tokenjeinek jelölése törölhető.</small>
            {character.linkedToken && <button type="button" className="ddb-secondary-button" disabled={!obr || characterTokenBusy} onClick={async () => {
              if (!obr) return;
              setCharacterTokenBusy(true);
              try {
                const found = await findAssignedCharacterTokens(obr, character.linkedToken);
                setCharacterTokenMatches(found);
                const sceneId = await getSceneIdentity(obr);
                setCharacterTokenActiveSceneId(sceneId);
                const chosen = character.linkedTokenSceneChoices?.[sceneId];
                const preferred = found.some(item => item.id === chosen) ? chosen! : found.length === 1 ? found[0].id : null;
                setCharacterTokenPreferredId(preferred);
                setCharacterTokenSceneState(found.length === 0 ? "missing" : preferred ? "ready" : "ambiguous");
                setCharacterTokenNotice(found.length === 0 ? "A térképen nem található a karakterhez rendelt token." : found.length === 1 ? `Megtalált token: ${found[0].name}.` : `Több egyező token (${found.length}). Válaszd ki, melyiket használod.`);
              } catch (error) { setCharacterTokenNotice(error instanceof Error ? error.message : "A tokenek keresése sikertelen."); }
              finally { setCharacterTokenBusy(false); }
            }}>Tokenek keresése ezen a térképen</button>}
            {character.linkedToken && <small role="status">{characterTokenSceneState === "loading" ? "Térképi tokenek keresése…" : characterTokenSceneState === "missing" ? "Ezen a térképen nem található hozzárendelt token." : characterTokenSceneState === "ambiguous" ? "Több egyező token van. Válassz egyet." : `Aktív token: ${characterTokenMatches.find(token => token.id === characterTokenPreferredId)?.name ?? "felismerve"}`}</small>}
            {character.linkedToken && characterTokenMatches.length > 1 && <div className="ddb-token-copy-picker"><strong>Válassz aktív tokent</strong>{characterTokenMatches.map(token => <button key={token.id} type="button" className="ddb-secondary-button" disabled={characterTokenBusy} onClick={async () => {
              if (!characterTokenActiveSceneId || !obr) return;
              setCharacterTokenBusy(true);
              try {
                const chosen = selectTokenForScene(character, characterTokenActiveSceneId, token, characterTokenMatches);
                await savePlayerTokenRecord(obr, chosen);
                setCharacter(current => ({ ...current, linkedTokenSceneChoices: chosen.linkedTokenSceneChoices }));
                setCharacterTokenPreferredId(token.id);
                setMonkMapTargetToken(null);
                setMonkMapDistanceFeet(null);
                setCharacterTokenSceneState("ready");
                setCharacterTokenNotice(`Aktív token kiválasztva: ${token.name}. A karakterlap megjegyzi ezt a tokent ezen a térképen.`);
              } catch (error) {
                setCharacterTokenNotice(error instanceof Error ? error.message : "A token választása sikertelen.");
              } finally { setCharacterTokenBusy(false); }
            }}>{token.name} ({token.id.slice(0, 8)})</button>)}</div>}
          </div>
          <div className="portrait-actions">
            <button type="button" className="ddb-secondary-button" disabled={!hydrated || portraitBusy}
              onClick={() => portraitPicker.current?.click()}>{portrait ? "Portré cseréje" : "Portré feltöltése"}</button>
            {portrait && <button type="button" className="ddb-secondary-button" disabled={portraitBusy}
              onClick={() => void changePortrait()}>Portré eltávolítása</button>}
            <small>A portré ezen az eszközön és az exportált JSON-fájlban marad meg. A kép közepéből négyzetes kivágás készül.</small>
          </div>
        <div className="ddb-character-meta">
          <div>
            <small>KASZT ÉS SZINT</small>
            <strong>
              {characterClass.name} {character.level}. szint
            </strong>
          </div>
          <div>
            <small>ALKASZT</small>
            <strong>{characterSubclass?.name ?? "Nincs kiválasztva"}</strong>
          </div>
          <div>
            <small>FAJ</small>
            <strong>{species.name}</strong>
          </div>
          <div>
            <small>HÁTTÉR</small>
            <strong>{background.name}</strong>
          </div>
          <div>
            <small>FEJLŐDÉSI MÓD</small>
            <select
              aria-label="Fejlődési mód"
              value={character.advancementMode}
              onChange={(event) =>
                setCharacter({
                  ...character,
                  advancementMode: event.target.value === "milestone" ? "milestone" : "xp",
                })
              }
            >
              <option value="xp">Tapasztalati pont (XP)</option>
              <option value="milestone">Mérföldkő (manuális szintlépés)</option>
            </select>
            <small>TAPASZTALATI PONT</small>
            <label className="ddb-inline-edit">
              <input
                aria-label="Tapasztalati pont"
                type="number"
                min="0"
                step="1"
                value={character.experiencePoints}
                onChange={(event) =>
                  setCharacter({
                    ...character,
                    experiencePoints: Math.max(0, Math.floor(Number(event.target.value) || 0)),
                  })
                }
              />
              XP
            </label>
            {levelUpEligible ? (
              <button
                className="ddb-primary-button"
                type="button"
                onClick={() => {
                  setLevelUpClassId(character.classId);
                  setLevelUpHpMethod("fixed");
                  setLevelUpReward("asi");
                  setLevelUpAsiMode("single");
                  setLevelUpAbilityOne("str");
                  setLevelUpAbilityTwo("dex");
                  setLevelUpFeatId("");
                  setLevelUp19Reward("epic-boon");
                  setLevelUpOpen(true);
                }}
              >
                Szintlépés indítása
              </button>
            ) : character.level >= 20 ? (
              <small>Elérted a 20. szintet.</small>
            ) : character.advancementMode === "xp" ? (
              <small>Még {Math.max(0, (nextLevelXp ?? 0) - character.experiencePoints).toLocaleString("hu-HU")} XP szükséges a szintlépéshez.</small>
            ) : null}
            {levelUpOpen && (
              <div className="ddb-levelup-panel">
                <strong>{character.level}. szint → {character.level + 1}. szint</strong>
                <label>
                  Kaszt
                  <select
                    value={levelUpClassId}
                    onChange={(event) => setLevelUpClassId(event.target.value)}
                  >
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} {classLevels.find((entry) => entry.classId === item.id)?.level
                          ? `(jelenlegi: ${classLevels.find((entry) => entry.classId === item.id)!.level}. szint)`
                          : "(új kaszt)"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  HP-növekedés
                  <select
                    value={levelUpHpMethod}
                    onChange={(event) => setLevelUpHpMethod(event.target.value === "roll" ? "roll" : "fixed")}
                  >
                    <option value="fixed">Fix érték (d{selectedLevelUpClass?.hitDie ?? 8} átlaga)</option>
                    <option value="roll">Kockadobás (d{selectedLevelUpClass?.hitDie ?? 8})</option>
                  </select>
                </label>
                <small>
                  Constitution módosító: {signed(derived.abilities.con.modifier)} · A HP legalább 1-gyel nő.
                </small>
                {levelUpGrantsEpicBoon && (
                  <section className="ddb-levelup-reward">
                    <strong>Epic Boon · 19. kasztszint</strong>
                    <label>
                      Jutalom típusa
                      <select value={levelUp19Reward} onChange={(event) => {
                        setLevelUp19Reward(event.target.value === "feat" ? "feat" : "epic-boon");
                        setLevelUpFeatId("");
                      }}>
                        <option value="epic-boon">Epic Boon képesség</option>
                        <option value="feat">Másik képesség</option>
                      </select>
                    </label>
                    <label>
                      Választott képesség
                      <select value={levelUpFeatId} onChange={(event) => setLevelUpFeatId(event.target.value)}>
                        <option value="">Válassz képességet…</option>
                        {(levelUp19Reward === "epic-boon" ? epicBoonFeats : otherLevelUpFeats).map((feat) => (
                          <option key={feat.id} value={feat.id}>{feat.name}</option>
                        ))}
                      </select>
                    </label>
                    <small>A Varázslat-visszahívás áldása csak varázslás képességgel rendelkező kasztnál jelenik meg. Más képesség választásakor a feltételeket külön ellenőrizd.</small>
                  </section>
                )}
                {levelUpGrantsAsi && (
                  <section className="ddb-levelup-reward">
                    <strong>Kasztfejlődési jutalom · {nextClassLevel}. kasztszint</strong>
                    <label>
                      Jutalom típusa
                      <select
                        value={levelUpReward}
                        onChange={(event) => setLevelUpReward(event.target.value === "feat" ? "feat" : "asi")}
                      >
                        <option value="asi">Tulajdonságnövelés</option>
                        <option value="feat">Másik választható képesség</option>
                      </select>
                    </label>
                    {levelUpReward === "asi" ? (
                      <>
                        <label>
                          Növelés módja
                          <select
                            value={levelUpAsiMode}
                            onChange={(event) => setLevelUpAsiMode(event.target.value === "split" ? "split" : "single")}
                          >
                            <option value="single">Egy képesség +2</option>
                            <option value="split">Két képesség +1 / +1</option>
                          </select>
                        </label>
                        <label>
                          Első képesség
                          <select
                            value={levelUpAbilityOne}
                            onChange={(event) => setLevelUpAbilityOne(event.target.value as AbilityId)}
                          >
                            {ABILITIES.map((ability) => (
                              <option key={ability.id} value={ability.id} disabled={derived.abilities[ability.id].score >= 20}>
                                {ability.name} ({derived.abilities[ability.id].score})
                              </option>
                            ))}
                          </select>
                        </label>
                        {levelUpAsiMode === "split" && (
                          <label>
                            Második képesség
                            <select
                              value={levelUpAbilityTwo}
                              onChange={(event) => setLevelUpAbilityTwo(event.target.value as AbilityId)}
                            >
                              {ABILITIES.map((ability) => (
                                <option
                                  key={ability.id}
                                  value={ability.id}
                                  disabled={ability.id === levelUpAbilityOne || derived.abilities[ability.id].score >= 20}
                                >
                                  {ability.name} ({derived.abilities[ability.id].score})
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        {!canApplySelectedAsi && (
                          <small className="ddb-levelup-warning">A választás nem lépheti túl a 20-as képességpontot, és a két külön növeléshez két külön képesség kell.</small>
                        )}
                      </>
                    ) : (
                      <label>
                        Választható képesség
                        <select value={levelUpFeatId} onChange={(event) => setLevelUpFeatId(event.target.value)}>
                          <option value="">Válassz képességet…</option>
                          {feats.map((feat) => (
                            <option key={feat.id} value={feat.id}>{feat.name}</option>
                          ))}
                        </select>
                      </label>
                    )}
                    <small>A jelenleg betöltött tartalomban elérhető képességek közül választhatsz.</small>
                  </section>
                )}

                <div className="ddb-inline-actions">
                  <button type="button" className="ddb-primary-button" onClick={completeLevelUp} disabled={!canCompleteLevelUp}>
                    Szintlépés véglegesítése
                  </button>
                  <button type="button" className="ddb-secondary-button" onClick={() => setLevelUpOpen(false)}>
                    Mégse
                  </button>
                </div>
              </div>
            )}
            {character.advancementMode === "xp" ? (
              <>
                {character.resources.deathSaves?.instantDeath && (
                  <p className="ddb-danger-note" role="alert">
                    Azonnali halál: a sebzés elérte a maximális ÉP-vel megegyező túlsebzést.
                  </p>
                )}
                <div className="ddb-hp-track">
                  <i style={{ width: `${xpProgress}%` }} />
                </div>
                <small>
                  {nextLevelXp === null
                    ? "Maximális szint"
                    : `Következő szint: ${nextLevelXp.toLocaleString("hu-HU")} XP`}
                </small>
              </>
            ) : (
              <small>A szintet a KM vagy a játékos manuálisan állítja a mérföldkövek alapján.</small>
            )}
          </div>
        </div>
        </details>
        <button className="ddb-primary-button" type="button" onClick={openEditor}>
          Karakter szerkesztése
        </button>
      </section>

      <div className="ddb-layout">
        {page === "other" && <aside className="sheet-tools">
          <div className="ddb-export-actions">
            <button type="button" onClick={exportCharacter}>
              JSON exportálása
            </button>
            <button type="button" onClick={() => importRef.current?.click()}>
              JSON importálása
            </button>
            <button type="button" onClick={() => setContentEditorOpen(true)}>
              Egyedi tartalom
            </button>
            <input
              ref={importRef}
              className="ddb-visually-hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importCharacter(event.currentTarget.files?.[0])}
            />
            <input
              ref={contentImportRef}
              className="ddb-visually-hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importContentPack(event.currentTarget.files?.[0])}
            />
            {importMessage && <small role="status">{importMessage}</small>}
          </div>
        </aside>}
        {(page === "combat" || page === "overview") && (
          <section className="combat-command" aria-label="Harci áttekintés">
            {(page === "combat" || character.combatActive) && <>
            <div className="combat-turn" aria-label="Körkezelés">
              <strong>{character.fighterChampionTurnStarted ? "Saját kör" : "Körkezelés"}</strong>
              <label>
                <input type="checkbox" checked={character.combatActive === true} onChange={event=>{
                  const combatActive=event.currentTarget.checked;
                  setUmbral(false);setDodgePending(false);setAmbush("off");setAmbushOrigin("");
                  setCharacter(current=>({...current,combatActive,gloomStarted:combatActive&&!!current.fighterChampionTurnStarted,
                    ...(!combatActive?{gloomFear:[],gloomExtra:undefined,gloomOrigin:undefined,gloomUsed:false}:{}),gloomOpening:combatActive&&gloomLevel(current)>=3&&!current.fighterChampionTurnStarted,gloomLeap:combatActive&&current.gloomLeap}));
                }} />
                Harc aktív
              </label>
              <div className="ddb-choice-row">
                <button type="button" className="ddb-primary-button" onClick={startCharacterTurn} disabled={character.fighterChampionTurnStarted === true}>
                  Köröm kezdete
                </button>
                <button type="button" className="ddb-secondary-button" onClick={endCharacterTurn} disabled={character.fighterChampionTurnStarted !== true}>
                  Köröm lezárása
                </button>
              </div>
              <small>Az új kör visszaállítja az akciójelölőket.</small>
                {trackMonk&&<strong role="status">Támadások · {budget.remaining}/{budget.total} maradt</strong>}
              {character.heroicInspiration === true && (
                <small>Hősi ihlet rendelkezésre áll. Egy dobás után a Dobásnaplóban választhatsz ki egyetlen kockát újradobásra.</small>
              )}
            </div>
            <div className="combat-actions" role="group" aria-label="Körön belüli akciók">
              <div className="ddb-choice-row">
                {([
                  ["action", "Akció"],
                  ["bonusAction", "Bónuszakció"],
                  ["reaction", "Reakció"],
                ] as const).map(([key, label]) => {
                  const used = character.turnActionUsage?.[key] ?? false;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={used ? "ddb-secondary-button" : "ddb-primary-button"}
                      aria-pressed={used}
                      disabled={key === "action" && hasWarMagic && !!character.fighterEldritchKnightAttackActions?.normal}
                      onClick={() => setCharacter((current) => ({
                        ...current,
                        turnActionUsage: {
                          action: current.turnActionUsage?.action ?? false,
                          bonusAction: current.turnActionUsage?.bonusAction ?? false,
                          reaction: current.turnActionUsage?.reaction ?? false,
                          [key]: !current.turnActionUsage?.[key],
                        },
                      }))}
                    >
                      <strong>{label}</strong><span>{used ? "Felhasználva" : "Elérhető"}</span>
                    </button>
                  );
                })}
              </div>
              <small>Támadáskor a jelölő automatikusan változik. Koppintással javíthatod.</small>
            </div>
            </>}
            <div className="combat-effects" aria-label="Aktív állapotok és hatások">
              {(rangerLevel>0||!!character.exhaustion)&&<label>Kimerültség <select value={character.exhaustion??0} onChange={event=>{
                const exhaustion=Number(event.target.value);setCharacter(prev=>({...prev,exhaustion}));
              }}>{[0,1,2,3,4,5,6].map(n=><option key={n} value={n}>{n===6?"6 · Halál":n}</option>)}</select></label>}
              {character.conditions.map(condition => <span className="combat-condition" key={condition}>{CONDITION_LABELS[condition]}{(condition==="charmed"&&charmWard)||(condition==="frightened"&&derived.paladinAura.courage)?" · szünetel":""}</span>)}
              {derived.paladinAura.active&&<span>Védelem aurája · +{derived.paladinAura.bonus} mentő · {derived.paladinAura.radius} láb</span>}
              {charmWard&&<span>Bűvölésimmunitás{character.devotionCover&&devoted(character,15)?" · Félfedezék (+2)":""}</span>}
              {!!character.elderRounds&&ancientOath(character,20)&&<span>Az ősök bajnoka · {character.elderRounds} kör · Kör elején +10 HP{derived.paladinAura.active&&" · Az aurában az ellenség hátránnyal ment a varázslataid és közvetítéseid ellen."}</span>}
              {nimbus&&<span>Napfény · {character.nimbusRounds} kör · Ellenség körének elején {derived.abilities.cha.modifier+derived.proficiencyBonus} sugárzó sebzés</span>}
              {!!character.paladinSenseRounds&&<span>Isteni érzékelés · {character.paladinSenseRounds} kör</span>}
              {character.barbarianRageActive && <span>Dühöngés</span>}
              {activeWildShapeForm && <span>Vad alak · {activeWildShapeForm.name}</span>}
              {character.druidStarryFormActive && <span>Csillagforma</span>}
              {character.druidWrathOfSeaActive && <span>A tenger haragja</span>}
              {monkLevel >= 18 && (character.monkSuperiorDefenseRounds ?? 0) > 0 && !hasIncapacitatingCondition(character.conditions) && <span>Felsőbbrendű védelem · {character.monkSuperiorDefenseRounds} kör</span>}
              {character.concentrationSpell && <span>Összpontosítás · {character.concentrationSpell.name}</span>}
              {(character.activeSpellEffects ?? []).map((effect, index) => <span key={effect.spellId + index}>{effect.name}</span>)}
            </div>
            {page === "combat" && derived.resources.length > 0 && (
              <div aria-label="Képességek használatai" style={{ display: "grid", gap: 8, minWidth: 0 }}>
                {([
                  ["class", "⚔ Kasztképességek", "#C9A05B"],
                  ["subclass", "✦ Alosztályképességek", "#A78BFA"],
                  ["species", "❖ Faji képességek", "#5FBF91"],
                  ["background", "▤ Háttérképességek", "#A8A29E"],
                  ["feat", "★ Választott adottságok", "#6495ED"],
                  ["item", "◆ Tárgyak képességei", "#D99060"],
                  ["spell", "✧ Varázslatok", "#67C8D0"],
                  ["other", "Egyéb erőforrások", "#A8A29E"],
                ] as const).map(([source, label, color]) => {
                  const resources = derived.resources.filter(resource => {
                    const owner = derived.features.find(entry => featureResource(entry)?.id === resource.id)?.ownerType ?? "other";
                    return owner === source;
                  });
                  if (!resources.length) return null;
                  return <details open key={source} style={{ border: `1px solid ${color}`, borderRadius: 12, padding: 8, minWidth: 0 }}>
                    <summary style={{ color, fontWeight: 700, cursor: "pointer" }}>{label}</summary>
                    <div className="combat-pools">
                      {resources.map(resource => <div key={resource.id}>
                        <span>{resource.name}</span><strong>{resource.current} / {resource.max}</strong>
                        <progress style={{ accentColor: color }} aria-label={resource.name} max={Math.max(1, resource.max)} value={resource.current} />
                      </div>)}
                    </div>
                  </details>;
                })}
              </div>
            )}            {page === "combat" && monkLevel >= 2 && (() => {
              const focus = derived.resources.find(resource => resource.id === "monk.monks-focus");
              if (!focus) return null;
              const survivor = survivorSave(rollLog, character.name, Number(monkSurvivorDc));
              const cloak=monkLevel>=17&&character.subclasses?.monk==="warrior-of-shadow"&&(character.monkCloakRounds??0)>0&&!hasIncapacitatingCondition(character.conditions);
              const mercy=derived.resources.find(r=>r.id===mercyPool);
              const enhanced=!!mercy&&mercy.current>0&&enhancedMercy;
              const body=derived.resources.find(r=>r.id===bodyPool);
              const die=monkMartialArtsDieSides(monkLevel);
              const handDC=monkFocusSaveDC(derived.proficiencyBonus,derived.abilities.wis.modifier);
              const palm=character.monkPalm;
              const releasePalm=async(mode:"action"|"attack")=>{
                if(!palm || endPalm(character,mode,palmPlane)===character || !reserveResource("open-palm"))return;
                try{
                  const roll=await performRoll("10d12","Rezgő tenyér · "+palm.target,"damage");
                  if(!roll)return;
                  setCharacter(prev=>prev.monkPalm?.target===palm.target && prev.monkPalm.days===palm.days?endPalm(prev,mode,palmPlane):prev);
                  setPalmPlane(false);
                  setHandHit(null);
                  setSpellCastNotice(palm.target+" · Állóképesség mentő DC "+handDC+" · erősebzés · kudarc: "+roll.total+" · siker: "+Math.floor(roll.total/2));
                }finally{releaseResource("open-palm");}
              };
              const element=burstType;
              const strideTarget=targets.find(t=>t.id===strideId);
              const strideKey=strideId ? "mini:"+strideId : strideName.trim() ? "name:"+strideName.trim().toLowerCase() : "";
              const strideDistance=strideId ? (strideTarget?.distance ?? Infinity) : 5;
              const strideLabel=strideTarget?.name ?? strideName.trim();
              const elementNames={acid:"Sav",cold:"Hideg",fire:"Tűz",lightning:"Villám",thunder:"Mennydörgés"};
              const adjustFocus = (delta: number) => setCharacter(current => {
                const spent = current.resources?.featureUses?.[focus.id] ?? focus.max;
                return { ...current, resources: { ...current.resources, featureUses: { ...(current.resources?.featureUses ?? {}), [focus.id]: Math.max(0, Math.min(focus.max, spent - delta)) } } };
              });
              return <section className="ddb-panel ddb-monk-focus-panel" aria-label="Kasztképességek · Fókuszpontok" style={{ borderColor: featureSourceColors.class, minWidth: 0 }}>
                <div className="ddb-panel-heading"><h3 style={{ color: featureSourceColors.class }}>⚔ Kasztképességek · Fókuszpontok</h3><strong>{focus.current} / {focus.max}</strong></div>
                <progress aria-label="Elérhető fókuszpontok" max={Math.max(1, focus.max)} value={focus.current} />
                <p>Rövid vagy hosszú pihenő végén minden elköltött pont visszatér.</p>
                {(() => {
                  const metabolism = derived.resources.find(resource => resource.id === "monk.uncanny-metabolism");
                  const formula = monkUncannyMetabolismFormula(monkLevel);
                  if (!metabolism || !formula) return null;
                  return <div className="ddb-inline-edit" aria-label="Rendkívüli anyagcsere">
                    <button type="button" className="ddb-secondary-button"
                      disabled={!monkUncannyMetabolismOffered || !rollReady || pendingRolls > 0 || metabolism.current < 1 || reservedResources.current.has(metabolism.id) || reservedResources.current.has(focus.id)}
                      onClick={async () => {
                        if (!monkUncannyMetabolismOffered || !rollReady || pendingRolls > 0 || metabolism.current < 1 || !reserveResource(metabolism.id)) return;
                        try {
                          const healing = await performRoll(formula, "Rendkívüli anyagcsere · gyógyulás", "check", false, "monk.uncanny-metabolism", "normal");
                          if (!healing) return;
                          setCharacter(current => {
                            const featureUses = current.resources?.featureUses ?? {};
                            const currentUses = featureUses[metabolism.id] ?? metabolism.max;
                            const remaining = featureUses[focus.id] ?? focus.max;
                            const resolved = monkResolveUncannyMetabolism(monkLevel, currentUses, remaining, focus.max, current.hp.current, derived.hitPoints.max, healing.total);
                            if (!resolved) return current;
                          const healed=adjustHitPoints(current,derived.hitPoints.max,"healing",Math.max(0,healing.total));
                            return {
                            ...healed,

                              resources: { ...healed.resources, featureUses: {
                                ...featureUses,
                                [metabolism.id]: resolved.usesRemaining,
                                [focus.id]: resolved.focusRemaining,
                              } },
                            };
                          });
                          setInitiativeFocus(null);
                          setSpellCastNotice("Rendkívüli anyagcsere: gyógyulás és a Fókuszpontok visszatöltése rögzítve. Hosszú pihenésenként egyszer használható.");
                        } finally {
                          releaseResource(metabolism.id);
                        }
                      }}>Rendkívüli anyagcsere · {metabolism.current}/{metabolism.max} használat</button>
                    <small>{monkUncannyMetabolismOffered && metabolism.current > 0 ? "Kezdeményezést dobtál: most választhatod a képesség használatát, vagy elhagyhatod." : "A képesség az új kezdeményezésdobás után ajánlható fel."} Visszatölti az összes Fókuszpontot, és 1 Harcművészet-kocka + szerzetesi szint ÉP-t gyógyít. Hosszú pihenésenként egyszer.</small>
                    {monkUncannyMetabolismOffered && <button type="button" className="ddb-secondary-button" onClick={() => {
                    if(pendingRolls>0||reservedResources.current.has(metabolism.id))return;
                      setInitiativeFocus(null);
                      if (monkLevel >= 15 && initiativeFocus !== null && initiativeFocus < 4 && focus.current < 4) {
                    setCharacter(prev=>recoverPerfectFocus(prev,monkLevel,initiativeFocus ?? undefined));



                        setSpellCastNotice("Tökéletes fókusz · A kezdeményezéskor járó fókuszpontokat visszakaptad.");
                      }
                    }}>Most nem használom</button>}
                  </div>;
                })()}
                <div className="ddb-inline-edit">
                  <button type="button" className="ddb-secondary-button" aria-label="Egy fókuszpont elköltése" disabled={focus.current <= 0} onClick={() => adjustFocus(1)}>−</button>
                  <button type="button" className="ddb-secondary-button" aria-label="Egy fókuszpont visszaállítása" disabled={focus.current >= focus.max} onClick={() => adjustFocus(-1)}>+</button>
                </div>
                {monkLevel >= 18 && <div className="ddb-inline-edit" aria-label="Felsőbbrendű védelem" style={{ borderColor: featureSourceColors.class }}>
                  <strong>Felsőbbrendű védelem · 18. szint</strong>
                  <small>Köröd kezdetén, 3 fókuszpontért 10 körig ellenállást kapsz minden sebzéstípus ellen, kivéve Erő. Harcképtelenségnél véget ér.</small>
                  {(character.monkSuperiorDefenseRounds ?? 0) > 0 && !hasIncapacitatingCondition(character.conditions) ? <strong>Aktív · {character.monkSuperiorDefenseRounds} kör van hátra</strong> : <small>Nem aktív</small>}
                  <button type="button" className="ddb-secondary-button" disabled={!character.fighterChampionTurnStarted || focus.current < 3 || (character.monkSuperiorDefenseRounds ?? 0) > 0 || hasIncapacitatingCondition(character.conditions) || reservedResources.current.has(focus.id)} onClick={() => {
                    if (!reserveResource(focus.id)) return;
                    try {
                      setCharacter(current => {
                        const level = current.classLevels.find(entry => entry.classId === "monk")?.level ?? 0;
                        if ((current.monkSuperiorDefenseRounds ?? 0) > 0) return current;
                        const remaining = current.resources?.featureUses?.[focus.id] ?? focus.max;
                        const result = monkResolveSuperiorDefense(level, remaining, current.fighterChampionTurnStarted === true, hasIncapacitatingCondition(current.conditions));
                        if (!result) return current;
                        return { ...current, monkSuperiorDefenseRounds: result.roundsRemaining, resources: { ...current.resources, featureUses: { ...(current.resources?.featureUses ?? {}), [focus.id]: result.focusRemaining } } };
                      });
                      setSpellCastNotice("Felsőbbrendű védelem aktiválása megkísérelve. A körkezdés, a 3 fókuszpont és a harcképtelenség ellenőrzése megtörténik.");
                    } finally { releaseResource(focus.id); }
                  }}>Felsőbbrendű védelem aktiválása · 3 fókuszpont</button>
                  {(character.monkSuperiorDefenseRounds ?? 0) > 0 && <button type="button" className="ddb-secondary-button" onClick={() => setCharacter(current => ({ ...current, monkSuperiorDefenseRounds: 0 }))}>Hatás megszüntetése</button>}
                </div>}
                {monkLevel >= 3 && character.subclasses?.monk === "warrior-of-mercy" && <div className="ddb-inline-edit" aria-label="Gyógyító kéz" style={{ borderColor: featureSourceColors.subclass }}>
                  <strong style={{ color: featureSourceColors.subclass }}>✦ Gyógyító kéz · 3. szint</strong>
                  <small>Mágikus akció · 1 fókuszpont · {monkMercyHandFormula(monkLevel, derived.abilities.wis.modifier)} ÉP</small>
                  <button type="button" className="ddb-secondary-button" disabled={!obr || monkMapTargetBusy || !character.linkedToken || characterTokenSceneState !== "ready"} onClick={async () => {
                    if (!obr || !character.linkedToken) return;
                    setMonkMapTargetBusy(true);
                    try {
                      const token = await captureSelectedMapToken(obr);
                      const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
                      const pair = await readMapTargetDistance(obr, source.id, token.id);
                      setMonkMapTargetToken(pair.target);
                      setMonkMapDistanceFeet(pair.distanceFeet);
                      setMonkMapTargetNotice(`Célpont: ${pair.target.name} · ${pair.distanceFeet.toFixed(1)} láb`);
                    } catch (error) {
                      setMonkMapTargetToken(null);
                      setMonkMapDistanceFeet(null);
                      setMonkMapTargetNotice(error instanceof Error ? error.message : "A célpont nem olvasható.");
                    } finally { setMonkMapTargetBusy(false); }
                  }}>Kijelölt célpont átvétele</button>
                  <label><input type="checkbox" checked={monkMercyHealSelf} onChange={event => setMonkMercyHealSelf(event.currentTarget.checked)} /> Saját karakter gyógyítása (nincs szükség térképes célpontra)</label>
                  <small>{monkMapTargetNotice ?? "Jelölj ki egy érinthető célpontot a térképen."}</small>
                  {monkLevel >= 6 && <label>Gyógyító érintés · egy fennálló állapot megszüntetése<select value={monkMercyCure} onChange={event => setMonkMercyCure(event.currentTarget.value)}><option value="">Nincs</option>{["Vak", "Süket", "Bénult", "Mérgezett", "Kábult"].map(condition => <option key={condition} value={condition}>{condition}</option>)}</select></label>}
                  <button type="button" className="ddb-secondary-button" disabled={!rollReady || pendingRolls > 0 || focus.current < 1 || character.turnActionUsage?.action === true || hasIncapacitatingCondition(character.conditions) || (!monkMercyHealSelf && (!monkMapTargetToken || monkMapDistanceFeet === null || monkMapDistanceFeet > 5 || monkMapTargetBusy))} onClick={async () => {
                    const targetName = monkMercyHealSelf ? character.name : monkMapTargetToken?.name;
                    const formula = monkMercyHandFormula(monkLevel, derived.abilities.wis.modifier);
                    if (!targetName || !formula || (!monkMercyHealSelf && (monkMapDistanceFeet === null || monkMapDistanceFeet > 5)) || focus.current < 1 || character.turnActionUsage?.action || !reserveResource(focus.id)) return;
                    try {
                      const result = await performRoll(formula, `Gyógyító kéz · ${targetName}`, "heal", false);
                      if (!result) return;
                      setCharacter(current => {
                        const uses = current.resources?.featureUses ?? {};
                        const remaining = uses[focus.id] ?? focus.max;
                        if (remaining < 1 || current.turnActionUsage?.action) return current;
                        const updated = monkMercyHealSelf ? mercyHeal(current,derived.hitPoints.max,result.total,monkLevel,monkMercyCure) : current;
                        return { ...updated, resources: { ...updated.resources, featureUses: { ...uses, [focus.id]: remaining - 1 } }, turnActionUsage: { ...(updated.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true } };
                      });
                      setSpellCastNotice(`Gyógyító kéz: ${targetName} · ${Math.max(0, result.total)} ÉP gyógyítás.${monkMercyHealSelf ? " A gyógyulást a saját ÉP-re átvezettem." : " A célpont karakterlapján alkalmazandó."}${monkLevel >= 6 && !monkMercyHealSelf && monkMercyCure ? ` Megszüntethető állapot: ${monkMercyCure} (ha fennáll).` : ""}`);
                      setMonkMercyCure("");
                    } finally { releaseResource(focus.id); }
                  }}>Gyógyítás dobása · 1 fókuszpont</button>
                  {(character.monkMercyFlurryHealingRemaining ?? (character.monkMercyFlurryHealingAvailable ? 1 : 0)) > 0 && <button type="button" className="ddb-secondary-button" disabled={!rollReady || pendingRolls > 0 || (!monkMercyHealSelf && (monkMapTargetBusy || !monkMapTargetToken || monkMapDistanceFeet === null || monkMapDistanceFeet > 5)) || hasIncapacitatingCondition(character.conditions)} onClick={async () => {
                    const targetName = monkMercyHealSelf ? character.name : monkMapTargetToken?.name;
                    const formula = monkMercyHandFormula(monkLevel, derived.abilities.wis.modifier);
                    if (!targetName || !formula || (character.monkMercyFlurryHealingRemaining ?? (character.monkMercyFlurryHealingAvailable ? 1 : 0)) < 1 || (!monkMercyHealSelf && (monkMapDistanceFeet === null || monkMapDistanceFeet > 5)) || !reserveResource(focus.id)) return;
                    try {
                      const result = await performRoll(formula, `Gyógyító kéz · Csapások sorozata · ${targetName}`, "heal", false);
                      if (!result) return;
                      setCharacter(current => {
                        const remaining = current.monkMercyFlurryHealingRemaining ?? (current.monkMercyFlurryHealingAvailable ? 1 : 0);
                        const next = monkMercyConsumeFlurryHealing(remaining);
                        if (next === null || !current.monkFlurryRemaining) return current;
                        const updated = monkMercyHealSelf ? mercyHeal(current,derived.hitPoints.max,result.total,monkLevel,monkMercyCure) : current;
                        return spendFlurry(updated,true);
                      });
                      setSpellCastNotice(`Gyógyító kéz: ${targetName} · ${Math.max(0, result.total)} ÉP. Egy sorozatütés helyett, további fókuszpont nélkül.${monkMercyHealSelf ? " A gyógyulást a saját ÉP-re átvezettem." : " A gyógyítást a célpont lapján rögzítsd."}${monkLevel >= 6 && !monkMercyHealSelf && monkMercyCure ? ` Megszüntethető állapot: ${monkMercyCure} (ha fennáll).` : ""}`);
                      setMonkMercyCure("");
                    } finally { releaseResource(focus.id); }
                  }}>Egy sorozatütés helyett gyógyítás · 0 további pont (marad: {character.monkMercyFlurryHealingRemaining ?? (character.monkMercyFlurryHealingAvailable ? 1 : 0)})</button>}
                </div>}
                {monkLevel >= 3 && character.subclasses?.monk === "warrior-of-mercy" && <div className="ddb-inline-edit" aria-label="Ártó kéz" style={{ borderColor: featureSourceColors.subclass }}>
                  <strong style={{ color: featureSourceColors.subclass }}>✦ Ártó kéz · 3. szint</strong>
                  {monkMercyHarmFromFlurry && character.monkMercyFlurryHarmWindowActive && <small>Megerősített sorozatütés · 0 további fókuszpont</small>}
                  <small>Sebző pusztakezes találat után körönként egyszer · {monkMercyHandFormula(monkLevel, derived.abilities.wis.modifier)} nekrotikus sebzés{mercyHit?.critical ? " · kritikus találat, dupla kocka" : ""}</small>
                  {mercyHit === null && <small>Az utolsó támadás nem volt érvényes pusztakezes találat.</small>}
                  <label><input type="checkbox" checked={monkMercyHarmHitConfirmed} disabled={mercyHit === null || character.monkMercyHandOfHarmUsedThisTurn === true} onChange={(event) => setMonkMercyHarmHitConfirmed(event.currentTarget.checked)} /> A pusztakezes találat sebzést okozott</label>
                  {monkLevel >= 6 && <label><input type="checkbox" checked={monkMercyPoison} onChange={event => setMonkMercyPoison(event.currentTarget.checked)} /> Gyógyító érintés: Mérgezett a következő saját kör végéig</label>}
                  <button type="button" className="ddb-secondary-button"
                    disabled={!rollReady || pendingRolls > 0 || mercyHit === null || !monkMercyHarmHitConfirmed || character.monkMercyHandOfHarmUsedThisTurn === true || focus.current < (monkMercyHarmCostDuringTurn(monkLevel, monkMercyHarmFromFlurry, character.monkMercyFlurryHarmWindowActive === true) ?? 1) || reservedResources.current.has(focus.id) || hasIncapacitatingCondition(character.conditions)}
                    onClick={async () => {
                      const formula = monkMercyHandFormula(monkLevel, derived.abilities.wis.modifier);
                      const cost = monkMercyHarmCostDuringTurn(monkLevel, monkMercyHarmFromFlurry, character.monkMercyFlurryHarmWindowActive === true);
                      if (!formula || cost === null || mercyHit === null || !monkMercyHarmHitConfirmed || character.monkMercyHandOfHarmUsedThisTurn || focus.current < cost || !reserveResource(focus.id)) return;
                      try {
                        const result = await performRoll(formula, "Ártó kéz · nekrotikus többletsebzés", "damage", mercyHit?.critical === true);
                        if (!result) return;
                        setCharacter(current => {
                          const uses = current.resources?.featureUses ?? {};
                          const remaining = uses[focus.id] ?? focus.max;
                          if (current.monkMercyHandOfHarmUsedThisTurn || remaining < cost) return current;
                          return { ...current, monkMercyHandOfHarmUsedThisTurn: true, resources: { ...current.resources, featureUses: { ...uses, [focus.id]: remaining - cost } } };
                        });
                        setMonkMercyHarmHitConfirmed(false);
    setMercyHit(undefined);
                        setSpellCastNotice(`Ártó kéz: ${Math.max(0, result.total)} nekrotikus többletsebzés. A célpont sebzéséhez add hozzá; ezen a körön már nem használható.${monkLevel >= 6 && monkMercyPoison ? " A célpont Mérgezett a következő saját köröd végéig; jelöld az állapotot." : ""}`);
                        setMonkMercyPoison(false);
                      } finally { releaseResource(focus.id); }
                    }}>Ártó kéz sebzésdobás · {monkMercyHarmCostDuringTurn(monkLevel, monkMercyHarmFromFlurry, character.monkMercyFlurryHarmWindowActive === true)} fókuszpont</button>
                  {character.monkMercyHandOfHarmUsedThisTurn && <small>Ezen a körön felhasználva. A következő saját kör kezdetén ismét elérhető.</small>}
                </div>}
                {monkLevel >= 17 && character.subclasses?.monk === "warrior-of-mercy" && <div className="ddb-inline-edit" aria-label="Végső irgalom keze" style={{ borderColor: featureSourceColors.subclass }}>
                  <strong style={{ color: featureSourceColors.subclass }}>✦ Végső irgalom keze · 17. szint</strong>
                  <small>Mágikus akció · 5 fókuszpont · hosszú pihenésenként egyszer. Egy legfeljebb 24 órája elhunyt lényt érintve visszahozhatsz az életbe: {monkUltimateMercyFormula(monkLevel, derived.abilities.wis.modifier)} ÉP.</small>
                  <label><input type="checkbox" checked={reviveOnMap} onChange={event => {
                    setReviveOnMap(event.currentTarget.checked);
                    setMonkMercyDeathConfirmed(false);
                  }} /> Térképen kijelölt célpont · legfeljebb 5 láb</label>
                  <label>Hány órája hunyt el a célpont?
                    <input type="number" min={0} max={24} step="any" value={monkMercyDeathHours} onChange={event => { setMonkMercyDeathHours(event.currentTarget.value); setMonkMercyDeathConfirmed(false); }} />
                  </label>
                  <label><input type="checkbox" checked={monkMercyDeathConfirmed} onChange={event => setMonkMercyDeathConfirmed(event.currentTarget.checked)} /> Megerősítem, hogy a célpont elhunyt, legfeljebb 24 órája, és érintési távolságban van</label>
                  <button type="button" className="ddb-secondary-button"
                    disabled={!rollReady || pendingRolls > 0 || !monkMercyDeathConfirmed || monkMercyDeathHours.trim() === "" || !monkCanUseUltimateMercy(monkLevel, focus.current, character.monkMercyUltimateUsedSinceLongRest === true, character.turnActionUsage?.action === true, hasIncapacitatingCondition(character.conditions), Number(monkMercyDeathHours)) || reservedResources.current.has(focus.id)}
                    onClick={async () => {
                      const hours = Number(monkMercyDeathHours);
                      const formula = monkUltimateMercyFormula(monkLevel, derived.abilities.wis.modifier);
                      if (!monkMercyDeathConfirmed || monkMercyDeathHours.trim() === "" || !formula || !monkCanUseUltimateMercy(monkLevel, focus.current, character.monkMercyUltimateUsedSinceLongRest === true, character.turnActionUsage?.action === true, hasIncapacitatingCondition(character.conditions), hours) || !reserveResource(focus.id)) return;
                      try {
                      let revived = "a célpont";
                      if (reviveOnMap) {
                        if (!obr || !character.linkedToken || characterTokenSceneState !== "ready") {
                          setSpellCastNotice("Előbb rendelj hozzá egy térképi figurát a szerzeteshez.");
                          return;
                        }
                        try {
                          const token = await captureSelectedMapToken(obr);
                          const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
                          const pair = await readMapTargetDistance(obr, source.id, token.id);
                          if (source.id === token.id || !Number.isFinite(pair.distanceFeet) || pair.distanceFeet > 5) {
                            setSpellCastNotice("Jelölj ki egy másik, legfeljebb 5 lábra lévő figurát.");
                            return;
                          }
                          revived = pair.target.name || revived;
                        } catch (error) {
                          setSpellCastNotice(error instanceof Error ? error.message : "A célpont nem olvasható.");
                          return;
                        }
                      }
                      const result = await performRoll(formula, "Végső irgalom keze · " + revived, "heal", false);
                        if (!result) return;
                        setCharacter(current => {
                          const uses = current.resources?.featureUses ?? {};
                          const remaining = uses[focus.id] ?? focus.max;
                          if (!monkCanUseUltimateMercy(monkLevel, remaining, current.monkMercyUltimateUsedSinceLongRest === true, current.turnActionUsage?.action === true, hasIncapacitatingCondition(current.conditions), hours)) return current;
                          return { ...current, monkMercyUltimateUsedSinceLongRest: true, resources: { ...current.resources, featureUses: { ...uses, [focus.id]: remaining - 5 } }, turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), action: true } };
                        });
                        setMonkMercyDeathConfirmed(false);
                        setSpellCastNotice(`Végső irgalom keze: ${revived} ${Math.max(0, result.total)} ÉP-vel visszatér az életbe. Eltűnik a Vak, Süket, Bénult, Mérgezett és Kábult állapota, ha volt ilyen. A célpont karakterlapján kézzel vezesd át.`);
                      } finally { releaseResource(focus.id); }
                    }}>Végső irgalom keze · feltámasztás (5 fókuszpont)</button>
                  {character.monkMercyUltimateUsedSinceLongRest && <small>Már felhasználva. Hosszú pihenés után ismét elérhető.</small>}
                </div>}
                {monkLevel >= 3 && character.subclasses?.monk === "warrior-of-shadow" && <div className="ddb-inline-edit" aria-label="Árnyművészet" style={{ borderColor: featureSourceColors.subclass }}>
                  <strong style={{ color: featureSourceColors.subclass }}>✦ Árnyművészet · 3. szint</strong>
                  <small>Sötétség varázslat · 1 fókuszpont · összetevők nélkül; a saját Sötétséged területén látsz. A varázslat összpontosítást igényel, legfeljebb 10 percig tart.</small>
                  <small>Hozzárendelt tokennel a gömb középpontját a térképen választhatod ki (legfeljebb 60 lábra). Token nélkül a varázslat és az összpontosítás a karakterlapon működik, térképes jelölő nélkül.</small>
                  <label><input type="checkbox" checked={spellVisualEffectsEnabled} onChange={event => setSpellVisualEffectsEnabled(event.currentTarget.checked)} /> Térképes varázslateffektek bekapcsolva (az alap hatásterület-jelölő kikapcsolva is látható)</label>
                  <label><input type="checkbox" checked={spellVisualEffectsReduceMotion} onChange={event => setSpellVisualEffectsReduceMotion(event.currentTarget.checked)} /> Csökkentett mozgás: statikus hatásterület-jelölő</label>
                  <small>A Sötétség körvonala pulzál, és két finom, forgó lila díszgyűrű jelzi az energiaörvényt. Ez nem valódi ködtextúra; az effekt kizárólag látványelem.</small>
                  <button type="button" className="ddb-secondary-button"
                    disabled={monkShadowMapBusy || character.monkShadowDarknessActive || !!character.monkShadowDarknessMapMarkerId || focus.current < 1 || character.turnActionUsage?.action === true || hasIncapacitatingCondition(character.conditions) || reservedResources.current.has(focus.id)}
                    onClick={() => void castMonkShadowDarkness()}>Sötétség létrehozása · 1 fókuszpont</button>
                  {monkShadowMapBusy && <button type="button" className="ddb-secondary-button" onClick={() => { if (obr) cancelMapPointPicker(obr); }}>Célpontválasztás megszakítása</button>}
                  {character.monkShadowDarknessActive && character.concentrationSpell?.spellId === "darkness" && <>
                    <small>Sötétség aktív: {remainingSpellDurationLabel(character.concentrationSpell.remainingSeconds ?? 600)}.</small>
                    <small role="status">{!character.monkShadowDarknessMapMarkerId ? "Token nélküli Sötétség: a saját varázslatodon átlátsz a szabály szerint, de a területet kézzel kell kezelni." : monkShadowOwnDarknessSight ? "Saját Sötétség: a szabály szerint átlátsz rajta. A jelölő tulajdonosa és térképe ellenőrizve." : "A saját Sötétségen átlátás szabálya csak a jelenlegi térképen igazolt, aktív saját jelölőnél alkalmazható."} A térképi látómező és köd automatikus módosítása nincs bekapcsolva.</small>
                    {character.monkShadowDarknessMapMarkerId && <small>A köröd kezdetén egyszer, legfeljebb 60 lábon belülre mozgathatod a gömböt. A középpontot közvetlen térképkattintással jelöld ki.</small>}
                    <button type="button" className="ddb-secondary-button" disabled={!obr || monkShadowMapBusy || !character.monkShadowDarknessMapMarkerId || !character.monkShadowDarknessMoveAvailable} onClick={async () => {
                      if (!obr) return;
                      setMonkShadowMapPoint(null);
                      setMonkShadowMapNotice("Kattints az Owlbear térképre a Sötétség új középpontjának kiválasztásához.");
                      try {
                        const point = await pickMapPoint(obr);
                        setMonkShadowMapPoint(point);
                        setMonkShadowMapNotice("Középpont kijelölve. Erősítsd meg a mozgatást.");
                      } catch (error) {
                        setMonkShadowMapNotice(error instanceof Error ? error.message : "A térképi kijelölés megszakadt.");
                      }
                    }}>Középpont kijelölése a térképen</button>
                    {monkShadowMapPoint && <small>Kijelölt középpont: {Math.round(monkShadowMapPoint.position.x)}, {Math.round(monkShadowMapPoint.position.y)}</small>}
                    <button type="button" className="ddb-secondary-button" disabled={!obr || monkShadowMapBusy || !monkShadowMapPoint || !character.monkShadowDarknessMoveAvailable || characterTokenSceneState !== "ready"} onClick={async () => {
                      if (!obr || !character.linkedToken || !character.monkShadowDarknessMapMarkerId || !character.monkShadowDarknessMapSceneId) return;
                      setMonkShadowMapBusy(true);
                      try {
                        if (!monkShadowMapPoint) throw new Error("Előbb jelölj ki egy térképi középpontot.");
                        const sceneId = await getSceneIdentity(obr);
                        if (sceneId !== monkShadowMapPoint.sceneId || sceneId !== character.monkShadowDarknessMapSceneId) throw new Error("A kijelölt pont egy másik térképen van.");
                        const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
                        const distance = await readMapPointDistance(obr, source.id, monkShadowMapPoint.position);
                        if (!monkShadowCanRelocate(monkLevel, character.concentrationSpell?.spellId === "darkness", character.fighterChampionTurnStarted === true, !character.monkShadowDarknessMoveAvailable, distance)) throw new Error("A gömb csak a kör kezdetén, legfeljebb 60 lábon belül mozgatható.");
                        const existing = (await obr.scene.items.getItems([character.monkShadowDarknessMapMarkerId]))[0];
                        if (!existing || existing.type !== "SHAPE") throw new Error("A Sötétség térképi jelölője nem található.");
                        const point = monkShadowMapPoint.position;
                        await obr.scene.items.updateItems([existing.id], items => {
                          for (const item of items) if (item.id === existing.id && item.type === "SHAPE") item.position = { x: point.x - item.width/2, y: point.y - item.height/2 };
                        });
                        // Decorative rings follow their parent even if animation is paused.
                        // Their positions change with the spell area; resource and concentration rules do not.
                        const ownerId = character.linkedToken.characterId ?? character.linkedToken.id;
                        await removeDarknessVfxRings(obr, { markerId: existing.id, sceneId, ownerId });
                        if (spellVisualEffectsEnabled && !spellVisualEffectsReduceMotion) {
                          void createDarknessVfxRings(obr, { markerId: existing.id, sceneId, ownerId }).catch(error => console.warn("Sötétség díszítő effektje nem hozható létre.", error));
                        }
                        setCharacter(current => ({ ...current, monkShadowDarknessMoveAvailable: false }));
                        setMonkShadowMapPoint(null);
                        setMonkShadowMapNotice(`Sötétség áthelyezve: ${distance.toFixed(1)} láb távolságra.`);
                      } catch (error) { setMonkShadowMapNotice(error instanceof Error ? error.message : "Nem sikerült a Sötétség mozgatása."); }
                      finally { setMonkShadowMapBusy(false); }
                    }}>Sötétség mozgatásának megerősítése</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => setCharacter(current => ({ ...current, monkShadowDarknessActive: false, monkShadowDarknessMoveAvailable: false, concentrationSpell: current.concentrationSpell?.spellId === "darkness" ? undefined : current.concentrationSpell }))}>Sötétség megszüntetése</button>
                  </>}
                  {character.monkShadowDarknessMapMarkerId && !character.monkShadowDarknessActive && <small>A korábbi jelölő eltávolításához térj vissza az eredeti térképre. Addig új Sötétség nem hozható létre.</small>}
                  {monkShadowMapNotice && <small role="status">{monkShadowMapNotice}</small>}
                  <small>Sötétlátás: {derived.darkvisionFeet} láb (automatikusan számítva az érzékeknél).</small>
                  <small>Kisebb illúzió: ismert varázstrükk, varázslási tulajdonságod a Bölcsesség.</small>
                </div>}
                {monkLevel >= 6 && character.subclasses?.monk === "warrior-of-shadow" && <div className="ddb-inline-edit" aria-label="Árnylépés" style={{ borderColor: featureSourceColors.subclass }}>
                  <strong style={{ color: featureSourceColors.subclass }}>✦ Árnylépés · 6. szint</strong>
                  <small>Bónuszakció: legfeljebb 60 láb teleportálás szabad, látható helyre. Alapesetben indulás és érkezés is félhomályban vagy sötétségben történik.</small>
                  <small>A célhely kijelöléséhez válassz egy szabad célhelyre helyezett karaktertokent vagy jelölőtokent, majd vedd át. A kijelölt token kizárólag helymegjelölésre szolgál, nem lesz elmozgatva.</small>
                  <button type="button" className="ddb-secondary-button" disabled={!obr || monkShadowBusy || !character.linkedToken || characterTokenSceneState !== "ready"} onClick={async () => {
                    if (!obr || !character.linkedToken || characterTokenSceneState !== "ready") return;
                    setMonkShadowBusy(true);
                    setMonkShadowNotice("");
                    try {
                      const token = await captureSelectedMapToken(obr);
                      const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
                      const pair = await readMapTargetDistance(obr, source.id, token.id);
                      setMonkShadowTeleportTarget(pair.target);
                      setMonkShadowTeleportDistance(pair.distanceFeet);
                      setMonkShadowNotice(`Célhelyjelölő: ${pair.target.name} · ${pair.distanceFeet.toFixed(1)} láb`);
                    } catch (error) {
                      setMonkShadowTeleportTarget(null);
                      setMonkShadowTeleportDistance(null);
                      setMonkShadowNotice(error instanceof Error ? error.message : "A célhelyjelölő nem érhető el.");
                    } finally { setMonkShadowBusy(false); }
                  }}>Célhelyjelölő kiválasztása</button>
                  <small>{monkShadowNotice || "Válaszd ki a kívánt hely jelölőtokenjét a térképen."}</small>
                  <label><input type="checkbox" checked={monkShadowStartDim} onChange={event => setMonkShadowStartDim(event.currentTarget.checked)} /> Kiindulási pont: félhomály vagy sötétség</label>
                  <label><input type="checkbox" checked={monkShadowDestinationDim} onChange={event => setMonkShadowDestinationDim(event.currentTarget.checked)} /> Érkezési pont: félhomály vagy sötétség</label>
                  <label><input type="checkbox" checked={monkShadowDestinationVisible} onChange={event => setMonkShadowDestinationVisible(event.currentTarget.checked)} /> A célhely látható</label>
                  <label><input type="checkbox" checked={monkShadowDestinationFree} onChange={event => setMonkShadowDestinationFree(event.currentTarget.checked)} /> A célhely szabad (a jelölő nem foglalja el)</label>
                  {monkLevel >= 11 && <label><input type="checkbox" checked={monkShadowImprovedStep} onChange={event => setMonkShadowImprovedStep(event.currentTarget.checked)} /> Fejlesztett árnylépés: 1 fókuszpontért fényviszonyoktól függetlenül léphetsz, majd azonnal üthetsz</label>}
                  <button type="button" className="ddb-secondary-button" disabled={!obr || monkShadowBusy || !monkShadowTeleportTarget || monkShadowTeleportDistance === null || characterTokenSceneState !== "ready" || !character.linkedToken || reservedResources.current.has(focus.id) || !monkShadowStepAllowed(monkLevel, character.turnActionUsage?.bonusAction === true, hasIncapacitatingCondition(character.conditions), monkShadowStartDim, monkShadowDestinationDim, monkShadowTeleportDistance ?? Infinity, monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep, focus.current)} onClick={async () => {
                    if (!obr || !character.linkedToken || !monkShadowTeleportTarget || characterTokenSceneState !== "ready" || !reserveResource(focus.id)) return;
                    setMonkShadowBusy(true);
                    try {
                      const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenPreferredId ?? undefined);
                      const pair = await readMapTargetDistance(obr, source.id, monkShadowTeleportTarget.id);
                      setMonkShadowTeleportDistance(pair.distanceFeet);
                      const focusCost = monkShadowImprovedStep ? 1 : 0;
                      if (!monkShadowStepAllowed(monkLevel, character.turnActionUsage?.bonusAction === true, hasIncapacitatingCondition(character.conditions), monkShadowStartDim, monkShadowDestinationDim, pair.distanceFeet, monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep, focus.current)) {
                        setMonkShadowNotice("Nem teljesülnek az Árnylépés feltételei, vagy a célhely távolabb van 60 lábnál.");
                        return;
                      }
                      const [sourceItem, markerItem] = await Promise.all([obr.scene.items.getItems([source.id]), obr.scene.items.getItems([pair.target.id])]);
                      const moving = sourceItem.find(item => item.id === source.id);
                      const marker = markerItem.find(item => item.id === pair.target.id);
                      if (!moving || !marker || moving.type !== "IMAGE" || marker.type !== "IMAGE") throw new Error("A forrás- vagy jelölőtoken már nem található.");
                      const [sourceBounds, markerBounds] = await Promise.all([obr.scene.items.getItemBounds([source.id]), obr.scene.items.getItemBounds([marker.id])]);
                      const targetPosition = tokenTopLeftForCenter(moving.position, sourceBounds.center, markerBounds.center);
                      const sceneId = await getSceneIdentity(obr);
                      if (!sceneId) throw new Error("A térkép már nem elérhető.");
                      const reduceShadowMotion = spellVisualEffectsReduceMotion || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
                      if (spellVisualEffectsEnabled) {
                        await playShadowStepVfx(obr, source.id, targetPosition, {
                          sceneId,
                          ownerId: character.linkedToken.characterId ?? character.linkedToken.id,
                          source: { x: sourceBounds.center.x, y: sourceBounds.center.y, width: sourceBounds.width, height: sourceBounds.height },
                          destination: { x: markerBounds.center.x, y: markerBounds.center.y, width: sourceBounds.width, height: sourceBounds.height },
                          reducedMotion: reduceShadowMotion,
                        });
                      } else {
                        await obr.scene.items.updateItems([source.id], items => {
                          for (const item of items) if (item.id === source.id) item.position = { ...targetPosition };
                        });
                      }
                      setCharacter(current => shadowStep(current, pair.distanceFeet, monkShadowStartDim, monkShadowDestinationDim,
                        monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep));
                      setMonkShadowStartDim(false);
                      setMonkShadowDestinationDim(false);
                      setMonkShadowDestinationVisible(false);
                      setMonkShadowDestinationFree(false);





                      setMonkShadowNotice(`Árnylépés: áthelyezve ${pair.distanceFeet.toFixed(1)} lábra.`);
                      setSpellCastNotice(`Árnylépés: ${focusCost} fókuszpont. A következő közelharci támadásod Előnnyel történik a köröd végéig.${monkShadowImprovedStep ? " Fejlesztett árnylépés: a teleportálás után azonnal végrehajthatsz egy pusztakezes csapást." : ""}`);
                      setMonkShadowImprovedStep(false);
                    } catch (error) {
                      setMonkShadowNotice(error instanceof Error ? error.message : "A teleportálás nem sikerült.");
                    } finally { setMonkShadowBusy(false); releaseResource(focus.id); }
                  }}>Árnylépés végrehajtása · {monkShadowImprovedStep ? 1 : 0} fókuszpont</button>
                  {(!obr || !character.linkedToken || characterTokenSceneState !== "ready") && <div className="ddb-inline-edit">
                    <small>Token nélküli használat: a helyváltoztatást kézzel kezeld.</small>
                    <label>Távolság (láb) <input type="number" min={0} max={60} value={monkShadowManualDistance} onChange={event => setMonkShadowManualDistance(event.currentTarget.value)} /></label>
                    <button type="button" className="ddb-secondary-button" disabled={monkShadowBusy || !monkShadowManualDistance.trim() || Number(monkShadowManualDistance) < 0 || !Number.isFinite(Number(monkShadowManualDistance)) || !monkShadowStepAllowed(monkLevel, character.turnActionUsage?.bonusAction === true, hasIncapacitatingCondition(character.conditions), monkShadowStartDim, monkShadowDestinationDim, Number(monkShadowManualDistance), monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep, focus.current)} onClick={() => {
                      if (!reserveResource(focus.id)) return;
                      const distance = Number(monkShadowManualDistance);
                      const cost = monkShadowImprovedStep ? 1 : 0;
                      try {
                        if (!monkShadowManualDistance.trim() || !Number.isFinite(distance) || distance < 0 || !monkShadowStepAllowed(monkLevel, character.turnActionUsage?.bonusAction === true, hasIncapacitatingCondition(character.conditions), monkShadowStartDim, monkShadowDestinationDim, distance, monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep, focus.current)) return;
                      setCharacter(current => shadowStep(current, distance, monkShadowStartDim, monkShadowDestinationDim,
                        monkShadowDestinationVisible, monkShadowDestinationFree, monkShadowImprovedStep));
                      setMonkShadowStartDim(false);
                      setMonkShadowDestinationDim(false);
                      setMonkShadowDestinationVisible(false);
                      setMonkShadowDestinationFree(false);





                        setMonkShadowNotice(`Árnylépés: ${distance} láb, kézi helyváltoztatás.`);
                        setMonkShadowImprovedStep(false);
                        setMonkShadowManualDistance("");
                      } finally { releaseResource(focus.id); }
                    }}>Árnylépés token nélkül · {monkShadowImprovedStep ? 1 : 0} fókuszpont</button>
                  </div>}
                  {character.monkShadowStepMeleeAdvantage && <div className="ddb-inline-edit">
                    <small>A következő közelharci támadás Előnnyel történik. A kör végén lejár.</small>
                    {shadowFist && canShadowStrike(character) && <>
                      <button type="button" className="ddb-secondary-button"
                        disabled={!rollReady || pendingRolls > 0 || monkShadowBusy || reservedResources.current.has("shadow-follow-up")}
                        onClick={async () => {
                          if (!reserveResource("shadow-follow-up")) return;
                          try { await performAttackRoll(shadowFist, undefined, false, false, true); }
                          finally { releaseResource("shadow-follow-up"); }
                        }}>Azonnali pusztakezes csapás · Előny</button>
                      <button type="button" onClick={() => setCharacter(current => closeShadowStrike(current, false))}>Kihagyom az ütést</button>
                    </>}
                    <button type="button" className="ddb-secondary-button" onClick={() => setCharacter(current => closeShadowStrike(current, true))}>Előny felhasználva</button>
                  </div>}
                </div>}
                {mercy&&<label><input type="checkbox" checked={enhanced} disabled={!mercy.current} onChange={e=>enhanceMercy(e.target.checked)}/> Gyógyítás és ártás rohama · következő sorozat ({mercy.current}/{mercy.max})</label>}
                {monkLevel>=3 && character.subclasses?.monk==="warrior-of-open-hand" && <div className="ddb-inline-edit">
                  <strong>Nyitott tenyér technika</strong>
                  {(!handHit || (!handHit.technique && monkLevel<17)) && <small>Sorozatütés találata után válassz egy hatást.</small>}
                  {handHit && (handHit.technique || (monkLevel>=17 && handHit.palm && !palm)) && <>
                    <label>Célpont <input list="open-hand-targets" disabled={!handHit.palm} maxLength={100} value={handTarget} onChange={e=>setHandTarget(e.target.value)}/></label>
                    <datalist id="open-hand-targets">{targets.map(t=><option key={t.id} value={t.name}/>)}</datalist>
                    <label><input type="checkbox" checked={handHit.confirmed} onChange={e=>setHandHit({...handHit,confirmed:e.target.checked})}/> Pusztakezes találat</label>
                    {handHit.technique && ([
                      ["Megzavarás","A célpont a következő saját köre kezdetéig nem végezhet alkalmi támadást."],
                      ["Ellökés","Erő mentő DC "+handDC+" · Kudarc esetén legfeljebb 15 lábbal távolabb tolhatod."],
                      ["Feldöntés","Ügyesség mentő DC "+handDC+" · Kudarc esetén a célpont földre kerül."]
                    ] as const).map(([name,effect])=><button type="button" key={name}
                      disabled={!handHit.confirmed||pendingRolls>0||hasIncapacitatingCondition(character.conditions)}
                      onClick={()=>{
                        setSpellCastNotice((handTarget.trim()||"Célpont")+" · "+effect);
                        setHandHit({...handHit,technique:false});
                      }}>{name}</button>)}
                    {monkLevel>=17 && handHit.palm && !palm && <button type="button"
                      disabled={pendingRolls>0 || focus.current<4 || reservedResources.current.has(focus.id) || startPalm(character,handTarget,handHit.confirmed)===character}
                      onClick={()=>{
                        setCharacter(prev=>startPalm(prev,handTarget,handHit.confirmed));
                        setHandHit({...handHit,palm:false});setPalmPlane(false);
                      }}>Rezgő tenyér · 4 FP</button>}
                  </>}
                  {monkLevel>=11 && fleetStepReady(character) && <small>Fürge lépés · Most használhatod a Szél lépte egyik változatát.</small>}
                  {monkLevel>=17 && palm && <fieldset disabled={pendingRolls>0}>
                    <legend>Rezgő tenyér · {palm.target} · {palm.days} nap</legend>
                    <label><input type="checkbox" checked={palmPlane} onChange={e=>setPalmPlane(e.target.checked)}/> Azonos létsíkon vagyunk</label>
                    {(["action","attack"] as const).map(mode=><button type="button" key={mode}
                      disabled={!rollReady || endPalm(character,mode,palmPlane)===character}
                      onClick={()=>void releasePalm(mode)}>10d12 · {mode==="action"?"Akció":"Egy támadás helyett"}</button>)}
                    <button type="button" onClick={()=>setCharacter(palmDay)}>Eltelt egy nap</button>
                    <button type="button" onClick={()=>setCharacter(prev=>endPalm(prev,"dismiss",true))}>Ártalmatlan megszüntetés</button>
                  </fieldset>}
                </div>}
                {body&&<button type="button" className="ddb-secondary-button" disabled={!rollReady||pendingRolls>0||monkAction(character,"body",derived.hitPoints.max,1,body.max)===character}
                  onClick={async()=>{
                    if(!reserveResource(body.id))return;
                    try{
                      const result=await performRoll("1d"+die+signed(derived.abilities.wis.modifier),"A test teljessége · gyógyítás","heal");
                      if(result)setCharacter(prev=>monkAction(prev,"body",derived.hitPoints.max,result.total,body.max));
                    }finally{releaseResource(body.id);}
                  }}>A test teljessége · bónuszakció ({body.current}/{body.max})</button>}
                {monkLevel>=17&&character.subclasses?.monk==="warrior-of-shadow"&&<div className="ddb-inline-edit">
                  {cloak?<><strong>Árnyköpeny · Láthatatlan · {character.monkCloakRounds} kör · ingyenes sorozat</strong>
                    <small>Foglalt mezőn nehéz terepként haladhatsz át. Ha ott fejezed be a köröd, tedd vissza a figurát az utolsó szabad mezőre.</small>
                    <button type="button" onClick={()=>setCharacter(prev=>({...prev,monkCloakRounds:0}))}>Kör vége erős fényben</button></>:<>
                    <label><input type="checkbox" checked={shadowLight} onChange={e=>setShadowLight(e.target.checked)}/> Teljesen félhomályban vagy sötétségben állok</label>
                    <button type="button" disabled={!shadowLight||monkAction(character,"cloak")===character} onClick={()=>{setCharacter(prev=>monkAction(prev,"cloak"));setShadowLight(false);}}>Árnyköpeny · akció · 3 FP</button></>}
                </div>}
                {monkLevel>=3&&character.subclasses?.monk==="warrior-of-elements"&&<div className="ddb-inline-edit">
                  {monkLevel>=6&&<label>Sebzés <select value={element} onChange={e=>setBurstType(e.target.value as keyof typeof elementNames)}>
                    {Object.entries(elementNames).map(([k,name])=><option key={k} value={k}>{name}</option>)}
                  </select></label>}
                  {(character.monkElementRounds??0)>0?<><strong>Ráhangolódás · {character.monkElementRounds} kör · +10 láb pusztakezes elérés</strong>
                    {monkLevel>=11&&<small>Repülés és úszás · {derived.speed} láb</small>}
                    {elementHit && <div className="ddb-inline-edit">
                      <label><input type="checkbox" checked={elementHit.confirmed} onChange={e=>setElementHit({...elementHit,confirmed:e.target.checked})}/> Pusztakezes találat · {elementHit.type}</label>
                      {elementHit.confirmed && Object.values(strikeElements).includes(elementHit.type) &&
                        <small>ERŐ mentő · DC {monkFocusSaveDC(derived.proficiencyBonus,derived.abilities.wis.modifier)} · Kudarc esetén mozgasd a célpontot legfeljebb 10 lábbal magad felé vagy magadtól távolabb.</small>}
                      {elementHit.confirmed && elementHit.own && monkLevel>=17 &&
                        <button type="button" disabled={!rollReady||pendingRolls>0||empoweredHit(character)===character} onClick={async()=>{
                          if(!reserveResource("epitome-hit"))return;
                          try {
                            const result=await performRoll("1d"+die,"Elemi megtestesülés · "+elementHit.type,"damage",elementHit.critical);
                            if(result)setCharacter(empoweredHit);
                          } finally {releaseResource("epitome-hit");}
                        }}>{character.monkEpitomeUsed?"Már felhasználva":"Többletsebzés · "+(elementHit.critical?2:1)+"d"+die+" "+elementHit.type}</button>}
                    </div>}
                    {monkLevel>=17&&<label>Ellenállás <select disabled={!elementStart(character)} value={character.monkElement??"fire"} onChange={e=>{
                      const value=e.target.value as keyof typeof elementNames;
                      setCharacter(prev=>elementStart(prev)?{...prev,monkElement:value}:prev);
                    }}>{Object.entries(elementNames).map(([k,name])=><option key={k} value={k}>{name}</option>)}</select></label>}
                    {epitomeActive(character)&&character.monkStrideTargets&&<div className="ddb-inline-edit">
                      <strong>Szél lépte · +20 láb a kör végéig</strong>
                      <small>Akkor dobj, amikor 5 lábon belülre lépsz. Célpontonként egyszer.</small>
                      <select aria-label="Közeli célpont" value={strideId} onChange={e=>setStrideId(e.target.value)}>
                        <option value="">Kézi célpont</option>
                        {targets.filter(t=>t.distance<=5).map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance} láb</option>)}
                      </select>
                      {!strideId&&<input aria-label="Közeli lény neve" placeholder="Lény neve" maxLength={70} value={strideName} onChange={e=>setStrideName(e.target.value)}/>}
                      <button type="button" disabled={!rollReady||pendingRolls>0||strideHit(character,strideKey,strideDistance)===character} onClick={async()=>{
                        if(!reserveResource("stride-hit"))return;
                        try{
                          const result=await performRoll("1d"+die,"Szél lépte · "+strideLabel+" · "+elementNames[element],"damage");
                          if(result)setCharacter(prev=>strideHit(prev,strideKey,strideDistance));
                        }finally{releaseResource("stride-hit");}
                      }}>Sebzés · 1d{die} {elementNames[element]}</button>
                    </div>}
                    <button type="button" onClick={()=>{setElementHit(null);setCharacter(prev=>({...prev,monkElementRounds:0,monkStrideTargets:undefined}));}}>Lezárás</button></>:
                    <button type="button" disabled={monkAction(character,"attune")===character} onClick={()=>{setElementHit(null);setCharacter(prev=>monkAction(prev,"attune"));}}>Elemi ráhangolódás · kör elején · 1 FP</button>}
                  {monkLevel>=6&&<small>Elemi kitörés · 120 lábon belül · 20 láb sugarú gömb · ÜGY mentő</small>}
                  {monkLevel>=6&&<button type="button" disabled={!rollReady||pendingRolls>0||monkAction(character,"burst")===character} onClick={async()=>{
                    if(!reserveResource(focus.id))return;
                    try{
                      const result=await performRoll("3d"+die,"Elemi kitörés · "+elementNames[element],"damage");
                      if(!result)return;
                      setCharacter(prev=>monkAction(prev,"burst"));
                      setSpellCastNotice("Elemi kitörés · "+elementNames[element]+" · ÜGY mentő DC "+monkFocusSaveDC(derived.proficiencyBonus,derived.abilities.wis.modifier)+" · sikertelen: "+result.total+" · sikeres: "+Math.floor(result.total/2));
                    }finally{releaseResource(focus.id);}
                  }}>Elemi kitörés · 3d{die} · 2 FP</button>}
                </div>}
                <div className="ddb-inline-edit" aria-label="Fókuszképességek">
                  {([
                    ["Csapások sorozata · " + (monkLevel >= 10 ? 3 : 2) + " csapás", cloak?0:1],
                    ["Türelmes védelem · Kihátrálás", 0],
                    ["Türelmes védelem · Kihátrálás és Kitérés", 1],
                    ["Szél lépte · Rohanás", 0],
                    ["Szél lépte · Rohanás és Kihátrálás", 1],
                  ] as const).map(([label, cost]) => (
                    <button key={label} type="button" className="ddb-secondary-button"
                      disabled={focus.current < cost || reservedResources.current.has(focus.id) || pendingRolls > 0 || (label.startsWith("Türelmes védelem") && cost === 1 && monkLevel >= 10 && !rollReady) || (character.turnActionUsage?.bonusAction === true && !(label.startsWith("Szél lépte") && fleetStepReady(character))) || hasIncapacitatingCondition(character.conditions)}
                      onClick={async () => {
                        const tempHpFormula = label.startsWith("Türelmes védelem") ? monkPatientDefenseTempHpFormula(monkLevel, cost) : null;
                        const grantsTempHp = tempHpFormula !== null;
                        const stepEffects = label.startsWith("Szél lépte") ? monkStepOfWindEffects(monkLevel, cost) : null;
                        if (grantsTempHp && (!rollReady || pendingRolls > 0 || !reserveResource(focus.id))) return;
                        try {
                          const result = tempHpFormula ? await performRoll(tempHpFormula, "Türelmes védelem · Ideiglenes ÉP", "check", false, "monk.patient-defense", "normal") : null;
                          if (grantsTempHp && !result) return;
                          setCharacter(current => {
                            const remaining = current.resources?.featureUses?.[focus.id] ?? focus.max;
                            const resolved = monkResolveFocusBonusAction(remaining, cost, current.turnActionUsage?.bonusAction === true && !(stepEffects && fleetStepReady(current)), hasIncapacitatingCondition(current.conditions), current.hp.temp, result?.total ?? null, grantsTempHp);
                            if (!resolved) return current;
                            const boost=label.startsWith("Csapások sorozata")&&mercy&&enhanced;
                            const left=mercy?Math.min(mercy.max,current.resources?.featureUses?.[mercyPool]??mercy.max):0;
                            if(boost&&left<1)return current;
                            return { ...current, monkFleetClosed:!!stepEffects, ...(stepEffects && epitomeActive(current)?{monkStrideTargets:[]}:{}), monkFlurryRemaining:label.startsWith("Csapások sorozata")?(monkLevel>=10?3:2):0, monkMercyFlurryHealingAvailable: label.startsWith("Csapások sorozata") && current.subclasses?.monk === "warrior-of-mercy" && monkLevel >= 3, monkMercyFlurryHealingRemaining: label.startsWith("Csapások sorozata") && current.subclasses?.monk === "warrior-of-mercy" ? monkMercyFlurryHealingSlots(boost?monkLevel:3) : 0, monkMercyFlurryHarmWindowActive: !!boost, hp: { ...current.hp, temp: resolved.tempHp }, resources: { ...current.resources, featureUses: { ...(current.resources?.featureUses ?? {}), [focus.id]: resolved.remaining, ...(boost?{[mercyPool]:left-1}:{}) } }, turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true } };
                          });
                          if(label.startsWith("Csapások sorozata"))enhanceMercy(false);
                          if (stepEffects) {
                            setSpellCastNotice(stepEffects.carryWillingCreature
                              ? "Szél lépte: Rohanás, Kihátrálás, kétszeres ugrástáv. Magaddal vihetsz egy beleegyező, legfeljebb Nagy méretű lényt 5 lábon belülről a köröd végéig; a lény mozgása nem vált ki alkalmi támadást. Válaszd ki és mozgasd a lényt a térképen."
                              : stepEffects.disengage
                                ? "Szél lépte: Rohanás és Kihátrálás; ugrástávod megduplázódik a köröd végéig."
                                : "Szél lépte: Rohanás bónuszakcióként.");
                          }
                        } finally {
                          if (grantsTempHp) releaseResource(focus.id);
                        }
                      }}>{label.startsWith("Szél lépte") && fleetStepReady(character) ? "Fürge lépés · " : ""}{label} · {cost} pont</button>
                  ))}
                </div>
                <div className="ddb-inline-edit" aria-label="Szél lépte hatásai">
                  <small>Szél lépte · 1 fókuszpont: Rohanás és Kihátrálás, valamint kétszeres ugrástávolság a köröd végéig.</small>
                  {monkLevel >= 10 && <small>Fokozott fókusz: a fizetős Szél lépte használatakor egy beleegyező, legfeljebb Nagy méretű, 5 lábon belüli lényt is magaddal vihetsz a köröd végéig. A lény mozgása nem vált ki alkalmi támadást.</small>}
                </div>
                {monkLevel >= 5 && <div className="ddb-inline-edit" aria-label="Kábító csapás">
                  <strong>Kábító csapás · 1 fókuszpont</strong>
                  <small>Körönként egyszer, igazolt pusztakezes vagy Szerzetes-fegyveres találat után. A célpont Állóképesség mentőt dob DC {monkFocusSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier)} ellen.</small>
                  {strikeSource!==null&&<small>{strikeSource?"Legutóbbi támadás · "+strikeSource:"A legutóbbi dobás nem jogosít Kábító csapásra."}</small>}
                  <label>Célpont (opcionális)<input list="monk-targets" maxLength={70} value={stunName} disabled={monkStunningPendingSave} onChange={e=>nameStun(e.target.value)}/></label>
                  <datalist id="monk-targets">{targets.map(t=><option key={t.id} value={t.name}/>)}</datalist>
                  <label><input type="checkbox" checked={monkStunningHitConfirmed} onChange={(event) => setMonkStunningHitConfirmed(event.currentTarget.checked)} disabled={strikeSource===''||monkStunningPendingSave || character.monkStunningStrikeUsedThisTurn === true} /> Igazolt találat Szerzetes-fegyverrel vagy pusztakezes csapással</label>
                  <button type="button" className="ddb-secondary-button"
                    disabled={pendingRolls>0||hasIncapacitatingCondition(character.conditions)||strikeSource===''||!monkStunningHitConfirmed || monkStunningPendingSave || focus.current < 1 || character.monkStunningStrikeUsedThisTurn === true || reservedResources.current.has(focus.id)}
                    onClick={() => {
                      const resolved = monkResolveStunningStrike(monkLevel, focus.current, character.monkStunningStrikeUsedThisTurn === true, monkStunningHitConfirmed, strikeSource!=='');
                      if (!resolved || !reserveResource(focus.id)) return;
                      try {
                        setCharacter(current => {
                          const remaining = current.resources?.featureUses?.[focus.id] ?? focus.max;
                          const next = monkResolveStunningStrike(monkLevel, remaining, current.monkStunningStrikeUsedThisTurn === true, monkStunningHitConfirmed, strikeSource!=='');
                          if (!next) return current;
                          return { ...current, monkStunningStrikeUsedThisTurn: true, resources: { ...current.resources, featureUses: { ...(current.resources?.featureUses ?? {}), [focus.id]: next.focusRemaining } } };
                        });
                      lockVictim(stunName.trim()||"Célpont");
                        setMonkStunningPendingSave(true);
                        setMonkStunningHitConfirmed(false);
                        setSpellCastNotice("Kábító csapás: 1 Fókuszpont elköltve. Kérd a célpont Állóképesség mentődobását.");
                      } finally { releaseResource(focus.id); }
                    }}>Kábító csapás aktiválása</button>
                  {monkStunningPendingSave && <div className="ddb-inline-edit">
                    <strong>{stunVictim} · Állóképesség mentő · DC {monkFocusSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier)}</strong>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      const effects = monkStunningStrikeOutcome(false);
                      setMonkStunningPendingSave(false);
                      setSpellCastNotice(effects.stunned ? stunVictim+" · Kábító csapás · elbukott mentő: a célpont Kábult a következő köröd kezdetéig. Jelöld az állapotot a célponton." : "");
                    }}>Elbukta · Kábult</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      const effects = monkStunningStrikeOutcome(true);
                      setMonkStunningPendingSave(false);
                      setSpellCastNotice(effects.speedHalved && effects.nextAttackAdvantage ? stunVictim+" · Kábító csapás · sikeres mentő: a célpont sebessége a következő köröd kezdetéig felezett, és az addigi következő ellene irányuló támadásdobás előnyös. Jelöld a célponton." : "");
                    }}>Sikerült · felezett sebesség, következő támadás előnyös</button>
                  </div>}
                  {character.monkStunningStrikeUsedThisTurn && !monkStunningPendingSave && <small>Ezen a körön már használtad. Új körben ismét használható.</small>}
                </div>}
                {monkLevel >= 7 && <div className="ddb-inline-edit" aria-label="Szerzetes Kitérés">
                  <strong>Kitérés · 7. szint · passzív</strong>
                  <small>Csak olyan hatásra, amelynél egy sikeres Ügyesség mentődobás normálisan felezné a sebzést. Sikeres mentő: 0 sebzés; sikertelen mentő: fele sebzés. Cselekvőképtelenül nem működik.</small>
                  <label>Beérkező teljes sebzés
                    <input type="number" min={0} step={1} value={monkEvasionIncomingDamage} onChange={(event) => {
                      setMonkEvasionIncomingDamage(Math.max(0, Math.trunc(Number(event.currentTarget.value) || 0)));
                      setMonkEvasionRemainingDamage(null);
                    }} />
                  </label>
                  <label>Ügyesség mentődobás eredménye
                    <select value={monkEvasionSaveSuccess ? "success" : "failure"} onChange={(event) => {
                      setMonkEvasionSaveSuccess(event.currentTarget.value === "success");
                      setMonkEvasionRemainingDamage(null);
                    }}>
                      <option value="success">Sikerült</option>
                      <option value="failure">Elbukta</option>
                    </select>
                  </label>
                  <button type="button" className="ddb-secondary-button" onClick={() => {
                    const result = monkResolveEvasion(monkLevel, monkEvasionIncomingDamage, monkEvasionSaveSuccess, hasIncapacitatingCondition(character.conditions), true);
                    if (!result) return;
                    setMonkEvasionRemainingDamage(result.damageTaken);
                    setSpellCastNotice(result.evasionApplied
                      ? `Kitérés: ${result.damagePrevented} sebzést elkerültél; ${result.damageTaken} maradt.`
                      : `Kitérés jelenleg nem használható (cselekvőképtelen állapot); a mentődobás alapján ${result.damageTaken} sebzés maradt.`);
                  }}>Kitérés kiszámítása</button>
                  {monkEvasionRemainingDamage !== null && <div className="ddb-inline-edit">
                    <strong>Alkalmazandó sebzés: {monkEvasionRemainingDamage}</strong>
                    <button type="button" className="ddb-secondary-button" disabled={monkEvasionRemainingDamage === 0} onClick={() => {
                      const amount = monkEvasionRemainingDamage;
                      setCharacter(current => adjustHitPoints(current, derived.hitPoints.max, "damage", amount));
                      setMonkEvasionRemainingDamage(null);
                      setSpellCastNotice(`Kitérés után ${amount} sebzés ÉP-re átvezetve.`);
                    }}>Sebzés alkalmazása az ÉP-re</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => setMonkEvasionRemainingDamage(null)}>A sebzést már kezeltem</button>
                  </div>}
                </div>}
                {monkLevel >= 14 && <div className="ddb-inline-edit" aria-label="Fegyelmezett túlélő">
                  <strong>Fegyelmezett túlélő · 14. szint</strong>
                  <small>Sikertelen mentődobás újradobása 1 fókuszpontért. Az új eredményt kell használni.</small>
                  <label>Mentődobás célszáma <input type="number" min="1" max="100" value={monkSurvivorDc} onChange={event => setMonkSurvivorDc(event.currentTarget.value)} /></label>
                  <button type="button" className="ddb-secondary-button" disabled={!rollReady || pendingRolls > 0 || focus.current < 1 || reservedResources.current.has(focus.id) || !survivor} onClick={async () => {
                    const prior = survivor;
                    const dc = Number(monkSurvivorDc);
                    if (!prior || focus.current < 1 || !rollReady || pendingRolls > 0 || !reserveResource(focus.id)) return;
                    try {
                      const reroll = await performRoll(`1d20${signed(prior.modifier)}`, `Fegyelmezett túlélő · ${prior.label}`, "save", false, prior.target, prior.mode);
                      if (!reroll) return;
                      spendFeatureResource(focus);
                      setSpellCastNotice(`Fegyelmezett túlélő: ${reroll.total} (DC ${dc}) · ${reroll.total >= dc ? "sikeres" : "sikertelen"}. Az új eredmény érvényes, 1 fókuszpont elköltve.`);
                    } finally { releaseResource(focus.id); }
                  }}>Mentődobás újradobása · 1 fókuszpont</button>
                </div>}
                {monkLevel >= 10 && <div className="ddb-inline-edit" aria-label="Önhelyreállítás">
                  <strong>Önhelyreállítás · 10. szint</strong>
                  <small>Saját köröd végén egy jogosult állapotot megszüntethetsz, fókuszpont nélkül.</small>
                  {monkSelfRestorationOptions(monkLevel, character.conditions ?? []).map(condition => <button key={condition} type="button" className="ddb-secondary-button" disabled={character.monkSelfRestorationUsedThisTurn === true} onClick={() => setCharacter(current => {
                    if (current.monkSelfRestorationUsedThisTurn) return current;
                    const conditions = monkResolveSelfRestoration(monkLevel, current.conditions ?? [], condition, true);
                    return conditions ? { ...current, conditions, monkSelfRestorationUsedThisTurn: true } : current;
                  })}>Saját kör vége · {condition === "charmed" ? "Bűvölt" : condition === "frightened" ? "Rémült" : "Mérgezett"} megszüntetése</button>)}
                  {character.monkSelfRestorationUsedThisTurn ? <small>Ebben a körben már használtad.</small> : monkSelfRestorationOptions(monkLevel, character.conditions ?? []).length === 0 && <small>Nincs megszüntethető állapot.</small>}
                </div>}
                {monkLevel >= 4 && <div className="ddb-inline-edit" aria-label="Lassú zuhanás">
                  <strong>Lassú zuhanás · reakció</strong>
                  <small>Esés esetén legfeljebb {monkLevel * 5} sebzést háríthatsz el. A reakciódat használod; az esetleg fennmaradó sebzést külön alkalmazhatod.</small>
                  <label>Esésből származó sebzés
                    <input type="number" min={0} step={1} value={monkSlowFallIncomingDamage}
                      onChange={(event) => {
                        setMonkSlowFallIncomingDamage(Math.max(0, Math.trunc(Number(event.currentTarget.value) || 0)));
                        setMonkSlowFallRemainingDamage(null);
                      }} />
                  </label>
                  <button type="button" className="ddb-secondary-button"
                    disabled={monkSlowFallIncomingDamage<=0||character.turnActionUsage?.reaction === true || hasIncapacitatingCondition(character.conditions) || monkSlowFallRemainingDamage !== null}
                    onClick={() => {
                      const resolved = monkResolveSlowFall(monkLevel, monkSlowFallIncomingDamage, character.turnActionUsage?.reaction !== true, hasIncapacitatingCondition(character.conditions));
                      if (!resolved) return;
                      setCharacter(current => {
                        if (current.turnActionUsage?.reaction === true || hasIncapacitatingCondition(current.conditions)) return current;
                        return {
                          ...current,
                          turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), reaction: true },
                        };
                      });
                      setMonkSlowFallRemainingDamage(resolved.damageTaken);
                      setSpellCastNotice(`Lassú zuhanás: ${resolved.damagePrevented} zuhanási sebzést hárítottál, ${resolved.damageTaken} maradt. A reakció felhasználva.`);
                    }}>Lassú zuhanás alkalmazása · reakció</button>
                  {monkSlowFallRemainingDamage !== null && <div className="ddb-inline-edit">
                    <strong>Fennmaradó zuhanási sebzés: {monkSlowFallRemainingDamage}</strong>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      const amount = monkSlowFallRemainingDamage;
                      setCharacter(current => adjustHitPoints(current, derived.hitPoints.max, "damage", amount));
                      setMonkSlowFallRemainingDamage(null);
                      setSpellCastNotice(`Lassú zuhanás után ${amount} sebzés ÉP-re átvezetve.`);
                    }}>Sebzés alkalmazása az ÉP-re</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => setMonkSlowFallRemainingDamage(null)}>A sebzést már kezeltem</button>
                  </div>}
                </div>}
                {monkLevel >= 3 && <div className="ddb-inline-edit" aria-label="Támadások eltérítése">
                  <strong>Támadások eltérítése · reakció</strong>
                  <label>Beérkező sebzés
                    <input type="number" min={0} step={1} value={monkDeflectIncomingDamage} onChange={(event) => { setMonkDeflectIncomingDamage(Math.max(0, Number(event.currentTarget.value) || 0)); setMonkDeflectCanRedirect(false); setMonkDeflectRedirectRoll(null); setMonkDeflectRemainingDamage(null); }} />
                  </label>
                  <label>Sebzéstípus
                    <select value={monkDeflectDamageType} onChange={(event) => { setMonkDeflectDamageType(event.currentTarget.value); setMonkDeflectCanRedirect(false); setMonkDeflectRedirectRoll(null); setMonkDeflectRemainingDamage(null); }}>
                      {DAMAGE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </label>
                  <button type="button" className="ddb-secondary-button"
                    disabled={monkDeflectIncomingDamage<=0||!Number.isSafeInteger(monkDeflectIncomingDamage)||!rollReady || pendingRolls > 0 || character.turnActionUsage?.reaction === true || hasIncapacitatingCondition(character.conditions) || !monkDeflectDamageTypeEligible(monkLevel, monkDeflectDamageType)}
                    onClick={async () => {
                      if (character.turnActionUsage?.reaction === true || hasIncapacitatingCondition(character.conditions)) return;
                      const damageAllowed = monkDeflectDamageTypeEligible(monkLevel, monkDeflectDamageType);
                      if (!damageAllowed || !rollReady || pendingRolls > 0 || !reserveResource("monk.deflect-attacks")) return;
                      try {
                        const result = await performRoll(monkDeflectReductionFormula(monkLevel, derived.abilities.dex.modifier), "Támadások eltérítése · sebzéscsökkentés", "damage", false, "monk.deflect-attacks", "normal");
                        if (!result) return;
                        const resolved = monkResolveDeflectAttacks(monkLevel, true, false, damageAllowed, monkDeflectIncomingDamage, result.total);
                        if (!resolved) return;
                        setCharacter(current => current.turnActionUsage?.reaction === true || hasIncapacitatingCondition(current.conditions) ? current : {
                          ...current,
                          turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), reaction: true },
                        });
                        setMonkDeflectCanRedirect(resolved.canRedirect);
                        setMonkRedirectTargetVisible(false);setMonkRedirectTargetTotalCover(false);
                        pickRedirect("");measureRedirect("");nameRedirect("");
                        setMonkDeflectRedirectRoll(null);
                        setMonkDeflectRemainingDamage(resolved.damageTaken);
                        setSpellCastNotice(`Támadások eltérítése: ${resolved.damagePrevented} sebzést hárítottál, ${resolved.damageTaken} maradt. ${resolved.canRedirect ? "A teljes sebzést kivédted: 1 Fókuszpontért Visszairányítást használhatsz megfelelő célpontra." : "A Visszairányítás nem használható."} A fennmaradó sebzés ÉP-re vezetését külön erősítsd meg.`);
                      } finally { releaseResource("monk.deflect-attacks"); }
                    }}>Sebzéscsökkentés dobása · reakció</button>
                  {monkDeflectRemainingDamage !== null && <div className="ddb-inline-edit" aria-label="Fennmaradó sebzés alkalmazása">
                    <strong>Fennmaradó sebzés: {monkDeflectRemainingDamage}</strong>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      setCharacter(current => adjustHitPoints(current, derived.hitPoints.max, "damage", monkDeflectRemainingDamage));
                      setSpellCastNotice(`Támadások eltérítése: ${monkDeflectRemainingDamage} fennmaradó sebzés átvezetve az ÉP-re (az ideiglenes ÉP figyelembevételével).`);
                      setMonkDeflectRemainingDamage(null);
                    }}>Sebzés alkalmazása az ÉP-re</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => setMonkDeflectRemainingDamage(null)}>A sebzést már kezeltem</button>
                  </div>}
                  {monkDeflectCanRedirect && <div className="ddb-inline-edit" aria-label="Visszairányítás térképi célpontjának ellenőrzése">
                    <strong>Visszairányítás · 1 Fókuszpont</strong>
                    <label>Az eredeti találat támadástípusa
                      <select value={monkDeflectAttackKind} onChange={(event) => setMonkDeflectAttackKind(event.currentTarget.value as "melee" | "ranged")}>
                        <option value="melee">Közelharci támadás</option>
                        <option value="ranged">Távolsági támadás</option>
                      </select>
                    </label>
                    {!obr?<><small>A legutóbbi játékmesteri térkép távolságai. Ellenőrizd a helyzetet a dobás előtt.</small>
                      <select aria-label="Visszairányítás célpontja" value={redirectId} disabled={monkMapTargetBusy} onChange={e=>{pickRedirect(e.target.value);setMonkRedirectTargetVisible(false);setMonkRedirectTargetTotalCover(false);}}>
                        <option value="">Kézi célpont</option>
                        {targets.map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
                      </select>
                      {!chosen&&<><label>Célpont<input maxLength={70} value={redirectName} onChange={e=>{nameRedirect(e.target.value);setMonkRedirectTargetVisible(false);}}/></label>
                        <label>Távolság (láb)<input type="number" min={0} step="any" value={redirectFeet} onChange={e=>measureRedirect(e.target.value)}/></label></>}
                    </>:<>                    <small>A karakterlaphoz rendelt token a kiindulópont. A térképen már csak a Visszairányítás célpontját kell kijelölnöd.</small>
                    <small>Saját token: {character.linkedToken?.name ?? "nincs hozzárendelve · Karakteradatok és fejlődés"}</small>
                    <button type="button" className="ddb-secondary-button" disabled={!obr || monkMapTargetBusy || !character.linkedToken || characterTokenSceneState !== "ready"}
                      onClick={async () => {
                        if (!obr || !character.linkedToken || characterTokenSceneState !== "ready") return;
                        setMonkMapTargetBusy(true);
                        try {
                          const token = await captureSelectedMapToken(obr);
                          const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenSceneState === "ready" ? characterTokenPreferredId ?? undefined : undefined);
                          const pair = await readMapTargetDistance(obr, source.id, token.id);
                          setMonkMapTargetToken(pair.target);
                          setMonkMapDistanceFeet(pair.distanceFeet);
                          setMonkMapTargetNotice(`Célpont rögzítve: ${pair.target.name} · ${pair.distanceFeet.toFixed(1)} láb távolság.`);
                          setMonkRedirectTargetVisible(false);
                        } catch (error) {
                          setMonkMapTargetToken(null);
                          setMonkMapDistanceFeet(null);
                          setMonkMapTargetNotice(error instanceof Error ? error.message : "Nem sikerült kiolvasni a célpontot.");
                        } finally {
                          setMonkMapTargetBusy(false);
                        }
                      }}>Kijelölt célpont átvétele</button>
                    <small>Célpont: {monkMapTargetToken?.name ?? "nincs kijelölve"}{monkMapDistanceFeet === null ? "" : ` · ${monkMapDistanceFeet.toFixed(1)} láb`}</small></>}
                    <label><input type="checkbox" checked={monkRedirectTargetVisible} onChange={(event) => setMonkRedirectTargetVisible(event.currentTarget.checked)} /> A célpont ténylegesen látható</label>
                    {monkDeflectAttackKind === "ranged" && <label><input type="checkbox" checked={monkRedirectTargetTotalCover} onChange={(event) => setMonkRedirectTargetTotalCover(event.currentTarget.checked)} /> A célpont teljes fedezék mögött van</label>}
                    <small>{monkDeflectAttackKind === "melee" ? "Közelharci támadás: legfeljebb 5 láb." : "Távolsági támadás: legfeljebb 60 láb, teljes fedezék nélkül."} A látást és fedezéket a játékos vagy a KM ellenőrzi.</small>
                    {monkMapTargetNotice && <small role="status">{monkMapTargetNotice}</small>}
                  </div>}
                  {monkDeflectCanRedirect && <button type="button" className="ddb-secondary-button"
                    disabled={monkMapTargetBusy||focus.current<1||pendingRolls>0||!rollReady||reservedResources.current.has(focus.id)||hasIncapacitatingCondition(character.conditions)||(!obr?!redirectReady:!character.linkedToken||characterTokenSceneState!=="ready"||!monkMapTargetToken||!monkCanRedirectDeflectedAttack(monkDeflectAttackKind,monkMapDistanceFeet??NaN,monkRedirectTargetVisible,monkRedirectTargetTotalCover))}
                    onClick={async () => {
                      if(monkMapTargetBusy||focus.current<1||!rollReady||pendingRolls>0||(!obr&&!redirectReady)||!reserveResource(focus.id))return;
                      setMonkMapTargetBusy(true);
                      try {
                        let pair:{distanceFeet:number;target:{name:string}}={distanceFeet:localFeet,target:{name:localTarget}};
                        if(obr){
                          if(!character.linkedToken||characterTokenSceneState!=="ready"||!monkMapTargetToken)return;
                        const source = await resolveCharacterToken(obr, character.linkedToken, characterTokenSceneState === "ready" ? characterTokenPreferredId ?? undefined : undefined);
                        pair = await readMapTargetDistance(obr, source.id, monkMapTargetToken.id);
                        setMonkMapDistanceFeet(pair.distanceFeet);}
                        if (!monkCanRedirectDeflectedAttack(monkDeflectAttackKind, pair.distanceFeet, monkRedirectTargetVisible, monkRedirectTargetTotalCover)) {
                          setMonkMapTargetNotice(`A célpont nem jogosult Visszairányításra: ${pair.distanceFeet.toFixed(1)} láb távolság.`);
                          return;
                        }
                        const result = await performRoll(monkDeflectRedirectFormula(monkLevel, derived.abilities.dex.modifier), "Támadások eltérítése · Visszairányítás", "damage", false, "monk.deflect-redirect", "normal");
                        if (!result) return;
                        setCharacter(current => {
                          const remaining = current.resources?.featureUses?.[focus.id] ?? focus.max;
                          if (remaining < 1) return current;
                          return { ...current, resources: { ...current.resources, featureUses: { ...(current.resources?.featureUses ?? {}), [focus.id]: remaining - 1 } } };
                        });
                        setMonkDeflectCanRedirect(false);
                        const saveDC = 8 + derived.proficiencyBonus + derived.abilities.wis.modifier;
                        setMonkDeflectRedirectRoll({ total: result.total, damageType: monkDeflectDamageType, saveDC, targetName: pair.target.name });
                        setSpellCastNotice(`Visszairányítás: ${pair.target.name} Ügyesség mentődobást tesz (DC ${saveDC}). A dobott ${result.total} ${monkDeflectDamageType} sebzés csak sikertelen mentődobásnál érvényesül.`);
                        setMonkMapTargetNotice(null);
                      } catch (error) {
                        setMonkMapTargetNotice(error instanceof Error ? error.message : "Nem sikerült ellenőrizni a térképi célpontot.");
                      } finally {
                        setMonkMapTargetBusy(false);
                        releaseResource(focus.id);
                      }
                    }}>Visszairányítás a célpontra · 1 fókuszpont</button>}
                  {monkDeflectRedirectRoll && <div className="ddb-inline-edit" aria-label="Visszairányítás mentődobásának eredménye">
                    <strong>{monkDeflectRedirectRoll.targetName} · Visszairányítás · Ügyesség mentődobás DC {monkDeflectRedirectRoll.saveDC}</strong>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      const damage = monkDeflectRedirectDamage(monkDeflectRedirectRoll.total, false);
                      setSpellCastNotice(`Sikertelen mentődobás: ${monkDeflectRedirectRoll.targetName} ${damage} ${monkDeflectRedirectRoll.damageType} sebzést szenved el. A célpont ÉP-jét a célpont saját lapján kezeld.`);
                      setMonkDeflectRedirectRoll(null);
                    }}>Elbukta · teljes sebzés</button>
                    <button type="button" className="ddb-secondary-button" onClick={() => {
                      setSpellCastNotice(`Sikeres mentődobás: ${monkDeflectRedirectRoll.targetName} nem szenved sebzést a Visszairányítástól.`);
                      setMonkDeflectRedirectRoll(null);
                    }}>Sikerült · 0 sebzés</button>
                  </div>}
                  <small>3. szinttől zúzó, szúró és vágó sebzés ellen, 13. szinttől minden sebzéstípus ellen. A fennmaradó sebzés automatikusan átvezethető az ÉP-re; a célpont sebzését a célpont lapján kell alkalmazni.</small>
                </div>}
                <small>A gombok rögzítik a pontköltést és a bónuszakciót. A Türelmes védelem 10. szinttől automatikusan dob ideiglenes ÉP-t; az egyéb hatásokat külön kezeld.</small>
              </section>;
            })()}
          </section>
        )}
        <div className="ddb-roll-toolbar" aria-label="Dobás módja">
            <span>Dobás módja</span>
            <div>
              {(
                [
                  ["advantage", "Előny"],
                  ["normal", "Normál"],
                  ["disadvantage", "Hátrány"],
                ] as const
              ).map(([mode, title]) => (
                <button
                  type="button"
                  key={mode}
                  className={rollMode === mode ? "active" : ""}
                  aria-pressed={rollMode === mode}
                  onClick={() => setRollMode(mode)}
                >
                  {title}
                </button>
              ))}
            </div>
            <small>
              {isRolling
                ? "Dobás folyamatban…"
                : diceStatus.loading
                  ? "Kocka betöltése…"
                  : diceStatus.available
                    ? "3D kocka kész"
                    : "3D kocka nélkül"}
            </small>
          </div>
          {(rollError || diceStatus.error) && (
            <p className="ddb-roll-error" role="alert">
              {rollError || diceStatus.error}
            </p>
          )}
        <section className="ddb-main">
          <div className="ddb-section-heading" id="kepessegek">
            <div>
              <span className="ddb-eyebrow">ALAPADATOK</span>
              <h2>Tulajdonságok</h2>
            </div>
            <span className="overview-prof">Jártassági bónusz <b>{signed(derived.proficiencyBonus)}</b></span>
          </div>
          <div className="ddb-ability-grid">
            {ABILITIES.map(({ id, name, short }) => (
              <article className="ddb-ability-card" key={id}>
                <span>{name.toLocaleUpperCase("hu")}</span>
                <strong aria-label={`Módosító ${signed(abilityMod(scores[id]))}`}>{signed(abilityMod(scores[id]))}</strong>
                <small>{short} · {scores[id]}</small>
                <button
                  className="ddb-roll-button"
                  aria-label={`${name} próba dobása`}
                  type="button"
                  disabled={!rollReady}
                  onClick={() =>
                    void performRoll(
                      `1d20${signed(abilityMod(scores[id])+(id==="cha"?derived.feyGlamour:0))}`,
                      `${name} próba`,
                      "check",
                      false,
                      `ability-check.${id}`,
                    )
                  }
                >
                  Dobás
                </button>
              </article>
            ))}
          </div>

          <section className="ddb-overview-panel" aria-label="Passzív értékek, védelmek és mentődobások">
            {derived.darkvisionFeet > 0 && <div className="ddb-inline-edit" aria-label="Érzékek · Sötétlátás"><strong>Sötétlátás: {derived.darkvisionFeet} láb</strong><small>Számított érzék; az Árnyék harcosa képessége automatikusan növeli az értéket.</small></div>}
              {Math.max(derived.paladinBlindsight,derived.rangerBlindsight)>0&&<small>Vaklátás · {Math.max(derived.paladinBlindsight,derived.rangerBlindsight)} láb</small>}
              {!!character.rangerVeil&&<small>A természet fátyla · Láthatatlan</small>}
            <div className="overview-passives">
              {([["perception", "Észlelés", "BÖL"], ["insight", "Megérzés", "BÖL"], ["investigation", "Nyomozás", "INT"]] as const).map(([id, name, ability]) => (
                <div key={id}><span>Passzív {name}</span><b>{derived.passiveScores[id]}</b><small>{ability}</small></div>
              ))}
            </div>
            <details className="overview-help">
              <summary>Hogyan számoljuk a passzív értékeket?</summary>
              <p>Az alap 10 + a képzettség módosítója. A karakterlap által jelzett előny +5, a hátrány −5. A kézi dobásmód ezt nem módosítja.</p>
              <p>A passzív Észlelés mindig Bölcsességet használ. A Megérzés (Insight) és a Nyomozás kiegészítő érték a játékhoz.</p>
            </details>
            <details className="ddb-panel overview-fold" open>
              <summary>Védelmek és sebezhetőségek</summary>
              <div className="overview-defenses">
                {defenseGroups.map(({ kind, types }) => (
                  <div key={kind} data-kind={kind}>
                    <strong>{DEFENSE_KIND_LABELS[kind]}</strong>
                    {types.length ? types.map(type => <span key={type}>{DAMAGE_TYPE_LABELS[type as DamageType] ?? type}</span>) : <small>Nincs</small>}
                  </div>
                ))}
              </div>
              <button type="button" className="ddb-secondary-button" onClick={() => {
                setActivePage("combat");
                requestAnimationFrame(() => document.getElementById("sheet-defense-editor")?.scrollIntoView({ block: "start" }));
              }}>Védelmek kezelése a Harc fülön</button>
            </details>
            {page === "overview" && <details className="ddb-panel overview-fold" open>
              <summary>Mentődobások</summary>
              {savingThrowsPanel}
            </details>}
          </section>
          <details className="ddb-panel ddb-skills-panel overview-fold" id="kepzettsegek" open>
            <summary>Képzettségek</summary>
            <details className="book-management">
              <summary>Fegyverek, páncélok és egyéb jártasságok</summary>
              <p>{Object.keys(derived.otherProficiencies).filter(id=>derived.otherProficiencies[id]>0).map(trainingLabel).join(" · ")}</p>
            </details>
            <small>J · Jártasság　 E · Szakértelem</small>
            <div className="ddb-skills-grid">
              {SKILLS.map((skill) => {
                const usesPrimalKnowledge =
                  character.barbarianRageActive === true &&
                  (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 3 &&
                  ["acrobatics", "intimidation", "perception", "stealth", "survival"].includes(skill.id);
                return (
                <div className="ddb-skill-row" key={skill.id}>
                  <button
                    type="button"
                    className={`ddb-proficiency-toggle ${character.skills[skill.id] ? "is-proficient" : ""}`}
                    aria-label={`${skill.name} jártasságának váltása`}
                    aria-pressed={(character.skills[skill.id] ?? 0) > 0}
                    onClick={() =>
                      setCharacter({
                        ...character,
                        skills: {
                          ...character.skills,
                          [skill.id]: (((character.skills[skill.id] ?? 0) + 1) % 3) as ProfLevel,
                        },
                      })
                    }
                  >
                    {(character.skills[skill.id] ?? 0) === 2
                      ? "E"
                      : (character.skills[skill.id] ?? 0) === 1
                        ? "J"
                        : "·"}
                  </button>
                  <span>
                    {skill.name}{" "}
                    <small>
                      ({ABILITIES.find((ability) => ability.id === (usesPrimalKnowledge ? "str" : skill.ability))?.short})
                    </small>
                  </span>
                  <button
                    className="ddb-row-roll"
                    type="button"
                    disabled={!rollReady}
                    aria-label={`${skill.name}: ${signed(derived.skills[skill.id]?.bonus ?? 0)}`}
                    onClick={() =>
                      void performRoll(
                        `1d20${signed(derived.skills[skill.id]?.bonus ?? 0)}`,
                        skill.name,
                        "skill",
                        false,
                        `skill.${skill.id}`,
                      )
                    }
                  >
                    {signed(derived.skills[skill.id]?.bonus ?? 0)}
                  </button>
                </div>
                );
              })}
            </div>
          </details>

          <div className="ddb-combat-grid">
            <article className="ddb-panel">
              <div className="ddb-panel-heading">
                <h3>HARC ÉS VÉDELEM</h3>
                <span>{activeClassTheme.combatGlyph}</span>
              </div>
              {activeWildShapeForm && <div className="ddb-active-wild-shape">
                <strong>Aktív Vad alak: {activeWildShapeForm.name}</strong>
                <span>AC {armorClass} · Ideiglenes ÉP {character.hp.temp}</span>
                <span>Sebességek: {Object.entries(activeWildShapeForm.speeds).map(([kind, value]) => `${kind} ${value} láb`).join(" · ") || "Nincs megadva"}</span>
                {activeWildShapeForm.senses.length > 0 && <span>Érzékek: {activeWildShapeForm.senses.join(", ")}</span>}
                {activeWildShapeForm.traits.length > 0 && <span>Jellemvonások: {activeWildShapeForm.traits.join(", ")}</span>}
                {activeWildShapeForm.actions.length > 0 && <span>Akciók: {activeWildShapeForm.actions.join(", ")}</span>}{activeWildShapeForm.attacks && <WildShapeAttackControls attacks={activeWildShapeForm.attacks} disabled={!rollReady} allowRadiantDamage={isCircleOfTheMoon && druidLevel >= 6} onRoll={(formula, label, kind, critical, target) => performRoll(formula, label, kind, critical, target)} />}
              </div>}
              <div className="ddb-combat-stats">
                <div>
                  <small>PÁNCÉLOSZTÁLY</small>
                  <strong>{armorClass}</strong>
                  <div className="ddb-armor-options">
                    <label>
                      <input
                        type="checkbox"
                        checked={character.wearingArmor === true}
                        onChange={(event) =>
                          setCharacter({ ...character, wearingArmor: event.target.checked, wearingHeavyArmor: event.target.checked ? character.wearingHeavyArmor : false })
                        }
                      />
                      Páncélt visel
                    </label>
                    {character.wearingArmor === true && (
                      <label>
                        <input
                          type="checkbox"
                          checked={character.wearingHeavyArmor === true}
                          onChange={(event) => setCharacter((current) => ({ ...current, wearingHeavyArmor: event.target.checked }))}
                        />
                        Nehéz páncélt visel
                      </label>
                    )}
                    <label>
                      <input
                        type="checkbox"
                        checked={character.usingShield === true}
                        onChange={(event) =>
                          setCharacter({ ...character, usingShield: event.target.checked })
                        }
                      />
                      Pajzsot használ (+2 AC)
                    </label>
                  </div>
                  {character.wearingArmor === true && (
                    <small className="ddb-armor-hint">
                      Páncél viselésekor add meg annak AC-értékét az egyéni értéknél.
                    </small>
                  )}
                  <label className="ddb-inline-edit">
                    Egyéni érték{" "}
                    <input
                      aria-label="Páncélosztály felülírása"
                      type="number"
                      min="1"
                      max="40"
                      step="1"
                      value={character.acOverride ?? ""}
                      placeholder={String(
                        10 +
                          abilityMod(scores.dex) +
                          (character.classLevels.some((entry) => entry.classId === "barbarian") &&
                          character.wearingArmor !== true
                            ? abilityMod(scores.con)
                            : 0),
                      )}
                      onChange={(event) =>
                        setCharacter({
                          ...character,
                          acOverride:
                            event.target.value === ""
                              ? null
                              : Math.min(40, Math.max(1, Math.floor(Number(event.target.value)))),
                        })
                      }
                    />
                  </label>
                </div>
                <div>
                  <small>KEZDEMÉNYEZÉS</small>
                  <strong>{signed(derived.initiative)}</strong>
                  <button
                    className="ddb-row-roll"
                    type="button"
                    disabled={!rollReady}
                    onClick={() =>
                      void performRoll(
                        `1d20${signed(derived.initiative)}`,
                        "Kezdeményezés",
                        "initiative",
                        false,
                        "initiative",
                      )
                    }
                  >
                    Dobás
                  </button>
                </div>
                <div>
                  <small>SEBESSÉG</small>
                  <strong>{derived.speed} láb</strong>
                  {derived.climbSpeed!==undefined&&<small>Mászás · {derived.climbSpeed} láb</small>}
                  {derived.swimSpeed !== undefined && <small>Úszás: {derived.swimSpeed} láb</small>}
                  {derived.flySpeed !== undefined && <small>Repülés: {derived.flySpeed} láb</small>}
                  {derived.canHover && <small>Lebegés</small>}
                  {character.classLevels.some((item) => item.classId === "barbarian" && item.level >= 5) && (
                    <small>{derived.speed > 0 && !character.wearingHeavyArmor ? "Gyors mozgás beszámítva" : "Nehéz páncél miatt nincs gyors mozgás"}</small>
                  )}
                </div>
              </div>
              <div id="sheet-defense-editor" className="ddb-resistances ddb-active-defenses">
                <small>AKTÍV VÉDELEM</small>
                {venomLevel(character)>=10&&<span>Immunitás · méregsebzés és mérgezett állapot</span>}
                {derived.damageResistances.length > 0 && (
                  <div className="ddb-defense-group">
                    <b>Állandó képességek</b>
                    <div className="ddb-defense-chips">
                      {[...new Set(derived.damageResistances)].map((damageType) => (
                        <span key={damageType}>Ellenállás · {DAMAGE_TYPE_LABELS[damageType as DamageType]}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="ddb-defense-list">
                  {(character.activeDefenses ?? []).map((defense) => (
                    <div className={`ddb-defense-entry ${defense.active ? "is-active" : "is-inactive"}`} key={defense.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={defense.active}
                          aria-label={`${DEFENSE_KIND_LABELS[defense.kind]} · ${DAMAGE_TYPE_LABELS[defense.damageType]} aktív`}
                          onChange={(event) => {
                            const active = event.target.checked;
                            setCharacter((current) => ({
                              ...current,
                              activeDefenses: (current.activeDefenses ?? []).map((item) =>
                                item.id === defense.id ? { ...item, active } : item,
                              ),
                            }));
                          }}
                        />
                        <span>{DEFENSE_KIND_LABELS[defense.kind]} · {DAMAGE_TYPE_LABELS[defense.damageType]}</span>
                      </label>
                      <button
                        type="button"
                        className="ddb-row-roll"
                        aria-label={`${DAMAGE_TYPE_LABELS[defense.damageType]} védelem eltávolítása`}
                        onClick={() => setCharacter((current) => ({
                          ...current,
                          activeDefenses: (current.activeDefenses ?? []).filter((item) => item.id !== defense.id),
                        }))}
                      >
                        Eltávolítás
                      </button>
                    </div>
                  ))}
                  {venomLevel(character)<10 && derived.damageResistances.length === 0 && (character.activeDefenses ?? []).length === 0 && (
                    <p className="ddb-defense-empty">Még nincs felvett védelem.</p>
                  )}
                </div>
                <div className="ddb-defense-add">
                  <select aria-label="Védelem típusa" value={newDefenseKind} onChange={(event) => setNewDefenseKind(event.target.value as DefenseKind)}>
                    <option value="resistance">Ellenállás</option>
                    <option value="immunity">Immunitás</option>
                    <option value="vulnerability">Sebezhetőség</option>
                  </select>
                  <select aria-label="Sebzéstípus" value={newDefenseDamageType} onChange={(event) => setNewDefenseDamageType(event.target.value as DamageType)}>
                    {DAMAGE_TYPES.map((damageType) => <option key={damageType} value={damageType}>{DAMAGE_TYPE_LABELS[damageType]}</option>)}
                  </select>
                  <button
                    type="button"
                    className="ddb-primary-button"
                    onClick={() => setCharacter((current) => {
                      const existing = (current.activeDefenses ?? []).find((item) =>
                        item.kind === newDefenseKind && item.damageType === newDefenseDamageType && item.source === "manual",
                      );
                      const activeDefenses: ActiveDefense[] = existing
                        ? (current.activeDefenses ?? []).map((item) => item.id === existing.id ? { ...item, active: true } : item)
                        : [...(current.activeDefenses ?? []), {
                            id: `manual-${newDefenseKind}-${newDefenseDamageType}`,
                            kind: newDefenseKind,
                            damageType: newDefenseDamageType,
                            active: true,
                            source: "manual",
                          }];
                      return { ...current, activeDefenses: activeDefenses.slice(-40) };
                    })}
                  >
                    Hozzáadás
                  </button>
                </div>
                <p className="ddb-defense-note">A kézzel felvett védelem addig marad a listán, amíg ki nem kapcsolod vagy el nem távolítod. A sebzést továbbra is te jegyzed fel.</p>
              </div>
              <div className="ddb-hp">
                <div>
                  <small>ÉLETERŐ</small>
                  <strong>
                    {Math.min(character.hp.current, maxHp)} <em>/ {maxHp}</em>
                  </strong>
                </div>
                <div className="ddb-hp-track">
                  <i
                    style={{
                      width: `${Math.min(100, Math.max(0, (derived.hitPoints.current / maxHp) * 100))}%`,
                    }}
                  />
                </div>
                <label className="ddb-inline-edit">
                  Jelenlegi életerő
                  <input
                    aria-label="Jelenlegi életerő"
                    type="number"
                    min="0"
                    max={maxHp}
                    value={derived.hitPoints.current}
                    onChange={(event) => {
                      const current = Math.min(
                        maxHp,
                        Math.max(0, Math.floor(Number(event.target.value) || 0)),
                      );
                      setCharacter({
                        ...character,
                        hp: { ...character.hp, current },
                        resources: {
                          ...character.resources,
                          ...(current > 0 ? { deathSaves: { successes: 0, failures: 0 } } : {}),
                        },
                      });
                    }}
                  />
                </label>
                <button type="button" className="ddb-secondary-button" aria-haspopup="dialog" onClick={showHpControls}>
                  − Sebzés / + Gyógyítás
                </button>
                <label className="ddb-inline-edit">
                  Ideiglenes életerő
                  <input
                    aria-label="Ideiglenes életerő"
                    type="number"
                    min="0"
                    value={derived.hitPoints.temporary}
                    onChange={(event) =>
                      setCharacter({
                        ...character,
                        hp: {
                          ...character.hp,
                          temp: Math.max(0, Math.floor(Number(event.target.value) || 0)),
                        },
                      })
                    }
                  />
                </label>
              </div>
            </article>
            <article className="ddb-panel">
              <div className="ddb-panel-heading">
                <h3>JÁRTASSÁGI BÓNUSZ</h3>
                <span>{activeClassTheme.profGlyph}</span>
              </div>
              <div className="ddb-proficiency">
                <strong>{signed(derived.proficiencyBonus)}</strong>
                <span>JÁRTASSÁGI BÓNUSZ</span>
              </div>
              <p className="ddb-muted">A karakter szintje alapján automatikusan számolódik.</p>
              <div className="ddb-defense-heading">MENTŐDOBÁSOK</div>
              {page === "combat" && savingThrowsPanel}
            </article>
          </div>

          <details key={page + String(character.hp.current <= 0)} className="ddb-panel ddb-rest-panel overview-fold" open={page === "combat" || character.hp.current <= 0}>
            <summary>Pihenés, halálmentők és állapotok</summary>
            <div className="ddb-rest-actions">
              <button type="button" onClick={() => takeRest("short")}>
                Rövid pihenő
              </button>
              <button type="button" onClick={() => takeRest("long")}>
                Hosszú pihenő
              </button>
            </div>
            <div className="ddb-resource-grid">
              <section>
                <h4>Halálmentők</h4>
                <button
                  type="button"
                  className="ddb-secondary-button"
                  onClick={() => void rollDeathSavingThrow()}
                  disabled={character.hp.current > 0 || deathSaves.successes >= 3 || deathSaves.failures >= 3 || pendingRolls > 0}
                >
                  Halálmentő dobása
                </button>
                <div className="ddb-death-save-counters">
                  <div className="ddb-death-save-track">
                    <span>Sikeres · {deathSaves.successes}/3</span>
                    <div role="group" aria-label="Sikeres halálmentések">
                      {Array.from({ length: 3 }, (_, index) => {
                        const filled = index < deathSaves.successes;
                        return (
                          <button
                            key={index}
                            type="button"
                            className={`ddb-death-save-symbol success${filled ? " filled" : ""}`}
                            aria-label={`${index + 1}. sikeres jelölés`}
                            aria-pressed={filled}
                            onClick={() => updateDeathSave("successes", filled ? index : index + 1)}
                          >
                            <Heart
                              aria-hidden="true"
                              size={22}
                              fill={filled ? "currentColor" : "none"}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="ddb-death-save-track">
                    <span>Sikertelen · {deathSaves.failures}/3</span>
                    <div role="group" aria-label="Sikertelen halálmentések">
                      {Array.from({ length: 3 }, (_, index) => {
                        const filled = index < deathSaves.failures;
                        return (
                          <button
                            key={index}
                            type="button"
                            className={`ddb-death-save-symbol failure${filled ? " filled" : ""}`}
                            aria-label={`${index + 1}. sikertelen jelölés`}
                            aria-pressed={filled}
                            onClick={() => updateDeathSave("failures", filled ? index : index + 1)}
                          >
                            <Skull
                              aria-hidden="true"
                              size={22}
                              fill={filled ? "currentColor" : "none"}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
              <section>
                <h4>Életerőkockák</h4>
                {derived.hitDice.length ? (
                  derived.hitDice.map((hitDie) => (
                    <p key={hitDie.classId}>
                      {classes.find((item) => item.id === hitDie.classId)?.name ?? hitDie.classId}:{" "}
                      {hitDie.current}/{hitDie.max} d{hitDie.die}
                    </p>
                  ))
                ) : (
                  <p>Nincs életerőkocka.</p>
                )}
              </section>
              <section>
                <h4>Varázslathelyek</h4>
                {derived.spellSlots.length ? (
                  derived.spellSlots.map((slot) => (
                    <p key={slot.id}>
                      {slot.casterType === "pact" ? "Paktum" : `${slot.level}. szint`}:{" "}
                      {slot.current}/{slot.max}
                    </p>
                  ))
                ) : (
                  <p>Nincsenek varázslathelyek.</p>
                )}
              </section>
              <section>
                <h4>Képességhasználatok</h4>
                {derived.resources.length ? (
                  derived.resources.map((resource) => (
                    <p key={resource.id}>
                      {resource.name}: {resource.current}/{resource.max}
                    </p>
                  ))
                ) : (
                  <p>Nincs korlátozott használatú képesség.</p>
                )}
              </section>
            </div>
            <div className="ddb-defense-heading">ÁLLAPOTOK</div>
            <div className="ddb-condition-list">
              {CONDITION_IDS.map((condition) => (
                <button
                  key={condition}
                  type="button"
                  aria-pressed={character.conditions.includes(condition)}
                  className={character.conditions.includes(condition) ? "active" : ""}
                  disabled={
                    (condition==="charmed"&&charmWard&&!character.conditions.includes(condition)) || (condition==="frightened" && derived.paladinAura.courage && !character.conditions.includes(condition)) ||
                    (character.barbarianRageActive === true && character.subclasses?.barbarian === "path-of-the-berserker" && (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 6 && (condition === "charmed" || condition === "frightened") && !character.conditions.includes(condition)) ||
                    (condition === "poisoned" && (venomLevel(character)>=10||druidNatureWardPoisonedImmunity(druidLevel, character.subclasses?.druid)) && !character.conditions.includes(condition))
                  }
                  onClick={() => toggleCondition(condition)}
                >
                  {CONDITION_LABELS[condition]}
                </button>
              ))}
            </div>
          </details>

          {derived.features.length > 0 && (
            <article className="ddb-panel ddb-features-panel">
              <div className="ddb-panel-heading">
                <h3>KÉPESSÉGEK ÉS JELLEMZŐK</h3>
                <span>✦</span>
              </div>
              {lastResourceUse && (
                <button type="button" className="ddb-secondary-button" onClick={undoLastResourceUse}>
                  Visszavonás · {lastResourceUse.name}
                </button>
              )}
              {(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0) >= 1 && (
                <section className="ddb-divine-order">
                  <label>
                    Isteni Rend · 1. szint
                    <select
                      value={character.divineOrder ?? ""}
                      onChange={(event) => setCharacter({
                        ...character,
                        divineOrder: event.target.value === "protector" || event.target.value === "thaumaturge" ? event.target.value : undefined,
                        divineOrderCantripId: event.target.value === "thaumaturge" ? character.divineOrderCantripId : undefined,
                      })}
                    >
                      <option value="">Válassz Isteni Rendet</option>
                      <option value="protector">Védelmező (Protector)</option>
                      <option value="thaumaturge">Csodatevő (Thaumaturge)</option>
                    </select>
                  </label>
                  {character.divineOrder === "protector" && (
                    <p>Jártasság: harci fegyverek. Páncéltanítás: nehéz páncél.</p>
                  )}
                  {character.divineOrder === "thaumaturge" && (
                    <>
                      <p>Az Arkánum és Vallás próbákhoz hozzáadódik a Bölcsesség módosítód ({signed(derived.abilities.wis.modifier)}).</p>
                      <label>
                        Isteni Rend varázstrükkje
                        <select
                          value={character.divineOrderCantripId ?? ""}
                          onChange={(event) => setCharacter({ ...character, divineOrderCantripId: event.target.value || undefined })}
                        >
                          <option value="">Válassz papi varázstrükköt</option>
                          {clericCantrips.map((spell) => (
                            <option key={spell.id} value={spell.id}>{spellDisplayName(spell)}</option>
                          ))}
                        </select>
                      </label>
                      {clericCantrips.length === 0 && !character.divineOrderCantripId && (
                        <small>A jelenleg betöltött tartalomban nincs további választható papi varázstrükk.</small>
                      )}
                    </>
                  )}
                </section>
              )}
              {(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0) >= 7 && (
                <section className="ddb-divine-order">
                  <label>
                    Megáldott csapások · 7. szint
                    <select
                      value={character.blessedStrikes ?? ""}
                      onChange={(event) => setCharacter({
                        ...character,
                        blessedStrikes: event.target.value === "divine-strike" || event.target.value === "potent-spellcasting" ? event.target.value : undefined,
                      })}
                    >
                      <option value="">Válassz lehetőséget</option>
                      <option value="divine-strike">Isteni csapás (Divine Strike)</option>
                      <option value="potent-spellcasting">Erőteljes varázslás (Potent Spellcasting)</option>
                    </select>
                  </label>
                  {character.blessedStrikes === "divine-strike" && (
                    <>
                      <label>
                        Isteni csapás sebzéstípusa
                        <select
                          value={character.divineStrikeDamageType ?? "radiant"}
                          onChange={(event) => setCharacter({ ...character, divineStrikeDamageType: event.target.value === "necrotic" ? "necrotic" : "radiant" })}
                        >
                          <option value="radiant">Sugárzó</option>
                          <option value="necrotic">Nekrotikus</option>
                        </select>
                      </label>
                      <p>Találat utáni sebzésdobáskor automatikusan hozzáad 1d8 sebzést, körönként egyszer. Kritikus találatnál a kockák duplázódnak.</p>
                      <p>{divineStrikeUsed ? "Ebben a körben már felhasználtad." : "Ebben a körben még felhasználható."}</p>
                      <button type="button" className="ddb-secondary-button" onClick={() => setDivineStrikeUsed(false)}>Új kör · használat visszaállítása</button>
                    </>
                  )}
                  {character.blessedStrikes === "potent-spellcasting" && (
                    <>
                      <p>A papi varázstrükkök sebzéséhez automatikusan hozzáadódik a Bölcsesség módosítód ({signed(derived.abilities.wis.modifier)}).</p>
                      {(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0) >= 14 && (
                        <>
                          <p>Ha egy papi varázstrükkel sebzést okozol, magadnak vagy egy 60 lábon belüli szövetségesnek {improvedPotentSpellcastingTempHp(derived.abilities.wis.modifier)} ideiglenes életerőt adhatsz.</p>
                          {pendingBlessedTempHp !== null && (
                            <div className="ddb-feature-notice" role="status">
                              <strong>Megáldott csapások · Ideiglenes életerő</strong>
                              <p>A dobás sikerült. Ha a célpont ténylegesen sebzést szenvedett, a mesélő jóváhagyása után alkalmazd a {pendingBlessedTempHp} ideiglenes életerőt. Szövetséges esetén annak karakterlapján kell rögzíteni.</p>
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                onClick={() => {
                                  setCharacter({
                                    ...character,
                                    hp: { ...character.hp, temp: Math.max(character.hp.temp, pendingBlessedTempHp) },
                                  });
                                  setPendingBlessedTempHp(null);
                                }}
                              >
                                Saját karakteremre alkalmazom
                              </button>
                              <button type="button" className="ddb-secondary-button" onClick={() => setPendingBlessedTempHp(null)}>
                                Szövetségesnek adom / bezárás
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </section>
              )}
              {(character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 2 && (
                <section className="ddb-feature-group">
                  <h4>Szakértelem (Expertise)</h4>
                  <p className="ddb-muted">
                    Válassz két, már meglévő jártasságodat. A 9. Bárd-szinttől további kettőt választhatsz.
                  </p>
                  {Array.from({
                    length: (character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 9 ? 4 : 2,
                  }, (_, index) => {
                    const selected = character.bardExpertiseSkills ?? [];
                    const selectedId = selected[index] ?? "";
                    return (
                      <label className="ddb-inline-edit" key={`bard-expertise-${index}`}>
                        {index + 1}. szakértelem
                        <select
                          aria-label={`Szakértelem ${index + 1}. választás`}
                          value={selectedId}
                          onChange={(event) => setCharacter((current) => {
                            const choices = [...(current.bardExpertiseSkills ?? [])];
                            choices[index] = event.target.value;
                            return { ...current, bardExpertiseSkills: choices };
                          })}
                        >
                          <option value="">Válassz jártasságot…</option>
                          {SKILLS.filter((skill) =>
                            (derived.skills[skill.id]?.proficiency ?? 0) >= 1 &&
                            (!selected.includes(skill.id) || selectedId === skill.id)
                          ).map((skill) => (
                            <option key={skill.id} value={skill.id}>{skill.name}</option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </section>
              )}
              {(character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 3 && character.subclasses?.bard === "college-of-lore" && (
                <section className="ddb-feature-group">
                  <h4>Bónusz jártasságok (Bonus Proficiencies)</h4>
                  <p className="ddb-muted">Válassz három olyan képzettséget, amelyben még nem vagy jártas.</p>
                  {Array.from({ length: 3 }, (_, index) => {
                    const selected = character.bardLoreBonusSkills ?? [];
                    const selectedId = selected[index] ?? "";
                    return (
                      <label className="ddb-inline-edit" key={`bard-lore-proficiency-${index}`}>
                        {index + 1}. képzettség
                        <select
                          aria-label={`Bónusz jártasság ${index + 1}. választás`}
                          value={selectedId}
                          onChange={(event) => setCharacter((current) => {
                            const choices = [...(current.bardLoreBonusSkills ?? [])];
                            choices[index] = event.target.value;
                            return { ...current, bardLoreBonusSkills: choices };
                          })}
                        >
                          <option value="">Válassz képzettséget…</option>
                          {SKILLS.filter((skill) =>
                            (derived.skills[skill.id]?.proficiency ?? 0) === 0 &&
                            (!selected.includes(skill.id) || selectedId === skill.id)
                          ).map((skill) => (
                            <option key={skill.id} value={skill.id}>{skill.name}</option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </section>
              )}
              <div className="ddb-feature-groups">
                {([
                  ["class", "Kasztképességek"],
                  ["subclass", "Alosztályképességek"],
                  ["species", "Faji képességek"],
                  ["background", "Háttérből származó képességek"],
                  ["feat", "Választott adottságok"],
                  ["item", "Tárgyakból eredő képességek"],
                  ["spell", "Varázslatokhoz kapcsolódó képességek"],
                ] as const).map(([ownerType, groupLabel]) => {
                  const groupFeatures = derived.features.filter((entry) => entry.ownerType === ownerType);
                  if (groupFeatures.length === 0) return null;
                  return (
                    <details open className="ddb-feature-group" key={ownerType} style={{ border: `1px solid ${featureSourceColors[ownerType]}`, borderRadius: 12, padding: 12, minWidth: 0 }}>
                      <summary style={{ cursor: "pointer", fontWeight: 700, color: featureSourceColors[ownerType], marginBottom: 8 }}>
                        <span aria-hidden="true">{({ class: "⚔", subclass: "✦", species: "❖", feat: "★", item: "◆", background: "▤", spell: "✧" })[ownerType]} </span>{groupLabel} · {groupFeatures.length}
                      </summary>
                      <div className="ddb-content-list">
                {groupFeatures.map((entry) => {
                  const resource = featureResource(entry);
                  const channelDivinityResource = derived.resources.find((item) => item.id === "cleric.channel-divinity");
                  const rollCount = entry.feature.effects.filter(
                    (effect) => effect.type === "roll",
                  ).length;
                  return (
                    <div
                      className="ddb-content-row"
                      key={`${entry.ownerType}-${entry.ownerId}-${entry.feature.id}`}
                    >
                      <div>
                        <strong>{entry.feature.name}</strong>
                        <small>
                          <span style={{ color: featureSourceColors[entry.ownerType], fontWeight: 700 }}>{featureOwnerLabels[entry.ownerType]}</span> ·{" "}
                          {activationLabels[entry.feature.activation]}
                          {resource ? ` · ${resource.current}/${resource.max}` : ""}
                          {entry.scalingValue ? ` · Kockaméret: ${entry.scalingValue}` : ""}
                          {entry.feature.id === "rage" && character.barbarianRageActive ? ` · AKTÍV${character.subclasses?.barbarian === "path-of-the-wild-heart" ? ` · ${({ bear: "Medve", eagle: "Sas", wolf: "Farkas" } as const)[character.barbarianWildHeartRageChoice ?? "bear"]}${(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 14 && character.barbarianWildHeartPowerChoice ? ` · ${{ falcon: "Sólyom", lion: "Oroszlán", ram: "Kos" }[character.barbarianWildHeartPowerChoice]}` : ""}` : ""}` : ""}
                          {entry.feature.id === "reckless-attack" && character.barbarianRecklessAttackActive ? " · AKTÍV · az ellened irányuló támadások előnnyel" : ""}{entry.feature.id === "berserker-frenzy" && character.barbarianFrenzyUsedThisTurn ? " · ELHASZNÁLVA EBEN A KÖRBEN" : ""}{entry.feature.id === "zealot-divine-fury" && character.barbarianDivineFuryUsedThisTurn ? " · ELHASZNÁLVA EBEN A KÖRBEN" : ""}
                        </small>
                        {entry.feature.description && <p>{entry.feature.description}</p>}
                        {resource?.id==="paladin.lay-on-hands"&&<PaladinHands c={character} max={derived.hitPoints.max} left={resource.current} change={setCharacter}/>}
                    {resource?.id===smitePool&&<small>Mindig előkészítve · Találat után a támadásnál használható.</small>}
                        {entry.ownerId==="paladin" && entry.feature.id==="aura-of-protection" &&
                          <div className="ddb-inline-edit">
                            {derived.paladinAura.active?<><strong>+{derived.paladinAura.bonus} mentődobásokra · {derived.paladinAura.radius} láb{derived.paladinAura.courage?" · félelemimmunitás":""}</strong>
                            <details><summary>Közeli figurák · {nearby(targets,derived.paladinAura.radius).length}</summary>
                              {nearby(targets,derived.paladinAura.radius).map(row=><div key={row.id}>{row.name} · {Math.round(row.distance)} láb</div>)}
                              <small>Az utolsó térképadatok alapján. Csak a szövetségesekre érvényes. A saját lapodon már szerepel a bónusz, más lapokon kézzel alkalmazandó.</small>
                            </details></>:<small>Az aura inaktív.</small>}
                          </div>}
                        {((entry.ownerId==="oath-of-the-ancients" && entry.feature.id==="natures-wrath") ||
                          (entry.ownerId==="paladin" && (entry.feature.id==="divine-sense"||entry.feature.id==="abjure-foes"||entry.feature.id==="faithful-steed"))) &&
                          <PaladinPower power={entry.feature.id} c={character} change={setCharacter} rows={targets}
                            busy={pendingRolls>0} cha={derived.abilities.cha.modifier}
                            dc={8+derived.proficiencyBonus+derived.abilities.cha.modifier}
                            left={derived.resources.find(r=>r.id===(entry.feature.id==="faithful-steed"?"paladin.faithful-steed":channelPool))?.current??0}/>}




                        {entry.feature.id === "natural-recovery" && (
                          <div className="ddb-feature-controls">
                            <small>Rövid pihenő után visszanyerhetsz elköltött varázshelyeket összesen legfeljebb {druidNaturalRecoveryBudget(druidLevel)} varázsszint értékben; 6. szintű vagy magasabb varázshely nem választható.</small>
                            {character.druidNaturalRecoveryAvailable && (
                              <>
                                <label className="ddb-inline-edit">
                                  Visszanyerendő varázshely
                                  <select aria-label="Természetes felépülés varázshelye" value={druidNaturalRecoverySlotId} onChange={(event) => setDruidNaturalRecoverySlotId(event.target.value)}>
                                    <option value="">Válassz varázshelyet…</option>
                                    {derived.spellSlots.filter((slot) => slot.level <= 5).map((slot) => (
                                      <option key={slot.id} value={slot.id} disabled={slot.current >= slot.max || (character.druidNaturalRecoveryLevelsRecovered ?? 0) + slot.level > druidNaturalRecoveryBudget(druidLevel)}>
                                        {slot.level}. szintű varázshely ({slot.current}/{slot.max})
                                      </option>
                                    ))}
                                  </select>
                                </label>
                                <small>Felhasznált keret: {character.druidNaturalRecoveryLevelsRecovered ?? 0}/{druidNaturalRecoveryBudget(druidLevel)}</small>
                                <button type="button" className="ddb-secondary-button" disabled={!derived.spellSlots.some((slot) => slot.id === druidNaturalRecoverySlotId && canRecoverDruidNaturalRecoverySlot(druidLevel, true, character.druidNaturalRecoveryLevelsRecovered ?? 0, slot.level, slot.current, slot.max))} onClick={recoverNaturalRecoverySlot}>Varázshely visszanyerése</button>
                                <button type="button" className="ddb-secondary-button" onClick={finishNaturalRecovery}>Befejezem a visszanyerést</button>
                              </>
                            )}
                            {character.druidNaturalRecoveryUsedSinceLongRest && !character.druidNaturalRecoveryAvailable && <small>A rövid pihenő utáni visszanyerést már felhasználtad.</small>}
                            {!character.druidNaturalRecoveryAvailable && !character.druidNaturalRecoveryUsedSinceLongRest && <small>A visszanyerés rövid pihenő után válik elérhetővé.</small>}
                            <divider />
                            <small>A Föld köre 1. szintű vagy magasabb körvarázslatai közül egyet varázshely nélkül is elmondhatsz, hosszú pihenőnként egyszer.</small>
                            <label className="ddb-inline-edit">
                              Ingyenes körvarázslat
                              <select aria-label="Természetes felépülés ingyenes körvarázslata" value={druidNaturalRecoverySpellId} onChange={(event) => setDruidNaturalRecoverySpellId(event.target.value)}>
                                <option value="">Válassz körvarázslatot…</option>
                                {derived.spells.filter((spell) => spell.level >= 1 && druidLandCircleSpellIds(druidLevel, character.druidLandType).includes(spell.id)).map((spell) => (
                                  <option key={spell.id} value={spell.id}>{spellDisplayName(spell)} · {spell.level}. szint</option>
                                ))}
                              </select>
                            </label>
                            <button type="button" className="ddb-secondary-button" disabled={character.druidNaturalRecoveryFreeCastUsedSinceLongRest === true || !rollReady || !derived.spells.some((spell) => spell.id === druidNaturalRecoverySpellId && spell.level >= 1 && druidLandCircleSpellIds(druidLevel, character.druidLandType).includes(spell.id))} onClick={() => {
                              const spell = derived.spells.find((entry) => entry.id === druidNaturalRecoverySpellId);
                              if (spell) void castSpell(spell, false, false, undefined, false, true);
                            }}>Körvarázslat elmondása varázshely nélkül</button>
                            {character.druidNaturalRecoveryFreeCastUsedSinceLongRest && <small>Az ingyenes körvarázslatot már felhasználtad a következő hosszú pihenőig.</small>}
                          </div>
                        )}
                        {entry.feature.id === "lands-aid" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Mágikus cselekvés · költség: 1 Alakváltás-használat. Válassz egy pontot 60 lábon belül; a 10 láb sugarú gömbben minden általad választott lény Alkotmány mentőt dob a varázslatmentő DC ellen. Sikertelenség: teljes nekrotikus sebzés; siker: fele. Egy általad választott lény ugyanennyi ÉP-t gyógyul.
                            </small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!wildShapeResource || wildShapeResource.current <= 0 || character.turnActionUsage?.action === true || !rollReady}
                              onClick={() => void useLandsAid()}
                            >
                              A föld segítsége · {druidLandsAidDamageDice(druidLevel)}
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "starry-form" && (
                          <div className="ddb-feature-controls">
                            <small>Bónuszakció · 1 Alakváltás-használat · 10 perc. Fény: 10 láb erős fény, további 10 láb félhomály. Válassz csillagképet.</small>
                            <label className="ddb-inline-edit">
                              Csillagkép
                              <select value={character.druidStarryFormConstellation ?? "archer"} disabled={character.druidStarryFormActive === true && druidLevel < 10} onChange={(event) => setCharacter((current) => ({ ...current, druidStarryFormConstellation: event.target.value as "archer" | "chalice" | "dragon" }))}>
                                <option value="archer">Íjász</option>
                                <option value="chalice">Kehely</option>
                                <option value="dragon">Sárkány</option>
                              </select>
                            </label>
                            <button type="button" className="ddb-secondary-button" disabled={!wildShapeResource || !canManifestDruidStarryForm(druidLevel, character.subclasses?.druid, wildShapeResource.current, character.turnActionUsage?.bonusAction === true, Boolean(character.activeWildShapeFormId)) || !rollReady} onClick={() => void manifestDruidStarryForm()}>
                              {character.druidStarryFormActive ? "Csillagforma újramegidézése · 1 Alakváltás" : "Csillagforma felvétele · 1 Alakváltás"}
                            </button>
                            {character.druidStarryFormActive && (
                              <>
                                <small>Aktív · hátralévő idő: {Math.floor((character.druidStarryFormRemainingSeconds ?? 0) / 60)} perc {((character.druidStarryFormRemainingSeconds ?? 0) % 60)} másodperc.</small>
                                {druidLevel >= 10 && <small>A 10. szinttől a csillagképet a köröd elején megváltoztathatod.</small>}
                                {character.druidStarryFormConstellation === "archer" && (
                                  <>
                                    <small>Íjász: 60 láb hatótávú távolsági varázstámadás; találatkor {druidStarryArcherDamageFormula(druidLevel, derived.abilities.wis.modifier)} sugárzó sebzés.</small>
                                    <button type="button" className="ddb-secondary-button" disabled={character.turnActionUsage?.bonusAction === true || !rollReady} onClick={() => void rollStarryArcherAttack(true)}>Íjász támadása · bónuszakció</button>
                                    <button type="button" className="ddb-secondary-button" disabled={!rollReady} onClick={() => void rollStarryArcherDamage()}>Íjász sebzés dobása</button>
                                  </>
                                )}
                                {character.druidStarryFormConstellation === "chalice" && (
                                  <>
                                    <small>Kehely: amikor varázshely felhasználásával ÉP-t visszaadó varázslatot mondasz el, te vagy egy 30 lábon belüli lény {druidStarryChaliceHealingFormula(druidLevel, derived.abilities.wis.modifier)} ÉP-t gyógyulhat.</small>
                                    <button type="button" className="ddb-secondary-button" disabled={!rollReady} onClick={() => void rollStarryChaliceHealing()}>Kehely gyógyítás dobása</button>
                                  </>
                                )}
                                {character.druidStarryFormConstellation === "dragon" && (
                                  <>
                                    <small>Sárkány: Intelligencia- és Bölcsesség-próbán, valamint összpontosítás fenntartásáért tett Állóképesség-mentőn a d20 9-es vagy kisebb eredményét 10-nek tekinted.</small>
                                    <button type="button" className="ddb-secondary-button" disabled={!character.concentrationSpell || !rollReady} onClick={() => void rollStarryDragonConcentrationSave()}>Összpontosítási mentődobás</button>
                                  </>
                                )}
                                <div className="ddb-wild-shape-time-controls">
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(60)}>+1 perc eltelt</button>
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(600)}>+10 perc eltelt</button>
                                </div>
                                <button type="button" className="ddb-secondary-button" onClick={dismissDruidStarryForm}>Csillagforma megszüntetése (ingyenes)</button>
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "cosmic-omen" && (
                          <div className="ddb-feature-controls">
                            <small>Hosszú pihenő után dobj 1d6-tal: páros eredmény Áldás, páratlan Balsors. A Bölcsesség-módosítódnak megfelelő számú reakcióhasználatod van (minimum 1).</small>
                            {!character.druidCosmicOmenResult && <button type="button" className="ddb-secondary-button" disabled={!rollReady} onClick={() => void rollDruidCosmicOmen()}>Kozmikus előjel dobása · 1d6</button>}
                            {character.druidCosmicOmenResult && (
                              <>
                                <small>{character.druidCosmicOmenResult === "weal" ? "Áldás: +1d6 egy 30 lábon belül látott lény d20-próbájához." : "Balsors: −1d6 egy 30 lábon belül látott lény d20-próbájához."} Hátralévő használat: {character.druidCosmicOmenUses ?? 0}.</small>
                                <label className="ddb-inline-edit">A célpont neve<input value={cosmicOmenTargetName} onChange={(event) => setCosmicOmenTargetName(event.target.value)} placeholder="A kiválasztott lény" /></label>
                                <button type="button" className="ddb-secondary-button" disabled={(character.druidCosmicOmenUses ?? 0) <= 0 || character.turnActionUsage?.reaction === true || !rollReady} onClick={() => void useDruidCosmicOmen()}>Kozmikus előjel használata · reakció</button>
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "twinkling-constellations" && (
                          <div className="ddb-feature-controls"><small>10. szinttől az Íjász és Kehely kockái 2d8-ra nőnek; a Sárkány csillagkép 20 láb repülési sebességet és lebegést ad. A köröd elején másik csillagképre válthatsz.</small></div>
                        )}
                        {entry.feature.id === "full-of-stars" && (
                          <div className="ddb-feature-controls"><small>14. szinttől, amíg a Csillagforma aktív, ellenállásod van az ütő, szúró és vágó sebzéssel szemben.</small></div>
                        )}
                        {entry.feature.id === "wrath-of-the-sea" && (
                          <div className="ddb-feature-controls">
                            <small>Bónuszakció · 1 Alakváltás-használat. 5 láb sugarú Emanációt hozol létre magad körül 10 percre; a 6. szinttől a sugara 10 láb. Megidézéskor és a következő köreid bónuszakciójaként egy általad látott lény Alkotmány-mentőt dob a varázslatmentő DC ellen. Sikertelenség: {druidWrathOfSeaDamageDice(derived.abilities.wis.modifier)} hideg sebzés; Large vagy kisebb célpont legfeljebb 15 lábbal hátralökhető.</small>
                            {druidLevel >= 14 && (
                              <label className="ddb-inline-edit">
                                Az Emanáció középpontja
                                <select value={character.druidWrathOfSeaManifestMode ?? "self"} onChange={(event) => setCharacter((current) => ({ ...current, druidWrathOfSeaManifestMode: event.target.value as "self" | "ally" | "both" }))}>
                                  <option value="self">Körülöttem</option>
                                  <option value="ally">Egy önkéntes társ körül (60 lábon belül)</option>
                                  <option value="both">Körülöttem és egy társ körül (2 használat)</option>
                                </select>
                              </label>
                            )}
                            {druidLevel >= 14 && (character.druidWrathOfSeaManifestMode ?? "self") !== "self" && (
                              <label className="ddb-inline-edit">
                                A társ neve
                                <input value={character.druidWrathOfSeaCenterName ?? ""} onChange={(event) => setCharacter((current) => ({ ...current, druidWrathOfSeaCenterName: event.target.value }))} placeholder="Önkéntes társ" />
                              </label>
                            )}
                            <label className="ddb-inline-edit">
                              A sebzés célpontja
                              <input value={druidWrathOfSeaTargetName} onChange={(event) => setDruidWrathOfSeaTargetName(event.target.value)} placeholder="A kiválasztott lény neve" />
                            </label>
                            <button type="button" className="ddb-secondary-button" disabled={!wildShapeResource || !canManifestDruidWrathOfSea(druidLevel, character.subclasses?.druid, wildShapeResource.current, character.turnActionUsage?.bonusAction === true, druidLevel >= 14 && character.druidWrathOfSeaManifestMode === "both" ? 2 : 1) || !rollReady} onClick={() => void manifestDruidWrathOfSea()}>
                              {character.druidWrathOfSeaActive ? "Új Emanáció megidézése" : "A tenger haragjának megidézése"}
                            </button>
                            {character.druidWrathOfSeaActive && (
                              <>
                                <small>Aktív · hátralévő idő: {Math.floor((character.druidWrathOfSeaRemainingSeconds ?? 0) / 60)} perc {((character.druidWrathOfSeaRemainingSeconds ?? 0) % 60)} másodperc.</small>
                                <button type="button" className="ddb-secondary-button" disabled={!canUseDruidWrathOfSea(true, character.turnActionUsage?.bonusAction === true) || !rollReady} onClick={() => void useDruidWrathOfSea()}>
                                  Tenger haragja · hideg sebzés (bónuszakció)
                                </button>
                                <div className="ddb-wild-shape-time-controls">
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(60)}>+1 perc eltelt</button>
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(600)}>+10 perc eltelt</button>
                                </div>
                                <button type="button" className="ddb-secondary-button" onClick={dismissDruidWrathOfSea}>Emanáció megszüntetése (ingyenes)</button>
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "aquatic-affinity" && (
                          <div className="ddb-feature-controls"><small>Úszási sebességed a járási sebességeddel egyezik meg: {derived.swimSpeed ?? derived.speed} láb.</small></div>
                        )}
                        {entry.feature.id === "stormborn" && (
                          <div className="ddb-feature-controls">
                            <small>{character.druidWrathOfSeaActive
                              ? `A tenger haragja aktív: repülési sebesség ${derived.flySpeed ?? derived.speed} láb; ellenállás a hideg, villám és mennydörgés sebzésre.`
                              : "A repülési sebesség és a hideg, villám, valamint mennydörgés ellenállás csak A tenger haragja aktív állapotában jár."}</small>
                          </div>
                        )}
                        {entry.feature.id === "oceanic-gift" && (
                          <div className="ddb-feature-controls"><small>14. szinttől az Emanációt egy 60 lábon belüli önkéntes társ körül is megidézheted. Két Alakváltás-használattal egyszerre magad és a társad körül is létrehozhatod; a társ az Emanáció minden előnyét megkapja, a mentő DC és a Bölcsesség-módosító a tiéd.</small></div>
                        )}
                        {entry.feature.id === "natures-sanctuary" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Mágikus cselekvés · 1 Alakváltás-használat. Hozz létre egy 15 láb oldalú kockát a talajon, legfeljebb 120 lábra. Egy percig tart, vagy amíg cselekvőképtelenné válsz vagy meghalsz. Te és szövetségeseid félfedezéket kaptok; a szövetségeseid a Természet őrzése aktuális ellenállását is megkapják.
                            </small>
                            <label className="ddb-inline-edit">
                              A szentély középpontjának helye
                              <input value={character.druidNatureSanctuaryLocation ?? ""} onChange={(event) => setCharacter((current) => ({ ...current, druidNatureSanctuaryLocation: event.target.value }))} placeholder="Például: a híd mellett" />
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!wildShapeResource || !canManifestDruidNatureSanctuary(druidLevel, character.subclasses?.druid, wildShapeResource.current, character.turnActionUsage?.action === true)}
                              onClick={manifestDruidNatureSanctuary}
                            >
                              {character.druidNatureSanctuaryActive ? "Új szentély megidézése · 1 Alakváltás" : "Természet szentélyének megidézése · 1 Alakváltás"}
                            </button>
                            {character.druidNatureSanctuaryActive && (
                              <>
                                <small>Aktív · hátralévő idő: {Math.floor((character.druidNatureSanctuaryRemainingSeconds ?? 0) / 60)} perc {((character.druidNatureSanctuaryRemainingSeconds ?? 0) % 60)} másodperc.</small>
                                <small>Újra megidézéssel a korábbi szentély megszűnik. A szentély bónuszakcióval legfeljebb 60 lábbal mozgatható.</small>
                                <div className="ddb-wild-shape-time-controls">
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(600)}>+10 perc eltelt</button>
                                  <button type="button" className="ddb-secondary-button" onClick={() => advanceWildShapeTime(3600)}>+1 óra eltelt</button>
                                </div>
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  disabled={!canMoveDruidNatureSanctuary(true, character.turnActionUsage?.bonusAction === true)}
                                  onClick={moveDruidNatureSanctuary}
                                >
                                  Szentély áthelyezése · bónuszakció
                                </button>
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "natures-ward" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Immunis vagy a Mérgezett állapotra. A választott területtípusod ellenállást ad:
                              {druidNatureWardResistance(druidLevel, character.subclasses?.druid, character.druidLandType)
                                ? ` ${druidNatureWardResistance(druidLevel, character.subclasses?.druid, character.druidLandType)} sebzés.`
                                : " válassz területtípust a druida varázskönyvében."}
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "improved-circle-forms" && (
                          <div className="ddb-feature-controls">
                            <small>Alakváltás közben a támadásaid sebzése lehet a bestia normál sebzéstípusa vagy sugárzó (minden találatnál külön választható). A Bölcsesség-módosítód hozzáadódik az Alakváltás közbeni Alkotmány mentődobásaidhoz.</small>
                          </div>
                        )}
                        {entry.feature.id === "moonlight-step" && (
                          <div className="ddb-feature-controls">
                            <small>Használatok: {moonlightStepRemaining}/{moonlightStepMaximum}. A teleport bónuszakció, és előnyt ad a köröd következő támadódobására. A 14. szinttől egy 10 lábon belüli, önkéntes társadat is magaddal viheted.</small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!canUseMoonlightStep(moonlightStepRemaining, character.turnActionUsage?.bonusAction === true)}
                              onClick={useMoonlightStep}
                            >
                              Holdfénylépés · teleportálás (30 láb)
                            </button>
                            <label className="ddb-inline-edit">
                              Visszanyeréshez elköltendő varázshely (2. szint vagy magasabb)
                              <select
                                aria-label="Holdfénylépés visszanyerésének varázshelye"
                                value={moonlightStepSlotId}
                                onChange={(event) => setMoonlightStepSlotId(event.target.value)}
                              >
                                <option value="">Legkisebb elérhető varázshely</option>
                                {derived.spellSlots.filter((slot) => slot.level >= 2).map((slot) => (
                                  <option key={slot.id} value={slot.id} disabled={slot.current <= 0}>
                                    {slot.level}. szintű varázshely ({slot.current}/{slot.max})
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!derived.spellSlots.some((slot) => slot.id === moonlightStepSlotId && slot.level >= 2 && slot.current > 0) && !derived.spellSlots.some((slot) => slot.level >= 2 && slot.current > 0) || !canRestoreMoonlightStepUse(moonlightStepRemaining, moonlightStepMaximum, (derived.spellSlots.find((slot) => slot.id === moonlightStepSlotId) ?? derived.spellSlots.find((slot) => slot.level >= 2 && slot.current > 0))?.level ?? 0, (derived.spellSlots.find((slot) => slot.id === moonlightStepSlotId) ?? derived.spellSlots.find((slot) => slot.level >= 2 && slot.current > 0))?.current ?? 0)}
                              onClick={restoreMoonlightStepUse}
                            >
                              Holdfénylépés-használat visszanyerése
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "lunar-form" && (
                          <div className="ddb-feature-controls">
                            <small>Holdfénylépéskor egy 10 lábon belüli önkéntes társadat is teleportálhatod egy általad látott üres helyre, a célponttól 10 lábon belül. Alakváltás közbeni bestiatámadás találata után körönként egyszer további 2d10 sugárzó sebzést okozhatsz.</small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!canUseLunarForm(Boolean(activeWildShapeForm), character.druidLunarFormUsedThisTurn === true) || !rollReady}
                              onClick={() => void rollLunarFormDamage()}
                            >
                              Holdforma · 2d10 sugárzó sebzés
                            </button>
                            {character.druidLunarFormUsedThisTurn && <small>Ebben a körben már felhasználtad.</small>}
                          </div>
                        )}
                        {entry.feature.id === "archdruid" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Örökzöld Alakváltás: ha kezdeményezést dobsz, és nincs Alakváltás-használatod, automatikusan visszanyersz egyet.
                              Hosszú élet: tíz év alatt csak egy évet öregszik a tested.
                            </small>
                            <label className="ddb-inline-edit">
                              Átváltandó Alakváltás-használatok
                              <select
                                aria-label="Fődruida átváltandó Alakváltás-használatok"
                                value={archdruidUsesToConvert}
                                onChange={(event) => setArchdruidUsesToConvert(event.target.value)}
                              >
                                {[1, 2, 3, 4].map((uses) => (
                                  <option key={uses} value={String(uses)} disabled={!wildShapeResource || wildShapeResource.current < uses}>
                                    {uses} használat → {uses * 2}. szintű varázshely
                                  </option>
                                ))}
                              </select>
                            </label>
                            {(() => {
                              const uses = Math.floor(Number(archdruidUsesToConvert));
                              const slotLevel = archdruidNatureMagicianSlotLevel(uses);
                              const slot = slotLevel === null ? undefined : derived.spellSlots.find((entry) => entry.level === slotLevel);
                              return (
                                <>
                                  {slot && <small>{slotLevel}. szintű varázshely: {slot.current}/{slot.max}</small>}
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!wildShapeResource || !slot || !canUseArchdruidNatureMagician(
                                      wildShapeResource.current,
                                      slot.current,
                                      slot.max,
                                      character.druidArchdruidNatureMagicianUsedSinceLongRest === true,
                                      uses,
                                    )}
                                    onClick={useArchdruidNatureMagician}
                                  >
                                    Természetmágus · varázshely visszanyerése
                                  </button>
                                </>
                              );
                            })()}
                            {character.druidArchdruidNatureMagicianUsedSinceLongRest && <small>Természetmágus felhasználva · a következő hosszú pihenőig.</small>}
                          </div>
                        )}
                        {entry.feature.id === "elemental-fury" && (
                          <div className="ddb-feature-controls">
                            <label className="ddb-inline-edit">
                              Elemi düh · választott lehetőség
                              <select
                                aria-label="Elemi düh választott lehetősége"
                                value={character.druidElementalFuryChoice ?? ""}
                                disabled={Boolean(character.druidElementalFuryChoice)}
                                onChange={(event) => {
                                  const value = event.target.value as "potent-spellcasting" | "primal-strike" | "";
                                  if (!value) return;
                                  setCharacter((current) => current.druidElementalFuryChoice
                                    ? current
                                    : { ...current, druidElementalFuryChoice: value });
                                }}
                              >
                                <option value="">Válassz lehetőséget…</option>
                                <option value="potent-spellcasting">Erőteljes varázslás</option>
                                <option value="primal-strike">Ősi csapás</option>
                              </select>
                            </label>
                            {character.druidElementalFuryChoice === "potent-spellcasting" && (
                              <small>A druida varázstrükkjeid sebzéséhez hozzáadódik a Bölcsesség-módosítód. A 15. szinttől a legalább 10 láb hatótávú druida varázstrükkök hatótávja további 300 lábbal nő.</small>
                            )}
                            {character.druidElementalFuryChoice === "primal-strike" && (
                              <>
                                <label className="ddb-inline-edit">
                                  Ősi csapás sebzéstípusa
                                  <select
                                    aria-label="Ősi csapás sebzéstípusa"
                                    value={character.druidPrimalStrikeDamageType ?? "cold"}
                                    onChange={(event) => setCharacter((current) => ({ ...current, druidPrimalStrikeDamageType: event.target.value as "cold" | "fire" | "lightning" | "thunder" }))}
                                  >
                                    <option value="cold">Hideg</option>
                                    <option value="fire">Tűz</option>
                                    <option value="lightning">Villám</option>
                                    <option value="thunder">Mennydörgés</option>
                                  </select>
                                </label>
                                <small>Fegyveres vagy Alakváltás közbeni bestiatámadás találata után körönként egyszer dobd a további sebzést. A 15. szinttől ez 2d8.</small>
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  disabled={!rollReady || !canUseDruidPrimalStrike(character.druidElementalFuryChoice, character.druidPrimalStrikeUsedThisTurn === true)}
                                  onClick={async () => {
                                    const dice = druidPrimalStrikeDamageDice(druidLevel);
                                    const damageType = character.druidPrimalStrikeDamageType ?? "cold";
                                    const result = await performRoll(dice, `Ősi csapás · ${damageType} sebzés`, "damage");
                                    if (!result) return;
                                    setCharacter((current) => ({ ...current, druidPrimalStrikeUsedThisTurn: true }));
                                    setSpellCastNotice(`Ősi csapás: ${result.total} további ${damageType} sebzés.`);
                                  }}
                                >
                                  Ősi csapás sebzésdobás · {druidPrimalStrikeDamageDice(druidLevel)}
                                </button>
                                {character.druidPrimalStrikeUsedThisTurn && <small>Ebben a körben már felhasználtad.</small>}
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "improved-elemental-fury" && (
                          <div className="ddb-feature-controls">
                            <small>
                              A 15. szintű továbbfejlesztés automatikusan érvényesül: Ősi csapás esetén a további sebzés 2d8; Erőteljes varázslás esetén a legalább 10 láb hatótávú druida varázstrükkök hatótávja 300 lábbal nő.
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "wild-resurgence" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Az első lehetőséget körönként egyszer használhatod, és csak akkor, ha nincs Alakváltás-használatod.
                              A második lehetőség hosszú pihenőnként egyszer használható.
                            </small>
                            <label className="ddb-inline-edit">
                              Elköltendő varázshely
                              <select
                                aria-label="Vad megújulás varázshelye"
                                value={druidWildResurgenceSlotId}
                                onChange={(event) => setDruidWildResurgenceSlotId(event.target.value)}
                              >
                                <option value="">Legkisebb elérhető varázshely</option>
                                {derived.spellSlots.filter((slot) => slot.level >= 1).map((slot) => (
                                  <option key={slot.id} value={slot.id} disabled={slot.current <= 0}>
                                    {slot.level}. szintű varázshely ({slot.current}/{slot.max})
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!wildShapeResource || !derived.spellSlots.some((slot) => slot.id === druidWildResurgenceSlotId && slot.current > 0) && !derived.spellSlots.some((slot) => slot.level >= 1 && slot.current > 0) || !canWildResurgenceRestoreShape(wildShapeResource?.current ?? 0, (derived.spellSlots.find((slot) => slot.id === druidWildResurgenceSlotId) ?? derived.spellSlots.find((slot) => slot.level >= 1 && slot.current > 0))?.current ?? 0, character.druidWildResurgenceUsedThisTurn === true)}
                              onClick={restoreWildShapeWithSpellSlot}
                            >
                              Visszanyerés varázshelyből
                            </button>
                            {(() => {
                              const firstLevelSlot = derived.spellSlots.find((slot) => slot.level === 1);
                              return (
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  disabled={!wildShapeResource || !firstLevelSlot || !canWildResurgenceRestoreSpellSlot(wildShapeResource.current, firstLevelSlot.current, firstLevelSlot.max, character.druidWildResurgenceUsedSinceLongRest === true)}
                                  onClick={restoreFirstLevelSlotWithWildShape}
                                >
                                  1. szintű varázshely visszanyerése · Alakváltás elköltése
                                </button>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "wild-companion" && (
                          <div className="ddb-feature-controls">
                            {character.druidWildCompanionActive ? (
                              <small>Az ismerős jelenleg aktív, Tündér típusú. A következő hosszú pihenőd végén eltűnik.</small>
                            ) : (
                              <>
                                <label className="ddb-inline-edit">
                                  A megidézés ára
                                  <select
                                    aria-label="Vad társ megidézésének ára"
                                    value={druidWildCompanionPayment}
                                    onChange={(event) => setDruidWildCompanionPayment(event.target.value)}
                                  >
                                    <option value="wild-shape" disabled={!wildShapeResource || wildShapeResource.current <= 0}>
                                      Alakváltás-használat{wildShapeResource ? ` (${wildShapeResource.current}/${wildShapeResource.max})` : ""}
                                    </option>
                                    {derived.spellSlots.filter((slot) => slot.level >= 1).map((slot) => (
                                      <option key={slot.id} value={slot.id} disabled={slot.current <= 0}>
                                        {slot.level}. szintű varázshely ({slot.current}/{slot.max})
                                      </option>
                                    ))}
                                  </select>
                                </label>
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  disabled={
                                    character.druidWildCompanionActive === true ||
                                    character.turnActionUsage?.action === true ||
                                    (druidWildCompanionPayment === "wild-shape"
                                      ? !wildShapeResource || wildShapeResource.current <= 0
                                      : !derived.spellSlots.some((slot) => slot.id === druidWildCompanionPayment && slot.level >= 1 && slot.current > 0))
                                  }
                                  onClick={summonWildCompanion}
                                >
                                  Vad társ megidézése · mágikus cselekvés
                                </button>
                              </>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "combat-inspiration" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const die = bardicInspirationDieAtLevel(bardLevel);
                              return (
                                <>
                                  <p>A dobást az a szövetséges végzi, aki rendelkezik a tőled kapott Bárdi inspirációval. Ez a használat nem költ el újabb inspirációt a bárd saját készletéből.</p>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!rollReady}
                                    onClick={async () => {
                                      const result = await performRoll(die, "Harci inspiráció · AC-bónusz", "check");
                                      if (!result) return;
                                      setSpellCastNotice(`Harci inspiráció · Védekezés: a következő, téged eltaláló támadás ellen +${result.total} AC-t kapsz. A kockát a reakcióddal használtad fel.`);
                                    }}
                                  >
                                    Harci inspiráció · védekezés ({die})
                                  </button>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!rollReady}
                                    onClick={async () => {
                                      const result = await performRoll(die, "Harci inspiráció · sebzésbónusz", "damage");
                                      if (!result) return;
                                      setSpellCastNotice(`Harci inspiráció · Támadás: +${result.total} sebzést adsz a mostani sikeres támadásodhoz.`);
                                    }}
                                  >
                                    Harci inspiráció · támadás ({die})
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "battle-magic" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const available = canUseValorBattleMagic(bardLevel, character.subclasses?.bard, "1 akció");
                              return (
                                <p>
                                  {available
                                    ? "Ha egy akció varázslási idejű varázslatot vetsz be, a körödben bónuszakcióként egy fegyveres támadást is végrehajthatsz. A bónuszakciót külön vezesd, és válaszd ki a fegyvered támadását a támadások között."
                                    : "Ez a képesség a Hősiesség kollégiuma bárdjának 14. szintjétől használható."}
                                </p>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "extra-attack" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const attackCount = valorExtraAttackCount(bardLevel, character.subclasses?.bard);
                              return (
                                <p>
                                  A Támadás akcióddal {attackCount} támadást hajthatsz végre. Használd a fegyvered támadásgombját kétszer; az egyik támadás helyett egy, 1 akció varázslási idejű bárd cantripet is elvarázsolhatsz.
                                </p>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "martial-training" && (
                          <div className="ddb-feature-controls">
                            <p>A karakter hadi fegyverekkel, közepes páncéllal és pajzzsal is jártas. A felszerelésnél a páncél- és pajzshasználatot ennek megfelelően állítsd be. Bárdvarázslathoz egyszerű vagy hadi fegyver is lehet varázslási fókusz.</p>
                          </div>
                        )}
                        {entry.feature.id === "dazzling-footwork" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const unarmored = character.wearingArmor !== true && character.usingShield !== true;
                              const damageFormula = danceUnarmedDamageFormula(bardLevel, derived.abilities.dex.modifier);
                              const attackBonus = derived.abilities.dex.modifier + derived.proficiencyBonus;
                              return (
                                <>
                                  <p>Védtelen táncos: {unarmored ? "a páncél nélküli és pajzs nélküli feltétel teljesül." : "vedd le a páncélt és a pajzsot a képesség használatához."} A táncot is magában foglaló Karizma (Előadás) próbák előnnyel történnek.</p>
                                  <p>Pusztakezes támadás: Ügyesség alapú támadódobás (+{attackBonus}); sebzés: {damageFormula} zúzó sebzés. A sebzésdobás nem fogyasztja el az inspirációs kockát.</p>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!unarmored || !inspiration || inspiration.current <= 0 || !rollReady}
                                    onClick={async () => {
                                      if (!unarmored || !inspiration || inspiration.current <= 0) return;
                                      const result = await performRoll(`1d20+${attackBonus}`, "Káprázatos lábmunka · pusztakezes támadás", "attack");
                                      if (!result) return;
                                      spendFeatureResource(inspiration);
                                      setSpellCastNotice("Elköltöttél egy Bárdi inspirációt, és végrehajtottad a pusztakezes támadást. Az Agile Strikes részeként ez ugyanannak az akciónak, bónuszakciónak vagy reakciónak a része; nem igényel külön műveletet.");
                                    }}
                                  >
                                    Bárdi inspiráció elköltése · pusztakezes támadás
                                  </button>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!unarmored || !rollReady}
                                    onClick={() => void performRoll(damageFormula, "Káprázatos lábmunka · pusztakezes sebzés", "damage")}
                                  >
                                    Pusztakezes sebzés dobása
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "inspiring-movement" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              return (
                                <>
                                  <label className="ddb-inline-edit">
                                    Szövetséges neve (30 lábon belül)
                                    <input value={danceInspiringMovementAlly} onChange={(event) => setDanceInspiringMovementAlly(event.target.value)} placeholder="Szövetséges neve" />
                                  </label>
                                  <label className="ddb-inline-edit">
                                    <input type="checkbox" checked={danceInspiringMovementEnemyConfirmed} onChange={(event) => setDanceInspiringMovementEnemyConfirmed(event.target.checked)} />
                                    Megerősítem: egy általam látott ellenség 5 lábon belül fejezte be a körét.
                                  </label>
                                  <small>Te és a kiválasztott szövetséges legfeljebb a saját sebességetek felével mozoghattok. A mozgás nem vált ki lehetőség támadást; mindketten a reakciótokat használjátok.</small>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={bardLevel < 6 || !inspiration || inspiration.current <= 0 || !danceInspiringMovementEnemyConfirmed || !danceInspiringMovementAlly.trim()}
                                    onClick={() => {
                                      if (!inspiration || inspiration.current <= 0 || !danceInspiringMovementEnemyConfirmed || !danceInspiringMovementAlly.trim()) return;
                                      spendFeatureResource(inspiration);
                                      setSpellCastNotice(`Inspiráló mozgás: te és ${danceInspiringMovementAlly.trim()} legfeljebb a sebességetek felével mozoghattok, lehetőség támadás kiváltása nélkül. Mindketten felhasználtátok a reakciótokat.`);
                                      setDanceInspiringMovementEnemyConfirmed(false);
                                      setDanceInspiringMovementAlly("");
                                    }}
                                  >
                                    Inspiráló mozgás használata · reakció
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "tandem-footwork" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const incapacitated = hasIncapacitatingCondition(character.conditions);
                              const die = bardicInspirationDieAtLevel(bardLevel);
                              return (
                                <>
                                  <p>A kezdeményezésdobás után használható. A 30 lábon belüli, téged látó vagy halló szövetségesek ugyanazt a bónuszt kapják a kezdeményezésükhöz.</p>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={bardLevel < 6 || incapacitated || !inspiration || inspiration.current <= 0 || rollLog[0]?.kind !== "initiative" || !rollReady}
                                    onClick={async () => {
                                      if (!inspiration || inspiration.current <= 0 || incapacitated) return;
                                      const result = await performRoll(die, "Összehangolt lábmunka · kezdeményezési bónusz", "check", false, "initiative");
                                      if (!result) return;
                                      spendFeatureResource(inspiration);
                                      setSpellCastNotice(`Összehangolt lábmunka: te és a 30 lábon belüli, téged látó vagy halló szövetségeseid +${result.total} bónuszt kaptok a kezdeményezéshez.`);
                                    }}
                                  >
                                    Összehangolt lábmunka · {die} dobása
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "leading-evasion" && (
                          <div className="ddb-feature-controls">
                            <p>A 14. szintű képesség saját Kitérésed mellett az 5 lábon belüli szövetségesekre is kiterjeszthető, ha ugyanazt az Ügyesség mentődobást végzik. Cselekvőképtelenül nem működik.</p>
                          </div>
                        )}
                        {entry.feature.id === "mantle-of-inspiration" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
                              const bardLevel = character.classLevels.find((item) => item.classId === "bard")?.level ?? 0;
                              const maxTargets = Math.max(1, derived.abilities.cha.modifier);
                              const targets = mantleOfInspirationTargets.split(/[\n,;]+/).map((name) => name.trim()).filter(Boolean);
                              return (
                                <>
                                  <p>Válaszd ki a közeledben lévő, legfeljebb {maxTargets} másik lényt (60 lábon belül). Mindegyikük ideiglenes életerőpontot kap, és felhasználhatja a reakcióját mozgásra.</p>
                                  <label className="ddb-inline-edit">Célpontok neve (vesszővel vagy új sorral elválasztva)
                                    <textarea value={mantleOfInspirationTargets} onChange={(event) => setMantleOfInspirationTargets(event.target.value)} placeholder="Első szövetséges, második szövetséges" rows={2} />
                                  </label>
                                  <small>{targets.length}/{maxTargets} célpont · Bárdi inspiráció kockája: {bardicInspirationDieAtLevel(bardLevel)}</small>
                                  <button
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!inspiration || inspiration.current <= 0 || targets.length < 1 || targets.length > maxTargets || !rollReady}
                                    onClick={async () => {
                                      if (!inspiration || inspiration.current <= 0 || targets.length < 1 || targets.length > maxTargets) return;
                                      const result = await performRoll(
                                        bardicInspirationDieAtLevel(bardLevel),
                                        "Az inspiráció köpenye · Bárdi inspiráció",
                                        "check",
                                        false,
                                        "ability-check",
                                      );
                                      if (!result) return;
                                      spendFeatureResource(inspiration);
                                      const temporaryHp = result.total * 2;
                                      setSpellCastNotice(`Az inspiráció köpenye: ${targets.join(", ")} mindegyike ${temporaryHp} ideiglenes életerőpontot kap. Mindegyik célpont a reakciójával a sebességéig mozoghat anélkül, hogy lehetőség támadást váltana ki.`);
                                      setMantleOfInspirationTargets("");
                                    }}
                                  >
                                    Az inspiráció köpenyének használata · bónuszakció
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "beguiling-magic" && (
                          <div className="ddb-feature-controls">
                            {beguilingMagicPendingSpell ? (
                              <>
                                <p role="status">A(z) {beguilingMagicPendingSpell} varázslatot varázshely felhasználásával mondtad el. Ha szeretnéd használni a Bűvölő mágiát, válassz egy általad látott, 60 lábon belüli lényt.</p>
                                <label className="ddb-inline-edit">Célpont neve
                                  <input value={beguilingMagicTarget} onChange={(event) => setBeguilingMagicTarget(event.target.value)} placeholder="A célpont neve" />
                                </label>
                                <label className="ddb-inline-edit">Állapot
                                  <select value={beguilingMagicCondition} onChange={(event) => setBeguilingMagicCondition(event.target.value as "charmed" | "frightened")}>
                                    <option value="charmed">Bűvölt</option>
                                    <option value="frightened">Rémült</option>
                                  </select>
                                </label>
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  disabled={!resource || resource.current <= 0 || !beguilingMagicTarget.trim()}
                                  onClick={() => {
                                    if (!resource || resource.current <= 0 || !beguilingMagicTarget.trim()) return;
                                    spendFeatureResource(resource);
                                    setSpellCastNotice(`Bűvölő mágia: ${beguilingMagicTarget.trim()} Bölcsesség mentődobást tesz a varázslatmentő DC-d ellen. Sikertelenség esetén 1 percre ${beguilingMagicCondition === "charmed" ? "Bűvölt" : "Rémült"} állapotba kerül; minden saját köre végén új mentőt dobhat, siker esetén a hatás véget ér. A mesélő dobja a mentőt.`);
                                    setBeguilingMagicPendingSpell(null);
                                    setBeguilingMagicTarget("");
                                  }}
                                >
                                  Bűvölő mágia használata · töltet elköltése
                                </button>
                              </>
                            ) : (
                              <small>A képesség akkor választható, ha varázshely felhasználásával Bűbáj vagy Illúzió iskolájú varázslatot mondtál el. A következő ilyen varázslat után itt jelenik meg a célpont kiválasztása.</small>
                            )}
                            {resource && resource.current < resource.max && (
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={(derived.resources.find((item) => item.id === "bard.bardic-inspiration")?.current ?? 0) <= 0}
                                onClick={() => {
                                  const inspiration = derived.resources.find((item) => item.id === "bard.bardic-inspiration");
                                  if (!inspiration || inspiration.current <= 0 || resource.current >= resource.max) return;
                                  setCharacter((current) => {
                                    const featureUses = current.resources?.featureUses ?? {};
                                    const currentInspiration = featureUses[inspiration.id] ?? inspiration.max;
                                    const currentBeguilingUses = featureUses[resource.id] ?? resource.max;
                                    if (currentInspiration <= 0 || currentBeguilingUses >= resource.max) return current;
                                    return {
                                      ...current,
                                      resources: {
                                        ...current.resources,
                                        featureUses: {
                                          ...featureUses,
                                          [inspiration.id]: currentInspiration - 1,
                                          [resource.id]: currentBeguilingUses + 1,
                                        },
                                      },
                                    };
                                  });
                                  setSpellCastNotice("Egy Bárdi inspirációt elköltöttél; a Bűvölő mágia használata visszatöltődött. Ez nem igényelt akciót.");
                                }}
                              >
                                Bárdi inspiráció elköltése · Bűvölő mágia visszatöltése
                              </button>
                            )}
                          </div>
                        )}
                        {entry.feature.id === "countercharm" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Csak akkor használd, ha te vagy egy 30 lábon belüli lény már elbukott egy mentődobást olyan hatás ellen, amely Bűvölt vagy Rémült állapotot okozna.
                              A reakció elköltése után az új mentődobás előnnyel történik. Saját mentődobásnál állítsd előnyre a dobás módját, majd dobd újra a megfelelő mentődobást; szövetséges esetén a társad karakterlapján kell újradobni. A korábbi dobás eredményét ne írd át.
                            </small>
                            <label className="ddb-inline-checkbox">
                              <input
                                type="checkbox"
                                checked={countercharmTriggerConfirmed}
                                onChange={(event) => setCountercharmTriggerConfirmed(event.target.checked)}
                                disabled={character.turnActionUsage?.reaction === true}
                              />
                              Megerősítem: én vagy egy 30 lábon belüli szövetségesem elbukott egy mentődobást Bűvölt vagy Rémült állapotot okozó hatás ellen.
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!canUseCountercharm(
                                character.classLevels.find((item) => item.classId === "bard")?.level ?? 0,
                                character.turnActionUsage?.reaction !== true,
                                countercharmTriggerConfirmed,
                              )}
                              onClick={() => {
                                if (!canUseCountercharm(
                                  character.classLevels.find((item) => item.classId === "bard")?.level ?? 0,
                                  character.turnActionUsage?.reaction !== true,
                                  countercharmTriggerConfirmed,
                                )) return;
                                setCharacter((current) => ({
                                  ...current,
                                  turnActionUsage: {
                                    ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }),
                                    reaction: true,
                                  },
                                }));
                                setCountercharmTriggerConfirmed(false);
                                setRollMode("advantage");
                                setSpellCastNotice("Bűbájtörés: a reakciót elköltötted. Dobd újra a megfelelő mentődobást előnnyel; szövetséges esetén a saját karakterlapján.");
                              }}
                            >
                              {character.turnActionUsage?.reaction === true
                                ? "Bűbájtörés · a reakció már felhasználva"
                                : "Bűbájtörés · reakció elköltése és előny bekapcsolása"}
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "berserker-mindless-rage" && character.barbarianRageActive && (
                          <div className="ddb-feature-controls"><strong>Immunitás aktív</strong><small>Dühöngés közben nem lehetsz Bűvölt vagy Rémült. A Dühöngés aktiválásakor ezek az állapotok megszűnnek.</small></div>
                        )}
                        {entry.feature.id === "berserker-retaliation" && (
                          <div className="ddb-feature-controls">
                            <small>Ha egy 5 lábon belüli lény megsebez, reakcióként egy közelharci támadást hajthatsz végre ellene. A támadást a Támadások résznél dobd.</small>
                            <button type="button" className="ddb-secondary-button" disabled={character.barbarianBerserkerRetaliationUsedThisRound === true || character.turnActionUsage?.reaction === true} onClick={() => { if (character.turnActionUsage?.reaction === true || character.barbarianBerserkerRetaliationUsedThisRound === true) return; setCharacter((current) => ({ ...current, barbarianBerserkerRetaliationUsedThisRound: true, turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), reaction: true } })); }}>
                              {character.barbarianBerserkerRetaliationUsedThisRound ? "Reakció felhasználva ebben a körben" : "Megtorlás reakció felhasználása"}
                            </button>
                            <small>Ez a jelölő a reakció elköltését követi; ha más reakciót használsz, itt is jelöld elhasználtnak.</small>
                          </div>
                        )}
                        {entry.feature.id === "world-tree-vitality-of-the-tree" && character.barbarianRageActive && (
                          <div className="ddb-feature-controls">
                            {character.barbarianWorldTreeVitalitySurgeAvailable === true && (
                              <>
                                <small>
                                  A Dühöngés aktiválásakor ideiglenes HP-t kapsz a Barbár-szinteddel megegyező mennyiségben.
                                  Ha már van ideiglenes HP-d, választhatsz, hogy megtartod a régit, vagy felveszed ezt az új értéket.
                                </small>
                                <button
                                  type="button"
                                  className="ddb-secondary-button"
                                  onClick={() => setCharacter((current) => ({
                                    ...current,
                                    hp: {
                                      ...current.hp,
                                      temp: current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0,
                                    },
                                    barbarianWorldTreeVitalitySurgeAvailable: false,
                                  }))}
                                >
                                  Új ideiglenes HP felvétele
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!rollReady || character.barbarianWorldTreeLifeGivingForceUsedThisTurn === true}
                              onClick={async () => {
                                const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                                const rageDamageBonus = barbarianLevel >= 16 ? 4 : barbarianLevel >= 9 ? 3 : 2;
                                const result = await performRoll(
                                  `${rageDamageBonus}d6`,
                                  "A fa életereje · Életadó erő",
                                  "check",
                                );
                                if (result) {
                                  setCharacter((current) => ({
                                    ...current,
                                    barbarianWorldTreeLifeGivingForceUsedThisTurn: true,
                                  }));
                                }
                              }}
                            >
                              {character.barbarianWorldTreeLifeGivingForceUsedThisTurn
                                ? "Életadó erő · felhasználva ebben a körben"
                                : "Ideiglenes HP adása"}
                            </button>
                            <small>
                              A köröd kezdetén válassz egy másik, legfeljebb 10 lábon belüli lényt. A dobás eredményét add át neki; a másik játékos vezeti az ideiglenes HP-ját. Ezek a Dühöngésed végén eltűnnek.
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "world-tree-branches-of-the-tree" && character.barbarianRageActive && (
                          <div className="ddb-feature-controls">
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={character.barbarianWorldTreeBranchesReactionUsed === true || character.turnActionUsage?.reaction === true}
                              onClick={() => {
                                if (character.turnActionUsage?.reaction === true || character.barbarianWorldTreeBranchesReactionUsed === true) return;
                                setCharacter((current) => ({
                                ...current,
                                barbarianWorldTreeBranchesReactionUsed: true,
                                turnActionUsage: {
                                  ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }),
                                  reaction: true,
                                },
                              }));
                              }}
                            >
                              {character.barbarianWorldTreeBranchesReactionUsed
                                ? "A fa ágai · reakció felhasználva"
                                : "A fa ágai · reakció használata"}
                            </button>
                            <small>
                              Akkor használhatod, amikor egy általad látott lény megkezdi a körét 30 lábon belül.
                              Erő mentő DC: {8 + derived.abilities.str.modifier + derived.proficiencyBonus}.
                              Sikertelen mentőnél a lényt egy általad látható, hozzád legfeljebb 5 lábra lévő üres helyre
                              teleportálhatod (vagy a legközelebbi látható üres helyre); ezután a sebességét 0-ra
                              csökkentheted a kör végéig. A célpont mentődobását és helyzetét a mesélő kezeli.
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "zealot-warrior-of-the-gods" && (
                          <div className="ddb-feature-controls">
                            {(() => {
                              const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                              const maximumDice = barbarianLevel >= 17 ? 7 : barbarianLevel >= 12 ? 6 : barbarianLevel >= 6 ? 5 : 4;
                              const spentDice = Math.min(maximumDice, character.barbarianZealotHealingDiceSpent ?? 0);
                              const remainingDice = maximumDice - spentDice;
                              return (
                                <>
                                  <small>
                                    Gyógyító kockák: {remainingDice}/{maximumDice} d12 maradt.
                                    Bónuszakcióként tetszőleges számú kockát elkölthetsz; hosszú pihenő végén mind visszatöltődik.
                                  </small>
                                  <div className="ddb-feature-actions">
                                    {Array.from({ length: remainingDice }, (_, index) => index + 1).map((count) => (
                                      <button
                                        key={count}
                                        type="button"
                                        className="ddb-secondary-button"
                                        disabled={!rollReady || character.turnActionUsage?.bonusAction === true}
                                        onClick={async () => {
                                          const reservationKey = "barbarian.zealot.warrior-of-the-gods";
                                          if (character.turnActionUsage?.bonusAction === true || reservedResources.current.has(reservationKey)) return;
                                          reservedResources.current.add(reservationKey);
                                          try {
                                            const result = await performRoll(
                                              `${count}d12`,
                                              `Az istenek harcosa · ${count}d12 gyógyítás`,
                                              "check",
                                            );
                                            if (result) {
                                              setCharacter((current) => ({
                                                ...current,
                                                barbarianZealotHealingDiceSpent: Math.min(
                                                  maximumDice,
                                                  (current.barbarianZealotHealingDiceSpent ?? 0) + count,
                                                ),
                                                turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                                hp: {
                                                  ...current.hp,
                                                  current: Math.min(current.hp.max, current.hp.current + result.total),
                                                },
                                              }));
                                            }
                                          } finally {
                                            reservedResources.current.delete(reservationKey);
                                          }
                                        }}
                                      >
                                        {count} d12 elköltése
                                      </button>
                                    ))}
                                  </div>
                                  {remainingDice === 0 && <small>Az összes gyógyító kocka elhasználva. Hosszú pihenővel tölthető vissza.</small>}
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {entry.feature.id === "world-tree-travel-along-the-tree" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Dühöngés aktiválásakor ingyenesen teleportálhatsz legfeljebb 60 lábra.
                              Dühöngés közben ugyanez bónuszakcióként használható. Körönként egyszer
                              teleportálhatsz ezzel a képességgel.
                            </small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!character.barbarianRageActive || character.barbarianWorldTreeTeleportUsedThisTurn === true || (character.turnActionUsage?.bonusAction === true && character.barbarianWorldTreeFreeTeleportAvailable !== true)}
                              onClick={() => setCharacter((current) => {
                                const freeUse = current.barbarianWorldTreeFreeTeleportAvailable === true;
                                return {
                                  ...current,
                                  barbarianWorldTreeFreeTeleportAvailable: false,
                                  barbarianWorldTreeTeleportUsedThisTurn: true,
                                  turnActionUsage: freeUse
                                    ? current.turnActionUsage
                                    : { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                };
                              })}
                            >
                              60 lábas teleportálás · {character.barbarianWorldTreeTeleportUsedThisTurn ? "felhasználva ebben a körben" : character.barbarianWorldTreeFreeTeleportAvailable ? "ingyenes Dühöngés-aktiválás" : "bónuszakció"}
                            </button>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!character.barbarianRageActive || character.barbarianWorldTreeTravel150UsedThisRage === true || character.barbarianWorldTreeTeleportUsedThisTurn === true || (character.turnActionUsage?.bonusAction === true && character.barbarianWorldTreeFreeTeleportAvailable !== true)}
                              onClick={() => setCharacter((current) => {
                                const freeUse = current.barbarianWorldTreeFreeTeleportAvailable === true;
                                return {
                                  ...current,
                                  barbarianWorldTreeTravel150UsedThisRage: true,
                                  barbarianWorldTreeFreeTeleportAvailable: false,
                                  barbarianWorldTreeTeleportUsedThisTurn: true,
                                  turnActionUsage: freeUse
                                    ? current.turnActionUsage
                                    : { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                };
                              })}
                            >
                              {character.barbarianWorldTreeTravel150UsedThisRage
                                ? "150 lábas csoportos teleport · felhasználva ebben a Dühöngésben"
                                : "150 lábas csoportos teleport · bónuszakció / ingyenes aktiválás"}
                            </button>
                            <small>
                              Dühöngésenként egyszer 150 lábra növelheted a teleport távolságát.
                              Magaddal vihetsz legfeljebb 6 önkéntes lényt, akik a teleportáláskor
                              10 lábon belül vannak tőled; mindegyikük a célhelyedtől legfeljebb
                              10 lábra lévő, általad választott üres helyre érkezik.
                              A két gomb ugyanazt a körönkénti teleporthasználatot követi; a helyeket és a résztvevőket kézzel kezeld.
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "zealot-divine-fury" && (
                          <label className="ddb-inline-edit">
                            Isteni düh sebzéstípusa
                            <select value={character.barbarianDivineFuryDamageType ?? "radiant"} onChange={(event) => setCharacter((current) => ({ ...current, barbarianDivineFuryDamageType: event.target.value === "necrotic" ? "necrotic" : "radiant" }))}>
                              <option value="radiant">Sugárzó</option>
                              <option value="necrotic">Nekrotikus</option>
                            </select>
                          </label>
                        )}
                        {entry.feature.id === "wild-heart-animal-speaker" && (
                          <div className="ddb-feature-controls">
                            <small>
                              Mindkét varázslat 1 akcióval végezhető el, varázshely felhasználása nélkül, kizárólag rituáléként.
                              Varázslási képesség: Bölcsesség ({signed(derived.abilities.wis.modifier)}), mentő DC: {8 + derived.abilities.wis.modifier + derived.proficiencyBonus}.
                            </small>
                            <div className="ddb-feature-actions">
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                onClick={() => { const spell = derived.spells.find((item) => item.id === "speak-with-animals"); if (spell) void castSpell(spell, false, true); }}
                              >
                                Állatokkal beszélgetés · rituálé
                              </button>
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                onClick={() => { const spell = derived.spells.find((item) => item.id === "beast-sense"); if (spell) void castSpell(spell, false, true); }}
                              >
                                Bestiaérzék · rituálé
                              </button>
                            </div>
                            <small>A rituálé 10 perccel hosszabbítja meg az elmondást. A hatás időtartamát és az összpontosítást kézzel kövesd.</small>
                          </div>
                        )}
                        {entry.feature.id === "wild-heart-nature-speaker" && (
                          <div className="ddb-feature-controls">
                            <small>
                              A Társalgás a természettel (Commune with Nature) varázslatot kizárólag rituáléként,
                              varázshely felhasználása nélkül végezheted el. Varázslási képességed a Bölcsesség
                              ({signed(derived.abilities.wis.modifier)}).
                            </small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              onClick={() => { const spell = derived.spells.find((item) => item.id === "commune-with-nature"); if (spell) void castSpell(spell, false, true); }}
                            >
                              Társalgás a természettel · rituálé
                            </button>
                            <small>A varázslat elmondási ideje 1 perc; rituáléként további 10 perc. A feltárt információkat a KM kezeli.</small>
                          </div>
                        )}
                        {entry.feature.id === "wild-heart-aspect-of-the-wilds" && (
                          <div className="ddb-feature-controls">
                            <label className="ddb-inline-edit">
                              A vadon aspektusa · hosszú pihenőnként változtatható
                              <select
                                aria-label="A vadon aspektusa"
                                value={character.barbarianWildHeartAspectChoice ?? ""}
                                disabled={character.barbarianWildHeartAspectLockedUntilLongRest === true}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  barbarianWildHeartAspectChoice:
                                    event.target.value === "owl" || event.target.value === "panther" || event.target.value === "salmon"
                                      ? event.target.value
                                      : undefined,
                                  barbarianWildHeartAspectLockedUntilLongRest: true,
                                }))}
                              >
                                <option value="">Válassz aspektust…</option>
                                <option value="owl">Bagoly · 60 láb sötétlátás</option>
                                <option value="panther">Párduc · mászási sebesség</option>
                                <option value="salmon">Lazac · úszási sebesség</option>
                              </select>
                            </label>
                            {character.barbarianWildHeartAspectChoice === "owl" && (
                              <small>60 láb sötétlátás. Ha már rendelkezel sötétlátással, annak hatótávolsága további 60 lábbal nő. A meglévő sötétlátásod értékét ellenőrizd a fajodnál.</small>
                            )}
                            {character.barbarianWildHeartAspectChoice === "panther" && (
                              <small>Mászási sebességed megegyezik az aktuális járási sebességeddel: {character.speed} láb.</small>
                            )}
                            {character.barbarianWildHeartAspectChoice === "salmon" && (
                              <small>Úszási sebességed megegyezik az aktuális járási sebességeddel: {character.speed} láb.</small>
                            )}
                            <small>{character.barbarianWildHeartAspectLockedUntilLongRest ? "Az aspektus rögzítve van; hosszú pihenő után választhatsz másikat." : "Válassz egy aspektust; a következő hosszú pihenőig nem módosíthatod."}</small>
                          </div>
                        )}
                        {entry.feature.id === "wild-heart-rage-of-the-wilds" && (
                          <label className="ddb-inline-edit">
                            Választott állati erő a Dühöngéshez
                            <select
                              aria-label="A vadon dühe választás"
                              value={character.barbarianWildHeartRageChoice ?? ""}
                              disabled={character.barbarianRageActive}
                              onChange={(event) => setCharacter((current) => ({
                                ...current,
                                barbarianWildHeartRageChoice: event.target.value === "bear" || event.target.value === "eagle" || event.target.value === "wolf" ? event.target.value : undefined,
                                barbarianWildHeartWolfTargetNearby: false,
                                barbarianWildHeartEagleBonusActionUsedThisTurn: false,
                              }))}
                            >
                              <option value="">Válassz állati erőt…</option>
                              <option value="bear">Medve · ellenállás minden sebzés ellen, kivéve az erő, nekrotikus, pszichikus és sugárzó sebzést</option>
                              <option value="eagle">Sas · Roham és Kihátrálás bónuszakcióként</option>
                              <option value="wolf">Farkas · szövetségesek támadásai előnnyel</option>
                            </select>
                          </label>
                        )}
                        {entry.feature.id === "wild-heart-rage-of-the-wilds" && character.barbarianWildHeartRageChoice === "wolf" && (
                          <div className="ddb-feature-controls">
                            <strong>Farkas aurája · érintett szövetségesek</strong>
                            <p>Írd fel azoknak a szövetségeseknek a nevét, akik a Dühöngésed alatt 5 lábon belüli ellenfél ellen támadva előnyt kapnak.</p>
                            <textarea
                              rows={3}
                              value={(character.barbarianWildHeartWolfAllies ?? []).join("\n")}
                              onChange={(event) => setCharacter((current) => ({
                                ...current,
                                barbarianWildHeartWolfAllies: event.target.value
                                  .split("\n")
                                  .map((name) => name.trim())
                                  .filter(Boolean),
                              }))}
                              placeholder="Egy szövetséges neve soronként"
                              aria-label="A Farkas aurája által érintett szövetségesek"
                            />
                            <small>{character.barbarianRageActive ? "A Farkas aurája aktív." : "A lista megmarad, de a Farkas aurája jelenleg inaktív."} A tényleges távolságot és az előnyt a játékosok/mesélő követik.</small>
                          </div>
                        )}
                        {entry.feature.id === "wild-heart-rage-of-the-wilds" && character.barbarianWildHeartRageChoice === "eagle" && (
                          <div className="ddb-feature-controls">
                            <small>A Dühöngés aktiválásakor a Roham és a Kihátrálás ugyanannak a bónuszakciónak a része. A Dühöngés további körei alatt mindkét műveletet együtt használhatod egy bónuszakcióval.</small>
                            {character.barbarianRageActive && (
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={character.barbarianWildHeartEagleBonusActionUsedThisTurn === true || character.turnActionUsage?.bonusAction === true}
                                onClick={() => setCharacter((current) => ({
                                  ...current,
                                  barbarianWildHeartEagleBonusActionUsedThisTurn: true,
                                  turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                }))}
                              >
                                {character.barbarianWildHeartEagleBonusActionUsedThisTurn
                                  ? "Roham + Kihátrálás · felhasználva ebben a körben"
                                  : "Roham + Kihátrálás · bónuszakció használata"}
                              </button>
                            )}
                            <small>A gomb a bónuszakciót követi; a mozgást és a token elhelyezését az Owlbear térképen továbbra is te intézed.</small>
                          </div>
                        )}
                        {entry.feature.id === "wild-heart-power-of-the-wilds" && (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 14 && (
                          <div className="ddb-feature-controls">
                            <label className="ddb-inline-edit">
                              A vadon ereje · választás a Dühöngéshez
                              <select
                                aria-label="A vadon ereje választás"
                                value={character.barbarianWildHeartPowerChoice ?? ""}
                                disabled={character.barbarianRageActive}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  barbarianWildHeartPowerChoice: event.target.value === "falcon" || event.target.value === "lion" || event.target.value === "ram" ? event.target.value : undefined,
                                  barbarianWildHeartLionAuraApplied: false,
                                  barbarianWildHeartRamTargetEligible: false,
                                  barbarianWildHeartRamProneApplied: false,
                                }))}
                              >
                                <option value="">Válassz erőt…</option>
                                <option value="falcon">Sólyom · repülési sebesség</option>
                                <option value="lion">Oroszlán · védelmező aura</option>
                                <option value="ram">Kos · földre döntés</option>
                              </select>
                            </label>
                            {character.barbarianWildHeartPowerChoice === "falcon" && (
                              <small>
                                {character.barbarianRageActive
                                  ? character.wearingArmor === true
                                    ? "A repülési sebesség jelenleg nem használható, mert páncélt viselsz. Bármilyen páncél kizárja, nem csak a nehéz."
                                    : `Aktív Dühöngés közben repülési sebességed: ${derived.speed} láb (megegyezik a járási sebességeddel).`
                                  : "Aktív Dühöngés közben, bármilyen páncél viselése nélkül, a repülési sebességed megegyezik a járási sebességeddel."}
                              </small>
                            )}
                            {character.barbarianWildHeartPowerChoice === "lion" && (
                              <>
                                <small>
                                  Dühöngés közben az 5 lábon belüli ellenségeid hátránnyal támadnak minden olyan célpontra, aki nem te vagy, és nem egy másik Barbár, akinél az Oroszlán lehetőség aktív.
                                </small>
                                {character.barbarianRageActive && (
                                  <label className="ddb-inline-edit">
                                    <input
                                      type="checkbox"
                                      checked={character.barbarianWildHeartLionAuraApplied === true}
                                      onChange={(event) => setCharacter((current) => ({ ...current, barbarianWildHeartLionAuraApplied: event.target.checked }))}
                                    />
                                    Az Oroszlán aurájának hátrányát érvényesítettem
                                  </label>
                                )}
                              </>
                            )}
                            {character.barbarianWildHeartPowerChoice === "ram" && (
                              <>
                                <small>
                                  Dühöngés közben, közelharci támadással eltalált Nagy vagy kisebb lényt földre dönthetsz. Ehhez nincs mentődobás.
                                </small>
                                {character.barbarianRageActive && (
                                  <>
                                    <label className="ddb-inline-edit">
                                      <input
                                        type="checkbox"
                                        checked={character.barbarianWildHeartRamTargetEligible === true}
                                        onChange={(event) => setCharacter((current) => ({
                                          ...current,
                                          barbarianWildHeartRamTargetEligible: event.target.checked,
                                          barbarianWildHeartRamProneApplied: false,
                                        }))}
                                      />
                                      A célpont Nagy vagy kisebb, és közelharci támadással eltaláltam
                                    </label>
                                    <label className="ddb-inline-edit">
                                      <input
                                        type="checkbox"
                                        checked={character.barbarianWildHeartRamProneApplied === true}
                                        disabled={!character.barbarianWildHeartRamTargetEligible}
                                        onChange={(event) => setCharacter((current) => ({ ...current, barbarianWildHeartRamProneApplied: event.target.checked }))}
                                      />
                                      A célpont Földre került állapotba került
                                    </label>
                                  </>
                                )}
                              </>
                            )}
                            <small>A célpontok állapotát és a térképen történő mozgatást továbbra is a játékos vagy a KM kezeli.</small>
                          </div>
                        )}
                        {entry.feature.id === "persistent-rage" && (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 15 && (
                          <div className="ddb-feature-controls">
                            <small>
                              Kezdeményezésdobáskor visszaállíthatod az összes elköltött Dühöngés-használatodat.
                              Ez a lehetőség hosszú pihenőnként egyszer használható. A Dühöngés legfeljebb 10 percig tart,
                              körönkénti meghosszabbítás nélkül; eszméletlenség vagy nehéz páncél felvétele azonnal véget vet neki.
                            </small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={character.barbarianPersistentRageUsedSinceLongRest === true || character.barbarianPersistentRageRestorationAvailable !== true || (derived.resources.find((item) => item.id === "barbarian.rage")?.current ?? 0) >= (derived.resources.find((item) => item.id === "barbarian.rage")?.max ?? 0)}
                              onClick={() => {
                                const rageResource = derived.resources.find((item) => item.id === "barbarian.rage");
                                if (!rageResource || character.barbarianPersistentRageRestorationAvailable !== true || character.barbarianPersistentRageUsedSinceLongRest === true) return;
                                setCharacter((current) => ({
                                  ...current,
                                  barbarianPersistentRageUsedSinceLongRest: true,
                                  barbarianPersistentRageRestorationAvailable: false,
                                  resources: {
                                    ...current.resources,
                                    featureUses: {
                                      ...(current.resources?.featureUses ?? {}),
                                      [rageResource.id]: rageResource.max,
                                    },
                                  },
                                }));
                                setSpellCastNotice("A Tartós düh visszaállította az összes Dühöngés-használatodat. Hosszú pihenőig nem használhatod újra.");
                              }}
                            >
                              {character.barbarianPersistentRageUsedSinceLongRest
                                ? "Tartós düh · felhasználva hosszú pihenőig"
                                : character.barbarianPersistentRageRestorationAvailable
                                  ? "Dühöngés-használatok visszaállítása"
                                  : "Kezdeményezésdobás után használható"}
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "zealot-rage-of-the-gods" &&
                          character.subclasses?.barbarian === "path-of-the-zealot" &&
                          (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 14 && (
                          <div className="ddb-feature-controls">
                            <small>
                              Dühöngésed aktiválásakor öltheted magadra az isteni harcos alakját. Az alak 1 percig tart, vagy amíg 0 életerőre nem csökkensz; a Dühöngésed korábbi vége önmagában nem szünteti meg.
                              Repülési sebességed megegyezik a sebességeddel, és lebeghetsz; ellenállsz a nekrotikus, pszichikus és sugárzó sebzésnek.
                            </small>
                            {!character.barbarianRageActive && !character.barbarianZealotRageOfTheGodsUsedSinceLongRest && (
                              <label className="ddb-inline-edit">
                                <input
                                  type="checkbox"
                                  checked={character.barbarianZealotRageOfTheGodsOnNextRage === true}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    barbarianZealotRageOfTheGodsOnNextRage: event.target.checked,
                                  }))}
                                />
                                Isteni harcos alak felvétele a következő Dühöngés aktiválásakor
                              </label>
                            )}
                            {character.barbarianZealotRageOfTheGodsActive && (
                              <strong>Isteni harcos alak aktív · még {Math.max(0, 10 - (character.barbarianZealotRageOfTheGodsRoundsElapsed ?? 0))} saját kör</strong>
                            )}
                            <div className="ddb-feature-button-row">
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={!character.barbarianZealotRageOfTheGodsActive}
                                onClick={() => {
                                  setCharacter((current) => ({ ...current, barbarianZealotRageOfTheGodsActive: false, barbarianZealotRageOfTheGodsRoundsElapsed: 0 }));
                                  setSpellCastNotice("Az isteni harcos alak véget ért.");
                                }}
                              >
                                Isteni alak befejezése
                              </button>
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={!character.barbarianZealotRageOfTheGodsActive || character.barbarianZealotRescueReactionUsedThisRound === true || character.turnActionUsage?.reaction === true || !derived.resources.some((item) => item.id === "barbarian.rage" && item.current > 0)}
                                onClick={() => {
                                  const rageResource = derived.resources.find((item) => item.id === "barbarian.rage");
                                  if (!character.barbarianZealotRageOfTheGodsActive || character.barbarianZealotRescueReactionUsedThisRound || character.turnActionUsage?.reaction === true || !rageResource || rageResource.current <= 0) return;
                                  setLastResourceUse({ id: rageResource.id, name: rageResource.name, max: rageResource.max });
                                  setCharacter((current) => {
                                    const featureUses = current.resources?.featureUses ?? {};
                                    const currentUses = featureUses[rageResource.id] ?? rageResource.max;
                                    if (
                                      current.barbarianZealotRageOfTheGodsActive !== true ||
                                      current.barbarianZealotRescueReactionUsedThisRound === true ||
                                      current.turnActionUsage?.reaction === true ||
                                      currentUses <= 0
                                    ) return current;
                                    return {
                                      ...current,
                                      resources: {
                                        ...current.resources,
                                        featureUses: { ...featureUses, [rageResource.id]: currentUses - 1 },
                                      },
                                      barbarianZealotRescueReactionUsedThisRound: true,
                                      turnActionUsage: {
                                        ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }),
                                        reaction: true,
                                      },
                                    };
                                  });
                                  setSpellCastNotice("Az istenek dühe reakcióját használtad. Csak akkor alkalmazd, amikor egy 30 lábon belüli lény 0 ÉP-re csökkenne; állítsd az ÉP-jét a Barbár-szinteddel megegyező értékre.");
                                }}
                              >
                                {character.barbarianZealotRescueReactionUsedThisRound ? "Reakció · már felhasználva ebben a körben" : "Reakció · lény megmentése"}
                              </button>
                            </div>
                            <small>
                              {character.barbarianZealotRageOfTheGodsActive
                                ? "Isteni harcos alak aktív. A megmentés reakciót és egy Dühöngés-használatot fogyaszt; a célpont HP-ját kézzel állítsd a Barbár-szintedre."
                                : character.barbarianZealotRageOfTheGodsUsedSinceLongRest                                  ? "Az isteni harcos alakot már használtad; hosszú pihenő után válik újra elérhetővé."
                                  : "A képességet a Dühöngés aktiválásakor választhatod, és hosszú pihenőnként egyszer használhatod."}
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "zealot-zealous-presence" &&
                          character.subclasses?.barbarian === "path-of-the-zealot" &&
                          (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 10 && (
                          <div className="ddb-feature-controls">
                            <small>
                              Bónuszakcióként legfeljebb 10 másik, általad választott, 60 lábon belüli lény előnyt kap a támadódobásaira és mentődobásaira a következő köröd kezdetéig.
                              A célpontokat és a hatás időtartamát a játékban kövesd.
                            </small>
                            <div className="ddb-feature-button-row">
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={character.barbarianZealotZealousPresenceUsedSinceLongRest === true || character.turnActionUsage?.bonusAction === true}
                                onClick={() => {
                                  if (character.barbarianZealotZealousPresenceUsedSinceLongRest || character.turnActionUsage?.bonusAction === true) return;
                                  setCharacter((current) => ({
                                    ...current,
                                    barbarianZealotZealousPresenceUsedSinceLongRest: true,
                                    turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                  }));
                                  setSpellCastNotice("A Buzgó jelenlét használatban. Legfeljebb 10 másik, általad választott, 60 lábon belüli lény előnyt kap a támadódobásaira és mentődobásaira a következő köröd kezdetéig.");
                                }}
                              >
                                Buzgó jelenlét használata
                              </button>
                              <button
                                type="button"
                                className="ddb-secondary-button"
                                disabled={!character.barbarianZealotZealousPresenceUsedSinceLongRest || !derived.resources.some((item) => item.id === "barbarian.rage" && item.current > 0)}
                                onClick={() => {
                                  const rageResource = derived.resources.find((item) => item.id === "barbarian.rage");
                                  if (!rageResource || rageResource.current <= 0 || !character.barbarianZealotZealousPresenceUsedSinceLongRest) return;
                                  setCharacter((current) => {
                                    if (current.barbarianZealotZealousPresenceUsedSinceLongRest !== true) return current;
                                    const featureUses = current.resources?.featureUses ?? {};
                                    const currentUses = featureUses[rageResource.id] ?? rageResource.max;
                                    if (currentUses <= 0) return current;
                                    return {
                                      ...current,
                                      resources: {
                                        ...current.resources,
                                        featureUses: { ...featureUses, [rageResource.id]: currentUses - 1 },
                                      },
                                      barbarianZealotZealousPresenceUsedSinceLongRest: false,
                                    };
                                  });
                                  setSpellCastNotice("Elköltöttél egy Dühöngés-használatot, így visszaállítottad a Buzgó jelenlétet. Ezt akció nélkül teheted meg.");
                                }}
                              >
                                Dühöngés elköltése · visszaállítás
                              </button>
                            </div>
                            <small>
                              {character.barbarianZealotZealousPresenceUsedSinceLongRest
                                ? "Felhasználva. Hosszú pihenővel vagy egy Dühöngés-használat elköltésével állítható vissza."
                                : "Elérhető · hosszú pihenőig egyszer használható."}
                            </small>
                          </div>
                        )}
                        {entry.feature.id === "zealot-fanatical-focus" &&
                          character.subclasses?.barbarian === "path-of-the-zealot" &&
                          character.barbarianRageActive &&
                          (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 6 && (
                          <div className="ddb-feature-controls">
                            <small>
                              Sikertelen mentődobás után válaszd ki a mentés típusát. Újradobod a mentőt, és hozzáadod a Dühsebzés bónuszodat.
                              Az új eredményt kell használnod. Dühöngésenként egyszer használható.
                            </small>
                            <div className="ddb-feature-button-row">
                              {([
                                ["str", "Erő"], ["dex", "Ügyesség"], ["con", "Állóképesség"],
                                ["int", "Intelligencia"], ["wis", "Bölcsesség"], ["cha", "Karizma"],
                              ] as const).map(([ability, label]) => {
                                const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                                const rageDamageBonus = barbarianLevel >= 16 ? 4 : barbarianLevel >= 9 ? 3 : 2;
                                return (
                                  <button
                                    key={ability}
                                    type="button"
                                    className="ddb-secondary-button"
                                    disabled={!rollReady || character.barbarianZealotFanaticalFocusUsedThisRage === true}
                                    onClick={async () => {
                                      const reservationKey = "barbarian.zealot.fanatical-focus";
                                      if (
                                        !character.barbarianRageActive ||
                                        character.barbarianZealotFanaticalFocusUsedThisRage ||
                                        !reserveResource(reservationKey)
                                      ) return;
                                      try {
                                        const result = await performRoll(
                                          `1d20${signed(derived.savingThrows[ability].bonus + rageDamageBonus)}`,
                                          `Fanatikus összpontosítás · ${label} mentődobás`,
                                          "save",
                                          false,
                                          `save.${ability}`,
                                        );
                                        if (!result) return;
                                        setCharacter((current) => {
                                          if (!current.barbarianRageActive || current.barbarianZealotFanaticalFocusUsedThisRage) return current;
                                          return { ...current, barbarianZealotFanaticalFocusUsedThisRage: true };
                                        });
                                        setSpellCastNotice("A Fanatikus összpontosítást felhasználtad erre a Dühöngésre. Az új mentődobás eredményét kell használnod.");
                                      } finally {
                                        releaseResource(reservationKey);
                                      }
                                    }}
                                  >
                                    {label} mentő
                                  </button>
                                );
                              })}
                            </div>
                            {character.barbarianZealotFanaticalFocusUsedThisRage && <small>Felhasználva erre a Dühöngésre.</small>}
                          </div>
                        )}
                        {entry.feature.id === "relentless-rage" && character.barbarianRageActive && character.hp.current <= 0 && (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 11 && (
                          <div className="ddb-feature-controls">
                            <small>Könyörtelen düh mentődobás · jelenlegi DC: {character.barbarianRelentlessRageDc ?? 10}. Csak akkor használd, ha a 0 ÉP-re csökkenés nem ölt meg azonnal.</small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              onClick={async () => {
                                const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                                const dc = character.barbarianRelentlessRageDc ?? 10;
                                const result = await performRoll(`1d20${signed(derived.savingThrows.con.bonus)}`, "Könyörtelen düh · Állóképesség mentődobás", "save", false, "save.con");
                                if (!result) return;
                                if (result.total >= dc) {
                                  setCharacter((current) => ({ ...current, hp: { ...current.hp, current: barbarianLevel * 2 }, resources: { ...current.resources, deathSaves: { successes: 0, failures: 0 } }, barbarianRelentlessRageDc: dc + 5 }));
                                  setSpellCastNotice(`Sikeres Könyörtelen düh! Életerőd ${barbarianLevel * 2} pontra emelkedik. A következő mentődobás DC-je ${dc + 5}.`);
                                } else {
                                  setCharacter((current) => ({ ...current, barbarianRelentlessRageDc: dc + 5 }));
                                  setSpellCastNotice(`Sikertelen mentődobás. A következő Könyörtelen düh DC-je ${dc + 5}.`);
                                }
                              }}
                            >
                              Állóképesség mentődobás dobása
                            </button>
                            <small>Siker esetén a barbár szinted kétszeresére áll az ÉP-d. Sikertelenség esetén a következő DC +5. Rövid vagy hosszú pihenő visszaállítja DC 10-re.</small>
                          </div>
                        )}
                        {entry.feature.id === "rage" && character.barbarianRageActive && barbarianClassLevel < 15 && character.barbarianRageExtensionDue === true && (
                          <div className="ddb-feature-controls">
                            <small>
                              A Dühöngés a következő köröd végéig tart. Meghosszabbíthatod, ha támadódobást végzel egy ellenség ellen,
                              mentődobásra kényszerítesz egy ellenséget, vagy bónuszakciót költesz erre.
                              A támadódobás automatikusan jelöli a hosszabbítást; a Félelmetes jelenlét is számít.
                              Más, mentődobásra kényszerítő képességnél használd az alábbi jelölőt.
                            </small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={character.barbarianRageExtendedThisTurn === true}
                              onClick={() => setCharacter((current) => {
                                if (current.barbarianRageExtendedThisTurn === true) return current;
                                return { ...current, barbarianRageExtendedThisTurn: true };
                              })}
                            >
                              Ellenség mentődobásra kényszerítése · hosszabbítás jelölése
                            </button>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={character.barbarianRageExtendedThisTurn === true || character.turnActionUsage?.bonusAction === true}
                              onClick={() => setCharacter((current) => {
                                if (current.barbarianRageExtendedThisTurn === true || current.turnActionUsage?.bonusAction === true) return current;
                                return {
                                  ...current,
                                  barbarianRageExtendedThisTurn: true,
                                  turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                };
                              })}
                            >
                              {character.barbarianRageExtendedThisTurn === true
                                ? "Dühöngés meghosszabbítva erre a körre"
                                : "Dühöngés meghosszabbítása · bónuszakció"}
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "instinctive-pounce" && character.barbarianRageActive && character.barbarianInstinctivePounceAvailable === true && (
                          <div className="ddb-feature-controls">
                            <small>A Dühöngés aktiválásakor a bónuszakció részeként legfeljebb {derived.speed / 2} lábat mozoghatsz. Ez a mozgás a jelenlegi sebességed felével egyenlő.</small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              onClick={() => setCharacter((current) => ({ ...current, barbarianInstinctivePounceAvailable: false }))}
                            >
                              Ösztönös rávetődés · mozgás felhasználása
                            </button>
                            <small>A tényleges mozgást és a token elhelyezését az Owlbear térképen te intézed.</small>
                          </div>
                        )}
                        {entry.feature.id === "action-surge" && (
                          <div className="ddb-feature-controls">
                            <small>A saját körödben egy további akciót kapsz, de ez nem lehet Mágikus cselekvés. A 17. szinttől két használatod van pihenőnként, de körönként továbbra is csak egyszer aktiválhatod.</small>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={!resource || resource.current <= 0 || character.fighterActionSurgeUsedThisTurn === true || hasIncapacitatingCondition(character.conditions) || !rollReady}
                              onClick={() => {
                                if (!resource || resource.current <= 0 || character.fighterActionSurgeUsedThisTurn === true || hasIncapacitatingCondition(character.conditions) || !reserveResource(resource.id)) return;
                                try {
                                  spendFeatureResource(resource);
                                  setCharacter((current) => ({ ...current, fighterActionSurgeUsedThisTurn: true }));
                                  setSpellCastNotice("Akcióhullám aktiválva: ebben a körben egy további akciód van. Mágikus cselekvésre nem használható.");
                                } finally {
                                  releaseResource(resource.id);
                                }
                              }}
                            >
                              Akcióhullám használata
                            </button>
                            {character.fighterActionSurgeUsedThisTurn === true && <small>Ebben a körben már felhasználtad.</small>}
                          </div>
                        )}
                        {entry.feature.id === "indomitable" && (
                          <div className="ddb-feature-controls">
                            <small>Sikertelen mentődobás után újradobhatod a kockát, és hozzáadhatod a Harcos-szintedet. Az új eredményt kell használnod. A használat a dobás után akkor is elfogy, ha az új eredmény sem sikerül.</small>
                            <label className="ddb-inline-edit">
                              A mentődobás célszáma
                              <input
                                type="number"
                                min="1"
                                max="100"
                                value={fighterIndomitableDc}
                                onChange={(event) => setFighterIndomitableDc(event.target.value)}
                              />
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={
                                !derived.resources.some((item) => item.id === "fighter.indomitable" && item.current > 0) ||
                                rollLog[0]?.kind !== "save" ||
                                !rollLog[0]?.target?.startsWith("save.") ||
                                !Number.isFinite(Number(fighterIndomitableDc)) ||
                                Number(fighterIndomitableDc) < 1 ||
                                Number(fighterIndomitableDc) > 100 ||
                                Number(fighterIndomitableDc) <= (rollLog[0]?.total ?? 0) ||
                                rollLog[0]?.natural === undefined ||
                                !rollReady
                              }
                              onClick={async () => {
                                const priorSave = rollLog[0];
                                const dc = Number(fighterIndomitableDc);
                                const resource = derived.resources.find((item) => item.id === "fighter.indomitable");
                                const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
                                if (
                                  !priorSave ||
                                  priorSave.kind !== "save" ||
                                  !priorSave.target?.startsWith("save.") ||
                                  priorSave.natural === undefined ||
                                  priorSave.total >= dc ||
                                  !resource ||
                                  resource.current <= 0 ||
                                  fighterLevel < 9 ||
                                  !reserveResource(resource.id)
                                ) return;
                                try {
                                  const reroll = await performRoll(
                                    `1d20${signed(priorSave.modifier + fighterLevel)}`,
                                    `Hajthatatlan · ${priorSave.label}`,
                                    "save",
                                    false,
                                    priorSave.target,
                                    priorSave.mode,
                                  );
                                  if (!reroll) return;
                                  spendFeatureResource(resource);
                                  const succeeded = reroll.total >= dc;
                                  setSpellCastNotice(
                                    succeeded
                                      ? `A Hajthatatlan sikeres mentődobást eredményezett: ${reroll.total} (DC ${dc}). A használat elköltve.`
                                      : `A Hajthatatlan új dobása is sikertelen: ${reroll.total} (DC ${dc}). A használat elköltve.`,
                                  );
                                } finally {
                                  releaseResource(resource.id);
                                }
                              }}
                            >
                              Hajthatatlan használata
                            </button>
                          </div>
                        )}
                        {entry.feature.id === "tactical-mind" && (
                          <div className="ddb-feature-controls">
                            <small>Sikertelen képességpróba után dobhatsz 1d10-et, és hozzáadhatod az eredeti próbához. Ha így sikerül, elköltöd az Új lendület egyik használatát; ha továbbra is sikertelen, a használat megmarad.</small>
                            <label className="ddb-inline-edit">
                              A próba célszáma
                              <input
                                type="number"
                                min="1"
                                max="100"
                                value={fighterTacticalMindDc}
                                onChange={(event) => setFighterTacticalMindDc(event.target.value)}
                              />
                            </label>
                            <button
                              type="button"
                              className="ddb-secondary-button"
                              disabled={
                                !derived.resources.some((item) => item.id === "fighter.second-wind" && item.current > 0) ||
                                !(rollLog[0]?.kind === "skill" || (rollLog[0]?.kind === "check" && rollLog[0]?.natural !== undefined)) ||
                                rollLog[0]?.label.toLowerCase().includes("taktikus elme") === true ||
                                !Number.isFinite(Number(fighterTacticalMindDc)) ||
                                Number(fighterTacticalMindDc) < 1 ||
                                Number(fighterTacticalMindDc) > 100 ||
                                Number(fighterTacticalMindDc) <= (rollLog[0]?.total ?? 0) ||
                                !rollReady
                              }
                              onClick={async () => {
                                const priorCheck = rollLog[0];
                                const dc = Number(fighterTacticalMindDc);
                                const secondWind = derived.resources.find((item) => item.id === "fighter.second-wind");
                                if (
                                  !priorCheck ||
                                  !(priorCheck.kind === "skill" || (priorCheck.kind === "check" && priorCheck.natural !== undefined)) ||
                                  priorCheck.total >= dc ||
                                  !secondWind ||
                                  secondWind.current <= 0 ||
                                  !reserveResource(secondWind.id)
                                ) return;
                                try {
                                  const bonusRoll = await performRoll("1d10", "Taktikus elme · d10 bónusz", "check", false, "check", "normal");
                                  if (!bonusRoll) return;
                                  const newTotal = priorCheck.total + bonusRoll.total;
                                  if (newTotal >= dc) {
                                    spendFeatureResource(secondWind);
                                    setSpellCastNotice(`A Taktikus elme sikeressé tette a próbát: ${priorCheck.total} + ${bonusRoll.total} = ${newTotal} (DC ${dc}). Az Új lendület használat elköltve.`);
                                  } else {
                                    setSpellCastNotice(`A Taktikus elme után is sikertelen: ${priorCheck.total} + ${bonusRoll.total} = ${newTotal} (DC ${dc}). Az Új lendület használat megmaradt.`);
                                  }
                                } finally {
                                  releaseResource(secondWind.id);
                                }
                              }}
                            >
                              Taktikus elme használata
                            </button>
                          </div>
                        )}
                        {entry.ownerId==="paladin" && entry.feature.id==="fighting-style" && <div className="ddb-feature-controls">
                          <label>Paladin harci stílusa
                            <select value={character.paladinStyle??""} onChange={event=>{
                              const value=event.currentTarget.value;
                              setCharacter(prev=>({...prev,paladinStyle:value||undefined}));
                            }}>
                              <option value="">Válassz harci stílust</option>
                              <option value="blessed-warrior">Áldott harcos</option>
                              {FEATS.filter(f=>f.category==="fighting-style").map(f=><option key={f.id} value={f.id}
                                disabled={character.fighterFightingStyleFeatIds?.includes(f.id)||character.featIds?.includes(f.id)}>{f.name}</option>)}
                            </select>
                          </label>
                          {character.paladinStyle==="blessed-warrior"?<>
                            <small>Karizma · Mentő DC {8+derived.proficiencyBonus+derived.abilities.cha.modifier} · Paladinszintenként egy csere</small>
                            {[0,1].map(n=><label key={n}>Papi varázstrükk {n+1}
                              <select value={character.blessedCantrips?.[n]??""}
                                disabled={!!character.blessedCantrips?.[n] && paladinLevel<=(character.blessedChoiceLevel??paladinLevel)}
                                onChange={e=>{
                                  const spell=contentSpells.find(sp=>sp.id===e.currentTarget.value);
                                  if(spell)setCharacter(prev=>chooseBlessedCantrip(prev,n,spell));
                                }}>
                                <option value="" disabled>Válassz varázstrükköt</option>
                                {contentSpells.filter(isClericCantrip).map(sp=><option key={sp.id} value={sp.id}
                                  disabled={character.blessedCantrips?.[1-n]===sp.id}>{spellDisplayName(sp)}</option>)}
                              </select>
                            </label>)}
                          </>:<small>{FEATS.find(f=>f.id===character.paladinStyle)?.features[0]?.description}</small>}
                        </div>}
                        {entry.ownerId==="fighter" && entry.feature.id === "fighting-style" && (
                          <div className="ddb-feature-controls">
                            <label className="ddb-inline-edit">
                              Választott Harcstílus főadottság
                              <select
                                value={character.fighterFightingStyleFeatIds?.[0] ?? ""}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  fighterFightingStyleFeatIds: event.target.value
                                    ? [event.target.value, ...(current.fighterFightingStyleFeatIds?.[1] && current.fighterFightingStyleFeatIds[1] !== event.target.value ? [current.fighterFightingStyleFeatIds[1]] : [])]
                                    : (current.fighterFightingStyleFeatIds?.[1] ? [current.fighterFightingStyleFeatIds[1]] : []),
                                }))}
                              >
                                <option value="">Válassz harcstílust…</option>
                                {FEATS.filter((feat) => feat.category === "fighting-style").map((feat) => (
                                  <option key={feat.id} value={feat.id} disabled={feat.id===character.paladinStyle || feat.id === character.fighterFightingStyleFeatIds?.[1]}>{feat.name}</option>
                                ))}
                              </select>
                            </label>
                            {character.fighterFightingStyleFeatIds?.[0] && (
                              <small>{FEATS.find((feat) => feat.id === character.fighterFightingStyleFeatIds?.[0])?.features[0]?.description}</small>
                            )}
                            <small>A Harcos szintlépésekor lecserélheted ezt a választást egy másik Harcstílus főadottságra.</small>
                          </div>
                        )}
                        {entry.feature.id === "additional-fighting-style" && (
                          <div className="ddb-feature-controls">
                            <label className="ddb-inline-edit">
                              Második választott Harcstílus főadottság
                              <select
                                value={character.fighterFightingStyleFeatIds?.[1] ?? ""}
                                disabled={!character.fighterFightingStyleFeatIds?.[0]}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  fighterFightingStyleFeatIds: current.fighterFightingStyleFeatIds?.[0]
                                    ? [current.fighterFightingStyleFeatIds[0], ...(event.target.value ? [event.target.value] : [])]
                                    : current.fighterFightingStyleFeatIds ?? [],
                                }))}
                              >
                                <option value="">Válassz második harcstílust…</option>
                                {FEATS.filter((feat) => feat.category === "fighting-style" && feat.id!==character.paladinStyle && feat.id !== character.fighterFightingStyleFeatIds?.[0]).map((feat) => (
                                  <option key={feat.id} value={feat.id}>{feat.name}</option>
                                ))}
                              </select>
                            </label>
                            {character.fighterFightingStyleFeatIds?.[1] && (
                              <small>{FEATS.find((feat) => feat.id === character.fighterFightingStyleFeatIds?.[1])?.features[0]?.description}</small>
                            )}
                            <small>A Bajnok 7. szintű További harcstílus képességével egy második, különböző Harcstílus főadottságot választhatsz.</small>
                          </div>
                        )}
                        {entry.feature.id === "primal-knowledge" && (
                          <label className="ddb-inline-edit">
                            Extra jártasság
                            <select
                              aria-label="Ősi tudás extra jártasság"
                              value={character.barbarianPrimalKnowledgeSkill ?? ""}
                              onChange={(event) => setCharacter((current) => ({ ...current, barbarianPrimalKnowledgeSkill: event.target.value || undefined }))}
                            >
                              <option value="">Válassz jártasságot…</option>
                              {SKILLS.filter((skill) => ["animal-handling", "athletics", "intimidation", "nature", "perception", "survival"].includes(skill.id) && ((derived.skills[skill.id]?.proficiency ?? 0) === 0 || character.barbarianPrimalKnowledgeSkill === skill.id)).map((skill) => (
                                <option key={skill.id} value={skill.id}>{skill.name}</option>
                              ))}
                            </select>
                          </label>
                        )}
                        {entry.feature.id === "divine-intervention" &&
                          (character.divineInterventionCooldown ?? 0) > 0 && (
                            <small>Hátralévő hosszú pihenők: {character.divineInterventionCooldown}</small>
                          )}
                      </div>
                      {!["celestial-light","celestial-vengeance"].includes(entry.feature.id) && entry.ownerId !== "paladin" && entry.ownerId !== "psi-warrior" && (entry.feature.activation !== "passive" || entry.feature.id === "guided-strike" || entry.feature.id === "war-gods-blessing" || entry.feature.id === "reckless-attack") && entry.feature.id !== "wild-companion" && entry.feature.id !== "lands-aid" && entry.feature.id !== "moonlight-step" && entry.feature.id !== "natures-sanctuary" && entry.feature.id !== "wrath-of-the-sea" && entry.feature.id !== "starry-form" && entry.feature.id !== "cosmic-omen" && (
                        <button
                          type="button"
                          disabled={
                            ((rollCount > 0 || entry.feature.id === "channel-divinity") && !rollReady) ||
                            (entry.feature.id === "rage" && !character.barbarianRageActive && character.wearingHeavyArmor === true) ||
                            (entry.feature.id === "second-wind" && character.turnActionUsage?.bonusAction === true) ||
                            (entry.feature.id === "action-surge" && character.fighterActionSurgeUsedThisTurn === true) ||
                            (entry.feature.id === "rage" && !character.barbarianRageActive && character.turnActionUsage?.bonusAction === true) ||
                            (entry.feature.id === "reckless-attack" && !canChooseRecklessAttack(character.barbarianFirstAttackRollMadeThisTurn === true)) ||
                            (entry.feature.id === "berserker-intimidating-presence" && character.turnActionUsage?.bonusAction === true) ||
                            (entry.feature.id === "unbreakable-majesty" && !character.unbreakableMajestyActive && (character.turnActionUsage?.bonusAction === true || hasIncapacitatingCondition(character.conditions) || !rollReady)) ||
                            (entry.feature.id === "rage" && !character.barbarianRageActive && hasIncapacitatingCondition(character.conditions)) ||
                            (entry.feature.id === "rage" && !character.barbarianRageActive && character.subclasses?.barbarian === "path-of-the-wild-heart" && !character.barbarianWildHeartRageChoice) ||
                            (entry.feature.id === "rage" && !character.barbarianRageActive && character.subclasses?.barbarian === "path-of-the-wild-heart" && (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 14 && !character.barbarianWildHeartPowerChoice) ||
                            (resource !== undefined &&
                              ((resource.current <= 0 &&
                                !(entry.feature.id === "divine-intervention" &&
                                  (character.divineInterventionCooldown ?? 0) > 0) &&
                                !(entry.feature.id === "corona-of-light" && coronaOfLightActive) &&
                                !(entry.feature.id === "rage" && character.barbarianRageActive) &&
                                !(entry.feature.id === "unbreakable-majesty" && character.unbreakableMajestyActive)) ||
                                reservedResources.current.has(resource.id))) ||
                            (entry.feature.id === "invoke-duplicity" && !character.invokeDuplicityActive &&
                              (!channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id))) ||
                            (entry.feature.id === "radiance-of-the-dawn" &&
                              (!channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id))) ||
                            (entry.feature.id === "guided-strike" &&
                              (!channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id) || rollLog[0]?.kind !== "attack")) ||
                            (entry.feature.id === "war-gods-blessing" &&
                              (!channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id))) ||
                            (entry.feature.id === "corona-of-light" && !coronaOfLightActive &&
                              (resource === undefined || resource.current <= 0 || reservedResources.current.has(resource.id)))
                          }
                          onClick={() => {
                            if (entry.feature.id === "reckless-attack") {
                              setCharacter((current) => {
                                if (!canChooseRecklessAttack(current.barbarianFirstAttackRollMadeThisTurn === true)) return current;
                                return { ...current, barbarianRecklessAttackActive: !current.barbarianRecklessAttackActive };
                              });
                            } else if (entry.feature.id === "rage") {
                              if (!character.barbarianRageActive && hasIncapacitatingCondition(character.conditions)) return;
                              if (character.barbarianRageActive) {
                                setCharacter((current) => ({ ...current, barbarianRageActive: false, barbarianRageExtensionDue: false, barbarianRageExtendedThisTurn: false, barbarianWorldTreeFreeTeleportAvailable: false, barbarianWorldTreeTeleportUsedThisTurn: false, barbarianWorldTreeTravel150UsedThisRage: false, barbarianWildHeartWolfTargetNearby: false, barbarianWildHeartEagleBonusActionUsedThisTurn: false, barbarianWildHeartLionAuraApplied: false, barbarianWildHeartRamTargetEligible: false, barbarianWildHeartRamProneApplied: false, barbarianWorldTreeLifeGivingForceUsedThisTurn: false, barbarianInstinctivePounceAvailable: false, barbarianZealotFanaticalFocusUsedThisRage: false, barbarianWorldTreeVitalitySurgeAvailable: false }));
                              } else if (resource && resource.current > 0) {
                                setLastResourceUse({ id: resource.id, name: resource.name, max: resource.max });
                                setCharacter((current) => {
                                  const featureUses = current.resources?.featureUses ?? {};
                                  const currentRageUses = featureUses[resource.id] ?? resource.max;
                                  const currentBarbarianLevel = current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                                  if (
                                    current.barbarianRageActive === true ||
                                    currentRageUses <= 0 ||
                                    current.wearingHeavyArmor === true ||
                                    hasIncapacitatingCondition(current.conditions) ||
                                    current.turnActionUsage?.bonusAction === true
                                  ) return current;
                                  return {
                                    ...current,
                                    resources: {
                                      ...current.resources,
                                      featureUses: { ...featureUses, [resource.id]: currentRageUses - 1 },
                                    },
                                    barbarianRageActive: true,
                                    barbarianRageExtensionDue: false,
                                    barbarianRageExtendedThisTurn: false,
                                    barbarianWorldTreeFreeTeleportAvailable: current.subclasses?.barbarian === "path-of-the-world-tree" && currentBarbarianLevel >= 14,
                                    barbarianWorldTreeTeleportUsedThisTurn: false,
                                    turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                    barbarianWildHeartEagleBonusActionUsedThisTurn: current.subclasses?.barbarian === "path-of-the-wild-heart" && current.barbarianWildHeartRageChoice === "eagle",
                                    // The divine warrior form outlasts Rage itself, so a later Rage must not end or restart its timer.
                                    barbarianZealotRageOfTheGodsActive: current.barbarianZealotRageOfTheGodsActive === true || (current.subclasses?.barbarian === "path-of-the-zealot" && currentBarbarianLevel >= 14 && current.barbarianZealotRageOfTheGodsOnNextRage === true && current.barbarianZealotRageOfTheGodsUsedSinceLongRest !== true),
                                    barbarianZealotRageOfTheGodsRoundsElapsed: current.barbarianZealotRageOfTheGodsActive === true ? (current.barbarianZealotRageOfTheGodsRoundsElapsed ?? 0) : 0,
                                    barbarianZealotRageOfTheGodsUsedSinceLongRest: current.subclasses?.barbarian === "path-of-the-zealot" && currentBarbarianLevel >= 14 && current.barbarianZealotRageOfTheGodsOnNextRage === true && current.barbarianZealotRageOfTheGodsUsedSinceLongRest !== true ? true : current.barbarianZealotRageOfTheGodsUsedSinceLongRest,
                                    barbarianZealotRageOfTheGodsOnNextRage: false,
                                    // Entering Rage immediately ends any active Concentration.
                                    concentrationSpell: undefined,
                                    conditions: current.subclasses?.barbarian === "path-of-the-berserker" && currentBarbarianLevel >= 6 ? current.conditions.filter((condition) => condition !== "charmed" && condition !== "frightened") : current.conditions,
                                    barbarianZealotFanaticalFocusUsedThisRage: false,
                                    barbarianInstinctivePounceAvailable: currentBarbarianLevel >= 7,
                                    barbarianWildHeartWolfTargetNearby: false,
                                    barbarianWildHeartLionAuraApplied: false,
                                    barbarianWildHeartRamTargetEligible: false,
                                    barbarianWildHeartRamProneApplied: false,
                                    barbarianWorldTreeLifeGivingForceUsedThisTurn: false,
                                    barbarianWorldTreeTravel150UsedThisRage: false,
                                    hp: current.hp,
                                    barbarianWorldTreeVitalitySurgeAvailable:
                                      current.subclasses?.barbarian === "path-of-the-world-tree" &&
                                      currentBarbarianLevel >= 3,
                                  };
                                });
                              }
                            } else if (entry.feature.id === "invoke-duplicity") {
                              if (character.invokeDuplicityActive) {
                                setCharacter((current) => ({ ...current, invokeDuplicityActive: false, invokeDuplicityLocation: "" }));
                                setInvokeDuplicityMessage("Az illúzió megszűnt.");
                              } else {
                                setInvokeDuplicityLocationDraft("");
                                setInvokeDuplicityOpen((open) => !open);
                              }
                            } else if (entry.feature.id === "guided-strike") {
                              setGuidedStrikeOpen((open) => !open);
                            } else if (entry.feature.id === "war-gods-blessing") {
                              setWarGodsBlessingOpen((open) => !open);
                            } else if (entry.feature.id === "blessing-of-the-trickster") {
                              setTricksterBlessingOpen((open) => !open);
                            } else if (entry.feature.id === "channel-divinity") {
                              setDivineSparkOpen((open) => !open);
                            } else if (entry.feature.id === "radiance-of-the-dawn") {
                              setRadianceOfDawnOpen((open) => !open);
                            } else if (entry.feature.id === "warding-flare" && (character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0) >= 6) {
                              setWardingFlareOpen((open) => !open);
                            } else if (entry.feature.id === "corona-of-light") {
                              activateCoronaOfLight();
                            } else if (entry.feature.id === "divine-intervention") {
                              setDivineInterventionOpen((open) => !open);
                            } else if (entry.feature.id === "unbreakable-majesty") {
                              activateUnbreakableMajesty();
                            } else if (entry.feature.id === "berserker-intimidating-presence") {
                              if (character.turnActionUsage?.bonusAction === true) return;
                              setCharacter((current) => ({
                                ...current,
                                turnActionUsage: { ...(current.turnActionUsage ?? { action: false, bonusAction: false, reaction: false }), bonusAction: true },
                                ...(current.barbarianRageActive === true &&
                                  (current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) < 15 &&
                                  current.barbarianRageExtensionDue === true
                                  ? { barbarianRageExtendedThisTurn: true }
                                  : {}),
                              }));
                              void activateFeature(entry);
                              setSpellCastNotice("Félelmetes jelenlét aktiválva: az általad választott lények 30 lábon belül Bölcsesség-mentőt dobnak DC " + (8 + derived.abilities.str.modifier + derived.proficiencyBonus) + " ellen. Sikertelenség esetén 1 percig Rémültek; a mentést minden érintett a saját köre végén megismétli. Hosszú pihenőig nem használhatod újra, kivéve ha egy Dühöngés-használatot költesz el a visszaállítására.");
                            } else {
                              void activateFeature(entry);
                            }
                          }}
                        >
                          {entry.feature.id === "reckless-attack"
                            ? (character.barbarianRecklessAttackActive
                              ? "Vakmerő támadás · aktív a kör végéig"
                              : character.barbarianFirstAttackRollMadeThisTurn
                                ? "Vakmerő támadás · már késő ebben a körben"
                                : "Vakmerő támadás aktiválása")
                            : entry.feature.id === "rage"
                            ? (character.barbarianRageActive ? "Dühöngés befejezése" : "Dühöngés aktiválása")
                            : entry.feature.id === "invoke-duplicity"
                            ? (character.invokeDuplicityActive ? "Illúzió megszüntetése" : "Illúzió létrehozása")
                            : entry.feature.id === "guided-strike"
                            ? "Elhibázott támadás módosítása"
                            : entry.feature.id === "war-gods-blessing"
                            ? "Varázslat kiválasztása"
                            : entry.feature.id === "blessing-of-the-trickster"
                            ? "Áldás alkalmazása"
                            : entry.feature.id === "channel-divinity"
                            ? "Isteni Energia"
                            : entry.feature.id === "divine-intervention"
                              ? "Varázslat kiválasztása"
                              : entry.feature.id === "corona-of-light"
                                ? (coronaOfLightActive ? "Fénykorona megszüntetése" : "Fénykorona aktiválása")
                                : entry.feature.id === "unbreakable-majesty"
                              ? (character.unbreakableMajestyActive ? "Törhetetlen fenség befejezése" : "Törhetetlen fenség aktiválása")
                              : entry.feature.id === "bardic-inspiration"
                              ? "Felhasználás rögzítése"
                              : entry.feature.id === "warding-flare"
                                ? "Reakció használata"
                                : rollCount
                                ? "Használat / dobás"
                                : "Használat"}
                        </button>
                      )}
                      {entry.feature.id === "unbreakable-majesty" && resource && (character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 14 && (
                        <div className="ddb-feature-controls">
                          <small>{character.unbreakableMajestyActive && !hasIncapacitatingCondition(character.conditions) ? "Aktív · 1 percig vagy Cselekvőképtelenségig. A körönkénti kiváltás " + (character.unbreakableMajestyTriggeredThisTurn ? "már felhasználva." : "még elérhető.") : "A képesség jelenleg nem aktív."}</small>
                          {character.unbreakableMajestyActive && !hasIncapacitatingCondition(character.conditions) && (
                            <>
                              <button type="button" className="ddb-secondary-button" disabled={character.unbreakableMajestyTriggeredThisTurn === true} onClick={markUnbreakableMajestyTrigger}>Első találat jelölése · Karizma mentő</button>
                              <button type="button" className="ddb-secondary-button" onClick={resetUnbreakableMajestyTurn}>Új kör kezdete · kiváltás visszaállítása</button>
                            </>
                          )}
                          {hasIncapacitatingCondition(character.conditions) && <small>A Cselekvőképtelen állapot véget vet a képességnek; kapcsold ki a fenti gombbal.</small>}
                          <small>A támadó Karizma mentőjének DC-je: {spellSaveDC(derived.proficiencyBonus, derived.abilities.cha.modifier)}. A támadó mentődobását a mesélő kezeli.</small>
                        </div>
                      )}
                      {entry.feature.id === "mantle-of-majesty" && resource && (character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 6 && (
                        <div className="ddb-feature-controls">
                          {character.concentrationSpell?.spellId === "mantle-of-majesty" ? (
                            <small>Fenség köpenye aktív · {character.concentrationSpell.remainingSeconds ?? 60} mp · összpontosítás. A Parancs varázslatot a bárdvarázskönyvben bónuszakcióként mondhatod el varázshely nélkül.</small>
                          ) : (
                            <button type="button" className="ddb-secondary-button" disabled={resource.current <= 0 || character.turnActionUsage?.bonusAction === true || !rollReady} onClick={() => { const command = bardSpellList.find((spell) => spell.id === "command"); if (command) void castSpell(command, false, false, undefined, true); }}>Fenség köpenye aktiválása · Parancs</button>
                          )}
                          {resource.current < resource.max && derived.spellSlots.filter((slot) => slot.level >= 5 && slot.current > 0).map((slot) => (
                            <button key={slot.id} type="button" className="ddb-secondary-button" onClick={() => restoreMantleOfMajestyWithSlot(slot)}>
                              {slot.level}. szintű varázshely elköltése · Fenség köpenye visszaállítása
                            </button>
                          ))}
                        </div>
                      )}
                      {entry.feature.id === "bardic-inspiration" &&
                        (character.classLevels.find((item) => item.classId === "bard")?.level ?? 0) >= 5 &&
                        resource && resource.current < resource.max && derived.spellSlots.some((slot) => slot.current > 0) && (
                        <div className="ddb-feature-controls">
                          <small>Az Inspiráció forrása képességgel egy varázslathely elköltésével, akció nélkül visszanyerhetsz egy Bárdi inspirációt.</small>
                          {derived.spellSlots.filter((slot) => slot.current > 0).map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              className="ddb-secondary-button"
                              onClick={() => restoreBardicInspirationWithSlot(slot)}
                            >
                              {slot.casterType === "pact" ? "Paktumhely" : `${slot.level}. szintű varázslathely`} elköltése · 1 inspiráció vissza
                            </button>
                          ))}
                        </div>
                      )}
                      {entry.feature.id === "berserker-intimidating-presence" && resource && resource.current <= 0 && (
                        <button
                          type="button"
                          className="ddb-secondary-button"
                          disabled={!derived.resources.find((item) => item.id === "barbarian.rage") || (derived.resources.find((item) => item.id === "barbarian.rage")?.current ?? 0) <= 0}
                          onClick={() => {
                            const rageResource = derived.resources.find((item) => item.id === "barbarian.rage");
                            if (!rageResource || rageResource.current <= 0) return;
                            setCharacter((current) => {
                              const featureUses = current.resources?.featureUses ?? {};
                              const currentRageUses = featureUses[rageResource.id] ?? rageResource.max;
                              if (currentRageUses <= 0) return current;
                              return {
                                ...current,
                                resources: {
                                  ...current.resources,
                                  featureUses: {
                                    ...featureUses,
                                    [rageResource.id]: currentRageUses - 1,
                                    [resource.id]: resource.max,
                                  },
                                },
                              };
                            });
                            setSpellCastNotice("A Félelmetes jelenlét használata visszaállt egy Dühöngés-használat elköltésével. Ez nem igényelt akciót.");
                          }}
                        >
                          Dühöngés-használat elköltése · Félelmetes jelenlét visszaállítása
                        </button>
                      )}
                      {entry.feature.id === "war-gods-blessing" && warGodsBlessingOpen && (
                        <div className="ddb-inline-editor">
                          <strong>Hadisten áldása</strong>
                          <p>Az Isteni Energia egy használatával varázslathely nélkül elvarázsolhatod a Hit Pajzsát vagy a Szellemfegyvert. A választott varázslat 10 körig (1 percig) tart, nem igényel összpontosítást, és korábban véget ér, ha újra elvarázsolod ugyanazt a varázslatot, Cselekvőképtelenné válsz vagy meghalsz. Cselekvőképtelenség vagy halál esetén zárd le a hatást a lapon. A varázslat saját varázslási ideje érvényes.</p>
                          <label className="ddb-inline-edit">Varázslat<select value={warGodsBlessingSpell} onChange={event => setWarGodsBlessingSpell(event.target.value as "shield-of-faith" | "spiritual-weapon")}><option value="shield-of-faith">Hit Pajzsa</option><option value="spiritual-weapon">Szellemfegyver</option></select></label>
                          {warGodsBlessingSpell === "shield-of-faith" ? <>
                            <label className="ddb-inline-edit">Célpont<select value={warGodsBlessingTargetType} onChange={event => setWarGodsBlessingTargetType(event.target.value as "self" | "ally")}><option value="self">Saját karakterem</option><option value="ally">Szövetséges</option></select></label>
                            {warGodsBlessingTargetType === "ally" && <label className="ddb-inline-edit">Szövetséges neve<input value={warGodsBlessingTargetName} onChange={event => setWarGodsBlessingTargetName(event.target.value)} placeholder="Célpont neve" /></label>}
                            <small>A célpont Páncélosztálya 2-vel nő. Varázslási idő: bónuszakció.</small>
                          </> : <>
                            <label className="ddb-inline-edit">Megjelenés helye<input value={spiritualWeaponLocation} onChange={event => setSpiritualWeaponLocation(event.target.value)} placeholder="Például: az ellenfél mellett" /></label>
                            <small>Varázslási idő: bónuszakció; a varázsláskor azonnal is támadhatsz, későbbi körökben bónuszakcióval mozgathatod és támadhatsz. Támadásbónusz: {signed(derived.proficiencyBonus + derived.abilities.wis.modifier)}; sebzés: 1d8{signed(derived.abilities.wis.modifier)} erő.</small>
                          </>}
                          <div className="ddb-inline-actions"><button type="button" disabled={!channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id)} onClick={() => { if (channelDivinityResource) activateWarGodsBlessing(channelDivinityResource); }}>Elvarázsolás · Isteni Energia elköltése</button><button type="button" className="ddb-secondary-button" onClick={() => setWarGodsBlessingOpen(false)}>Mégse</button></div>
                          {warGodsBlessingMessage && <p role="status">{warGodsBlessingMessage}</p>}
                        </div>
                      )}
                      {entry.feature.id === "war-gods-blessing" && character.warGodsBlessing?.shieldOfFaith && (
                        <div className="ddb-inline-editor" role="status"><strong>Hit Pajzsa – aktív</strong>
                          <p>{character.warGodsBlessing.shieldOfFaith.targetIsSelf ? "Rajtad aktív: +2 Páncélosztály." : "Célpont: " + character.warGodsBlessing.shieldOfFaith.targetName + "; a +2 Páncélosztályet a célpont karakterlapján vezesd."} Hátralévő idő: {character.warGodsBlessing.shieldOfFaith.roundsRemaining} kör.</p>
                          <div className="ddb-inline-actions"><button type="button" onClick={() => endWarGodsBlessingRound("shield-of-faith")}>Kör lezárása (−1)</button><button type="button" className="ddb-secondary-button" onClick={() => endWarGodsBlessing("shield-of-faith")}>Hatás megszüntetése</button></div>
                        </div>
                      )}
                      {entry.feature.id === "war-gods-blessing" && character.warGodsBlessing?.spiritualWeapon && (
                        <div className="ddb-inline-editor" role="status"><strong>Szellemfegyver – aktív</strong>
                          <p>Helye: {character.warGodsBlessing.spiritualWeapon.location}. Hátralévő idő: {character.warGodsBlessing.spiritualWeapon.roundsRemaining} kör. a varázsláskor azonnal támadhat; a későbbi körökben bónuszakcióval 20 lábat mozoghat és újra támadhat. Nem igényel összpontosítást. Cselekvőképtelenség vagy halál esetén szüntesd meg.</p>
                          <label className="ddb-inline-edit">Támadás célpontja<input value={spiritualWeaponTarget} onChange={event => setSpiritualWeaponTarget(event.target.value)} placeholder="Célpont neve" /></label>
                          <small>Támadásbónusz: {signed(derived.proficiencyBonus + derived.abilities.wis.modifier)} · Sebzés: 1d8{signed(derived.abilities.wis.modifier)} erő. A mesélő ellenőrzi a hatótávot és a találatot.</small>
                          <div className="ddb-inline-actions"><button type="button" disabled={!rollReady} onClick={() => void rollSpiritualWeaponAttack()}>Támadódobás</button><button type="button" disabled={!rollReady} onClick={() => void rollSpiritualWeaponDamage()}>Sebzés{spiritualWeaponCritical ? " · kritikus" : ""}</button><button type="button" onClick={() => endWarGodsBlessingRound("spiritual-weapon")}>Kör lezárása (−1)</button><button type="button" className="ddb-secondary-button" onClick={() => endWarGodsBlessing("spiritual-weapon")}>Hatás megszüntetése</button></div>
                        </div>
                      )}
                      {entry.feature.id === "guided-strike" && guidedStrikeOpen && (
                        <div className="ddb-inline-editor">
                          <strong>Irányított csapás</strong>
                          <p>Csak akkor használd, ha a legutóbbi támadódobás a +10 bónusz nélkül elhibázta a célpontot. Egy Isteni energia használatával +10-et adsz a dobáshoz.</p>
                          <label className="ddb-inline-edit">
                            A támadás célpontja
                            <select
                              value={guidedStrikeTargetType}
                              onChange={(event) => setGuidedStrikeTargetType(event.target.value as "self" | "ally")}
                            >
                              <option value="self">Saját karakterem</option>
                              <option value="ally">30 lábon belüli szövetséges</option>
                            </select>
                          </label>
                          {guidedStrikeTargetType === "ally" && (
                            <label className="ddb-inline-edit">
                              Szövetséges neve
                              <input value={guidedStrikeTargetName} onChange={(event) => setGuidedStrikeTargetName(event.target.value)} placeholder="Célpont neve" />
                            </label>
                          )}
                          <div className="ddb-inline-actions">
                            <button
                              type="button"
                              disabled={!channelDivinityResource || channelDivinityResource.current <= 0 || rollLog[0]?.kind !== "attack"}
                              onClick={() => {
                                if (channelDivinityResource) activateGuidedStrike(channelDivinityResource);
                              }}
                            >
                              +10 alkalmazása és Isteni energia elköltése
                            </button>
                            <button type="button" className="ddb-secondary-button" onClick={() => setGuidedStrikeOpen(false)}>Mégse</button>
                          </div>
                          {guidedStrikeMessage && <p role="status">{guidedStrikeMessage}</p>}
                        </div>
                      )}
                      {entry.feature.id === "invoke-duplicity" && invokeDuplicityOpen && !character.invokeDuplicityActive && (
                        <div className="ddb-inline-editor">
                          <strong>Az illúzió helye</strong>
                          <p>Válassz egy általad látott, 30 lábon belüli szabad helyet. A létrehozás bónuszakció és egy Isteni Energia töltetet fogyaszt.</p>
                          <label className="ddb-inline-edit">Hely / tereptárgy
                            <input value={invokeDuplicityLocationDraft} onChange={(event) => setInvokeDuplicityLocationDraft(event.target.value)} placeholder="Például: az északi oszlop mellett" />
                          </label>
                          <div className="ddb-inline-actions">
                            <button type="button" onClick={activateInvokeDuplicity}>Illúzió létrehozása</button>
                            <button type="button" className="ddb-secondary-button" onClick={() => setInvokeDuplicityOpen(false)}>Mégse</button>
                          </div>
                        </div>
                      )}
                      {entry.feature.id === "invoke-duplicity" && character.invokeDuplicityActive && (
                        <div className="ddb-inline-editor">
                          <p role="status">Az illúzió aktív · Helye: {character.invokeDuplicityLocation || "nincs megadva"}</p>
                          <label className="ddb-inline-edit">Új hely
                            <input value={invokeDuplicityLocationDraft} onChange={(event) => setInvokeDuplicityLocationDraft(event.target.value)} placeholder="Az illúzió új helye" />
                          </label>
                          <div className="ddb-inline-actions"><button type="button" onClick={moveInvokeDuplicity}>Illúzió mozgatása (bónuszakció)</button></div>
                          <small>6. szinttől az illúzió létrehozásakor vagy mozgatásakor helyet cserélhetsz vele. 17. szinttől az illúzió megszűnésekor egy közeli választott lény a pap szintjével megegyező ÉP-t gyógyul.</small>
                        </div>
                      )}
                      {entry.feature.id === "invoke-duplicity" && invokeDuplicityMessage && <p role="status">{invokeDuplicityMessage}</p>}
                      {entry.feature.id === "blessing-of-the-trickster" && tricksterBlessingOpen && (
                        <div className="ddb-inline-editor">
                          <strong>A szemfényvesztő áldása</strong>
                          <p>Válassz magadat vagy egy 30 lábon belüli, készséges szövetségest. A célpont előnnyel dob Ügyesség (Lopakodás) próbákat a következő hosszú pihenőig, vagy amíg újra nem használod ezt a képességet.</p>
                          <label className="ddb-inline-edit">
                            Az áldás célpontja
                            <select
                              value={tricksterBlessingTargetType}
                              onChange={(event) => setTricksterBlessingTargetType(event.target.value as "self" | "ally")}
                            >
                              <option value="self">Saját karakterem</option>
                              <option value="ally">Szövetséges</option>
                            </select>
                          </label>
                          {tricksterBlessingTargetType === "ally" && (
                            <label className="ddb-inline-edit">
                              Szövetséges neve
                              <input value={tricksterBlessingTargetName} onChange={(event) => setTricksterBlessingTargetName(event.target.value)} placeholder="Célpont neve" />
                            </label>
                          )}
                          <div className="ddb-inline-actions">
                            <button type="button" onClick={activateTricksterBlessing}>Áldás aktiválása</button>
                            <button type="button" className="ddb-secondary-button" onClick={() => setTricksterBlessingOpen(false)}>Mégse</button>
                          </div>
                        </div>
                      )}
                      {entry.feature.id === "blessing-of-the-trickster" && character.tricksterBlessingActive && (
                        <p role="status">A szemfényvesztő áldása aktív rajtad: előny az Ügyesség (Lopakodás) próbákra.</p>
                      )}
                      {entry.feature.id === "blessing-of-the-trickster" && tricksterBlessingMessage && (
                        <p role="status">{tricksterBlessingMessage}</p>
                      )}
                      {entry.feature.id === "corona-of-light" && coronaOfLightMessage && (
                        <div className="ddb-inline-editor" role="status">
                          <strong>{coronaOfLightActive ? "Fénykorona aktív" : "Fénykorona"}</strong>
                          <p>{coronaOfLightMessage}</p>
                          {coronaOfLightActive && <small>Fényterület: 60 láb ragyogó fény + további 30 láb félhomály. A mentődobások hátrányát a mesélő alkalmazza az érintett ellenségekre.</small>}
                        </div>
                      )}
                      {entry.feature.id === "warding-flare" && wardingFlareOpen && (
                        <div className="ddb-inline-editor">
                          <strong>Továbbfejlesztett védelmező felvillanás</strong>
                          <p>A reakcióddal kiváltott támadás célpontja 2d6 + Bölcsesség-módosító ideiglenes életerőt kaphat. A támadásra hátrányt a mesélő rögzíti.</p>
                          <label className="ddb-inline-edit">
                            A támadás célpontja
                            <select
                              value={wardingFlareTargetType}
                              onChange={(event) => setWardingFlareTargetType(event.target.value as "self" | "ally")}
                            >
                              <option value="self">Saját karakterem</option>
                              <option value="ally">Szövetséges</option>
                            </select>
                          </label>
                          {wardingFlareTargetType === "ally" && (
                            <label className="ddb-inline-edit">
                              Szövetséges neve
                              <input value={wardingFlareTargetName} onChange={(event) => setWardingFlareTargetName(event.target.value)} placeholder="Célpont neve" />
                            </label>
                          )}
                          <small>Dobás: {improvedWardingFlareTempHpFormula(derived.abilities.wis.modifier)} ideiglenes életerő. A meglévő ideiglenes életerő nem adódik hozzá.</small>
                          <div className="ddb-inline-actions">
                            <button type="button" disabled={!rollReady || !resource || resource.current <= 0} onClick={() => void activateWardingFlare(false)}>
                              Csak a reakció használata
                            </button>
                            <button type="button" disabled={!rollReady || !resource || resource.current <= 0 || (wardingFlareTargetType === "ally" && !wardingFlareTargetName.trim())} onClick={() => void activateWardingFlare(true)}>
                              Reakció + ideiglenes életerő dobása
                            </button>
                            <button type="button" className="ddb-secondary-button" onClick={() => setWardingFlareOpen(false)}>Mégse</button>
                          </div>
                        </div>
                      )}
                      {entry.feature.id === "warding-flare" && pendingWardingFlareTempHp && (
                        <div className="ddb-inline-editor" role="status">
                          <strong>Ideiglenes életerő eredménye</strong>
                          <p>{pendingWardingFlareTempHp.targetName}: {pendingWardingFlareTempHp.amount} ideiglenes életerő.</p>
                          {pendingWardingFlareTempHp.isSelf ? (
                            <button type="button" onClick={applyWardingFlareTempHpToSelf}>Alkalmazás a saját karakteremre</button>
                          ) : (
                            <p>Rögzítsd ezt az értéket a szövetséges saját karakterlapján. Az ideiglenes életerő nem adódik össze a meglévővel.</p>
                          )}
                          <button type="button" className="ddb-secondary-button" onClick={() => setPendingWardingFlareTempHp(null)}>Bezárás</button>
                        </div>
                      )}
                      {entry.feature.id === "warding-flare" && wardingFlareMessage && (
                        <p role="status">{wardingFlareMessage}</p>
                      )}
                      {entry.feature.id === "divine-intervention" && divineInterventionOpen && (
                        <div className="ddb-inline-editor">
                          <p>Válassz egy legfeljebb 5. szintű, nem reakcióként elmondott papi varázslatot. Az Isteni közbeavatkozás nem fogyaszt varázslathelyet vagy anyagi komponenst.</p>
                          {(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0) >= 20 && (
                            <div className="ddb-feature-notice">
                              <strong>Nagyobb isteni közbeavatkozás · Kívánság</strong>
                              <p>A 20. szintű pap a Kívánság varázslatot is elmondhatja. Használat után 2d4 hosszú pihenőt kell befejezned a képesség újbóli használata előtt.</p>
                              <button type="button" disabled={!rollReady || !resource || resource.current <= 0 || reservedResources.current.has(resource.id)} onClick={() => void castGreaterDivineIntervention()}>Kívánság elmondása · 2d4 pihenő</button>
                              {(character.divineInterventionCooldown ?? 0) > 0 && <small>Hátralévő hosszú pihenők: {character.divineInterventionCooldown}</small>}
                            </div>
                          )}
                          {derived.spells.filter((spell) => spell.level <= 5 && !/reakció|reaction/i.test(spell.castingTime)).length === 0 ? (
                            <small>Jelenleg nincs megfelelő varázslat felvéve a karakterlapra. A választó egyelőre a karakterhez rögzített varázslatokból dolgozik.</small>
                          ) : (
                            <div className="ddb-content-list">
                              {derived.spells.filter((spell) => spell.level <= 5 && !/reakció|reaction/i.test(spell.castingTime)).map((spell) => (
                                <div className="ddb-content-row" key={`divine-intervention-${spell.id}`}>
                                  <div>
                                    <strong>{spellDisplayName(spell)}</strong>
                                    <small>{spell.level === 0 ? "Varázstrükk" : `${spell.level}. szint`} · {spell.castingTime}</small>
                                  </div>
                                  <button type="button" disabled={!rollReady || !resource || resource.current <= 0 || reservedResources.current.has(resource.id)} onClick={() => void castSpell(spell, true)}>Ingyenes elmondás</button>
                                </div>
                              ))}
                            </div>
                          )}
                          <small>Fontos: csak a papi varázslistán szereplő varázslat választható. A jelenlegi választó a karakterlapra felvett varázslatokból szűr; a teljes, kasztonkénti varázslista bővítése külön feladat.</small>
                        </div>
                      )}
                      {entry.ownerId==="cleric" && entry.feature.id === "channel-divinity" && character.subclasses?.cleric === "life-domain" && (
                        <div className="ddb-inline-editor">
                          <div className="ddb-inline-actions">
                            <button
                              type="button"
                              disabled={!resource || resource.current <= 0}
                              onClick={openPreserveLife}
                            >
                              Élet megőrzése
                            </button>
                          </div>
                          <small>
                            Mágikus akció · {preserveLifeHealingPool(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 0)} ÉP-s gyógyító keret · 30 láb
                          </small>
                          {preserveLifeMessage && <p role="status">{preserveLifeMessage}</p>}
                          {preserveLifeOpen && (
                            <div className="ddb-inline-editor">
                              {preserveLifeTargets.map((target) => (
                                <div className="ddb-feature-card" key={target.id}>
                                  <label>
                                    Célpont neve
                                    <input
                                      value={target.name}
                                      onChange={(event) => updatePreserveLifeTarget(target.id, { name: event.target.value })}
                                      placeholder="Lény neve"
                                    />
                                  </label>
                                  <label className="ddb-sear-undead-toggle">
                                    <input
                                      type="checkbox"
                                      checked={target.isSelf}
                                      onChange={(event) => {
                                        const checked = event.target.checked;
                                        updatePreserveLifeTarget(target.id, checked
                                          ? {
                                              isSelf: true,
                                              name: character.name,
                                              currentHp: String(derived.hitPoints.current),
                                              maxHp: String(derived.hitPoints.max),
                                            }
                                          : { isSelf: false });
                                      }}
                                    />
                                    Saját karakter
                                  </label>
                                  <div className="ddb-inline-actions">
                                    <label>
                                      Jelenlegi ÉP
                                      <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={target.isSelf ? derived.hitPoints.current : target.currentHp}
                                        disabled={target.isSelf}
                                        onChange={(event) => updatePreserveLifeTarget(target.id, { currentHp: event.target.value })}
                                      />
                                    </label>
                                    <label>
                                      Maximális ÉP
                                      <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={target.isSelf ? derived.hitPoints.max : target.maxHp}
                                        disabled={target.isSelf}
                                        onChange={(event) => updatePreserveLifeTarget(target.id, { maxHp: event.target.value })}
                                      />
                                    </label>
                                    <label>
                                      Gyógyítás
                                      <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={target.healing}
                                        onChange={(event) => updatePreserveLifeTarget(target.id, { healing: event.target.value })}
                                      />
                                    </label>
                                  </div>
                                  <small>
                                    Vérző célpont · legfeljebb {preserveLifeTargetLimit(
                                      target.isSelf ? derived.hitPoints.current : Number(target.currentHp),
                                      target.isSelf ? derived.hitPoints.max : Number(target.maxHp),
                                    )} ÉP gyógyítás
                                  </small>
                                  <button type="button" onClick={() => setPreserveLifeTargets((current) => current.filter((item) => item.id !== target.id))}>
                                    Célpont eltávolítása
                                  </button>
                                </div>
                              ))}
                              <div className="ddb-inline-actions">
                                <button type="button" onClick={addPreserveLifeTarget}>Célpont hozzáadása</button>
                                <button type="button" onClick={applyPreserveLife} disabled={!resource || resource.current <= 0}>
                                  Gyógyítás rögzítése · Isteni Energia felhasználása
                                </button>
                                <button type="button" onClick={() => setPreserveLifeOpen(false)}>Mégse</button>
                              </div>
                              {preserveLifeError && <p role="alert">{preserveLifeError}</p>}
                              <small>
                                Csak a fél maximális ÉP-n vagy az alatt lévő, 30 lábon belüli lényeket válaszd ki. Az elosztott gyógyítás összege nem haladhatja meg a keretet.
                              </small>
                            </div>
                          )}
                        </div>
                      )}
                      {entry.feature.id === "radiance-of-the-dawn" && radianceOfDawnOpen && (
                        <div className="ddb-inline-editor">
                          <strong>Hajnal ragyogása · Isteni Energia</strong>
                          <p>
                            Válaszd ki a 30 lábon belüli, általad látott lényeket. Mindegyik Állóképesség-mentőt dob
                            DC {spellSaveDC(derived.proficiencyBonus, derived.abilities.wis.modifier)} ellen.
                            Sikertelen mentésnél {radianceOfTheDawnDamageFormula(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1)}
                            sugárzó sebzést szenvednek, sikeres mentésnél ennek felét. A mágikus sötétség is eloszlik.
                          </p>
                          <div className="ddb-inline-actions">
                            <button
                              type="button"
                              disabled={!rollReady || !channelDivinityResource || channelDivinityResource.current <= 0 || reservedResources.current.has(channelDivinityResource.id)}
                              onClick={() => void activateRadianceOfTheDawn()}
                            >
                              Sebzésdobás és Isteni Energia felhasználása
                            </button>
                            <button type="button" className="ddb-secondary-button" onClick={() => setRadianceOfDawnOpen(false)}>
                              Mégse
                            </button>
                          </div>
                          {radianceOfDawnMessage && <p role="status">{radianceOfDawnMessage}</p>}
                          <small>A sebzésdobás egyszer történik, eredménye minden célpontra azonos; a mentődobásokat a mesélő kezeli. {coronaOfLightActive ? "A Fénykorona miatt a ragyogó fényben lévő ellenségek hátránnyal dobják ezt a mentőt." : ""}</small>
                        </div>
                      )}
                      {entry.ownerId==="cleric" && entry.feature.id === "channel-divinity" && divineSparkOpen && (
                        <div className="ddb-inline-editor">
                          <label>
                            Célpont neve
                            <input
                              value={divineSparkTarget}
                              onChange={(event) => setDivineSparkTarget(event.target.value)}
                              placeholder="A célpontként választott lény neve"
                            />
                          </label>
                          <div className="ddb-inline-actions">
                            <button type="button" onClick={() => setDivineSparkDamageType("Sugárzó")} aria-pressed={divineSparkDamageType === "Sugárzó"}>Sugárzó</button>
                            <button type="button" onClick={() => setDivineSparkDamageType("Nekrotikus")} aria-pressed={divineSparkDamageType === "Nekrotikus"}>Nekrotikus</button>
                          </div>
                          {(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1) >= 5 && (
                            <label className="ddb-sear-undead-toggle">
                              <input
                                type="checkbox"
                                checked={searUndeadEnabled}
                                onChange={(event) => setSearUndeadEnabled(event.target.checked)}
                              />
                              Élőholtak felperzselése (sugárzó sebzés)
                            </label>
                          )}
                          <div className="ddb-inline-actions">
                            <button
                              type="button"
                              disabled={!resource || resource.current <= 0 || reservedResources.current.has(resource.id) || (searUndeadEnabled && (character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1) >= 5 && !rollReady)}
                              onClick={() => void activateTurnUndead()}
                            >
                              Élőholtak elűzése
                            </button>
                          </div>
                          {turnUndeadMessage && <p role="status">{turnUndeadMessage}</p>}
                          <div className="ddb-inline-actions">
                            <button type="button" disabled={!rollReady || !divineSparkTarget.trim() || !resource || resource.current <= 0} onClick={() => void activateDivineSpark("heal")}>
                              Gyógyítás
                            </button>
                            <button type="button" disabled={!rollReady || !divineSparkTarget.trim() || !resource || resource.current <= 0} onClick={() => void activateDivineSpark("damage")}>
                              Sebzés
                            </button>
                          </div>
                          <small>
                            {divineSparkDiceAtLevel(character.classLevels.find((item) => item.classId === "cleric")?.level ?? 1)}
                            {signed(derived.abilities.wis.modifier)} · Másik, látótávolságban lévő lény 30 lábon belül. Sebzésnél CON mentő a varázslatmentő DC ellen.
                          </small>
                        </div>
                      )}
                    </div>
                  );
                })}
                      </div>
                    </details>
                  );
                })}
              </div>
            </article>
          )}

          {canUseSpellbook && (
            <article className="ddb-panel ddb-spells-panel">
              <div className="ddb-panel-heading">
                <h3>Varázskönyv</h3>
                <span>✧</span>
              </div>
                  {spellCastNotice && (
                    <div className="ddb-spellbook-cast-notice" role="status">
                      <span>{spellCastNotice}</span>
                      <button type="button" aria-label="Üzenet bezárása" onClick={() => setSpellCastNotice(null)}>×</button>
                    </div>
                  )}
              {isPsiWarrior && fighterLevel >= 18 && page === "spells" && <section className="ddb-feature-controls">
                <strong>Mindig előkészített · Telekinézis (5. szint)</strong>
                <small>Intelligencia · mentési DC {psiDc}. Mágia akció · 60 láb · összpontosítás 10 percig. Telekinetikus főmesterként komponens és varázshely nélkül használhatod.</small>
                <small>Legfeljebb Hatalmas lényt vagy tárgyat mozgathatsz: lények és hordott tárgyak esetén Erő-mentő; szabad tárgyhoz nem kell mentő. A sikertelenül mentő lény a következő köröd végéig Lefogott. Új célpont választása felszabadítja a korábbit.</small>
                <div className="ddb-button-row">
                  <button type="button" disabled={!psiPowerAvailable("telekinetic-master") || pendingRolls > 0 || character.turnActionUsage?.action === true || hasIncapacitatingCondition(character.conditions)} onClick={() => usePsiPower("telekinetic-master")}>Telekinézis · elmondás</button>
                  <button type="button" disabled={psiPowerAvailable("telekinetic-master") || !psiEnergy?.current || pendingRolls > 0} onClick={() => restorePsiPower("telekinetic-master")}>Visszaállítás · 1 energiakocka</button>
                </div>
                {psiNotice && <small role="status">{psiNotice}</small>}
              </section>}
              {page==="spells"&&rangerLevel>0&&<RangerSpellbook c={character} change={setCharacter} spells={contentSpells}/>}
              {page==="spells" && paladinLevel>0 && <details className="ddb-card">
                <summary>Paladin · Előkészítés {prayerBook.manual.length}/{prayerBook.limit}</summary>
                {prayerBook.automatic.length>0 && <p>Mindig előkészítve · {prayerBook.automatic.map(id=>contentSpells.find(s=>s.id===id)?.name).join(", ")}</p>}
                <small>{character.paladinSwap?"Egy varázslatot lecserélhetsz.":"Hosszú pihenő után egy varázslatot cserélhetsz."}</small>
                {[1,2,3,4,5].slice(0,Math.ceil(paladinLevel/4)).map(level=><details key={level}>
                  <summary>{level}. szint</summary>
                  {contentSpells.filter(s=>s.level===level&&prayerBook.choices.includes(s.id)).sort((a,b)=>a.name.localeCompare(b.name,"hu")).map(s=>
                    <details key={s.id}>
                      <summary>{prayerBook.manual.includes(s.id)?"✓ ":""}{spellDisplayName(s)}</summary>
                      <small>{s.castingTime} · {s.range} · {s.duration}</small>
                      <p>{s.description}</p>
                      {!paladinIds.has(s.id)&&<div className="ddb-feature-controls">
                        {prayerBook.manual.length<prayerBook.limit&&<button type="button" onClick={()=>setCharacter(prev=>preparePaladin(prev,s.id))}>Előkészítés</button>}
                        {character.paladinSwap&&prayerBook.manual.length>0&&<select aria-label="Lecserélendő varázslat" value="" onChange={event=>{
                          const out=event.target.value;
                          if(out)setCharacter(prev=>preparePaladin(prev,s.id,out));
                        }}>
                          <option value="">Csere erre · {s.name}</option>
                          {prayerBook.manual.map(id=><option key={id} value={id}>{contentSpells.find(sp=>sp.id===id)?.name} helyett</option>)}
                        </select>}
                      </div>}
                    </details>)}
                </details>)}
              </details>}
              {page==="spells"&&<>{rangerLevel>0&&<RangerPowers c={character} d={derived} change={setCharacter} rows={targets} busy={!rollReady||pendingRolls>0}
              roll={async(dice,label,heal,critical)=>(await performRoll(dice,label,heal?"heal":"damage",critical))?.total??null}/>}</>}
              {page === "spells" && <ReadySpellbook
                spells={readySpells.map(s=>improved(character,s))}
                slots={derived.spellSlots}
                ready={rollReady && !isRolling && !character.barbarianRageActive}
                available={availableSpellSlots}
                targetCount={spellTargetCountForSlot}
                free={spell => spell.id === "guiding-bolt" && !!starMap && (featureResource(starMap)?.current ?? 0) > 0}
                featureCast={spell => spell.id === "darkness" && monkLevel >= 3 && character.subclasses?.monk === "warrior-of-shadow"
                  ? (() => {
                    const mode = monkShadowDarknessCastMode(
                      monkLevel, true, derived.resources.find(resource => resource.id === "monk.monks-focus")?.current ?? 0,
                      character.turnActionUsage?.action === true, hasIncapacitatingCondition(character.conditions),
                      character.monkShadowDarknessActive === true, !!character.monkShadowDarknessMapMarkerId,
                      !!obr && !!character.linkedToken && characterTokenSceneState === "ready",
                    );
                    return { label: "Árnyművészet · 1 fókuszpont" + (mode === "map" ? " · térképen" : " · token nélkül"),
                      available: mode !== "unavailable" && !monkShadowMapBusy };
                  })()
                  : undefined}
                wizardCast={spell=>{
                  const label=wizardFreeCast(character,wizardChoices,spell.id);
                  return label?{label,cast:()=>void castSpell(readySpells.find(s=>s.id===spell.id)??spell,false,false,"wizard-free")}:undefined;
                }}
                ritualOnly={ritualOnly}
                cast={(spell, ritual, level) => void castSpell(readySpells.find(s=>s.id===spell.id)??spell, false, ritual, level)}
              />}
                  {(character.concentrationSpell || (character.activeSpellEffects?.length ?? 0) > 0) && (
                    <div className="ddb-active-spell-effects" aria-label="Aktív varázslathatások">
                      {character.concentrationSpell && (
                        <div className="ddb-spellbook-cast-notice" role="status">
                          <span>
                            <strong>Összpontosítás:</strong> {character.concentrationSpell.name}
                            {character.concentrationSpell.targetName ? ` · Célpont: ${character.concentrationSpell.targetName}` : ""}
                            {character.concentrationSpell.duration ? ` · ${character.concentrationSpell.duration}` : ""}
                            {typeof character.concentrationSpell.remainingSeconds === "number" ? ` · ${remainingSpellDurationLabel(character.concentrationSpell.remainingSeconds)}` : ""}
                            {character.concentrationSpell.spellId === "shield-of-faith" && character.concentrationSpell.targetIsSelf ? " · +2 Páncélosztály" : ""}
                            {character.concentrationSpell.spellId === "aura-of-purity" ? " · Méregellenállás" : ""}
                          </span>
                          {character.concentrationSpell.spellId === "aura-of-purity" && (
                            <p className="ddb-muted">30 láb sugarú aura · Előny a Vakult, Bűvölt, Siketült, Rettegett, Bénult, Mérgezett és Kábult állapot elkerülésére vagy megszüntetésére irányuló mentődobásokra. Ezeknél a dobásoknál válaszd az Előny módot.</p>
                          )}
                          {character.concentrationSpell.spellId === "circle-of-power" && (
                            <p className="ddb-muted">Védelem aurája · Te és az aurában lévő szövetségeseid előnnyel dobjátok a varázslatok és mágikus hatások elleni mentődobásokat. Ha egy ilyen hatás sikeres mentő esetén fél sebzést okozna, sikeres mentő esetén nem szenvedtek sebzést. A megfelelő mentődobásoknál válaszd az Előny módot; a sebzés alkalmazását továbbra is a mesélő kezeli.</p>
                          )}
                          {character.concentrationSpell.spellId === "ensnaring-strike" && (
                            <div>
                              <button type="button" className="ddb-spellbook-cast-button" disabled={!rollReady||pendingRolls>0}
                                onClick={()=>{
                                  const strike=contentSpells.find(s=>s.id==="ensnaring-strike");
                                  const dice=strike&&spellDamageFormulaAtLevel(strike,character.concentrationSpell?.slotLevel??1);
                                  if(dice)void performRoll(dice,"Gúzsba kötő csapás · Kör eleji szúró sebzés","damage",false,"damage");
                                }}>Célpont köre · {character.concentrationSpell.slotLevel??1}d6 szúró sebzés</button>
                              <small>Sikeres Erő-mentő vagy szabadulási próba után fejezd be a koncentrációt.</small>
                            </div>
                          )}
                          {character.concentrationSpell.spellId === "barkskin" && (
                            <button
                              type="button"
                              aria-pressed={character.concentrationSpell.targetIsSelf === true}
                              onClick={() => setCharacter((current) => current.concentrationSpell?.spellId === "barkskin"
                                ? { ...current, concentrationSpell: { ...current.concentrationSpell, targetIsSelf: current.concentrationSpell.targetIsSelf !== true } }
                                : current)}
                            >
                              {character.concentrationSpell.targetIsSelf
                                ? "Saját Kéregbőr-páncélosztály kikapcsolása"
                                : "Saját karakterre alkalmazás (legalább 17 Páncélosztály)"}
                            </button>
                          )}
                          {character.concentrationSpell.spellId === "beacon-of-hope" && (
                            <>
                              <p className="ddb-muted">
                                A 30 lábon belül kiválasztott lények Bölcsesség- és halálmentőikre előnyt kapnak, és minden gyógyításnál a gyógyító kockák maximális értékét kapják.
                              </p>
                              <label className="ddb-inline-edit">
                                A remény jelzőfényének célpontjai ({character.concentrationSpell.targetNames?.length ?? 0})
                                <input
                                  type="text"
                                  value={(character.concentrationSpell.targetNames ?? []).join(", ")}
                                  placeholder="Célpontok nevei vesszővel elválasztva"
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || active.spellId !== "beacon-of-hope") return current;
                                    const targetNames = event.target.value.split(",").map((name) => name.trim()).filter(Boolean);
                                    return { ...current, concentrationSpell: { ...active, targetNames } };
                                  })}
                                />
                              </label>
                              <p className="ddb-muted">Bármennyi, a hatótávon belüli célpont megadható. A saját karaktered nevét is add hozzá, ha rá is vonatkozzon a hatás.</p>
                            </>
                          )}
                          {character.concentrationSpell.spellId === "bless" && (
                            <>
                              <p className="ddb-muted">
                                A 30 lábon belül kiválasztott célpontok minden támadódobásukhoz és mentődobásukhoz +1d4-et adnak.
                                Ez a bónusz nem vonatkozik a képességpróbákra. A dobásoknál add hozzá külön az 1d4-et.
                              </p>
                              <label className="ddb-inline-edit">
                                Áldás célpontjai ({character.concentrationSpell.targetNames?.length ?? 0}/{character.concentrationSpell.targetLimit ?? 3})
                                <input
                                  type="text"
                                  value={(character.concentrationSpell.targetNames ?? []).join(", ")}
                                  placeholder="Karakternevek vesszővel elválasztva"
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || active.spellId !== "bless") return current;
                                    const limit = active.targetLimit ?? 3;
                                    const targetNames = event.target.value
                                      .split(",")
                                      .map((name) => name.trim())
                                      .filter(Boolean)
                                      .slice(0, limit);
                                    return { ...current, concentrationSpell: { ...active, targetNames } };
                                  })}
                                />
                              </label>
                              <p className="ddb-muted">
                                Legfeljebb {character.concentrationSpell.targetLimit ?? 3} célpont választható.
                                Magasabb szintű varázshely esetén a célpontkeret automatikusan nő.
                              </p>
                            </>
                          )}
                          {character.concentrationSpell.spellId === "bane" && (
                            <>
                              <p className="ddb-muted">
                                A 30 lábon belül kiválasztott, sikertelen Karizma mentődobást végző célpontok
                                minden támadódobásukból és mentődobásukból 1d4-et vonnak le a varázslat végéig.
                                A hatás nem érinti a képességpróbákat. A dobásoknál vond le külön az 1d4-et.
                              </p>
                              <label className="ddb-inline-edit">
                                Rontás által sújtott célpontok ({character.concentrationSpell.targetNames?.length ?? 0}/{character.concentrationSpell.targetLimit ?? 3})
                                <input
                                  type="text"
                                  value={(character.concentrationSpell.targetNames ?? []).join(", ")}
                                  placeholder="Sikertelen mentődobású célpontok nevei"
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || active.spellId !== "bane") return current;
                                    const limit = active.targetLimit ?? 3;
                                    const targetNames = event.target.value
                                      .split(",")
                                      .map((name) => name.trim())
                                      .filter(Boolean)
                                      .slice(0, limit);
                                    return { ...current, concentrationSpell: { ...active, targetNames } };
                                  })}
                                />
                              </label>
                              <p className="ddb-muted">
                                Legfeljebb {character.concentrationSpell.targetLimit ?? 3} sikertelen mentődobású célpont jelölhető.
                                Magasabb szintű varázshely esetén a célpontkeret automatikusan nő.
                              </p>
                            </>
                          )}
                          {character.concentrationSpell.spellId === "aura-of-vitality" && (
                            <p className="ddb-muted">
                              Életerő aurája (Aura of Vitality): 30 láb sugarú aurát hozol létre magad körül.
                              Az aura létrehozásakor, majd minden saját köröd kezdetén egy, az aurában lévő
                              lény 2d6 Életerőpontot nyer vissza. A gyógyítás nem igényel külön akciót.
                              Az összpontosítás legfeljebb 1 percig tarthat.
                            </p>
                          )}
                          {character.concentrationSpell.spellId === "beacon-of-hope" && (
                            <>
                              <p className="ddb-muted">
                                A 30 lábon belüli, általad kiválasztott szövetségesek előnnyel dobják a Bölcsesség-mentődobásokat
                                és a halálmentődobásokat. Bármilyen gyógyítás esetén a lehető legtöbb Életerőpontot kapják vissza.
                                A varázslat legfeljebb 1 percig tart, összpontosítást igényel.
                              </p>
                              <label className="ddb-inline-edit">
                                A Remény sugara által érintett szövetségesek ({character.concentrationSpell.targetNames?.length ?? 0})
                                <input
                                  type="text"
                                  value={(character.concentrationSpell.targetNames ?? []).join(", ")}
                                  placeholder="Érintett szövetségesek nevei vesszővel elválasztva"
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || active.spellId !== "beacon-of-hope") return current;
                                    const targetNames = event.target.value
                                      .split(",")
                                      .map((name) => name.trim())
                                      .filter(Boolean)
                                      .slice(0, 20);
                                    return { ...current, concentrationSpell: { ...active, targetNames } };
                                  })}
                                />
                              </label>
                              <p className="ddb-muted">
                                A varázslat tetszőleges számú, hatótávon belüli lényt érinthet. A karakterlap legfeljebb 20 nevet tud nyilvántartani.
                                A mentődobásoknál válaszd az Előny módot, gyógyításkor pedig állítsd be a maximális visszanyert Életerőpontot.
                              </p>
                            </>
                          )}
                          {character.concentrationSpell.spellId === "detect-evil-and-good" && (
                            <p className="ddb-muted">
                              Gonosz és jó érzékelése (Detect Evil and Good): 30 lábon belül érzékeled az Aberrációk,
                              Égi lények, Elemi lények, Tündérek, Alvilági lények és Élőholtak jelenlétét, valamint
                              a hozzájuk kapcsolódó mágikus helyeket és tárgyakat. Az érzékeléshez a legtöbb akadály
                              nem jelent védelmet, de a varázslatot a megfelelő vastagságú föld, kő, fa vagy fém elzárhatja.
                            </p>
                          )}
                          {character.concentrationSpell.spellId === "detect-magic" && (
                            <p className="ddb-muted">
                              Mágia érzékelése (Detect Magic): 30 lábon belül érzékeled a mágia jelenlétét.
                              Akcióként megvizsgálhatod egy látható lény vagy tárgy auráját, és megismerheted
                              a mágia iskoláját. A vastag kő, közönséges fém, ólom, fa vagy föld elzárhatja az érzékelést.
                            </p>
                          )}
                          {character.concentrationSpell.spellId === "detect-poison-and-disease" && (
                            <p className="ddb-muted">
                              Méreg és betegség érzékelése (Detect Poison and Disease): 30 lábon belül érzékeled
                              a mérgek, mérgező lények és betegségek jelenlétét, és megállapíthatod a méreg vagy
                              betegség típusát. A legtöbb akadály elzárja az érzékelést.
                            </p>
                          )}
                          {character.concentrationSpell.spellId === "antimagic-field" && (
                            <p className="ddb-muted">
                              Mágiaellenes mező (Antimagic Field): 10 láb sugarú, veled együtt mozgó mező.
                              A mezőn belül a mágia és a mágikus tulajdonságok elnyomódnak; a határon áthaladó
                              mágikus hatásokra és mágikus tárgyakra is alkalmazd a varázslat szabályait.
                            </p>
                          )}
                          {["calm-emotions", "hold-person", "banishment", "spirit-guardians", "enhance-ability", "protection-from-energy", "locate-creature", "scrying", "bestow-curse", "clairvoyance", "silence", "insect-plague", "blade-barrier", "summon-celestial", "conjure-celestial", "locate-object", "control-water", "find-the-path", "sunbeam", "dispel-evil-and-good", "control-weather", "earthquake", "holy-aura", "gate", "aura-of-vitality", "wall-of-fire", "flaming-sphere", "moonbeam", "call-lightning", "spike-growth", "conjure-woodland-beings", "incendiary-cloud", "heat-metal", "wall-of-thorns", "tsunami"].includes(character.concentrationSpell.spellId) && (
                            <>
                              {character.concentrationSpell.spellId === "calm-emotions" && (
                                <p className="ddb-muted">
                                  Nyugodt érzelmek (Calm Emotions): 20 láb sugarú gömbben válassz humanoidokat.
                                  A célpontok Karizma-mentőt dobnak; sikertelen mentőnél választhatsz a Bűvölt vagy Rettegett
                                  állapot elnyomása, illetve a közömbös hozzáállás között. A hatás összpontosítást igényel.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "hold-person" && (
                                <p className="ddb-muted">
                                  Embertartás (Hold Person): csak humanoid célpontokra. A sikertelen Bölcsesség-mentő
                                  Bénult állapotot okoz a varázslat végéig. Magasabb szintű varázshely minden 2. szint feletti
                                  szintje egy további humanoid célpontot enged.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "banishment" && (
                                <p className="ddb-muted">
                                  Száműzés (Banishment): a sikertelen Karizma-mentő célpont a varázslat végéig
                                  ártalmatlan fél-síkra kerül. Magasabb szintű varázshely minden 4. szint feletti
                                  szintje egy további célpontot enged.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "spirit-guardians" && (
                                <>
                                  <p className="ddb-muted">
                                    Őrző szellemek (Spirit Guardians): 15 láb sugarú aura. Az általad kijelölt lények kivételével
                                    minden lény sebessége a felére csökken. Egy lény Bölcsesség-mentőt dob,
                                    amikor az aura belép a helyére, amikor belép az aurába, vagy ott fejezi be a körét.
                                    Egy lény körönként csak egyszer dob mentőt. Sikertelenség esetén 3d8 sugárzó
                                    (jó vagy semleges), illetve 5d8 nekrotikus (gonosz) sebzést szenved; siker esetén
                                    feleannyit. A sebzés minden 5. szint feletti varázshelyszinttel 1d8-cal nő.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    {derived.spells.find((spell) => spell.id === "spirit-guardians")?.rollOptions?.map((option) => (
                                      <button
                                        key={option.id}
                                        type="button"
                                        className="ddb-spellbook-cast-button"
                                        disabled={!rollReady}
                                        onClick={() => void rollActiveSpellOption("spirit-guardians", option.id)}
                                      >
                                        {option.label} dobása
                                      </button>                                    ))}
                                  </div>
                                </>
                              )}
                              {character.concentrationSpell.spellId === "enhance-ability" && (
                                <p className="ddb-muted">
                                  Képesség fokozása (Enhance Ability): érintéssel válassz egy lényt és egy képességet.
                                  A célpont előnyt kap a választott képességpróbákra. Minden 2. szint feletti varázshelyszint
                                  egy további célpontot enged; célpontonként külön képességet választhatsz.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "protection-from-energy" && (
                                <p className="ddb-muted">
                                  Védelem az energiától (Protection from Energy): egy lény ellenállást kap a választott
                                  sav-, hideg-, tűz-, villám- vagy mennydörgéssebzéssel szemben.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "locate-creature" && (
                                <p className="ddb-muted">
                                  Lény megkeresése (Locate Creature): jegyezd fel a keresett lény nevét vagy leírását.
                                  A varázslat a megfelelő feltételek mellett jelzi az irányát és távolságát.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "scrying" && (
                                <p className="ddb-muted">
                                  Távolbalátás (Scrying): jegyezd fel a megfigyelt lény nevét. A célpont Bölcsesség-mentőt
                                  dob; a varázslat kimenetelét és az érzékelő hatásait a mesélő kezeli.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "bestow-curse" && (
                                <p className="ddb-muted">
                                  Átok sújtása (Bestow Curse): egy megérintett lényre kerül az átok. Jegyezd fel a célpontot és a választott átokhatást; a mentőt és a tényleges hatást a játékos vagy a mesélő kezeli.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "clairvoyance" && (
                                <p className="ddb-muted">
                                  Tisztánlátás (Clairvoyance): jegyezd fel az érzékelőpont helyét, ahol látni vagy hallani szeretnél. Az érzékelőpont nem lény és nem ad célpontot.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "silence" && (
                                <p className="ddb-muted">
                                  Csend (Silence): jegyezd fel a 20 láb sugarú, teljesen hangtalan gömb középpontját. A terület határait és a hangot igénylő varázslatok korlátozását a játékos vagy a mesélő kezeli.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "insect-plague" && (
                                <>
                                  <p className="ddb-muted">
                                    Rovarfelhő (Insect Plague): amikor a raj megjelenik, a területén lévő lények Állóképesség-mentőt dobnak. Egy lény akkor is mentőt dob, amikor egy körben először belép a területre, vagy ott fejezi be a körét; körönként csak egyszer. Sikertelen mentőnél 4d10 szúró sebzést szenved, sikeresnél feleannyit. A sebzés minden 5. szint feletti varázshelyszinttel 1d10-zel nő.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    <button type="button" className="ddb-spellbook-cast-button" disabled={!rollReady} onClick={() => void rollActiveSpellOption("insect-plague", "area-damage")}>
                                      Rovarfelhő sebzésének dobása
                                    </button>
                                  </div>
                                </>
                              )}
                              {character.concentrationSpell.spellId === "blade-barrier" && (
                                <>
                                  <p className="ddb-muted">
                                    Pengefal (Blade Barrier): a fal területén lévő lények Ügyesség-mentőt dobnak; sikertelen mentőnél 6d10 erő sebzést szenvednek, sikeresnél feleannyit. A mentőt akkor is dobni kell, ha egy lény belép a fal területére vagy ott fejezi be a körét; körönként csak egyszer.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    <button type="button" className="ddb-spellbook-cast-button" disabled={!rollReady} onClick={() => void rollActiveSpellOption("blade-barrier", "area-damage")}>
                                      Pengefal sebzésének dobása
                                    </button>
                                  </div>
                                </>
                              )}
                              {character.concentrationSpell.spellId === "summon-celestial" && (
                                <p className="ddb-muted">
                                  Égi lény megidézése (Summon Celestial): jegyezd fel a megidézett égi szövetséges nevét. A lény a te kezdeményezésed után cselekszik, és szóbeli parancsokat követ.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "conjure-celestial" && (
                                <>
                                  <p className="ddb-muted">
                                    Égi lény megidézése (Conjure Celestial): jegyezd fel a 10 láb sugarú, 40 láb magas
                                    fényhenger helyét és az érintett lényeket. A hengert a körödben legfeljebb 30 lábbal
                                    mozgathatod; egy lény körönként csak egyszer lehet érintett.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    {derived.spells.find((spell) => spell.id === "conjure-celestial")?.rollOptions?.map((option) => (
                                      <button
                                        key={option.id}
                                        type="button"
                                        className="ddb-spellbook-cast-button"
                                        disabled={!rollReady}
                                        onClick={() => void rollActiveSpellOption("conjure-celestial", option.id)}
                                      >
                                        {option.label} dobása
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                              {character.concentrationSpell.spellId === "control-weather" && (
                                <p className="ddb-muted">
                                  Időjárás irányítása (Control Weather): jegyezd fel a módosított időjárás jellemzőit
                                  (csapadék, hőmérséklet és szél). A hatás 5 mérföldes környezetre terjed ki,
                                  fokozatosan, 1d4 × 10 perc alatt változik meg, és legfeljebb 8 óráig tarthat.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "earthquake" && (
                                <p className="ddb-muted">
                                  Földrengés (Earthquake): jegyezd fel a földrengés középpontját. A hatás 100 láb
                                  sugarú területet érint, a varázslat 500 láb hatótávolságú, és legfeljebb 1 percig
                                  tarthat. A repedések, épületkárok és a lényekre gyakorolt következmények kezelését
                                  hagyd a mesélőre.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "holy-aura" && (
                                <p className="ddb-muted">
                                  Szent aura (Holy Aura): jegyezd fel az aurában részesülő szövetségeseket.
                                  A 30 láb sugarú aura előnyt ad a védettek mentődobásaira, és hátrányt okoz a
                                  természetfeletti lények támadásaira ellenük; a varázslat további védelmi hatásait
                                  a leírás szerint alkalmazd.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "gate" && (
                                <p className="ddb-muted">
                                  Kapu (Gate): jegyezd fel a megnyitott portál cél-síkját és pontos helyét,
                                  vagy a megidézni kívánt lény nevét. A portál két síkot kapcsol össze, és
                                  legfeljebb 1 percig marad fenn. A lény megidézésének és a portálon való
                                  áthaladásnak a részleteit a varázslat leírása és a mesélő döntése alapján kezeld.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "locate-object" && (
                                <p className="ddb-muted">
                                  Tárgy megkeresése (Locate Object): jegyezd fel a keresett, számodra ismerős tárgy nevét vagy pontos leírását. A varázslat 1000 lábon belül jelzi az irányát; ólom és a legtöbb vastag akadály blokkolja.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "control-water" && (
                                <p className="ddb-muted">
                                  Víz irányítása (Control Water): jegyezd fel az érintett víztömeget és a választott hatást (áramlás elterelése, árvíz, vízszint csökkentése, örvény vagy vízfal). A pontos területi kimenetelt a mesélő kezeli.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "find-the-path" && (
                                <p className="ddb-muted">
                                  Az út megtalálása (Find the Path): jegyezd fel az ismert célhelyet és a hozzá vezető útvonalat. A célpontnak ugyanazon a létsíkon kell lennie.
                                </p>
                              )}
                              {character.concentrationSpell.spellId === "sunbeam" && (
                                <>
                                  <p className="ddb-muted">
                                    Napsugár (Sunbeam): a 60 láb hosszú, 5 láb széles sugárban lévő lények Állóképesség-mentőt dobnak.
                                    Sikertelenség esetén 6d8 sugárzó sebzést szenvednek, és megvakulnak a következő köröd kezdetéig;
                                    siker esetén csak feleannyi sebzést szenvednek. A varázslat fennállása alatt a Mágikus akcióval
                                    újabb sugarat hozhatsz létre.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    <button
                                      type="button"
                                      className="ddb-spellbook-cast-button"
                                      disabled={!rollReady}
                                      onClick={() => void rollActiveSpellOption("sunbeam", "radiant-beam")}
                                    >
                                      Napsugár sebzésének dobása
                                    </button>
                                  </div>
                                </>
                              )}
                              {character.concentrationSpell.spellId === "dispel-evil-and-good" && (
                                <p className="ddb-muted">
                                  Gonosz és jó elűzése (Dispel Evil and Good): önmagadat véded a felsorolt természetfeletti lényekkel szemben. Jegyezd fel az érintett lényt, ha akcióval megpróbálod visszaküldeni a saját síkjára.
                                </p>
                              )}
                              {["wall-of-fire", "flaming-sphere", "moonbeam", "call-lightning", "spike-growth", "conjure-woodland-beings", "incendiary-cloud", "heat-metal", "wall-of-thorns", "tsunami"].includes(character.concentrationSpell.spellId) && (
                                <>
                                  <p className="ddb-muted">
                                    A varázslat ismétlődő vagy kiváltott sebzését minden szabály szerinti alkalommal külön dobd.
                                    Több célpont esetén minden lény mentőjét külön kezeld; ez a gomb egyszerre egy sebzésdobást indít.
                                  </p>
                                  <div className="ddb-spellbook-entry-actions">
                                    {derived.spells.find((spell) => spell.id === character.concentrationSpell?.spellId)?.rollOptions?.map((option) => (
                                      <button
                                        key={option.id}
                                        type="button"
                                        className="ddb-spellbook-cast-button"
                                        disabled={!rollReady}
                                        onClick={() => void rollActiveSpellOption(character.concentrationSpell!.spellId, option.id)}
                                      >
                                        {option.label} dobása
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                              <label className="ddb-inline-edit">
                                Követett elem ({character.concentrationSpell.targetNames?.length ?? 0}/{character.concentrationSpell.targetLimit ?? 20})
                                <input
                                  type="text"
                                  value={(character.concentrationSpell.targetNames ?? []).join(", ")}
                                  placeholder="Célpont, helyszín vagy idézett lény neve"
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || !["calm-emotions", "hold-person", "banishment", "spirit-guardians", "enhance-ability", "protection-from-energy", "locate-creature", "scrying", "bestow-curse", "clairvoyance", "silence", "insect-plague", "blade-barrier", "summon-celestial", "conjure-celestial", "locate-object", "control-water", "find-the-path", "sunbeam", "dispel-evil-and-good", "control-weather", "earthquake", "holy-aura", "gate"].includes(active.spellId)) return current;
                                    const limit = active.targetLimit ?? 20;
                                    const targetNames = event.target.value
                                      .split(",")
                                      .map((name) => name.trim())
                                      .filter(Boolean)
                                      .slice(0, limit);
                                    return { ...current, concentrationSpell: { ...active, targetNames } };
                                  })}
                                />
                              </label>
                              <p className="ddb-muted">
                                A karakterlap a megadott neveket követi; a mentődobásokat, állapotokat és sebzést
                                továbbra is a játékos vagy a mesélő kezeli. A varázslat hatótávján és feltételein kívüli
                                lényeket ne vedd fel a listára.
                              </p>
                            </>
                          )}
                          {character.concentrationSpell.spellId === "protection-from-evil-and-good" && (
                            <>
                              <p className="ddb-muted">
                                Az Aberrációk (Aberrations), Égi lények (Celestials), Elemi lények (Elementals),
                                Tündérek (Fey), Alvilági lények (Fiends) és Élőholtak (Undead) hátránnyal támadnak
                                a védett célpont ellen. A célpontot ezek a lények nem bűvölhetik el, nem rémíthetik
                                meg és nem szállhatják meg. Ha már ilyen hatás alatt áll, az új mentődobásokat előnnyel
                                teheti meg.
                              </p>
                              <button
                                type="button"
                                aria-pressed={character.concentrationSpell.targetIsSelf === true}
                                onClick={() => setCharacter((current) =>
                                  current.concentrationSpell?.spellId === "protection-from-evil-and-good"
                                    ? { ...current, concentrationSpell: { ...current.concentrationSpell, targetIsSelf: current.concentrationSpell.targetIsSelf !== true } }
                                    : current
                                )}
                              >
                                {character.concentrationSpell.targetIsSelf
                                  ? "Saját karakter védelmének kikapcsolása"
                                  : "Saját karakter a célpont"}
                              </button>
                              {character.concentrationSpell.targetIsSelf === true && (
                                <p className="ddb-muted">
                                  A védelem a saját karakteredre van beállítva. Az érintett lénytípusok támadásainál
                                  válaszd a Hátrány módot; a már fennálló Bűvölt, Rettegett vagy megszállt állapot
                                  megszüntetésére irányuló új mentődobásnál pedig az Előny módot.
                                </p>
                              )}
                            </>
                          )}
                          {character.concentrationSpell.spellId === "shield-of-faith" && (
                            <button
                              type="button"
                              aria-pressed={character.concentrationSpell.targetIsSelf === true}
                              onClick={() => setCharacter((current) => current.concentrationSpell?.spellId === "shield-of-faith"
                                ? { ...current, concentrationSpell: { ...current.concentrationSpell, targetIsSelf: current.concentrationSpell.targetIsSelf !== true } }
                                : current)}
                            >
                              {character.concentrationSpell.targetIsSelf
                                ? "Saját Páncélosztály-bónusz kikapcsolása"
                                : "Saját karakterre alkalmazás (+2 Páncélosztály)"}
                            </button>
                          )}
                          {character.concentrationSpell.spellId === "stoneskin" && (
                            <button
                              type="button"
                              aria-pressed={character.concentrationSpell.targetIsSelf === true}
                              onClick={() => setCharacter((current) => {
                                const active = current.concentrationSpell;
                                if (!active || active.spellId !== "stoneskin") return current;
                                const updated = { ...active, targetIsSelf: active.targetIsSelf !== true };
                                return {
                                  ...current,
                                  concentrationSpell: updated,
                                  activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], {
                                    ...updated,
                                    remainingSeconds: updated.remainingSeconds ?? spellDurationSeconds(updated.duration) ?? 3600,
                                  }),
                                };
                              })}
                            >
                              {character.concentrationSpell.targetIsSelf
                                ? "Saját Kőbőr-ellenállás kikapcsolása"
                                : "Saját karakterre alkalmazás (Ütő, Szúró és Vágó ellenállás)"}
                            </button>
                          )}
                          {character.concentrationSpell.spellId === "protection-from-energy" && (
                            <>
                              <label className="ddb-inline-edit">
                                Választott sebzéstípus
                                <select
                                  value={character.concentrationSpell.damageType ?? "fire"}
                                  onChange={(event) => setCharacter((current) => {
                                    const active = current.concentrationSpell;
                                    if (!active || active.spellId !== "protection-from-energy") return current;
                                    const updated = { ...active, damageType: event.target.value as DamageType };
                                    return {
                                      ...current,
                                      concentrationSpell: updated,
                                      activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], { ...updated, remainingSeconds: updated.remainingSeconds ?? spellDurationSeconds(updated.duration) ?? 3600 }),
                                    };
                                  })}
                                >
                                  {(["acid", "cold", "fire", "lightning", "thunder"] as DamageType[]).map((type) => (
                                    <option key={type} value={type}>{DAMAGE_TYPE_LABELS[type]}</option>
                                  ))}
                                </select>
                              </label>
                              <button
                                type="button"
                                aria-pressed={character.concentrationSpell.targetIsSelf === true}
                                onClick={() => setCharacter((current) => {
                                  const active = current.concentrationSpell;
                                  if (!active || active.spellId !== "protection-from-energy") return current;
                                  const updated = { ...active, targetIsSelf: active.targetIsSelf !== true, damageType: active.damageType ?? "fire" };
                                  return {
                                    ...current,
                                    concentrationSpell: updated,
                                    activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], { ...updated, remainingSeconds: updated.remainingSeconds ?? spellDurationSeconds(updated.duration) ?? 3600 }),
                                  };
                                })}
                              >
                                {character.concentrationSpell.targetIsSelf ? "Saját védelem kikapcsolása" : "Saját karakterre alkalmazás"}
                              </button>
                            </>
                          )}
                          {typeof character.concentrationSpell.remainingSeconds === "number" && (
                            <div className="ddb-inline-actions">
                              <button type="button" onClick={() => setCharacter((current) => {
                                const active = current.concentrationSpell;
                                if (!active || typeof active.remainingSeconds !== "number") return current;
                                const remainingSeconds = advanceSpellDuration(active.remainingSeconds, 6);
                                return {
                                  ...current,
                                  concentrationSpell: remainingSeconds > 0 ? { ...active, remainingSeconds } : undefined,
                                  activeDefenses: remainingSeconds > 0
                                    ? syncSpellDefenses(current.activeDefenses ?? [], { spellId: active.spellId, name: active.name, remainingSeconds, targetIsSelf: active.targetIsSelf, damageType: active.damageType })
                                    : removeSpellDefenses(current.activeDefenses ?? [], active.spellId),
                                };
                              })}>Kör lezárása (−6 mp)</button>
                              <button type="button" onClick={() => setCharacter((current) => {
                                const active = current.concentrationSpell;
                                if (!active || typeof active.remainingSeconds !== "number") return current;
                                const remainingSeconds = advanceSpellDuration(active.remainingSeconds, 60);
                                return {
                                  ...current,
                                  concentrationSpell: remainingSeconds > 0 ? { ...active, remainingSeconds } : undefined,
                                  activeDefenses: remainingSeconds > 0
                                    ? syncSpellDefenses(current.activeDefenses ?? [], { spellId: active.spellId, name: active.name, remainingSeconds, targetIsSelf: active.targetIsSelf, damageType: active.damageType })
                                    : removeSpellDefenses(current.activeDefenses ?? [], active.spellId),
                                };
                              })}>1 perc eltelt (−1 perc)</button>
                            </div>
                          )}
                          <button type="button" onClick={() => setCharacter((current) => ({
                            ...current,
                            concentrationSpell: undefined,
                            activeDefenses: current.concentrationSpell
                              ? removeSpellDefenses(current.activeDefenses ?? [], current.concentrationSpell.spellId)
                              : current.activeDefenses,
                          }))}>
                            Összpontosítás befejezése
                          </button>
                        </div>
                      )}
                      {(character.activeSpellEffects ?? []).map((effect) => (
                        <div className="ddb-spellbook-cast-notice" role="status" key={effect.spellId}>
                          <span>
                            <strong>{effect.name}</strong>
                            {effect.targetName ? ` · Célpont: ${effect.targetName}` : ""}
                            {effect.duration ? ` · ${effect.duration}` : ""}
                            {!effect.permanent && ` · ${remainingSpellDurationLabel(effect.remainingSeconds)}`}
                          </span>

                          {(effect.spellId==="barkskin"||effect.spellId==="darkvision")&&(
                            <button type="button" aria-pressed={!!effect.targetIsSelf} onClick={()=>setCharacter(c=>({...c,
                              activeSpellEffects:c.activeSpellEffects?.map(e=>e.spellId===effect.spellId?{...e,targetIsSelf:!e.targetIsSelf}:e)
                            }))}>{effect.targetIsSelf?"Saját hatás levétele":"Magamra alkalmazom"} · {effect.spellId==="barkskin"?"legalább 17 AC":"150 láb sötétlátás"}</button>
                          )}
                          {effect.spellId==="cordon-of-arrows"&&!!effect.arrowsLeft&&(
                            <div>
                              <small>{effect.arrowsLeft} vessző · Ügyesség-mentő NF {8+derived.proficiencyBonus+derived.abilities.wis.modifier} · 30 lábon belülre lépéskor először körönként vagy ott befejezett kör végén</small>
                              {[true,false].map(success=><button type="button" key={String(success)} disabled={!rollReady||pendingRolls>0}
                                onClick={()=>{
                                  setCharacter(c=>({...c,activeSpellEffects:triggerCordon(c.activeSpellEffects??[])}));
                                  if(!success)void performRoll("2d4","Nyílvesszők őrsége · szúró sebzés","damage");
                                }}>{success?"Sikerült · −1 vessző":"Elbukta · −1 vessző és 2d4"}</button>)}
                            </div>
                          )}
                          {effect.spellId === "glyph-of-warding" && (
                            <div className="ddb-inline-editor">
                              <p>A rúna addig marad aktív, amíg el nem oszlatják vagy ki nem váltódik. A kiváltó feltételt írd fel, és a játékasztalnál ellenőrizd, teljesült-e.</p>
                              <label className="ddb-inline-edit">
                                Rúna típusa
                                <select value={effect.glyphMode ?? "explosive"} disabled={Boolean(effect.glyphTriggered)} onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, glyphMode: event.target.value as "explosive" | "spell", glyphSpellId: undefined } : item),
                                }))}>
                                  <option value="explosive">Robbanó rúna</option>
                                  <option value="spell">Varázslatrúna</option>
                                </select>
                              </label>
                              <label className="ddb-inline-edit">
                                Kiváltó feltétel
                                <input value={effect.glyphTrigger ?? ""} disabled={Boolean(effect.glyphTriggered)} placeholder="Pl. amikor kinyitják a ládát" onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, glyphTrigger: event.target.value } : item),
                                }))} />
                              </label>
                              {effect.glyphMode === "explosive" ? (
                                <>
                                  <p>Sebzés: {5 + Math.max(0, (effect.slotLevel ?? 3) - 3)}d8. A területen lévők Ügyesség mentőt dobnak; siker esetén fele sebzés.</p>
                                  <label className="ddb-inline-edit">
                                    Sebzéstípus
                                    <select value={effect.damageType ?? "acid"} disabled={Boolean(effect.glyphTriggered)} onChange={(event) => setCharacter((current) => ({
                                      ...current,
                                      activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, damageType: event.target.value as DamageType } : item),
                                    }))}>
                                      <option value="acid">Sav</option><option value="cold">Hideg</option><option value="fire">Tűz</option><option value="lightning">Villám</option><option value="thunder">Mennydörgés</option>
                                    </select>
                                  </label>
                                </>
                              ) : (
                                <label className="ddb-inline-edit">
                                  Tárolt, előkészített varázslat (legfeljebb {effect.slotLevel ?? 3}. szint)
                                  <select value={effect.glyphSpellId ?? ""} disabled={Boolean(effect.glyphTriggered)} onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, glyphSpellId: event.target.value || undefined } : item),
                                  }))}>
                                    <option value="">Válassz varázslatot</option>
                                    {derived.spells.filter((spell) => (character.preparedSpellIds ?? []).includes(spell.id) && spell.level > 0 && spell.level <= (effect.slotLevel ?? 3)).map((spell) => (
                                      <option key={spell.id} value={spell.id}>{spellDisplayName(spell)} · {spell.level}. szint</option>
                                    ))}
                                  </select>
                                </label>
                              )}
                              <button type="button" disabled={!rollReady || Boolean(effect.glyphTriggered) || (effect.glyphMode === "spell" && !effect.glyphSpellId)} onClick={() => void rollTriggeredSpellDamage(effect.spellId)}>
                                {effect.glyphMode === "spell" ? "Varázsrúna aktiválása" : "Robbanó rúna sebzésdobása"}
                              </button>
                              {effect.glyphTriggered && <p>A rúna aktiválódott; a varázslat véget ért.</p>}
                            </div>
                          )}
                          {effect.spellId === "guardian-of-faith" && (
                            <div className="ddb-inline-editor">
                              <p>Az ellenség akkor váltja ki a hatást, ha a fordulójában először a szellem 10 lábán belüli helyre lép, vagy ott kezdi a fordulóját. Ügyesség mentő: sikertelenség esetén 20 sugárzó sebzés, siker esetén fél sebzés. A szellem összesen 60 sebzés után eltűnik.</p>
                              <button type="button" disabled={!rollReady} onClick={() => void rollTriggeredSpellDamage(effect.spellId)}>20 sugárzó sebzés dobása</button>
                              <label className="ddb-inline-edit">
                                Eddig okozott sebzés (60-nál eltűnik)
                                <input
                                  type="number"
                                  min="0"
                                  max="60"
                                  value={effect.damageDealt ?? 0}
                                  onChange={(event) => {
                                    const value = Math.max(0, Math.min(60, Math.floor(Number(event.target.value) || 0)));
                                    setCharacter((current) => ({
                                      ...current,
                                      activeSpellEffects: value >= 60
                                        ? removeActiveSpellEffect(current.activeSpellEffects ?? [], effect.spellId)
                                        : (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, damageDealt: value } : item),
                                    }));
                                  }}
                                />
                              </label>
                            </div>
                          )}
                          {effect.spellId === "bestow-curse" && (
                            <div className="ddb-inline-editor">
                              <p>Válaszd ki, melyik átokhatást alkalmaztad a célpontra. A negyedik lehetőség esetén minden alkalommal, amikor támadódobással vagy varázslattal sebzést okozol neki, további 1d8 nekrotikus sebzést szenved.</p>
                              <label className="ddb-inline-edit">
                                Átokhatás
                                <select
                                  value={effect.curseOption ?? "ability"}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, curseOption: event.target.value as "ability" | "attacks" | "dodge" | "extraDamage" } : item),
                                  }))}
                                >
                                  <option value="ability">Hátrány egy választott képesség próbáira és mentődobásaira</option>
                                  <option value="attacks">Hátrány a célpont támadásaira ellened</option>
                                  <option value="dodge">Bölcsesség mentő vagy Kitérés akció a kör elején</option>
                                  <option value="extraDamage">További 1d8 nekrotikus sebzés támadódobás vagy varázslat okozta sebzéskor</option>
                                </select>
                              </label>
                              {effect.curseOption === "extraDamage" && (
                                <button type="button" disabled={!rollReady} onClick={() => void rollTriggeredSpellDamage(effect.spellId)}>
                                  1d8 nekrotikus sebzés dobása (amikor sebzést okozol)
                                </button>
                              )}
                            </div>
                          )}
                          {effect.spellId === "geas" && (
                            <div className="ddb-inline-editor">
                              <p>Amíg a célpont Bűvölt állapotban van, ha közvetlenül a parancsod ellen cselekszik, 5d10 pszichikus sebzést szenved. Ez a sebzés legfeljebb naponta egyszer következhet be.</p>
                              <button type="button" disabled={!rollReady || Boolean(effect.dailyDamageUsed)} onClick={() => void rollTriggeredSpellDamage(effect.spellId)}>
                                {effect.dailyDamageUsed ? "A napi sebzés már aktiválódott" : "5d10 pszichikus sebzés dobása"}
                              </button>
                              {effect.dailyDamageUsed && (
                                <button type="button" onClick={() => setCharacter((current) => ({
                                  ...current,
                                  activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === "geas" ? { ...item, dailyDamageUsed: false } : item),
                                }))}>Új játéknap – napi korlát visszaállítása</button>
                              )}
                            </div>
                          )}
                          {effect.spellId === "forbiddance" && (
                            <div className="ddb-inline-editor">
                              <p>A kiválasztott lénytípusok lényei 5d10 sebzést szenvednek, ha a saját fordulójukban először belépnek a területre, vagy ott fejezik be a fordulójukat. A jelszót ismerő lény nem szenved sebzést.</p>
                              <strong>Érintett lénytípusok</strong>
                              {([
                                ["aberration", "Aberrációk"],
                                ["celestial", "Égi lények"],
                                ["elemental", "Elementálok"],
                                ["fey", "Tündérek"],
                                ["fiend", "Démonok"],
                                ["undead", "Élőholtak"],
                              ] as const).map(([type, label]) => (
                                <label className="ddb-inline-edit" key={type}>
                                  <input
                                    type="checkbox"
                                    checked={(effect.creatureTypes ?? []).includes(type)}
                                    onChange={(event) => setCharacter((current) => ({
                                      ...current,
                                      activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId !== effect.spellId ? item : {
                                        ...item,
                                        creatureTypes: event.target.checked
                                          ? [...new Set([...(item.creatureTypes ?? []), type])]
                                          : (item.creatureTypes ?? []).filter((entry) => entry !== type),
                                      }),
                                    }))}
                                  />
                                  {label}
                                </label>
                              ))}
                              <label className="ddb-inline-edit">
                                Sebzés típusa
                                <select
                                  value={effect.damageType === "necrotic" ? "necrotic" : "radiant"}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? { ...item, damageType: event.target.value as DamageType } : item),
                                  }))}
                                >
                                  <option value="radiant">Sugárzó</option>
                                  <option value="necrotic">Nekrotikus</option>
                                </select>
                              </label>
                              <button type="button" disabled={!rollReady || !(effect.creatureTypes?.length)} onClick={() => void rollTriggeredSpellDamage(effect.spellId)}>5d10 sebzés dobása</button>
                            </div>
                          )}
                          {["protection-from-poison", "protection-from-energy", "warding-bond", "feign-death", "death-ward", "fire-shield"].includes(effect.spellId) && (
                            <>
                              {effect.spellId === "fire-shield" && (
                                <label className="ddb-inline-edit">
                                  Pajzstípus
                                  <select
                                    value={effect.damageType ?? ""}
                                    onChange={(event) => setCharacter((current) => {
                                      const active = (current.activeSpellEffects ?? []).find((item) => item.spellId === effect.spellId);
                                      if (!active) return current;
                                      const updated = { ...active, damageType: event.target.value ? event.target.value as DamageType : undefined };
                                      return {
                                        ...current,
                                        activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? updated : item),
                                        activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], updated),
                                      };
                                    })}
                                  >
                                    <option value="">Válassz pajzstípust</option>
                                    <option value="cold">Meleg pajzs – Hideg ellenállás, 2d8 Tűz sebzés</option>
                                    <option value="fire">Hideg pajzs – Tűz ellenállás, 2d8 Hideg sebzés</option>
                                  </select>
                                </label>
                              )}
                              {effect.spellId === "fire-shield" && (
                                <button
                                  type="button"
                                  disabled={!rollReady || (effect.damageType !== "cold" && effect.damageType !== "fire")}
                                  onClick={() => void rollTriggeredSpellDamage(effect.spellId)}
                                >
                                  2d8 reaktív sebzés dobása (közelharci találatkor)
                                </button>
                              )}
                              {effect.spellId === "protection-from-energy" && (
                                <label className="ddb-inline-edit">
                                  Választott sebzéstípus
                                  <select
                                    value={effect.damageType ?? "fire"}
                                    onChange={(event) => setCharacter((current) => {
                                      const active = (current.activeSpellEffects ?? []).find((item) => item.spellId === effect.spellId);
                                      if (!active) return current;
                                      const updated = { ...active, damageType: event.target.value as DamageType };
                                      return {
                                        ...current,
                                        activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? updated : item),
                                        activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], updated),
                                      };
                                    })}
                                  >
                                    {(["acid", "cold", "fire", "lightning", "thunder"] as DamageType[]).map((type) => (
                                      <option key={type} value={type}>{DAMAGE_TYPE_LABELS[type]}</option>
                                    ))}
                                  </select>
                                </label>
                              )}
                              <button
                                type="button"
                                aria-pressed={effect.targetIsSelf === true}
                                onClick={() => setCharacter((current) => {
                                  const active = (current.activeSpellEffects ?? []).find((item) => item.spellId === effect.spellId);
                                  if (!active) return current;
                                  const applyingToSelf = active.targetIsSelf !== true;
                                  const updated = { ...active, targetIsSelf: applyingToSelf };
                                  return {
                                    ...current,
                                    ...(active.spellId === "aid" && active.hpBonus
                                      ? { hp: adjustAidHitPoints(current.hp, applyingToSelf ? active.hpBonus : -active.hpBonus) }
                                      : {}),
                                    activeSpellEffects: (current.activeSpellEffects ?? []).map((item) => item.spellId === effect.spellId ? updated : item),
                                    activeDefenses: syncSpellDefenses(current.activeDefenses ?? [], updated),
                                  };
                                })}
                              >
                                {effect.targetIsSelf ? (effect.spellId === "aid" ? "Segítség bónuszának levétele" : effect.spellId === "fire-shield" ? "Saját Tűzpajzs kikapcsolása" : "Saját védelem kikapcsolása") : effect.spellId === "aid" ? `Saját karakterre alkalmazás (+${effect.hpBonus ?? 0} ÉP)` : "Saját karakterre alkalmazás"}
                              </button>
                              {effect.spellId === "death-ward" && effect.targetIsSelf && (
                                <div className="ddb-inline-editor" role="status">
                                  <p>A Halálőrség (Death Ward) 8 órán át véd: az első alkalommal, amikor a karakter 0 Életerőre csökkenne, helyette 1 Életerőn marad, és a varázslat véget ér. Az azonnali halált okozó, sebzés nélküli hatást is semlegesíti, majd véget ér.</p>
                                  <button type="button" onClick={() => setCharacter((current) => ({
                                    ...current,
                                    activeSpellEffects: removeActiveSpellEffect(current.activeSpellEffects ?? [], effect.spellId),
                                  }))}>Halálőrség elhasználása</button>
                                </div>
                              )}
                            </>
                          )}
                          <div className="ddb-inline-actions">
                            <button type="button" onClick={() => setCharacter((current) => {
                              const nextEffects = advanceActiveSpellEffect(current.activeSpellEffects ?? [], effect.spellId, 6);
                              const nextEffect = nextEffects.find((item) => item.spellId === effect.spellId);
                              return {
                                ...current,
                                ...(effect.spellId === "aid" && effect.targetIsSelf && !nextEffect && effect.hpBonus
                                  ? { hp: adjustAidHitPoints(current.hp, -effect.hpBonus) }
                                  : {}),
                                activeSpellEffects: nextEffects,
                                activeDefenses: nextEffect
                                  ? syncSpellDefenses(current.activeDefenses ?? [], nextEffect)
                                  : removeSpellDefenses(current.activeDefenses ?? [], effect.spellId),
                              };
                            })}>Kör lezárása (−6 mp)</button>
                            <button type="button" onClick={() => setCharacter((current) => {
                              const nextEffects = advanceActiveSpellEffect(current.activeSpellEffects ?? [], effect.spellId, 60);
                              const nextEffect = nextEffects.find((item) => item.spellId === effect.spellId);
                              return {
                                ...current,
                                ...(effect.spellId === "aid" && effect.targetIsSelf && !nextEffect && effect.hpBonus
                                  ? { hp: adjustAidHitPoints(current.hp, -effect.hpBonus) }
                                  : {}),
                                activeSpellEffects: nextEffects,
                                activeDefenses: nextEffect
                                  ? syncSpellDefenses(current.activeDefenses ?? [], nextEffect)
                                  : removeSpellDefenses(current.activeDefenses ?? [], effect.spellId),
                              };
                            })}>1 perc eltelt (−1 perc)</button>
                            <button type="button" onClick={() => setCharacter((current) => ({
                              ...current,
                              activeSpellEffects: removeActiveSpellEffect(current.activeSpellEffects ?? [], effect.spellId),
                              activeDefenses: removeSpellDefenses(current.activeDefenses ?? [], effect.spellId),
                            }))}>Hatás megszüntetése</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              {pendingBlessedHealer && (
                <div className="ddb-inline-editor" role="status">
                  <strong>Áldott gyógyító · {pendingBlessedHealer.spellName}</strong>
                  <p>
                    A varázslat varázslathely felhasználásával másik lényt gyógyított?
                    Ha igen, {pendingBlessedHealer.bonus} ÉP-t visszanyersz.
                  </p>
                  <div className="ddb-inline-actions">
                    <button
                      type="button"
                      onClick={() => {
                        const healing = pendingBlessedHealer.bonus;
                        setCharacter((current) => ({
                          ...current,
                          hp: {
                            ...current.hp,
                            current: Math.min(current.hp.max, current.hp.current + healing),
                          },
                        }));
                        setPendingBlessedHealer(null);
                      }}
                    >
                      Igen · ÉP visszanyerése
                    </button>
                    <button type="button" onClick={() => setPendingBlessedHealer(null)}>
                      Nem · Elvetés
                    </button>
                  </div>
                </div>
              )}
              {wildLevel(character)>0&&<WildPanel c={character} change={setCharacter} busy={!rollReady||pendingRolls>0}
                log={logWild} choice={wildChoice} select={setWildChoice}/>}
              {dragonLevel(character)>0&&<DragonPanel c={character} change={setCharacter} spells={contentSpells}
                cha={derived.abilities.cha.modifier} busy={!rollReady||pendingRolls>0}
                cast={spell=>void castSpell(spell,false,false,undefined,false,false,undefined,undefined,false,false,false,false,true)}/>}
              {clockLevel(character)>0&&<ClockPanel c={character} change={setCharacter} cha={derived.abilities.cha.modifier}
                busy={!rollReady||pendingRolls>0} draw={async(formula,label)=>(await performRoll(formula,label,"check"))?.total}/>}
              {aberrantLevel(character)>0&&<AberrantPanel c={character} change={setCharacter} spells={contentSpells} busy={!rollReady||pendingRolls>0}
                dc={8+derived.proficiencyBonus+derived.abilities.cha.modifier} cha={derived.abilities.cha.modifier} plan={metaPlan}
                ward={mindWard} protect={setMindWard} cast={spell=>void castSpell(spell,false,false,undefined,false,false,undefined,undefined,false,false,false,true)}
                roll={async()=>(await performRoll("5d10","Térroppantás · erősebzés","damage"))?.total}/>}
              {archLevel(character)>=3&&<ArchfeyPanel c={character} change={setCharacter} rows={contentSpells}
                cha={derived.abilities.cha.modifier} dc={8+derived.proficiencyBonus+derived.abilities.cha.modifier}
                slot={derived.spellSlots.find(s=>s.id==="pact-slot")} paid={derived.spellSlots.some(s=>s.level>=2&&s.current>0)}
                busy={!rollReady||pendingRolls>0||hasIncapacitatingCondition(character.conditions)}
                pending={archPending} close={()=>setArchPending(null)}
                roll={(formula,label)=>performRoll(formula,label,formula==="1d10"?"heal":"damage")}
                cast={mode=>{
                  const spell=contentSpells.find(s=>s.id==="misty-step");
                  if(spell)void castSpell(spell,false,false,undefined,false,false,undefined,undefined,false,false,false,false,false,"",undefined,mode);
                }}/>}
              {illusionist(character)>=3&&<IllusionistPanel c={character} change={setCharacter} slots={derived.spellSlots} spells={contentSpells}
                busy={pendingRolls>0||!rollReady} cast={s=>void castSpell(s,false,false,"phantasm")}/>}
              {diviner(character)>=3&&<DivinerPanel c={character} change={setCharacter} busy={pendingRolls>0||!rollReady}
                log={(name,value)=>logWild({label:"Jóslat · "+name,formula:"1d20",dice:[{qty:1,sides:20,values:[value]}],modifier:0,total:value,kind:"check",mode:"normal",critical:false,time:Date.now()})}
                see={()=>{const s=contentSpells.find(row=>eyeSpell(character,row.id));if(s)void castSpell(s,false,false,"wizard-free");}}/>}
              {abjurer(character)>=3&&<AbjurerPanel c={character} d={derived} change={setCharacter}
                check={()=>void performRoll("1d20"+signed(derived.abilities.int.modifier+derived.proficiencyBonus),"Varázstörő · Mágia eloszlatása","check")}/>}
              {wizardLevel>0&&<WizardBook c={character} d={derived} spells={contentSpells} change={setCharacter}/>}
              {warlockLevel(character)>0&&<PactBookPanel c={character} change={setCharacter} spells={contentSpells} busy={!rollReady||pendingRolls>0}
                cast={spell=>void castSpell(spell,false,false,undefined,false,false,undefined,undefined,false,false,false,false,false,"arcanum")}/>}
              {warlockLevel(character)>0&&<PrayerPanel cha={derived.abilities.cha.modifier} invoke={(id,spellId,familiar)=>{
            const spell=contentSpells.find(s=>s.id===spellId);
            if(spell)void castSpell(spell,false,false,undefined,false,false,undefined,undefined,false,false,false,false,false,id,familiar);
          }} c={character} change={setCharacter} spells={contentSpells} feats={feats} known={knownIds}/>}
          {warlockLevel(character)>0&&<PactPanel c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0} notice={setSpellCastNotice}/>}
              {mageTier>0&&<MagePanel c={character} d={derived} change={setCharacter} busy={pendingRolls>0} plan={metaPlan} select={planMeta} element={metaElement} setElement={setMetaElement} notice={mageNotice}/>}
              {(mageTier>0 || trickster > 0 || isEldritchKnight || bardLevel > 0 || druidLevel > 0 || clericLevel > 0) && (
              <details className="book-management" open={readySpells.length === 0}>
                <summary>Varázslatok kiválasztása és előkészítése</summary>
              {mageTier>0&&<MageBook c={character} change={setCharacter} spells={contentSpells}/>}
              {trickster>0 && <TrickBook c={character} change={setCharacter} spells={contentSpells} dc={trickDC}/>}
              {isEldritchKnight && (
                <EldritchKnightSpellbook
                  character={character}
                  spells={contentSpells}
                  onCharacterChange={setCharacter}
                  availableSlots={(spell) => availableSpellSlots(spell).map((slot) => slot.level)}
                  onCast={(spell, slotLevel) => void castSpell(spell, false, false, slotLevel)}
                />
              )}
              {bardLevel > 0 && (
                <BardSpellbook
                  character={character}
                  spells={contentSpells}
                  onCharacterChange={setCharacter}
                  onCast={(spell, viaMantle) => void castSpell(spell, false, false, undefined, viaMantle)}
                />
              )}
              {druidClassLevel(character) > 0 && (
                <DruidSpellbook
                  character={character}
                  spells={contentSpells}
                  onCharacterChange={setCharacter}
                  onCast={(spell) => void castSpell(spell)}
                />
              )}
              {clericLevel > 0 && (
                <section className="ddb-cleric-spellbook" aria-label="Papi varázskönyv">
                  <div className="ddb-spellbook-toolbar">
                    <input
                      type="search"
                      value={clericSpellSearch}
                      onChange={(event) => setClericSpellSearch(event.target.value)}
                      placeholder="Varázslat keresése név vagy leírás alapján…"
                      aria-label="Papi varázslatok keresése"
                    />
                    <select
                      value={clericSpellLevelFilter}
                      onChange={(event) => setClericSpellLevelFilter(event.target.value)}
                      aria-label="Varázslatszint szűrése"
                    >
                      <option value="all">Minden szint</option>
                      <option value="0">Varázstrükkök</option>
                      {Array.from({ length: 9 }, (_, index) => (
                        <option key={index + 1} value={String(index + 1)}>{index + 1}. szint</option>
                      ))}
                    </select>
                  </div>

                  <div className="ddb-spellbook-limits">
                    <span>Varázstrükkök: {selectedCantripIds.length}/{clericCantripMax}</span>
                    <span>Előkészített varázslatok: {preparedSpellIds.length}/{clericPreparedMax}</span>
                    <span>Bölcsesség módosító: {signed(derived.abilities.wis.modifier)}</span>
                  </div>
                  <section className="ddb-prepared-spells" aria-label="Előkészített varázslatok">
                    <h4>Előkészített varázslatok</h4>
                    {clericSpellList.filter((spell) => spell.level > 0 && spell.level <= clericMaxSpellLevel && preparedSpellIds.includes(spell.id)).length > 0 ? (
                      <div className="ddb-prepared-spell-list">
                        {clericSpellList.filter((spell) => spell.level > 0 && spell.level <= clericMaxSpellLevel && preparedSpellIds.includes(spell.id)).map((spell) => (
                          <div className="ddb-prepared-spell" key={spell.id}>
                            <div className="ddb-prepared-spell-main">
                              <strong>{spellDisplayName(spell)}</strong>
                              <small>{spell.level}. szint · {spell.school ?? "Iskola nincs megadva"} · Előkészítve</small>
                              <button
                                type="button"
                                className="ddb-spellbook-detail-button"
                                aria-expanded={expandedClericSpellId === `prepared:${spell.id}`}
                                onClick={() => setExpandedClericSpellId(expandedClericSpellId === `prepared:${spell.id}` ? null : `prepared:${spell.id}`)}
                              >
                                {expandedClericSpellId === `prepared:${spell.id}` ? "Leírás elrejtése" : "Részletes leírás"}
                              </button>
                            </div>
                            <button type="button" disabled={!rollReady || !canCastClericSpell(character, spell, clericAutomaticSpellIds) || availableSpellSlot(spell, selectedSpellSlotLevels[spell.id]) === undefined} onClick={() => void castSpell(spell, false, false, selectedSpellSlotLevels[spell.id])}>
                              Elmondás
                            </button>
                            {expandedClericSpellId === `prepared:${spell.id}` && (
                              <div className="ddb-spellbook-details ddb-prepared-spell-details">
                                <p>{spell.description || "Ehhez a varázslathoz még nincs leírás."}</p>
                                <div className="ddb-spellbook-metadata">
                                  <span>Varázslási idő: {spell.castingTime}</span>
                                  <span>Hatótáv: {pactRange(character,spell)}</span>
                                  <span>Időtartam: {spell.duration ?? "—"}</span>
                                  <span>Összetevők: {[
                                    spell.components.verbal ? "V" : "",
                                    spell.components.somatic ? "S" : "",
                                    spell.components.material ? "M" : "",
                                  ].filter(Boolean).join(", ") || "—"}{spell.components.material && spell.components.materialDescription ? ` · ${spell.components.materialDescription}` : ""}</span>
                                  <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
                                  {spell.ritual && <span>Rituálé: +10 perc, varázshely nélkül</span>}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="ddb-muted">Még nincs kiválasztott varázslat.</p>
                    )}
                  </section>
                  <section className="ddb-prepared-spells" aria-label="Mindig előkészített doménvarázslatok">
                    <h4>Mindig előkészített doménvarázslatok</h4>
                    <p className="ddb-muted">Ezek nem számítanak bele az előkészíthető varázslatok keretébe.</p>
                    {contentSpells.filter((spell) => spell.level > 0 && spell.level <= clericMaxSpellLevel && clericDomainIds.includes(spell.id)).length > 0 ? (
                      <div className="ddb-prepared-spell-list">
                        {contentSpells.filter((spell) => spell.level > 0 && spell.level <= clericMaxSpellLevel && clericDomainIds.includes(spell.id)).map((spell) => (
                          <div className="ddb-prepared-spell" key={spell.id}>
                            <div className="ddb-prepared-spell-main">
                              <strong>{spellDisplayName(spell)}</strong>
                              <small>{spell.level}. szint · {spell.school ?? "Iskola nincs megadva"} · Mindig előkészített doménvarázslat</small>
                              <button type="button" className="ddb-spellbook-detail-button" aria-expanded={expandedClericSpellId === `domain:${spell.id}`} onClick={() => setExpandedClericSpellId(expandedClericSpellId === `domain:${spell.id}` ? null : `domain:${spell.id}`)}>
                                {expandedClericSpellId === `domain:${spell.id}` ? "Leírás elrejtése" : "Részletes leírás"}
                              </button>
                            </div>
                            <button type="button" disabled={!rollReady || !canCastClericSpell(character, spell, clericAutomaticSpellIds) || availableSpellSlot(spell, selectedSpellSlotLevels[spell.id]) === undefined} onClick={() => void castSpell(spell, false, false, selectedSpellSlotLevels[spell.id])}>Elmondás</button>
                            {expandedClericSpellId === `domain:${spell.id}` && (
                              <div className="ddb-spellbook-details ddb-prepared-spell-details">
                                <p>{spell.description || "Ehhez a varázslathoz még nincs leírás."}</p>
                                <div className="ddb-spellbook-metadata">
                                  <span>Varázslási idő: {spell.castingTime}</span>
                                  <span>Hatótáv: {pactRange(character,spell)}</span>
                                  <span>Időtartam: {spell.duration ?? "—"}</span>
                                  <span>Összetevők: {[spell.components.verbal ? "V" : "", spell.components.somatic ? "S" : "", spell.components.material ? "M" : ""].filter(Boolean).join(", ") || "—"}{spell.components.material && spell.components.materialDescription ? ` · ${spell.components.materialDescription}` : ""}</span>
                                  <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
                                  {spell.ritual && <span>Rituálé: +10 perc, varázshely nélkül</span>}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="ddb-muted">Ehhez a doménhez még nincs feloldott varázslat az adatbázisban.</p>
                    )}
                  </section>
                  <section className="ddb-prepared-spells ddb-compact-spell-picker" aria-label="Választható papi varázslatok">
                    <h4>Választható varázslatok</h4>
                    <label className="ddb-field">Varázslat kiválasztása
                      <select value={selectedClericSpellId} onChange={(event) => setSelectedClericSpellId(event.target.value)}>
                        <option value="">Válassz varázslatot…</option>
                        {filteredClericSpells.map((spell) => (
                          <option key={spell.id} value={spell.id}>
                            {spellDisplayName(spell)} · {spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"}
                          </option>
                        ))}
                      </select>
                    </label>
                    {(() => {
                      const spell = filteredClericSpells.find((entry) => entry.id === selectedClericSpellId);
                      if (!spell) return <p className="ddb-muted">Válassz egy varázslatot a teljes leírás megtekintéséhez.</p>;
                      const extraCantrip = spell.level === 0 && character.divineOrder === "thaumaturge" && character.divineOrderCantripId === spell.id;
                      const automatic = clericAutomaticSpellIds.includes(spell.id) || extraCantrip;
                      const canCast = canCastClericSpell(character, spell, clericAutomaticSpellIds);
                      const manuallySelected = spell.level === 0
                        ? (character.spellIds ?? []).includes(spell.id)
                        : (character.preparedSpellIds ?? []).includes(spell.id);
                      const levelAllowed = spell.level === 0 || spell.level <= clericMaxSpellLevel;
                      const limitReached = spell.level === 0
                        ? selectedCantripIds.length >= clericCantripMax
                        : preparedSpellIds.length >= clericPreparedMax;
                      const slotOptions = availableSpellSlots(spell);
                      const slot = availableSpellSlot(spell, selectedSpellSlotLevels[spell.id]);
                      const components = [
                        spell.components.verbal ? "V" : "",
                        spell.components.somatic ? "S" : "",
                        spell.components.material ? "M" : "",
                      ].filter(Boolean).join(", ");
                      return (
                        <div className="ddb-compact-spell-preview">
                          <strong>{spellDisplayName(spell)}</strong>
                          <small>{spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"} · {spell.school ?? "Iskola nincs megadva"}</small>
                          <div className="ddb-spellbook-details ddb-prepared-spell-details">
                            <p>{spell.description || "Ehhez a varázslathoz még nincs leírás."}</p>
                            <div className="ddb-spellbook-metadata">
                              <span>Varázslási idő: {spell.castingTime}</span>
                              <span>Hatótáv: {pactRange(character,spell)}</span>
                              <span>Időtartam: {spell.duration ?? "—"}</span>
                              <span>Összetevők: {components || "—"}{spell.components.material && spell.components.materialDescription ? " · " + spell.components.materialDescription : ""}</span>
                              <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
                              {spell.ritual && <span>Rituálé: +10 perc, varázshely nélkül</span>}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="ddb-spellbook-select-button"
                            disabled={automatic || (!manuallySelected && (!levelAllowed || limitReached))}
                            onClick={() => setCharacter((current) => toggleClericSpell(current, spell, clericSpellList, clericAutomaticSpellIds))}
                          >
                            {automatic ? "Automatikusan előkészítve" : manuallySelected ? "Eltávolítás" : spell.level === 0 ? "Kiválasztás" : "Előkészítés"}
                          </button>
                          {slotOptions.filter((option) => option.level > spell.level).length > 0 && (
                            <label className="ddb-spell-slot-picker">
                              Varázshely szintje
                              <select
                                value={String(slot?.level ?? "")}
                                disabled={!rollReady || !canCast}
                                onChange={(event) => setSelectedSpellSlotLevels((current) => ({ ...current, [spell.id]: Number(event.target.value) }))}
                              >
                                {slotOptions.map((option) => (
                                  <option key={option.id} value={option.level}>
                                    {option.level}. szint · {option.current}/{option.max} elérhető
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          {spellTargetCountForSlot(spell, slot?.level ?? spell.level) !== undefined && (
                            <small className="ddb-muted">Célpontok: legfeljebb {spellTargetCountForSlot(spell, slot?.level ?? spell.level)}</small>
                          )}
                          <div className="ddb-spellbook-entry-actions">
                            <button type="button" className="ddb-spellbook-cast-button"
                              disabled={!rollReady || !canCast || (spell.level > 0 && slot === undefined)}
                              onClick={() => void castSpell(spell, false, false, selectedSpellSlotLevels[spell.id])}>
                              Elmondás{slot ? " · " + slot.level + ". szint" : ""}
                            </button>
                            {spell.ritual && spell.level > 0 && (
                              <button type="button" className="ddb-spellbook-ritual-button"
                                disabled={!rollReady || !canCast}
                                onClick={() => void castSpell(spell, false, true)}>
                                Rituáléként (+10 perc)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                    {filteredClericSpells.length === 0 && <p className="ddb-empty-spellbook">Nincs a keresésnek megfelelő varázslat.</p>}
                  </section>
                </section>
              )}
              </details>)}
            </article>
          )}

          <article className="ddb-panel ddb-attacks-panel">
            <div className="ddb-panel-heading">
              <div>
                <span className="ddb-eyebrow">DOBÁSOK</span>
                <h3>Támadások</h3>
              </div>
              <button type="button" className="ddb-secondary-button" disabled={(hasWarMagic||craftTier(character)>0||captainTier(character)>0||character.classLevels.some(x=>x.classId==="alchemist")||wizardLevel>0||warlockLevel(character)>0||mageTier>0||monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0) && pendingRolls > 0} onClick={() => {
                  if(monkLevel>0){
                  sourceStrike(null);setMonkStunningHitConfirmed(false);setMonkStunningPendingSave(false);
                  setMonkDeflectCanRedirect(false);setMonkDeflectRemainingDamage(null);setMonkDeflectRedirectRoll(null);
                  setMonkSlowFallRemainingDamage(null);setMonkEvasionRemainingDamage(null);
                  if(monkUncannyMetabolismOffered){setCharacter(prev=>recoverPerfectFocus(prev,monkLevel,initiativeFocus ?? undefined));setInitiativeFocus(null);}
                }
                  setWarMagicSourceChoice("normal");
                  setCharacter((current) => {
                    const barbarianLevel = current.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                    const rageTurn = advanceBarbarianRageTurn(
                      barbarianLevel,
                      current.barbarianRageActive === true,
                      current.barbarianRageExtensionDue === true,
                      current.barbarianRageExtendedThisTurn === true,
                    );
                    const rageEnded = current.barbarianRageActive === true && !rageTurn.active;
                    const rageOfTheGodsRoundsElapsed = current.barbarianZealotRageOfTheGodsActive === true
                      ? Math.min(10, (current.barbarianZealotRageOfTheGodsRoundsElapsed ?? 0) + 1)
                      : (current.barbarianZealotRageOfTheGodsRoundsElapsed ?? 0);
                    const rageOfTheGodsExpired = current.barbarianZealotRageOfTheGodsActive === true && rageOfTheGodsRoundsElapsed >= 10;
                    return {
                      ...tickMutation(current),...startDagger(current),...holyStart(current),...pirateTurn(current,true),craftFlight:false,integratedUsed:false,wallRounds:tickWall(current),lionTarget:undefined,lionHit:undefined,lionGuard:undefined,lionRefund:false,dragonBanner:tickDragon(current),bombTurn:undefined,timedBombs:startTimers(current),eagleEyeUsed:false,captainLeader:false,captainBlitz:false,captainStrike:false,xeno:advanceXeno(current),ranch:advanceRanch(current,6),
                      barbarianZealotRageOfTheGodsRoundsElapsed: rageOfTheGodsRoundsElapsed,
                      ...(rageOfTheGodsExpired ? { barbarianZealotRageOfTheGodsActive: false } : {}),
                      barbarianRageActive: rageTurn.active,
                      barbarianRageExtensionDue: rageTurn.extensionDue,
                      barbarianRageExtendedThisTurn: rageTurn.extendedThisTurn,
                      ...(rageEnded ? {
                        barbarianWorldTreeTravel150UsedThisRage: false,
                        barbarianWildHeartLionAuraApplied: false,
                        barbarianWorldTreeVitalitySurgeAvailable: false,
                        barbarianZealotFanaticalFocusUsedThisRage: false,
                      } : {}),

                      miracleSerum:false,
                      bladeUsed:false,plate:current.plate?{...current.plate,guard:0,slam:false,challenge:false}:undefined,guildStrike:undefined,guildShield:false,turnActionUsage: { action: false, bonusAction: false, reaction: false },
                      ...(hasWarMagic||craftTier(character)>0||captainTier(character)>0||character.classLevels.some(x=>x.classId==="alchemist")||wizardLevel>0||warlockLevel(character)>0||mageTier>0||monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0 ? { realObjects:tickReality(current),paladinGuard:undefined,paladinLightSources:[],paladinLightUsed:false,fighterChampionTurnStarted: true,portentUsed:false,archVeil:false, hurlTurn:false,radiantUsed:false,pactUsed:[],ordinaryWeaponUsed:false,monkAttacksUsed:0,monkOtherAction:false } : {}),
                    paladinSenseRounds:tickDivineSense(current),...tickDevotion(current),...tickGlory(current),...tickVengeance(current),...resetRogue,...mageTurn,soulSecond:false,...resetShots(current),...beastTick(current),...beginGloom(current),...clearHunter,feyHits:[],rangerVeil:Math.max(0,(current.rangerVeil??0)-1),...tickElder(current,derived.hitPoints.max),
                      fighterActionSurgeUsedThisTurn: false, fighterEldritchKnightArcaneChargeUsedThisTurn: false, fighterEldritchKnightAttackActions: {},
                      druidWildResurgenceUsedThisTurn: false,
                      druidPrimalStrikeUsedThisTurn: false,
                      druidMoonlightStepAdvantageUntilTurnEnd: false,
                      druidLunarFormUsedThisTurn: false,
                      barbarianFrenzyUsedThisTurn: false,
                      barbarianDivineFuryUsedThisTurn: false,
                      barbarianBrutalStrikeUsedThisTurn: false,
                      barbarianWorldTreeLifeGivingForceUsedThisTurn: false,
                      barbarianWorldTreeBranchesReactionUsed: false,
                      barbarianZealotRescueReactionUsedThisRound: false,
                      barbarianRecklessAttackActive: false,
                      barbarianFirstAttackRollMadeThisTurn: false,
                      barbarianWildHeartWolfTargetNearby: false,
                      barbarianWildHeartEagleBonusActionUsedThisTurn: false,
                      barbarianWorldTreeFreeTeleportAvailable: false,
                      barbarianWorldTreeTeleportUsedThisTurn: false,
                      barbarianWildHeartRamTargetEligible: false,
                      barbarianWildHeartRamProneApplied: false,
                      barbarianInstinctivePounceAvailable: false,
                    };
                  });
                  setBrutalStrikeAttackId(null);
                  setCharacter((current) => ({ ...current, barbarianBerserkerRetaliationUsedThisRound: false }));
                  setBrutalStrikeMessage(null);
                  setPendingCritical({});
    {setPactHit(null);setSmiteHit(null);}
                  setRendReady(false);setPendingAttackContexts({});
                  setBattleMasterAttackOutcome({});
                  setPrecisionRolls({});
                  setPsiStrikeOpportunity(null);
                  setPsiThrustPending(false);
                  setCharacter(current => ({ ...current, psiWarriorStrikeUsedThisTurn: false, psiWarriorGuardedMindAvailable: isPsiWarrior && fighterLevel >= 10 && current.conditions.some(condition => condition === "charmed" || condition === "frightened"), psiWarriorLeapActive: false, psiWarriorBulwarkRounds: Math.max(0, (current.psiWarriorBulwarkRounds ?? 0) - 1), ...(current.subclasses?.fighter === "psi-warrior" && current.concentrationSpell?.spellId === "telekinesis" ? { concentrationSpell: (current.concentrationSpell.remainingSeconds ?? 600) > 6 ? { ...current.concentrationSpell, remainingSeconds: (current.concentrationSpell.remainingSeconds ?? 600) - 6 } : undefined } : {}) }));
                  setOpeningManeuverDrafts({});
                  setHitManeuverConfirmations({});
                  setBattleMasterAcBonuses({ bait: 0, evasive: 0 });
                  setSupportNotice("");
                  setSupportConfirmed(false);
                  setCharacter((current) => ({ ...current, monkFleetClosed:false,monkStrideTargets:undefined,monkEpitomeUsed:false, monkShadowStrikePending:false, monkShadowStepMeleeAdvantage:false, monkShadowDarknessMoveAvailable:current.concentrationSpell?.spellId==="darkness" && !!current.monkShadowDarknessActive && !!current.monkShadowDarknessMapMarkerId, fighterActionSurgeUsedThisTurn: false, fighterEldritchKnightArcaneChargeUsedThisTurn: false, fighterEldritchKnightAttackActions: {}, fighterBattleMasterRelentlessUsedThisTurn: false, fighterBattleMasterLungingDieSides: undefined, monkCloakRounds:Math.max(0,(current.monkCloakRounds??0)-1),monkElementRounds:Math.max(0,(current.monkElementRounds??0)-1),hurlTurn:false,radiantUsed:false,pactUsed:[],ordinaryWeaponUsed:false,monkAttacksUsed:0,monkOtherAction:false,monkStunningStrikeUsedThisTurn: false, monkMercyHandOfHarmUsedThisTurn: false, monkSelfRestorationUsedThisTurn: false, monkMercyFlurryHealingAvailable: false, monkFlurryRemaining: 0, monkMercyFlurryHealingRemaining: 0, monkMercyFlurryHarmWindowActive: false, monkSuperiorDefenseRounds: hasIncapacitatingCondition(current.conditions) ? 0 : Math.max(0, (current.monkSuperiorDefenseRounds ?? 0) - 1) }));
    setElementHit(null);setStrideName("");setStrideId("");
    setHandHit(null);setHandTarget("");setPalmPlane(false);
                  setMercyHit(undefined); setMonkMercyHarmHitConfirmed(false);
                  setDivineStrikeUsed(false);
                  setAttackActionTypes({});
                  setReactionAttacksOnOwnTurn({});
                }}>Új kör · körönkénti képességek visszaállítása</button>
            </div>
              {(monkLevel>0||paladinLevel>0||rangerLevel>0||rogueLevel>0)&&<small>{trackMonk?"Támadás akció · "+budget.remaining+"/"+budget.total+" támadás maradt":"A számláláshoz indítsd el a saját körödet."}</small>}
              {(paladinStyleActive(character,"interception")||paladinStyleActive(character,"protection"))&&
                <PaladinGuard key={character.paladinStyle} c={character} change={setCharacter} rows={targets}
                  pb={derived.proficiencyBonus} ready={pendingRolls===0&&(rollReady||paladinStyleActive(character,"protection"))}
                  reduce={async name=>{
                    if(!reserveResource("paladin-intercept"))return null;
                    try{
                      const result=await performRoll("1d10+"+derived.proficiencyBonus,"Közbelépés · "+name,"check",false,"paladin.interception","normal");
                      return result?.total??null;
                    }finally{releaseResource("paladin-intercept");}
                  }}/>} 
            {(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 5 && (
              <section className="ddb-feature-controls" role="status">
                <strong>Extra Attack · 2 támadás az Attack akcióval</strong>
                <small>Az 5. barbárszinttől, amikor a Támadás akciót választod, kétszer támadhatsz. A két támadást külön-külön indítsd a támadáslistából; ez nem jelent két külön akciót, és nem ad további bónuszakciót vagy reakciót.</small>
              </section>
            )}
            {(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) > 0 && (() => {
              const barbarianLevel = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
              const choiceCount = barbarianWeaponMasteryCount(barbarianLevel);
              const choices = character.barbarianWeaponMasteryChoices ?? [];
              return (
                <section className="ddb-feature-controls">
                  <strong>Fegyvermesterség (Weapon Mastery) · {choices.filter(Boolean).length}/{choiceCount}</strong>
                  <small>Bármely egyszerű vagy hadi közelharci fegyvertípus közül választhatsz. A 4. barbárszinten 3-ra, a 10. szinten 4-re nő a választási keret.</small>
                  {Array.from({ length: choiceCount }, (_, index) => (
                    <label className="ddb-inline-edit" key={index}>
                      {index < 2 ? "Alapválasztás " + (index + 1) : "További választás " + (index - 1)}
                      <select
                        value={choices[index] ?? ""}
                        disabled={Boolean(choices[index]) && character.barbarianWeaponMasteryChangedSinceLongRest === true}
                        onChange={(event) => {
                          const nextChoice = event.target.value;
                          setCharacter((current) => {
                            const currentChoices = current.barbarianWeaponMasteryChoices ?? [];
                            if (nextChoice && currentChoices.some((choice, choiceIndex) => choice === nextChoice && choiceIndex !== index)) return current;
                            const nextChoices = [...currentChoices];
                            nextChoices[index] = nextChoice;
                            return {
                              ...current,
                              barbarianWeaponMasteryChoices: nextChoices,
                              ...(currentChoices[index] ? { barbarianWeaponMasteryChangedSinceLongRest: true } : {}),
                            };
                          });
                        }}
                      >
                        <option value="" disabled={Boolean(choices[index])}>Válassz fegyvertípust</option>
                        {BARBARIAN_WEAPON_MASTERY_WEAPONS.map((weapon) => (
                          <option key={weapon.id} value={weapon.id} disabled={choices.some((choice, choiceIndex) => choice === weapon.id && choiceIndex !== index)}>{weapon.label}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <small>{character.barbarianWeaponMasteryChangedSinceLongRest ? "A hosszú pihenő utáni fegyvercsere már felhasználva." : "Hosszú pihenőnként egy már kiválasztott fegyvertípust lecserélhetsz."}</small>
                </section>
              );
            })()}
            {trickster>0&&<TrickActions c={character} change={setCharacter} spells={contentSpells} dc={trickDC} maxSlot={trickMaxSlot} busy={!rollReady||pendingRolls>0}
              castHand={()=>{
                const hand=contentSpells.find(s=>s.id==="mage-hand");
                if(hand) void castSpell(hand,false,false,undefined,false,false,undefined,undefined,false,true);
              }}/>}
            {soul(character).n>0&&<SoulPanel c={character} change={setCharacter} dex={derived.abilities.dex.modifier} pb={derived.proficiencyBonus}
              busy={!rollReady||pendingRolls>0} last={rollLog[0]} pending={pendingAttackContexts} rolls={precisionRolls}
              attack={a=>void performAttackRoll(a)} damage={a=>void performDamageRoll(a)}
              roll={async(formula,label)=>(await performRoll(formula,label,"check",false,"soulknife","normal"))?.total}
              rend={rendReady} clear={()=>setRendReady(false)}/>}
            {thief>0&&<details className="book-management">
              <summary>Tolvaj · Gyors kezek{thief>=17&&character.thiefInitiative!==undefined?" · Második kör "+(character.thiefInitiative-10):""}</summary>
              <p>Mászás · {derived.climbSpeed} láb. Ugráshoz Erő helyett Ügyességet is használhatsz ({derived.abilities.dex.score}).</p>
              <div className="ddb-feature-controls">
              {["Zárnyitás","Csapda hatástalanítása","Zsebmetszés","Tárgy használata","Varázstárgy használata"].map((name,i)=>
               <button type="button" key={name} disabled={pendingRolls>0||!rollReady||rogueBonus(character,"Gyors kezek")===character}
                onClick={async()=>{
                 if(i<3&&!await performRoll("1d20"+signed(derived.skills["sleight-of-hand"]?.bonus??derived.abilities.dex.modifier),name+" · Kézügyesség","skill",false,"skill.sleight-of-hand"))return;
                 setCharacter(prev=>rogueBonus(prev,"Gyors kezek"));
                 noteThief(name+" · Bónuszakció felhasználva.");
                }}>{name} · Bónuszakció</button>)}
              </div>
              <small>Zárhoz és csapdához tolvajszerszám kell. A tárgy hatását külön alkalmazd.</small>
              {thief>=13&&<>
                <button type="button" disabled={!rollReady||pendingRolls>0} onClick={async()=>{
                 const charge=await performRoll("1d6","Varázstárgy · Töltet","check",false,"thief.charge","normal");
                 if(charge)noteThief(charge.total===6?"A töltetek megmaradnak.":"Vond le a felhasznált tölteteket.");
                }}>Töltet ellenőrzése · 1d6</button>
                <select aria-label="Varázstekercs" value={scrollId} onChange={e=>{setScrollId(e.target.value);setQuickScroll(false)}}>
                 <option value="">Varázstekercs kiválasztása</option>
                 {contentSpells.map(sp=><option key={sp.id} value={sp.id}>{spellDisplayName(sp)} · {sp.level}</option>)}
                </select>
                {contentSpells.filter(sp=>sp.id===scrollId).map(sp=><div key={sp.id}>
                  <small>{sp.castingTime} · {scrollDC(sp.level)?"Intelligencia (Mágiaismeret) NF "+scrollDC(sp.level):"Próba nélkül"}</small>
                  {isOneActionCastingTime(sp.castingTime)&&<label><input type="checkbox" checked={quickScroll} onChange={e=>setQuickScroll(e.target.checked)}/>Gyors kezek · Bónuszakció</label>}
                  <button type="button" disabled={!rollReady||pendingRolls>0} onClick={()=>void castSpell(sp,false,false,undefined,false,false,undefined,undefined,false,quickScroll&&isOneActionCastingTime(sp.castingTime),true)}>Tekercs felolvasása</button>
                </div>)}
              </>}
              {thief>=17&&character.thiefInitiative!==undefined&&<>
                <p>Tolvajreflexek · Első forduló · {character.thiefInitiative} és {character.thiefInitiative-10}</p>
                {character.thiefFirstDone&&!character.fighterChampionTurnStarted&&<button type="button" disabled={pendingRolls>0} onClick={startCharacterTurn}>Második kör megkezdése</button>}
                <button type="button" onClick={()=>setCharacter(prev=>({...prev,thiefInitiative:undefined,thiefFirstDone:false}))}>Első forduló lezárása</button>
              </>}
              <p role="status">{thiefNote}</p>
            </details>}
            {rogueLevel>0&&<RoguePanel poisonRoll={()=>void performRoll("2d6","Mérgezett fegyverek · méregsebzés, ellenállást figyelmen kívül hagy","damage")} c={character} d={derived} change={setCharacter} busy={pendingRolls>0} plan={sneakPlan} setPlan={setSneakPlan}/>}
            {rangerLevel>0&&<RangerChoices c={character} d={derived} spells={contentSpells} change={setCharacter}/>}
            {paladinLevel>=1&&<details className="ddb-feature-controls">
              <summary>Paladin · Fegyvermesterség · {character.paladinWeapons?.filter(Boolean).length??0}/2</summary>
              <small>Hosszú pihenés után mindkét fegyvertípust lecserélheted.</small>
              {[0,1].map(n=><label key={n} className="ddb-inline-edit">Fegyver {n+1}
                <select value={character.paladinWeapons?.[n]??""} disabled={!!character.paladinWeaponLocks?.[n]}
                  onChange={event=>{
                    const id=event.currentTarget.value;
                    setCharacter(prev=>choosePaladinWeapon(prev,n,id));
                  }}>
                  <option value="" disabled>Válassz fegyvertípust</option>
                  {WEAPON_CATALOG.map(w=><option key={w.id} value={w.id} disabled={character.paladinWeapons?.[1-n]===w.id}>
                    {w.name} · {w.mastery.toUpperCase()}
                  </option>)}
                </select>
              </label>)}
            </details>}
            {(character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0) > 0 && (() => {
              const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
              const choiceCount = fighterWeaponMasteryCount(fighterLevel);
              const choices = character.fighterWeaponMasteryChoices ?? [];
              return (
                <section className="ddb-feature-controls">
                  <strong>Fegyvermesterség (Weapon Mastery) · {choices.filter(Boolean).length}/{choiceCount}</strong>
                  <small>Három egyszerű vagy hadi fegyvertípus közül választhatsz, közelharci és távolsági fegyvereket is beleértve. A választási keret a 4., 10. és 16. Harcos-szinten nő eggyel. Hosszú pihenőnként egy korábbi választást cserélhetsz le.</small>
                  {Array.from({ length: choiceCount }, (_, index) => (
                    <label className="ddb-inline-edit" key={index}>
                      Fegyverválasztás {index + 1}
                      <select
                        value={choices[index] ?? ""}
                        disabled={Boolean(choices[index]) && character.fighterWeaponMasteryChangedSinceLongRest === true}
                        onChange={(event) => {
                          const nextChoice = event.target.value;
                          setCharacter((current) => {
                            const currentChoices = current.fighterWeaponMasteryChoices ?? [];
                            if (!nextChoice && currentChoices[index]) return current;
                            if (nextChoice && currentChoices.some((choice, choiceIndex) => choice === nextChoice && choiceIndex !== index)) return current;
                            const nextChoices = [...currentChoices];
                            nextChoices[index] = nextChoice;
                            return {
                              ...current,
                              fighterWeaponMasteryChoices: nextChoices,
                              ...(currentChoices[index] ? { fighterWeaponMasteryChangedSinceLongRest: true } : {}),
                            };
                          });
                        }}
                      >
                        <option value="" disabled={Boolean(choices[index])}>Válassz fegyvertípust</option>
                        {WEAPON_CATALOG.map((weapon) => (
                          <option key={weapon.id} value={weapon.id} disabled={choices.some((choice, choiceIndex) => choice === weapon.id && choiceIndex !== index)}>
                            {weapon.name} ({weapon.englishName}) · {weapon.mastery.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <small>{character.fighterWeaponMasteryChangedSinceLongRest ? "A hosszú pihenő utáni fegyvercsere már felhasználva." : "Hosszú pihenőnként egy már kiválasztott fegyvertípust lecserélhetsz."}</small>
                </section>
              );
            })()}
            {isPsiWarrior && (
              <section className="ddb-feature-controls">
                <strong>Pszí-harcos · Pszionikus energiakockák {psiEnergy?.current ?? 0}/{psiEnergy?.max ?? 0} · d{psiDie}</strong>
                <small>Rövid pihenő: egy kocka; hosszú pihenő: az összes. A külön használatok visszaállítása egy kockába kerül.</small>
                <div className="ddb-feature-controls">
                  <strong>Védőmező · reakció</strong>
                  <label className="ddb-inline-edit"><input type="checkbox" checked={psiProtectSelf} onChange={event => { setPsiProtectSelf(event.target.checked); setPsiTargetConfirmed(false); }} /> Saját karakter védelme</label>
                  {!psiProtectSelf && <label className="ddb-inline-edit">Védett lény neve <input value={psiProtectTarget} onChange={event => { setPsiProtectTarget(event.target.value); setPsiTargetConfirmed(false); }} /></label>}
                  <label className="ddb-inline-edit">Még le nem vont sebzés <input type="number" min="1" step="1" value={psiProtectDamage} onChange={event => { setPsiProtectDamage(event.target.value); setPsiTargetConfirmed(false); }} /></label>
                  <label className="ddb-inline-edit"><input type="checkbox" checked={psiTargetConfirmed} onChange={event => setPsiTargetConfirmed(event.target.checked)} />{psiProtectSelf ? "Most sebzést szenvedek." : "A látható lény 30 lábon belül most sebzést szenved."}</label>
                  <button type="button" disabled={!psiEnergy?.current || !rollReady || pendingRolls > 0 || !psiTargetConfirmed || !Number.isSafeInteger(Number(psiProtectDamage)) || Number(psiProtectDamage) <= 0 || (!psiProtectSelf && !psiProtectTarget.trim()) || character.turnActionUsage?.reaction === true || hasIncapacitatingCondition(character.conditions)} onClick={() => void usePsiProtectiveField()}>Védőmező · 1d{psiDie}{signed(derived.abilities.int.modifier)}</button>
                </div>
                <div className="ddb-feature-controls">
                  <strong>Pszionikus csapás</strong>
                  <small>{character.psiWarriorStrikeUsedThisTurn ? "Ebben a körben már felhasználtad." : "A saját körödben, fegyverrel okozott sebzés után egyszer használható."}</small>
                  {psiStrikeOpportunity && !character.psiWarriorStrikeUsedThisTurn && <>
                    <label className="ddb-inline-edit">{psiStrikeOpportunity.attack} · célpont neve <input value={psiStrikeTarget} onChange={event => setPsiStrikeTarget(event.target.value)} /></label>
                    <button type="button" disabled={!psiStrikeTarget.trim() || !psiEnergy?.current || pendingRolls > 0 || !rollReady || hasIncapacitatingCondition(character.conditions)} onClick={() => void usePsiStrike()}>Igazolom: találat, sebzés és 30 lábon belüli célpont · erősebzés dobása</button>
                  </>}
                  {psiThrustPending && <>
                    <small>Telekinetikus lökés: Erő mentő DC {psiDc}. Sikertelenség esetén válassz egy hatást.</small>
                    <div className="ddb-button-row">
                      <button type="button" onClick={() => { setPsiNotice(psiStrikeTarget + " földre kerül. Jelöld a célponton."); setPsiThrustPending(false); }}>Sikertelen · földre döntés</button>
                      <button type="button" onClick={() => { setPsiNotice(psiStrikeTarget + " legfeljebb 10 lábbal vízszintesen mozgatható."); setPsiThrustPending(false); }}>Sikertelen · mozgatás</button>
                      <button type="button" onClick={() => { setPsiNotice("Telekinetikus lökés: a célpont mentője sikerült."); setPsiThrustPending(false); }}>Sikeres / nem használom</button>
                    </div>
                  </>}
                </div>
                {(Object.keys(PSI_RESTORABLE_POWERS) as PsiRestorablePower[]).filter(power => fighterLevel >= PSI_RESTORABLE_POWERS[power].level).map(power => {
                  const names: Record<PsiRestorablePower,string> = { "telekinetic-movement": "Telekinetikus mozgatás", "psi-powered-leap": "Pszionikus ugrás", "bulwark-of-force": "Erőbástya", "telekinetic-master": "Telekinetikus főmester · Telekinézis" };
                  const bonus = power === "psi-powered-leap" || power === "bulwark-of-force";
                  const available = psiPowerAvailable(power);
                  const disabled = pendingRolls > 0 || hasIncapacitatingCondition(character.conditions) || character.hp.current <= 0 || (bonus ? character.turnActionUsage?.bonusAction === true : character.turnActionUsage?.action === true);
                  return <div key={power} className="ddb-feature-controls">
                    <strong>{names[power]} · {available ? "1/1" : "0/1"}</strong>
                    {power === "telekinetic-movement" && <>
                      <label className="ddb-inline-edit">Célpont neve <input value={psiMovementTarget} onChange={event => { setPsiMovementTarget(event.target.value); setPsiMovementConfirmed(false); }}/></label>
                      <label className="ddb-inline-edit">Célpont távolsága (láb)
                        <input type="number" min="0" max="30" step="any" value={psiMovementTargetDistance} onChange={event => { setPsiMovementTargetDistance(event.target.value); setPsiMovementConfirmed(false); }} />
                      </label>
                      <label className="ddb-inline-edit">Mozgatás módja
                        <select value={psiMovementHand} onChange={event => { setPsiMovementHand(event.target.value as "space" | "to-hand" | "from-hand"); setPsiMovementConfirmed(false); }}>
                          <option value="space">Szabad helyre mozgatás</option>
                          <option value="to-hand">Apró tárgy kézbe</option>
                          <option value="from-hand">Apró tárgy kézből</option>
                        </select>
                      </label>
                      {psiMovementHand === "space" && <label className="ddb-inline-edit">Mozgatás távolsága (láb)
                        <input type="number" min="0" max="30" step="any" value={psiMovementDistance} onChange={event => { setPsiMovementDistance(event.target.value); setPsiMovementConfirmed(false); }} />
                      </label>}
                      <label className="ddb-inline-edit"><input type="checkbox" checked={psiMovementConfirmed} onChange={event => setPsiMovementConfirmed(event.target.checked)} /> {psiMovementHand === "space" ? "Látható, legfeljebb Nagy, laza tárgy vagy másik, készséges lény; a célhely látható és szabad." : "A célpont látható, Apró tárgy, a kiválasztott kézbe/kézből mozgatás alkalmazható."}</label>
                      <small>Mágia akció · legfeljebb 30 lábon belüli célpont és legfeljebb 30 láb mozgatás; Apró tárgy kézbe vagy kézből is.</small>
                    </>}
                    {power === "psi-powered-leap" && <small>Bónuszakció · repülési sebesség {derived.speed * 2} láb a kör végéig. {character.psiWarriorLeapActive ? "Aktív." : ""}</small>}
                    {power === "bulwark-of-force" && <>
                      <small>Legfeljebb {psiBulwarkLimit} lény, 30 lábon belül. Félfedezék: +2 AC, +2 Ügyesség mentő.</small>
                      <label className="ddb-inline-edit"><input type="checkbox" checked={psiBulwarkSelf} onChange={event => { setPsiBulwarkSelf(event.target.checked); setPsiBulwarkConfirmed(false); }} /> Saját karakter</label>
                      <label className="ddb-inline-edit">Más célpontok vesszővel elválasztva <input value={psiBulwarkTargets} onChange={event => { setPsiBulwarkTargets(event.target.value); setPsiBulwarkConfirmed(false); }} /></label>
                      <label className="ddb-inline-edit"><input type="checkbox" checked={psiBulwarkConfirmed} onChange={event => setPsiBulwarkConfirmed(event.target.checked)} /> Minden célpont 30 lábon belül van. ({psiBulwarkNames.length + Number(psiBulwarkSelf)}/{psiBulwarkLimit})</label>
                      {(character.psiWarriorBulwarkRounds ?? 0) > 0 && <small>Aktív · {character.psiWarriorBulwarkRounds} kör · {[...(character.psiWarriorBulwarkSelf ? [character.name] : []), ...(character.psiWarriorBulwarkTargets ?? [])].join(", ")}</small>}
                    </>}
                    {power === "telekinetic-master" && <>
                      <small>Mindig előkészített, 5. szintű varázslat · Intelligencia · mentési DC {psiDc} · Mágia akció · összpontosítás 10 percig. Varázshely és komponensek nélkül.</small>
                      <small>Legfeljebb Hatalmas méretű látható lény vagy tárgy: Erő-mentő a lényeknek és a hordott tárgyak viselőjének. Sikertelenségnél a célpont mozgatható, a lény ideiglenesen Lefogott. Szabad tárgynál nincs mentő.</small>
                      {psiTelekinesisActive && <>
                        <small>Összpontosítás aktív · {character.concentrationSpell?.remainingSeconds ?? 600} mp. Körönként egy fegyveres bónusztámadás a támadáslistából.</small>
                        <div className="ddb-button-row">
                          <button type="button" disabled={disabled} onClick={() => { setCharacter(current => ({ ...current, turnActionUsage: { action: true, bonusAction: current.turnActionUsage?.bonusAction ?? false, reaction: current.turnActionUsage?.reaction ?? false } })); setPsiNotice("Telekinézis: válassz látható célpontot; a mozgást és a mentő eredményét a mesélő kezeli."); }}>Telekinézis folytatása · akció</button>
                          <button type="button" onClick={() => setCharacter(current => current.concentrationSpell?.spellId === "telekinesis" ? { ...current, concentrationSpell: undefined } : current)}>Összpontosítás befejezése</button>
                        </div>
                      </>}
                    </>}
                    <div className="ddb-button-row">
                      <button type="button" disabled={!available || disabled || (power === "telekinetic-movement" && !psiMovementEligible) || (power === "bulwark-of-force" && (!psiBulwarkConfirmed || psiBulwarkNames.length + Number(psiBulwarkSelf) < 1 || psiBulwarkNames.length + Number(psiBulwarkSelf) > psiBulwarkLimit))} onClick={() => usePsiPower(power)}>Használat · {bonus ? "bónuszakció" : "akció"}</button>
                      <button type="button" disabled={available || !psiEnergy?.current || pendingRolls > 0} onClick={() => restorePsiPower(power)}>Visszaállítás · 1 energiakocka</button>
                    </div>
                  </div>;
                })}
                {fighterLevel >= 10 && <div className="ddb-feature-controls">
                  <strong>Védett elme</strong><small>Pszichikus ellenállás. Körkezdéskor egy energiakockával megszüntetheted a Bűvölt és Megrémült állapotokat.</small>
                  <button type="button" disabled={!character.psiWarriorGuardedMindAvailable || !psiEnergy?.current || pendingRolls > 0 || character.turnActionUsage?.action === true || character.turnActionUsage?.bonusAction === true || !character.conditions.some(condition => condition === "charmed" || condition === "frightened")} onClick={usePsiGuardedMind}>Állapotok megszüntetése · 1 energiakocka</button>
                </div>}
                {psiNotice && <small role="status">{psiNotice}</small>}
              </section>
            )}
            {character.subclasses?.fighter === "battle-master" && (() => {
              const fighterLevel = character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0;
              const maneuverLimit = battleMasterManeuverCount(fighterLevel);
              const maneuverIds = knownBattleMasterManeuvers(fighterLevel, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []);
              const superiorityDiceMax = battleMasterSuperiorityDiceCount(fighterLevel);
              const superiorityDieSides = battleMasterSuperiorityDieSides(fighterLevel);
              const superiorityDiceUsed = Math.min(superiorityDiceMax, Math.max(0, character.fighterBattleMasterSuperiorityDiceUsed ?? 0));
              const saveAbility = character.fighterBattleMasterSaveAbility ?? "str";
              const saveDc = battleMasterSaveDc(fighterLevel, derived.proficiencyBonus, derived.abilities.str.modifier, derived.abilities.dex.modifier, saveAbility);
              const relentlessAvailable = battleMasterRelentlessAvailable(fighterLevel, character.subclasses?.fighter, character.fighterBattleMasterRelentlessUsedThisTurn === true);
              return (
                <section className="ddb-feature-controls">
                  <strong>Harcmester (Battle Master)</strong>
                  <small>Válassz {maneuverLimit} ismert manővert. A 7., 10. és 15. Harcos-szinten két új manővert tanulsz; minden ilyen alkalommal egy ismert manővert másikra is cserélhetsz.</small>
                  <strong>Ismert manőverek · {maneuverIds.filter(Boolean).length}/{maneuverLimit}</strong>
                  {Array.from({ length: maneuverLimit }, (_, index) => (
                    <label className="ddb-inline-edit" key={index}>
                      Manőver {index + 1}
                      <select
                        value={maneuverIds[index] ?? ""}
                        onChange={(event) => {
                          const nextId = event.target.value;
                          setAmbushPayment(null);
                          setSkillManeuver(null);
                          setCharacter((current) => {
                            const currentIds: string[] = knownBattleMasterManeuvers(current.classLevels.find((item) => item.classId === "fighter")?.level ?? 0, current.subclasses?.fighter, current.fighterBattleMasterManeuverIds ?? []);
                            if (!nextId || currentIds.some((id, idIndex) => id === nextId && idIndex !== index)) return current;
                            const nextIds = [...currentIds];
                            nextIds[index] = nextId;
                            return { ...current, fighterBattleMasterManeuverIds: nextIds };
                          });
                        }}
                      >
                        <option value="" disabled>Válassz manővert</option>
                        {BATTLE_MASTER_MANEUVER_OPTIONS.map(([id, name, englishName]) => (
                          <option key={id} value={id} disabled={maneuverIds.some((selected, selectedIndex) => selected === id && selectedIndex !== index)}>
                            {name} ({englishName})
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  {SUPPORT_MANEUVER_IDS.some(id => maneuverIds.includes(id)) && (
                    <div className="ddb-feature-controls">
                      <label className="ddb-inline-edit">Védekező és támogató manőverek
                        <select value={supportManeuver} onChange={event => { setSupportManeuver(event.target.value as SupportManeuver | ""); setSupportConfirmed(false); setSupportTarget(""); }}>
                          <option value="">Válassz manővert</option>
                          {SUPPORT_MANEUVER_IDS.filter(id => maneuverIds.includes(id)).map(id => <option key={id} value={id}>{BATTLE_MASTER_MANEUVER_OPTIONS.find(option => option[0] === id)?.[1]}</option>)}
                        </select>
                      </label>
                      {supportManeuver && maneuverIds.includes(supportManeuver) && <>
                        {(supportManeuver === "rally" || supportManeuver === "bait-and-switch" || supportManeuver === "commanders-strike") && <label className="ddb-inline-edit">Társ neve
                          <input value={supportTarget} onChange={event => { setSupportTarget(event.target.value); setSupportConfirmed(false); }} />
                        </label>}
                        {supportManeuver === "bait-and-switch" && <label className="ddb-inline-edit">AC-bónusz címzettje
                          <select value={baitRecipient} onChange={event => setBaitRecipient(event.target.value as "self" | "other")}><option value="self">Saját karakter</option><option value="other">A társ</option></select>
                        </label>}
                        {supportManeuver === "parry" && <>
                          <label className="ddb-inline-edit">Beérkező közelharci sebzés
                            <input type="number" min="1" step="1" value={parryDamage} onChange={event => { setParryDamage(event.target.value); setSupportConfirmed(false); }} />
                          </label>
                          <label className="ddb-inline-edit">Hárítás módosítója
                            <select value={parryAbility} onChange={event => setParryAbility(event.target.value as "str" | "dex")}><option value="str">Erő</option><option value="dex">Ügyesség</option></select>
                          </label>
                          <small>A többi módosítás után fennmaradó, még le nem vont sebzést add meg; a Hárítás utáni értéket a karakterlap automatikusan alkalmazza.</small>
                        </>}
                        <label className="ddb-inline-edit">
                          <input type="checkbox" checked={supportConfirmed} onChange={event => setSupportConfirmed(event.target.checked)} />
                          {supportManeuver === "rally" ? "A társ 30 lábon belül van, lát vagy hall engem." : supportManeuver === "parry" ? "Másik lény közelharci támadása megsebzett; a sebzést még nem vontam le." : supportManeuver === "bait-and-switch" ? "Saját körömben vagyok, van 5 láb mozgásom; a társ 5 lábon belül van, beleegyezik és nem Cselekvőképtelen." : supportManeuver === "commanders-strike" ? "A saját körömben Támadás akciót végzek, van még feláldozható támadásom; a társ beleegyezik, lát vagy hall, és van reakciója." : "Bónuszakcióként Elszakadást hajtok végre."}
                        </label>
                        <div className="ddb-button-row">
                          {(["die", "relentless"] as const).filter(payment => payment === "die" || fighterLevel >= 15).map(payment => (
                            <button key={payment} type="button" disabled={!supportConfirmed || !rollReady || pendingRolls > 0 || hasIncapacitatingCondition(character.conditions)
                              || ((supportManeuver === "rally" || supportManeuver === "evasive-footwork") && character.turnActionUsage?.bonusAction === true)
                              || (supportManeuver === "parry" && (character.turnActionUsage?.reaction === true || !Number.isSafeInteger(Number(parryDamage)) || Number(parryDamage) <= 0))
                              || ((supportManeuver === "rally" || supportManeuver === "bait-and-switch" || supportManeuver === "commanders-strike") && !supportTarget.trim())
                              || (payment === "die" ? superiorityDiceUsed >= superiorityDiceMax : !relentlessAvailable)}
                              onClick={() => void useBattleMasterSupportManeuver(supportManeuver, payment)}>
                              {supportManeuver === "parry" ? "Hárítás és sebzés alkalmazása" : "Manőver használata"} · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}
                            </button>
                          ))}
                        </div>
                      </>}
                      {battleMasterAcBonuses.bait + battleMasterAcBonuses.evasive > 0 && <small>Aktív manőver AC-bónusz: +{battleMasterAcBonuses.bait + battleMasterAcBonuses.evasive} a következő kör kezdetéig.</small>}
                      {supportNotice && <small role="status">{supportNotice}</small>}
                    </div>
                  )}
                  {maneuverIds.includes("lunging-attack") && (
                    <div className="ddb-button-row">
                      {(["die", "relentless"] as const).map((payment) => {
                        if (payment === "relentless" && fighterLevel < 15) return null;
                        const available = payment === "die" ? superiorityDiceUsed < superiorityDiceMax : relentlessAvailable;
                        return (
                          <button key={payment} type="button" className="ddb-secondary-button"
                            disabled={!available || pendingRolls > 0 || character.turnActionUsage?.bonusAction === true || hasIncapacitatingCondition(character.conditions)}
                            onClick={() => {
                              setCharacter((current) => {
                              if (current.turnActionUsage?.bonusAction || hasIncapacitatingCondition(current.conditions) || !knownBattleMasterManeuvers(current.classLevels.find((item) => item.classId === "fighter")?.level ?? 0, current.subclasses?.fighter, current.fighterBattleMasterManeuverIds ?? []).includes("lunging-attack")) return current;
                              const resource = resolveBattleMasterManeuverResource({
                                fighterLevel,
                                subclass: current.subclasses?.fighter,
                                superiorityDiceAvailable: Math.max(0, superiorityDiceMax - (current.fighterBattleMasterSuperiorityDiceUsed ?? 0)),
                                relentlessUsedThisTurn: current.fighterBattleMasterRelentlessUsedThisTurn === true,
                                useRelentless: payment === "relentless",
                                superiorityDieSides,
                              });
                              if (!resource) return current;
                              return {
                                ...current,
                                fighterBattleMasterLungingDieSides: payment === "relentless" ? 8 : superiorityDieSides,
                                turnActionUsage: { ...current.turnActionUsage, action: current.turnActionUsage?.action ?? false, reaction: current.turnActionUsage?.reaction ?? false, bonusAction: true },
                                ...(resource.expendsSuperiorityDie ? { fighterBattleMasterSuperiorityDiceUsed: (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1 } : {}),
                                ...(resource.expendsRelentless ? { fighterBattleMasterRelentlessUsedThisTurn: true } : {}),
                              };
                            }); }}
                          >Kitörő támadás · Dash · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}</button>
                        );
                      })}
                      {lungingDieSides !== null && <small>Kitörő támadás aktív · d{lungingDieSides}. A megfelelő találatnál válaszd a Kitörő sebzést.</small>}
                    </div>
                  )}
                  {(["commanding-presence", "tactical-assessment"] as const).filter(id => maneuverIds.includes(id)).map(id => (
                    <div className="ddb-button-row" key={id}>
                      {(["die", "relentless"] as const).map(payment => {
                        if (payment === "relentless" && fighterLevel < 15) return null;
                        const selected = skillManeuver?.id === id && skillManeuver.payment === payment;
                        const available = payment === "die" ? superiorityDiceUsed < superiorityDiceMax : relentlessAvailable;
                        return <button key={payment} type="button" className={selected ? "ddb-primary-button" : "ddb-secondary-button"}
                          aria-pressed={selected} disabled={!selected && (!available || !rollReady || hasIncapacitatingCondition(character.conditions))}
                          onClick={() => { setAmbushPayment(null); setSkillManeuver(selected ? null : {id, payment}); }}>
                          {id === "commanding-presence" ? "Parancsoló jelenlét" : "Taktikai értékelés"} · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}{selected ? " · aktív" : ""}
                        </button>;
                      })}
                      {skillManeuver?.id === id && <small>A következő megfelelő képességpróbára.</small>}
                    </div>
                  ))}
                  {maneuverIds.includes("ambush") && (
                    <div className="ddb-button-row">
                      {(["die", "relentless"] as const).map((payment) => {
                        if (payment === "relentless" && fighterLevel < 15) return null;
                        const selected = ambushPayment === payment;
                        const available = payment === "die" ? superiorityDiceUsed < superiorityDiceMax : relentlessAvailable;
                        return (
                          <button key={payment} type="button"
                            className={selected ? "ddb-primary-button" : "ddb-secondary-button"}
                            disabled={!selected && (!rollReady || hasIncapacitatingCondition(character.conditions) || !available)}
                            aria-pressed={selected}
                            onClick={() => { setSkillManeuver(null); setAmbushPayment(selected ? null : payment); }}
                          >
                            Rajtaütés · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}{selected ? " · visszavonás" : ""}
                          </button>
                        );
                      })}
                      {battleMasterAmbushArmed && <small>A következő Ügyesség (Lopakodás) próbára vagy kezdeményezésdobásra.</small>}
                    </div>
                  )}
                  <label className="ddb-inline-edit">
                    Manőverek mentési képessége
                    <select
                      value={saveAbility}
                      onChange={(event) => setCharacter((current) => ({ ...current, fighterBattleMasterSaveAbility: event.target.value as "str" | "dex" }))}
                    >
                      <option value="str">Erő</option>
                      <option value="dex">Ügyesség</option>
                    </select>
                  </label>
                  <strong>Manőver mentési DC: {saveDc ?? "—"}</strong>
                  <small>8 + választott képesség módosítója + jártassági bónusz.</small>
                  <strong>Fölénykockák · {superiorityDiceMax - superiorityDiceUsed}/{superiorityDiceMax} · d{superiorityDieSides}</strong>
                  <div className="ddb-button-row">
                    <button
                      type="button"
                      className="ddb-secondary-button"
                      disabled={pendingRolls > 0 || superiorityDiceUsed >= superiorityDiceMax}
                      onClick={() => setCharacter((current) => ({
                        ...current,
                        fighterBattleMasterSuperiorityDiceUsed: Math.min(
                          battleMasterSuperiorityDiceCount(current.classLevels.find((item) => item.classId === "fighter")?.level ?? 0),
                          (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) + 1,
                        ),
                      }))}
                    >
                      Egy Fölénykocka elköltésének jelölése
                    </button>
                    <button
                      type="button"
                      className="ddb-secondary-button"
                      disabled={pendingRolls > 0 || superiorityDiceUsed <= 0}
                      onClick={() => setCharacter((current) => ({
                        ...current,
                        fighterBattleMasterSuperiorityDiceUsed: Math.max(0, (current.fighterBattleMasterSuperiorityDiceUsed ?? 0) - 1),
                      }))}
                    >
                      Felhasználás visszavonása
                    </button>
                  </div>
                  <small>{fighterLevel >= 15 ? "A Rajtaütésnél a d8 helyettesíti a Fölénykocka elköltését; körönként egyszer használható." : "A Könyörtelen képesség a 15. Harcos-szinttől érhető el."}</small>
                  <small>A Fölénykockák rövid vagy hosszú pihenő végén automatikusan visszatöltődnek.</small>
                </section>
              );
            })()}
            {isEldritchKnight && <EldritchKnightCombat character={character} setCharacter={setCharacter} />}
            {hasWarMagic && <EldritchKnightWarMagic character={character} spells={contentSpells} source={warMagicSource} onSourceChange={setWarMagicSourceChoice}
              busy={!rollReady || pendingRolls > 0 || !!pendingSpellDamage}
              onCast={(spell, source, mode) => void castSpell(spell, false, false, undefined, false, false, source, mode)}
              onManualAttack={source => setCharacter(current => consumeEldritchKnightAttack(current, source))} />}
            {hunterTier>=3&&<HunterPanel c={character} change={setCharacter} rows={targets} target={huntTarget} select={pickHunt}
              feet={huntFeet} setFeet={setHuntFeet} busy={pendingRolls>0||!rollReady} roll={async(dice,label)=>!!(await performRoll(dice,label,"damage"))}/>}
            {gloomTier>=3&&<details className="ddb-card">
              <summary>Homályvadász · Rajtaütés {ambushLeft} · {gloomTier>=11?"2d8":"2d6"}{character.gloomLeap?" · +10 láb":""}</summary>
              <div className="ddb-feature-controls">
                <label><input type="checkbox" checked={!character.gloomSkipWis} onChange={event=>{
                  const gloomSkipWis=!event.currentTarget.checked;setCharacter(prev=>({...prev,gloomSkipWis}));
                }}/>Bölcsesség hozzáadása a kezdeményezéshez</label>
                <label><input type="checkbox" checked={umbral} onChange={e=>setUmbral(e.target.checked)}/>Homálylátás · előny a következő támadásra</label>
                <small>Csak teljes sötétségben, ha a célpont kizárólag sötétlátással észlelne téged. A vaklátás és az igazlátás hatótávját ellenőrizd.</small>
                {derived.ironMindChoice&&<label>Vasakarat <select value={character.gloomSave??""} onChange={event=>{
                  const value=event.currentTarget.value;setCharacter(prev=>({...prev,gloomSave:value==="int"||value==="cha"?value:undefined}));
                }}><option value="">Válassz mentőt</option><option value="int">Intelligencia</option><option value="cha">Karizma</option></select></label>}
                <label>Következő fegyversebzés <select value={ambush} disabled={!ambushLeft||character.gloomUsed||pendingRolls>0}
                  onChange={e=>setAmbush(e.target.value as typeof ambush)}>
                  <option value="off">Normál</option><option value="none">Rajtaütés · pszichikai sebzés</option>
                  {gloomTier>=11&&<><option value="attack">Rajtaütés + új támadás</option><option value="fear">Rajtaütés + tömeges félelem</option></>}
                </select></label>
                {(ambush==="attack"||ambush==="fear")&&<label>Eltalált lény
                  <select value={ambushOrigin} onChange={e=>setAmbushOrigin(e.target.value)}>
                    <option value="">Kézi célpontkezelés</option>
                    {targets.map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
                  </select></label>}
                {!!character.gloomFear?.length&&<details open><summary>Tömeges félelem · a következő saját körödig</summary>
                  {character.gloomFear.map(t=><label key={t.id}>{t.name} · Bölcsesség NF {t.dc}
                    <select value={t.result} onChange={e=>{
                      const result=e.target.value as typeof t.result;
                      setCharacter(prev=>({...prev,gloomFear:prev.gloomFear?.map(v=>v.id===t.id?{...v,result}:v)}));
                    }}><option value="pending">Mentőre vár</option><option value="saved">Sikerült</option><option value="afraid">Megrémült</option></select>
                  </label>)}
                  <small>A látható figurák listája. A mentőt és az állapotot az érintett lapján is kezeld.</small>
                </details>}
                {character.gloomUsed&&!character.fighterChampionTurnStarted&&<button type="button" onClick={()=>setCharacter(prev=>({...prev,gloomUsed:false,gloomExtra:undefined}))}>Másik lény köre kezdődött</button>}
                {gloomTier>=15&&<button type="button" disabled={pendingRolls>0||shadowDodge(character)===character} onClick={()=>{
                  setDodgePending(true);setCharacter(prev=>shadowDodge(prev));setSpellCastNotice("Árnyékkitérés · Az ellenfél hátránnyal támad. A dobás után legfeljebb 30 lábra teleportálhatsz látható, üres mezőre.");
                }}>Árnyékkitérés · Reakció</button>}
                {gloomTier>=15&&dodgePending&&character.turnActionUsage?.reaction&&<div role="status">
                  <small>A támadó hátránnyal dob. Találat és tévesztés után is áthelyezheted a figurádat legfeljebb 30 lábra, látható, üres mezőre.</small>
                  <button type="button" onClick={()=>setDodgePending(false)}>Áthelyeztem</button>
                  <button type="button" onClick={()=>setDodgePending(false)}>Maradok</button>
                </div>}
              </div></details>}
            {feyLevel(character)>=3&&<FeyPanel c={character} d={derived} change={setCharacter} rows={targets} spells={readySpells}
              busy={!rollReady||pendingRolls>0} target={feyTarget} select={setFeyTarget} guest={feyGuest} chooseGuest={setFeyGuest} brief={briefFey} chooseBrief={setBriefFey} ward={feyWard} protect={setFeyWard}
              cast={sp=>void castSpell(sp,false,false,undefined,false,false,undefined,undefined,true)}/>}
            {beastLevel(character)>=3&&<CompanionSheet key={character.companion?.form??"new"} c={character} d={derived} change={setCharacter}
              rows={targets} busy={!rollReady||pendingRolls>0} dice={async(formula,label,kind,critical)=>{
                if(!rollReady||pendingRolls>0||!reserveResource("beast-roll"))return false;
                setPendingRolls(n=>n+1);
                try{
                  const result=await roll(formula,label,{kind,critical,mode:rollMode});
                  setRollLog(old=>[result,...old].slice(0,20));return true;
                }catch{setRollError("Az állattárs dobása nem sikerült.");return false;}
                finally{releaseResource("beast-roll");setPendingRolls(n=>Math.max(0,n-1));}
              }}/>}
            {rangerLevel>0&&<RangerPowers c={character} d={derived} change={setCharacter} rows={targets} busy={!rollReady||pendingRolls>0}
              roll={async(dice,label,heal,critical)=>(await performRoll(dice,label,heal?"heal":"damage",critical))?.total??null}/>}
            {vengeance(character,3)&&<div className="ddb-feature-controls">
              {character.enmity&&<strong>Ellenségeskü · {character.enmity.name} · {character.enmity.rounds} kör</strong>}
              <details><summary>Ellenségeskü {vowTarget?"· "+vowTarget.name:"· célpont"}</summary>
                <small>A következő Támadás akció első dobása a kijelölt, látható lény ellen történik. Költség 1 közvetítés.</small>
                <select aria-label="Ellenségeskü célpontja" value={vowId} onChange={e=>setVowId(e.target.value)}>
                  <option value="">Kézi célpont</option>
                  {nearby(targets,30).map(t=><option key={t.id} value={t.id}>{t.name} · {Math.round(t.distance)} láb</option>)}
                </select>
                {!vowId&&<><input aria-label="Ellenség neve" placeholder="Név" maxLength={100} value={vowName} onChange={e=>setVowName(e.target.value)}/>
                  <input aria-label="Távolság lábban" placeholder="Láb" type="number" min={0} max={30} value={vowFeet} onChange={e=>setVowFeet(e.target.value)}/></>}
                {character.enmity&&<button type="button" disabled={!vowTarget||vow(character,vowTarget,true)===character||pendingRolls>0} onClick={()=>{
                  if(vowTarget&&window.confirm("Az előző célpont 0 HP-ra került?")){setCharacter(prev=>vow(prev,vowTarget,true));clearVowChoice();}
                }}>Áthelyezés · ingyenes</button>}
                <button type="button" onClick={clearVowChoice}>Kijelölés törlése</button>
              </details>
              <AngelControls c={character} change={setCharacter} slot={fifthSlot} active={derived.paladinAura.active} dc={8+derived.proficiencyBonus+derived.abilities.cha.modifier}/>
            </div>}
            {glory(character,3)&&<GloryControls c={character} change={setCharacter} slot={fifthSlot}
              cha={derived.abilities.cha.modifier} busy={!rollReady||pendingRolls>0}
              rollPool={async()=>{
                if(!reserveResource(channelPool))return null;
                try{
                  const rolled=await performRoll("2d8+"+paladinLevel,"Ösztönző sújtás · ideiglenes HP","heal");
                  return rolled?.total??null;
                }finally{releaseResource(channelPool);}
              }}/>}
            {ancientOath(character,15)&&<div className="ddb-feature-controls">
              <SentinelControl c={character} change={setCharacter}/>
              {ancientOath(character,20)&&<>
                {character.elderRounds?<button type="button" onClick={()=>setCharacter(prev=>({...prev,elderRounds:0}))}>Az ősök bajnoka · {character.elderRounds} kör · Lezárás</button>:
                <button type="button" disabled={elderChampion(character)===character} onClick={()=>setCharacter(prev=>elderChampion(prev))}>Az ősök bajnoka · Bónuszakció</button>}
                {character.elderSpent&&fifthSlot&&<button type="button" disabled={elderChampion(character,fifthSlot)===character} onClick={()=>setCharacter(prev=>elderChampion(prev,fifthSlot))}>Visszatöltés · 5. szintű varázslathely</button>}
              </>}
            </div>}
            {devoted(character,3)&&<div className="ddb-feature-controls">
              {character.sacredWeapon&&<button type="button" onClick={()=>setCharacter(prev=>({...prev,sacredWeapon:undefined}))}>Szent fegyver megszüntetése</button>}
              {devoted(character,20)&&<>
                {character.nimbusRounds?<button type="button" onClick={()=>setCharacter(prev=>({...prev,nimbusRounds:0}))}>Szent ragyogás megszüntetése</button>:
                <button type="button" disabled={holyNimbus(character)===character} onClick={()=>setCharacter(prev=>holyNimbus(prev))}>Szent ragyogás · Bónuszakció</button>}
                {character.nimbusSpent&&<button type="button" disabled={!fifthSlot||holyNimbus(character,fifthSlot)===character} onClick={()=>{if(fifthSlot)setCharacter(prev=>holyNimbus(prev,fifthSlot));}}>Visszatöltés · 5. szintű varázslathely</button>}
              </>}
            </div>}
            {archLevel(character)>=10&&archNotice&&<button type="button" onClick={()=>setArchNotice("")}>{archNotice} ×</button>}
            {warlockLevel(character)>0&&character.concentrationSpell?.spellId==="hex"&&<HexTarget
              key={character.concentrationSpell.hexTokenId??character.concentrationSpell.targetNames?.[0]??""}
              c={character} change={setCharacter} busy={!rollReady||pendingRolls>0}
              roll={crit=>void performRoll(crit?"2d6":"1d6","Rontás · nekrotikus sebzés · "+character.concentrationSpell?.targetNames?.[0],"damage")}/>}
            {bladeLevel(character)>=3&&<Blades c={character} change={setCharacter} str={derived.abilities.str.modifier} dex={derived.abilities.dex.modifier} prof={derived.proficiencyBonus} busy={!rollReady||pendingRolls>0||hasIncapacitatingCondition(character.conditions)}/>}
            {armigerTier(character)>=3&&<Armiger c={character} change={setCharacter} ac={derived.armorClass} str={derived.abilities.str.modifier} dex={derived.abilities.dex.modifier} prof={derived.proficiencyBonus}
             busy={!rollReady||pendingRolls>0||hasIncapacitatingCondition(character.conditions)||!!character.activeWildShapeFormId}
             roll={async()=> (await performRoll("2d10","Hatalmas roham · erősebzés","damage"))?.total}/>}
            {craftTier(character)>0&&<Workshop strikeSpells={derived.spells.filter(s=>s.level===0&&isOneActionCastingTime(s.castingTime)&&(guildIds.has(s.id)||wizardIds.has(s.id)||tricks.has(s.id)))}
              strike={s=>void castSpell(s,false,false,undefined,false,false,undefined,undefined,false,false,false,false,false,"",undefined,undefined,false,true)}
              intMod={derived.abilities.int.modifier} cast={(spell,name,detail,store)=>void castSpell(spell,false,false,{artisan:true,name,detail,store})} key={character.name} c={character} change={setCharacter} busy={!rollReady||pendingRolls>0}
              hide={()=>performRoll("1d20"+signed(derived.skills.stealth.bonus),"Rejtőző páncél","skill",false,"skill.stealth",undefined,false,false,false,20,false,false,false,false,undefined,character.combatActive?"Rejtőző páncél":undefined)}/>}
            {tower(character)>=3&&<TowerPanel key={character.name} c={character} change={setCharacter} busy={!rollReady||pendingRolls>0} ac={derived.armorClass}
              roll={(formula,label,damage)=>damage?performRoll(formula,label,"damage"):performRoll(formula,label,"check",false,"check","normal")}/>}
            {lion(character)>=3&&<LionPanel key={character.name} c={character} change={setCharacter} busy={!rollReady||pendingRolls>0}
              targets={targets.map(t=>t.name)} weapons={strikes.filter(lionWeapon)}
              damage={(formula,label,critical)=>performRoll(formula,label,"damage",critical)}
              attack={async(w,label)=>{
                const limit=championCriticalThreshold(fighterLevel,character.subclasses?.fighter,isChampionCriticalEligibleAttack(w))??20;
                const result=await performRoll("1d20"+signed(attackBonus(character,w)),label,"attack",false,"attack."+w.ability,undefined,true,false,false,limit);
                if(result)setPendingCritical(prev=>({...prev,[w.id]:(result.natural??0)>=limit}));
                return result;
              }}/>}
            {eagleLevel(character)>=3&&<EaglePanel key={character.name} c={character} change={setCharacter}
              climb={derived.climbSpeed??0} busy={!rollReady||pendingRolls>0} weapons={strikes.filter(eagleWeapon)}
              roll={(formula,label)=>performRoll(formula,label,"check",false,"check","normal")}
              damage={(w,label,crit)=>performRoll(damageFormula(character,w),"Sortűz · "+w.name+" · "+label+" · "+w.damageType,"damage",crit)}
              attack={(w,label,high,far)=>performRoll("1d20"+signed(attackBonus(character,w)),label+" · "+w.name,"attack",false,"attack."+w.ability,
                undefined,false,true,false,championCriticalThreshold(fighterLevel,character.subclasses?.fighter,true)??20,false,false,false,false,{high,far})}/>}
            {bannerTier(character)>=3&&<DragonBannerPanel key={character.name} c={character} d={derived} change={setCharacter}
              busy={!rollReady||pendingRolls>0} weapons={strikes.filter(w=>w.attackType==="melee")}
              damage={(formula,label,critical)=>performRoll(formula,label,"damage",critical)}
              attack={async w=>{
                const limit=Math.min(dragonThreshold(character,w),championCriticalThreshold(fighterLevel,character.subclasses?.fighter,isChampionCriticalEligibleAttack(w))??20);
                const result=await performRoll("1d20"+signed(attackBonus(character,w)),"Tombolás · "+w.name,"attack",false,"attack."+w.ability,undefined,false,true,false,limit);
                if(result)setPendingCritical(prev=>({...prev,[w.id]:(result.natural??0)>=limit}));
                return result;
              }}/>}
            {daggerTier(character)>=3&&<DaggerPanel key={character.name} c={character} d={derived} change={setCharacter}
              busy={!rollReady||pendingRolls>0} names={targets.map(x=>x.name)}
              weapons={strikes.filter(w=>!!w.weaponId&&w.id!==fistId&&w.weaponId!=="psychic-blade")}
              roll={w=>w?performRoll("1d20"+signed(attackBonus(character,w)),"Megelőző csapás · "+w.name,"attack",false,"attack."+w.ability,undefined,true,false,false,championCriticalThreshold(fighterLevel,character.subclasses?.fighter,isChampionCriticalEligibleAttack(w))??20)
                :performRoll("1d20"+signed(derived.skills.stealth.bonus),"Rejtőzés · Tőrjel","skill",false,"skill.stealth")}/>}
            {holyTier(character)>=3&&<HolyPanel c={character} change={setCharacter} busy={!rollReady||pendingRolls>0}
              labels={DAMAGE_TYPE_LABELS} spells={clericSpellList.filter(s=>s.level===0)} cha={derived.abilities.cha.modifier} pb={derived.proficiencyBonus}
              cast={s=>void castSpell(s,false,false,undefined,false,false,undefined,undefined,false,false,false,false,false,"",undefined,undefined,true)}
              roll={(formula,label)=>performRoll(formula,label,"check",false,"check","normal")}/>}
            {captainTier(character)>0&&<CaptainPanel cohortRoll={async(formula,label,kind,mode,critical)=>{
              if(!rollReady||pendingRolls>0||!reserveResource("cohort-roll"))return null;
              setPendingRolls(n=>n+1);
              try{
                const result=await roll(formula,label,{kind,mode,critical});
                const entry={...result,characterName:character.cohort?.name||"Hadsegéd",localRollId:globalThis.crypto.randomUUID()};
                setRollLog(old=>[entry,...old].slice(0,20));
                return entry;
              }catch{setRollError("A hadsegéd dobása sikertelen.");return null;}
              finally{releaseResource("cohort-roll");setPendingRolls(n=>Math.max(0,n-1));}
            }} key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0} roll={(formula,label)=>performRoll(formula,label,"check",false,"check","normal")}/>}
            {character.classLevels.some(x=>x.classId==="alchemist")&&<BombPanel key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0} roll={(formula,label,kind,crit,target)=>performRoll(formula,label,kind,crit,target??kind,kind==="check"?"normal":undefined)}/>}
            {character.classLevels.some(x=>x.classId==="alchemist")&&<Discoveries key={character.name} c={character} change={setCharacter} int={derived.abilities.int.modifier} pb={derived.proficiencyBonus}/>}
            {xeno(character)>0&&<XenoPanel key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0}
             roll={(formula,label,kind,crit,target,advantage)=>performRoll(formula,label,kind,crit,target??kind,advantage?"advantage":undefined,false,target!=="golem")}/>}
            {venomLevel(character)>0&&<VenomPanel key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0}
              roll={(formula,label,kind,target)=>performRoll(formula,label,kind,false,target??kind,kind==="skill"?"advantage":undefined)}/>}
            {rancher(character)>0&&<OozePanel key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0}
              roll={(formula,label,kind,crit)=>performRoll(formula,label,kind,crit,"ooze",undefined,false,false)}/>}
            {mutagenist(character)>0&&<MutagenPanel key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0}
              derive={next=>deriveSheet(next,loadedContent)}
              roll={(formula,label,kind,crit,target,advantage)=>performRoll(formula,label,kind,crit,target??kind,advantage?"advantage":undefined)}/>}
            {engineer(character)>0&&<DynamoPanel c={character} change={setCharacter} spells={contentSpells} busy={!rollReady||pendingRolls>0} cast={(spell,i)=>void castSpell(spell,false,false,{dynamo:i})}/>}
            {character.classLevels.some(x=>x.classId==="alchemist")&&<AlchemistStudies key={character.name} c={character} d={derived} spells={contentSpells} change={setCharacter} busy={!rollReady||pendingRolls>0}
              cast={(s,slot)=>void castSpell(s,false,false,slot?"study-slot":"study")}
              roll={(formula,label,kind,crit)=>performRoll(formula,label,kind,crit,"homunculus",undefined,false,false)}/>}
            {character.classLevels.some(x=>x.classId==="alchemist")&&<DiscoveryActions key={character.name} c={character} d={derived} change={setCharacter} busy={!rollReady||pendingRolls>0} roll={(formula,label,kind,crit)=>performRoll(formula,label,kind,crit)}/>}
            {character.classLevels.some(x=>x.classId==="alchemist")&&<AlchemistWorkshop maxHp={derived.hitPoints.max} heal={(f,label)=>performRoll(f,label,"heal")} pb={derived.proficiencyBonus} busy={!rollReady||pendingRolls>0} roll={(f,label)=>performRoll(f,label,"damage")} c={character} int={derived.abilities.int.modifier} change={setCharacter}/>}
            {oldLevel(character)>=3&&<OldOnePanel hit={async()=>{
              if(!rollReady||!thrallReady(character)||!window.confirm("A szolga ebben a körben először találta el ezt a célpontot? "+(character.concentrationSpell?.targetNames?.[0]??"Hex célpontja")))return;
              const hit=await performRoll("1d6","Szolga teremtése · pszichikai sebzés","damage");
              if(hit)setCharacter(markThrallHit);
            }} c={character} d={derived} spells={contentSpells} change={setCharacter}/>}
            {fiendLevel(character)>=3&&<FiendPanel c={character} d={derived} spells={contentSpells} change={setCharacter}
              labels={DAMAGE_TYPE_LABELS} busy={!rollReady||pendingRolls>0}
              roll={async()=> (await performRoll("8d10","Pokoli száműzetés · pszichikai","damage"))?.total}/>}
            {skyLevel(character)>=3&&<CelestialPanel c={character} d={derived} change={setCharacter} spells={contentSpells} targets={targets}
              busy={!rollReady||pendingRolls>0} roll={async(formula,label,kind)=>{
                if(!rollReady||pendingRolls>0||!reserveResource("celestial-roll"))return null;
                setPendingRolls(n=>n+1);
                try{
                  const result=await roll(formula,label,{kind,mode:"normal"});
                  setRollLog(old=>[result,...old].slice(0,20));return result;
                }catch{setRollError("Az égi képesség dobása sikertelen.");return null;}
                finally{releaseResource("celestial-roll");setPendingRolls(n=>Math.max(0,n-1));}
              }}/>}
            {warlockLevel(character)>0&&<BondControls roll={async(formula,label,kind,critical)=>{
              if(!rollReady||pendingRolls>0||!reserveResource("familiar-roll"))return null;
              setPendingRolls(n=>n+1);
              try{
                const result=await roll(formula,label,{kind:kind==="check"?"attack":"damage",critical,mode:kind==="check"?rollMode:"normal"});
                setRollLog(old=>[result,...old].slice(0,20));return result;
              }catch{setRollError("A familiáris dobása nem sikerült.");return null;}
              finally{releaseResource("familiar-roll");setPendingRolls(n=>Math.max(0,n-1));}
            }} c={character} change={setCharacter} dc={8+derived.proficiencyBonus+derived.abilities.cha.modifier} busy={!rollReady||pendingRolls>0} notice={setSpellCastNotice}/>}
            {pactHit&&<PactHitControls key={pactHit.time} c={character} d={derived} hit={pactHit} change={setCharacter} roll={(f,l,k,crit)=>performRoll(f,l,k==="check"?"heal":k,crit,k==="check"?"pact.heal":"damage","normal")} busy={!rollReady||pendingRolls>0}/>}
            {strikes.length === 0 ? (
              <p className="ddb-muted">Ehhez a karakterhez még nincs támadás felvéve.</p>
            ) : (
              <div className="ddb-attack-list">
                {strikes.map((attack) => (
                  <div className="ddb-attack-row" key={attack.id}>
                    <div>
                      <strong>{attack.name}</strong>
                      <small className="combat-attack-stats">
                        Támadás {signed(attackBonus(character, attack))} ·{" "}
                        {damageFormula(character, attack)}{character.barbarianRageActive && attack.ability === "str" ? ` +${(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 16 ? 4 : (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 9 ? 3 : 2} Dühöngés` : ""} {attack.damageType}
                      </small>
                      {devoted(character,3)&&attack.attackType==="melee"&&attack.weaponId&&<>
                        {sacred(character,attack)&&<small>Szent fegyver · +{Math.max(1,derived.abilities.cha.modifier)} · {character.sacredWeapon?.rounds} kör · 20 láb erős és 20 láb gyér fény</small>}
                        <label><input type="checkbox" checked={sacredChoice===attack.id} disabled={sanctify(character,attack)===character&&sacredChoice!==attack.id}
                          onChange={e=>chooseSacred(e.target.checked?attack.id:"")}/> Szent fegyver a következő Támadás akcióval (1 közvetítés)</label>
                      </>}
                      {greatWeapon(character,attack)&&<small>Nagyfegyveres harc · minimum 3 kockánként</small>}
                      {(pirate(character)>=3||tower(character)>=3)&&!paladinStyleActive(character,"thrown-weapon-fighting")&&attack.attackType==="melee"&&attack.weaponProperties?.includes("thrown")&&
                        <label><input type="checkbox" checked={!!throwMode[attack.id]} onChange={e=>{
                          const checked=e.currentTarget.checked;
                          setThrowMode(old=>({...old,[attack.id]:checked}));
                        }}/> Hajítás · távolsági támadás</label>}
                      {paladinStyleActive(character,"thrown-weapon-fighting")&&attack.weaponProperties?.includes("thrown")&&
                        (attack.attackType==="ranged"?<small>Dobófegyver · +2 sebzés</small>:
                        <label><input type="checkbox" checked={!!throwMode[attack.id]} onChange={e=>{
                          const checked=e.currentTarget.checked;
                          setThrowMode(old=>({...old,[attack.id]:checked}));
                        }}/> Hajítás · +2 sebzés</label>)}
                      {lightFollowUp(character,attack)&&<button type="button" className="ddb-secondary-button"
                        disabled={!rollReady||pendingRolls>0||hasIncapacitatingCondition(character.conditions)}
                        onClick={()=>void performAttackRoll(attack,undefined,false,false,false,true)}>
                        Második fegyver · {lightFollowUp(character,attack)==="nick"?"Nick":"bónuszakció"} · módosítóval
                      </button>}
                      {paladinLevel>=11&&attack.attackType==="melee"&&!character.activeWildShapeFormId&&<small> +1d8 sugárzó</small>}
                      {paladinLevel>=2 && smiteHit?.id===attack.id && !character.turnActionUsage?.bonusAction &&
                        <PaladinSmite key={smiteHit.time} c={character} slots={derived.spellSlots} critical={smiteHit.critical}
                          ready={rollReady && pendingRolls===0}
                          cast={async(slot,special)=>{
                            const plan=smitePayment(character,slot,special);
                            const key=slot?.id??smitePool;
                            if(!plan||pendingRolls>0||!reserveResource(key))return;
                            try{
                              const rolled=await performRoll(plan.formula,"Isteni sújtás · "+attack.name+" · sugárzó","damage",smiteHit.critical,"damage",undefined,false,true,false,20,false,false,smiteHit.great);
                              if(!rolled)return;
                              setCharacter(prev=>smitePayment(prev,slot,special)?.next??prev);
                              {setPactHit(null);setSmiteHit(null);}
                            }finally{releaseResource(key);}
                          }}/>}
                        {monkLevel>0&&attack.id===fistId&&<div className="ddb-feature-controls">
                          {strikeBlock?<small>Harcművészet nem aktív · {strikeBlock}</small>:<>
                            <label className="ddb-inline-edit">Harcművészet
                              <select value={strikeAbility} onChange={e=>setStrikeAbility(e.target.value as typeof strikeAbility)}>
                                <option value="auto">Jobb módosító</option><option value="str">Erő</option><option value="dex">Ügyesség</option>
                              </select>
                            </label>
                            <label className="ddb-inline-edit">Sebzéskocka
                              <select value={strikeDice} onChange={e=>setStrikeDice(e.target.value as typeof strikeDice)}>
                                <option value="best">Nagyobb kocka</option><option value="normal">Eredeti</option><option value="arts">1d{monkMartialArtsDieSides(monkLevel)}</option>
                              </select>
                            </label>
                            <small>A választás a szerzetesfegyverekre is érvényes.</small>
                          </>}
                          <small>Megragadás / lökés · mentő DC {8+derived.proficiencyBonus+derived.abilities[attack.ability].modifier} · {attack.ability==="dex"?"Ügyesség":"Erő"} alapján</small>
                          {(monkLevel>=6||((character.monkElementRounds??0)>0&&character.subclasses?.monk==="warrior-of-elements"))&&<label className="ddb-inline-edit">Pusztakezes sebzéstípus
                            <select value={attack.damageType==="zúzó"?"normal":strikeType} onChange={e=>setStrikeType(e.target.value)}>
                              <option value="normal">Zúzó</option>
                              {monkLevel>=6&&<option value="force">Erő</option>}
                              {character.subclasses?.monk==="warrior-of-elements"&&(character.monkElementRounds??0)>0&&Object.entries(strikeElements).map(([id,name])=><option key={id} value={id}>{name}</option>)}
                            </select>
                          </label>}
                          {flurryAvailable&&<small>Csapások sorozata · {character.monkFlurryRemaining} ütés maradt.</small>}
                          {(!strikeBlock||flurryAvailable)&&<button type="button" className="ddb-secondary-button"
                            disabled={!rollReady||pendingRolls>0||fistBonusBlocked}
                            onClick={()=>void performAttackRoll(attack,undefined,false,true)}>
                            {flurryAvailable?"Sorozatütés · "+character.monkFlurryRemaining:"Pusztakezes bónusztámadás"}
                          </button>}
                        </div>}
                      {tower(character)>=3&&(attack.attackType==="ranged"||throwMode[attack.id])&&<label>
                        <input type="checkbox" checked={battlement} onChange={e=>setBattlement(e.target.checked)}/> Fél- vagy háromnegyedes fedezék · +2 távolsági támadásra
                      </label>}
                      {flexGrip(character,attack)&&<small>Rugalmas fogás · saját körödben +5 láb elérés</small>}
                    {bladeLevel(character)>=3&&attack.masterwork&&attack.bane&&<small>Vesztőrúna · {bladeFoes[attack.bane]} · +1d6 erősebzés</small>}
                    {attack.honed&&craftTier(character)>=7&&<small>Élezett · előny az első sebzésig</small>}
                      {attack.masterwork&&attack.rune&&craftTier(character)>=11&&<small>Bűvölés · {forgeRunes[attack.rune]}</small>}
                      {siege(character,attack)&&<label>Ostromvédelem <select value={siegeChoice[attack.id]??""} onChange={e=>{
                        const choice=e.target.value;pickSiege(old=>({...old,[attack.id]:choice}));
                      }}><option value="">Eredeti mesterség</option><option>Lökés</option><option>Lassítás</option></select> · következő támadás</label>}
                      {(attack.weaponProperties?.length || attack.mastery) ? (
                        <small>
                          {attack.weaponProperties?.map((property) => ({
                            heavy: "Nehéz", versatile: "Sokoldalú", reach: "Elérő", finesse: "Finom", light: "Könnyű",
                            thrown: "Dobható", "two-handed": "Kétkezes", "two-handed-unless-mounted": "Kétkezes (hátason kívül)", loading: "Újratöltés", ammunition: "Lőszer",
                          }[property])).join(" · ")}{attack.weaponId === "lance" && attack.usingMount ? " · Hátason" : ""}
                          {attack.masterwork&&attack.weaponId&&character.craftWeapons?.includes(attack.weaponId)&&craftOptions(attack,craftTier(character)).filter(([id])=>attack.extraMasteries?.slice(0,craftTier(character)>=17?2:1).includes(id)).map(([id,label])=><span key={id}> · {label} </span>)}
                          {attack.mastery && ((paladinLevel||rangerLevel||rogueLevel||craftTier(character)||captainTier(character)) && attack.weaponId && !character.craftWeapons?.includes(attack.weaponId) && !character.captainWeapons?.includes(attack.weaponId) && !(rogueLevel&&character.rogueMastery?.includes(attack.weaponId)) && !character.rangerWeapons?.includes(attack.weaponId) && !character.paladinWeapons?.includes(attack.weaponId) &&
                            !character.fighterWeaponMasteryChoices?.includes(attack.weaponId) &&
                            !character.barbarianWeaponMasteryChoices?.includes(attack.weaponType??"")
                            ? <span> · {attack.mastery.toUpperCase()} (nincs kiválasztva)</span>
                            : <span className="ddb-weapon-mastery-highlight">MESTERI TULAJDONSÁG · {attack.mastery.toUpperCase()}</span>)}
                        </small>
                      ) : null}
                      {(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 9 && attack.ability === "str" && (
                        <div className="ddb-feature-controls">
                          <label className="ddb-inline-edit">
                            <input
                              type="checkbox"
                              checked={brutalStrikeAttackId === attack.id}
                              disabled={!character.barbarianRecklessAttackActive || brutalStrikeUsedThisTurn}
                              onChange={(event) => { setBrutalStrikeAttackId(event.target.checked ? attack.id : null); setBrutalStrikeMessage(null); }}
                            />
                            Brutális csapás ezen a támadáson (lemondás az előnyről)
                          </label>
                          {brutalStrikeAttackId === attack.id && (() => {
                            const level = character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0;
                            const effects = [
                              { value: "forceful-blow", label: "Erőteljes ütés (Forceful Blow)" },
                              { value: "hamstring-blow", label: "Térdgyengítő ütés (Hamstring Blow)" },
                              ...(level >= 13 ? [
                                { value: "staggering-blow", label: "Megtántorító csapás (Staggering Blow)" },
                                { value: "sundering-blow", label: "Páncéltörő csapás (Sundering Blow)" },
                              ] : []),
                            ] as const;
                            return <>
                              <label className="ddb-inline-edit">
                                Brutális csapás hatása
                                <select value={brutalStrikeEffect} onChange={(event) => {
                                  const next = event.target.value as typeof brutalStrikeEffect;
                                  setBrutalStrikeEffect(next);
                                  if (next === brutalStrikeSecondEffect) setBrutalStrikeSecondEffect(next === "forceful-blow" ? "hamstring-blow" : "forceful-blow");
                                }}>
                                  {effects.map((effect) => <option key={effect.value} value={effect.value}>{effect.label}</option>)}
                                </select>
                              </label>
                              {level >= 17 && (
                                <label className="ddb-inline-edit">
                                  Második, eltérő hatás
                                  <select value={brutalStrikeSecondEffect} onChange={(event) => setBrutalStrikeSecondEffect(event.target.value as typeof brutalStrikeSecondEffect)}>
                                    {effects.filter((effect) => effect.value !== brutalStrikeEffect).map((effect) => <option key={effect.value} value={effect.value}>{effect.label}</option>)}
                                  </select>
                                </label>
                              )}
                            </>;
                          })()}
                          {brutalStrikeMessage && <small role="status">{brutalStrikeMessage}</small>}
                          <small>{brutalStrikeUsedThisTurn ? "Ebben a körben már kiválasztottad a Brutális csapást." : "Aktív Vakmerő támadás szükséges."} A sebzésgombot csak találat után használd; a kiválasztott hatást a célponton kézzel kell követni.</small>
                        </div>
                      )}
                      {attack.id!==summonedId&&attack.id!==fistId&&<details className="ddb-weapon-details">
                        <summary>Fegyvertulajdonságok és mesteri tulajdonság</summary>
                        <div className="ddb-inline-editor">
                          <label className="ddb-inline-edit">
                            2024-es fegyverkatalógus
                            <select
                              value={attack.weaponId ?? ""}
                              onChange={(event) => {
                                const weapon = WEAPON_CATALOG.find((item) => item.id === event.target.value);
                                setCharacter((current) => ({
                                  ...current,
                                  attacks: current.attacks.map((item) => item.id === attack.id
                                    ? weapon ? {
                                        ...item,
                                        weaponId: weapon.id,
                                        name: `${weapon.name} (${weapon.englishName})`,
                                        ability: weapon.attackType === "ranged" ? "dex" : "str",
                                        attackType: weapon.attackType,
                                        damage: weapon.damage,
                                        damageType: weapon.damageType,
                                        weaponProperties: [...weapon.properties],
                                        weaponType: weapon.id,
                                        mastery: weapon.mastery,
                                        versatileDamage: weapon.versatileDamage,
                                        usingTwoHands: false,
                                        usingMount: false,
                                        weaponNormalRange: weapon.normalRange,
                                        weaponLongRange: weapon.longRange,
                                        ammunitionType: weapon.ammunitionType,
                                      } : {
                                        ...item,
                                        weaponId: undefined,
                                        weaponNormalRange: undefined,
                                        weaponLongRange: undefined,
                                        ammunitionType: undefined,
                                      }
                                    : item),
                                }));
                              }}
                            >
                              <option value="">Egyedi / nincs kiválasztva</option>
                              <optgroup label="Egyszerű közelharci fegyverek">
                                {WEAPON_CATALOG.filter((weapon) => weapon.category === "simple" && weapon.attackType === "melee").map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name} ({weapon.englishName})</option>)}
                              </optgroup>
                              <optgroup label="Egyszerű távolsági fegyverek">
                                {WEAPON_CATALOG.filter((weapon) => weapon.category === "simple" && weapon.attackType === "ranged").map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name} ({weapon.englishName})</option>)}
                              </optgroup>
                              <optgroup label="Hadi közelharci fegyverek">
                                {WEAPON_CATALOG.filter((weapon) => weapon.category === "martial" && weapon.attackType === "melee").map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name} ({weapon.englishName})</option>)}
                              </optgroup>
                              <optgroup label="Hadi távolsági fegyverek">
                                {WEAPON_CATALOG.filter((weapon) => weapon.category === "martial" && weapon.attackType === "ranged").map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name} ({weapon.englishName})</option>)}
                              </optgroup>
                            </select>
                          </label>
                          {attack.weaponId && (() => {
                            const weapon = WEAPON_CATALOG.find((item) => item.id === attack.weaponId);
                            return weapon ? <small>{weapon.category === "simple" ? "Egyszerű" : "Hadi"} fegyver · {weapon.weight} · {weapon.cost}{weapon.normalRange ? ` · Hatótáv: ${weapon.weaponNormalRange}/${weapon.weaponLongRange} láb` : ""}{weapon.ammunitionType ? ` · Lőszer: ${weapon.ammunitionType}` : ""}</small> : null;
                          })()}
                          {attack.weaponId && (character.classLevels.find((item) => item.classId === "fighter")?.level ?? 0) > 0 && (
                            <small>
                              {(character.fighterWeaponMasteryChoices ?? []).includes(attack.weaponId)
                                ? "Harcos fegyvermesteri tulajdonság elérhető ennél a fegyvernél."
                                : "Ezt a fegyvertípust a Harcos nem választotta ki fegyvermesteri jártassághoz."}
                            </small>
                          )}
                          <label className="ddb-inline-edit">
                            Támadás típusa
                            <select
                              value={attack.attackType ?? ""}
                              onChange={(event) => setCharacter((current) => ({
                                ...current,
                                attacks: current.attacks.map((item) => item.id === attack.id
                                  ? { ...item, attackType: event.target.value === "melee" || event.target.value === "ranged" ? event.target.value : undefined }
                                  : item),
                              }))}
                            >
                              <option value="">Nincs megadva</option>
                              <option value="melee">Közelharci</option>
                              <option value="ranged">Távolsági</option>
                            </select>
                          </label>
                          {(character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) > 0 && <>
                            <label className="ddb-inline-edit">
                              Fegyvertípus a barbár fegyvermesterségéhez
                              <select
                                value={attack.weaponType ?? ""}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  attacks: current.attacks.map((item) => item.id === attack.id ? { ...item, weaponType: event.target.value || undefined } : item),
                                }))}
                              >
                                <option value="">Nincs megadva</option>
                                {BARBARIAN_WEAPON_MASTERY_WEAPONS.map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.label}</option>)}
                              </select>
                            </label>
                            {attack.weaponType && (character.barbarianWeaponMasteryChoices ?? []).includes(attack.weaponType)
                              ? <small>Ez a fegyvertípus szerepel a Barbár választásai között.</small>
                              : attack.weaponType ? <small>Ehhez a fegyvertípushoz a Barbár nem választott fegyvermesterséget.</small> : null}
                          </>}
                          {attack.weaponId === "lance" && (
                            <div className="ddb-feature-controls">
                              <label className="ddb-inline-edit">
                                <input
                                  type="checkbox"
                                  checked={attack.usingMount === true}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    attacks: current.attacks.map((item) => item.id === attack.id
                                      ? { ...item, usingMount: event.target.checked }
                                      : item),
                                  }))}
                                />
                                Hátason ülök (a lovagi lándzsa nem igényel két kezet)
                              </label>
                            </div>
                          )}
                          {attack.weaponProperties?.includes("versatile") && (
                            <div className="ddb-feature-controls">
                              <label className="ddb-inline-edit">
                                <input
                                  type="checkbox"
                                  checked={attack.usingTwoHands === true}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    attacks: current.attacks.map((item) => item.id === attack.id
                                      ? { ...item, usingTwoHands: event.target.checked }
                                      : item),
                                  }))}
                                />
                                Két kézzel használom a Sokoldalú fegyvert
                              </label>
                              <label className="ddb-inline-edit">
                                Kétkezes sebzés (Versatile)
                                <input
                                  value={attack.versatileDamage ?? ""}
                                  placeholder="pl. 1d10"
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    attacks: current.attacks.map((item) => item.id === attack.id
                                      ? { ...item, versatileDamage: event.target.value || undefined }
                                      : item),
                                  }))}
                                />
                              </label>
                              <small>{attack.usingTwoHands ? "A sebzésdobás a kétkezes sebzésképletet használja." : "A sebzésdobás az alap, egykezes sebzésképletet használja."}</small>
                            </div>
                          )}
                          <strong>Fegyvertulajdonságok</strong>
                          <div className="ddb-feature-controls">
                            {WEAPON_PROPERTIES.map((property) => (
                              <label className="ddb-inline-edit" key={property}>
                                <input
                                  type="checkbox"
                                  checked={attack.weaponProperties?.includes(property) ?? false}
                                  onChange={(event) => setCharacter((current) => ({
                                    ...current,
                                    attacks: current.attacks.map((item) => item.id === attack.id
                                      ? { ...item, weaponProperties: event.target.checked
                                          ? [...new Set([...(item.weaponProperties ?? []), property])]
                                          : (item.weaponProperties ?? []).filter((value) => value !== property) }
                                      : item),
                                  }))}
                                />
                                {{
                                  heavy: "Nehéz (Heavy)", versatile: "Sokoldalú (Versatile)", reach: "Elérő (Reach)",
                                  finesse: "Finom (Finesse)", light: "Könnyű (Light)", thrown: "Dobható (Thrown)",
                                  "two-handed": "Kétkezes (Two-Handed)", "two-handed-unless-mounted": "Kétkezes, ha nem vagy hátason (Two-Handed unless mounted)", loading: "Újratöltés (Loading)",
                                  ammunition: "Lőszer (Ammunition)",
                                }[property]}
                              </label>
                            ))}
                          </div>
                          <label className="ddb-inline-edit">
                            Mesteri tulajdonság
                            <select
                              value={attack.mastery ?? ""}
                              onChange={(event) => setCharacter((current) => ({
                                ...current,
                                attacks: current.attacks.map((item) => item.id === attack.id
                                  ? { ...item, mastery: event.target.value ? event.target.value as typeof WEAPON_MASTERIES[number] : undefined }
                                  : item),
                              }))}
                            >
                              <option value="">Nincs megadva</option>
                              {WEAPON_MASTERIES.map((mastery) => <option key={mastery} value={mastery}>{mastery.toUpperCase()}</option>)}
                            </select>
                          </label>
                          <small>A fegyver adatainak megadása később a képességek és a tárgyrendszer automatikus kezelését is támogatja.</small>
                        </div>
                      </details>}
                      {character.subclasses?.barbarian === "path-of-the-world-tree" &&
                        (character.classLevels.find((item) => item.classId === "barbarian")?.level ?? 0) >= 10 &&
                        attack.attackType === "melee" &&
                        (attack.weaponProperties?.includes("heavy") || attack.weaponProperties?.includes("versatile")) && (
                          <div className="ddb-feature-controls">
                            <small><strong>Sújtó gyökerek (Battering Roots):</strong> a körödben +10 láb elérés ezzel a fegyverrel.</small>
                            <label className="ddb-inline-edit">
                              Találatkor választható extra mesteri tulajdonság
                              <select
                                value={batteringRootsMasteryOptions(attack.mastery).includes(attack.batteringRootsMastery ?? "push") ? attack.batteringRootsMastery ?? "" : ""}
                                onChange={(event) => setCharacter((current) => ({
                                  ...current,
                                  attacks: current.attacks.map((item) => item.id === attack.id
                                    ? { ...item, batteringRootsMastery: event.target.value === "push" || event.target.value === "topple" ? event.target.value : undefined }
                                    : item),
                                }))}
                              >
                                <option value="">Nincs kiválasztva</option>
                                {batteringRootsMasteryOptions(attack.mastery).map((mastery) => (
                                  <option key={mastery} value={mastery}>
                                    {mastery === "push" ? "Lökés (Push)" : "Földre döntés (Topple)"}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <small>Találat esetén, a saját körödben a fegyver normál mesteri tulajdonsága mellett aktiválhatod. A találatot és az ellenfélre gyakorolt hatást kézzel kezeld.</small>
                          </div>
                        )}
                    </div>
                    <label className="ddb-inline-edit">
                      Akció típusa
                      <select
                        value={attackActionTypes[attack.id] ?? "action"}
                        onChange={(event) => setAttackActionTypes((current) => ({
                          ...current,
                          [attack.id]: event.target.value === "bonusAction" || event.target.value === "reaction" ? event.target.value : "action",
                        }))}
                      >
                        <option value="action">Akció</option>
                        <option value="bonusAction">Bónusz akció</option>
                        <option value="reaction">Reakció</option>
                      </select>
                    </label>
                    {attack.weaponId&&hordeRange(attack)&&horde(character,attack.id,huntKey,hordeFeet)&&<button type="button" disabled={!rollReady||pendingRolls>0} onClick={()=>{
                      if(!huntKey.startsWith("manual:")||window.confirm("Az új célpont a fegyver hatótávján belül van, és ebben a körben még nem támadtad?"))
                        void performAttackRoll(attack,undefined,false,false,false,false,false,true);
                    }}>Hordatörő · Extra támadás</button>}
                    {character.concentrationSpell?.spellId==="swift-quiver"&&firesQuiver(attack)&&
                      <button type="button" className="ddb-secondary-button" disabled={!rollReady||pendingRolls>0||!remainingShots(character)||hasIncapacitatingCondition(character.conditions)}
                        onClick={()=>void performAttackRoll(attack,undefined,false,false,false,false,false,false,true)}>
                        Gyors tegez · {remainingShots(character)}/2{character.concentrationSpell.quiverShots===undefined?" · Bónuszakció":""}
                      </button>}
                    {gloomTier>=11&&character.gloomExtra===attack.id&&<>
                      {character.gloomOrigin?<label>Hirtelen csapás · másik célpont
                        <select value={extraVictim} onChange={e=>setExtraVictim(e.target.value)}>
                          <option value="">5 lábon belül az első célponttól</option>
                          {targets.filter(t=>validSudden(attack,t.id)).map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
                        </select>
                      </label>:<label><input type="checkbox" checked={manualSudden} onChange={e=>setManualSudden(e.target.checked)}/>Másik lény az elsőtől 5 lábon belül, a fegyver hatótávjában</label>}
                      <button type="button" disabled={!rollReady||pendingRolls>0||!(character.gloomOrigin?validSudden(attack,extraVictim):manualSudden)}
                        onClick={()=>void performAttackRoll(attack,undefined,false,false,false,false,false,true)}>Hirtelen csapás · Extra támadás</button>
                    </>}
                    {vengeance(character,15)&&character.enmity&&attack.attackType==="melee"&&!throwMode[attack.id]&&
                      <button type="button" disabled={!rollReady||pendingRolls>0||character.turnActionUsage?.reaction} onClick={()=>{
                        if(window.confirm(character.enmity?.name+" épp támadott és közelharci távolságban van?"))
                          void performAttackRoll(attack,undefined,false,false,false,false,true);
                      }}>A bosszú lelke · Reakció</button>}
                    {attackActionTypes[attack.id] === "reaction" && (
                      <label className="ddb-inline-edit">
                        <input
                          type="checkbox"
                          checked={reactionAttacksOnOwnTurn[attack.id] === true}
                          onChange={(event) => setReactionAttacksOnOwnTurn((current) => ({ ...current, [attack.id]: event.target.checked }))}
                        />
                        Ez a reakció a saját körömben történik
                      </label>
                    )}
                    <div className="combat-rolls">
                    {psiTelekinesisActive && attack.weaponId && <button type="button" disabled={!rollReady || pendingRolls > 0 || character.turnActionUsage?.bonusAction === true} onClick={() => void performAttackRoll(attack, undefined, true)}>Telekinézis · bónusztámadás</button>}
                    {character.subclasses?.fighter === "battle-master" && (() => {
                      const level = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
                      const known = knownBattleMasterManeuvers(level, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []);
                      const options = (["feinting-attack", "riposte"] as const).filter(id => known.includes(id) && (id !== "riposte" || (attack.attackType === "melee" && isWeaponOrUnarmedStrike(attack))));
                      const draft = openingManeuverDrafts[attack.id] ?? { id: "" as const, target: "", confirmed: false };
                      if (!options.length) return null;
                      return <div className="ddb-feature-controls">
                        <label className="ddb-inline-edit">Manőver támadás előtt
                          <select value={draft.id} onChange={event => setOpeningManeuverDrafts(previous => ({ ...previous, [attack.id]: { id: event.target.value as OpeningManeuver | "", target: "", confirmed: false } }))}>
                            <option value="">Válassz manővert</option>
                            {options.map(id => <option key={id} value={id}>{BATTLE_MASTER_MANEUVER_OPTIONS.find(option => option[0] === id)?.[1]}</option>)}
                          </select>
                        </label>
                        {draft.id && options.includes(draft.id) && <>
                          <label className="ddb-inline-edit">Célpont neve
                            <input value={draft.target} onChange={event => setOpeningManeuverDrafts(previous => ({ ...previous, [attack.id]: { ...draft, target: event.target.value, confirmed: false } }))} />
                          </label>
                          <label className="ddb-inline-edit">
                            <input type="checkbox" checked={draft.confirmed} onChange={event => setOpeningManeuverDrafts(previous => ({ ...previous, [attack.id]: { ...draft, confirmed: event.target.checked } }))} />
                            {draft.id === "feinting-attack" ? "Saját körömben vagyok, a célpont 5 lábon belül van; most támadok ellene." : "A célpont közelharci támadása melléfogott, elérhető a visszatámadáshoz."}
                          </label>
                          <small>{draft.id === "feinting-attack" ? "Bónuszakció és előny a támadódobáson." : "Reakcióból közelharci támadás."} Találatnál a sebzésgomb a plusz kockát automatikusan hozzáadja.</small>
                          <div className="ddb-button-row">
                            {(["die", "relentless"] as const).filter(payment => payment === "die" || level >= 15).map(payment => (
                              <button key={payment} type="button" disabled={!rollReady || pendingRolls > 0 || !draft.target.trim() || !draft.confirmed || hasIncapacitatingCondition(character.conditions) || (draft.id === "feinting-attack" ? character.turnActionUsage?.bonusAction === true : character.turnActionUsage?.reaction === true) || (payment === "die" ? (character.fighterBattleMasterSuperiorityDiceUsed ?? 0) >= battleMasterSuperiorityDiceCount(level) : character.fighterBattleMasterRelentlessUsedThisTurn === true)}
                                onClick={() => void performAttackRoll(attack, { id: draft.id as OpeningManeuver, payment, target: draft.target, confirmed: draft.confirmed })}>
                                Támadás · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}
                              </button>
                            ))}
                          </div>
                        </>}
                      </div>;
                    })()}
                    <button
                      type="button"
                      disabled={(trackMonk&&(attackActionTypes[attack.id]??"action")==="action"&&!canAttack(character,!!bonded(character,attack.id)))||(attack.id===fistId&&attackActionTypes[attack.id]==='bonusAction'&&fistBonusBlocked)||!rollReady || pendingRolls > 0 || (hasWarMagic && (attackActionTypes[attack.id] ?? "action") === "action" && ((character.combatActive && !warMagicOwnTurn) || (warMagicOwnTurn && warMagicSource !== "extra" && !canUseEldritchKnightAttackAction(character, warMagicSource))))}
                      onClick={() => void performAttackRoll(attack)}
                    >
                      {attack.id===fistId&&attackActionTypes[attack.id]==="bonusAction"&&flurryAvailable?"Sorozatütés":"Támadás"}
                    </button>
                    <button
                      type="button"
                      disabled={!rollReady || pendingRolls > 0 || !pendingAttackContexts[attack.id] || (character.subclasses?.fighter === "battle-master" && battleMasterAttackOutcome[attack.id] === "miss") || (!!pendingAttackContexts[attack.id]?.appliedManeuver && battleMasterAttackOutcome[attack.id] !== "hit")}
                      onClick={() => void performDamageRoll(attack)}
                    >
                      Sebzés{pendingCritical[attack.id] ? " · kritikus" : ""}{(pendingAttackContexts[attack.id]?.appliedManeuver?.dieSides ?? 0) > 0 ? " · Fölénykockával" : ""}
                    </button>
                    {character.subclasses?.fighter === "battle-master" && pendingAttackContexts[attack.id] && (
                      <div className="ddb-button-row" aria-label="Támadás eredménye (játékos jelzi)">
                        {(["hit", "miss"] as const).map(outcome => (
                          <button key={outcome} type="button" aria-pressed={battleMasterAttackOutcome[attack.id] === outcome}
                            className={battleMasterAttackOutcome[attack.id] === outcome ? "ddb-primary-button" : "ddb-secondary-button"}
                            disabled={pendingRolls > 0 || (precisionRolls[attack.id]?.natural === 1 && outcome === "hit") || (precisionRolls[attack.id]?.natural === 20 && outcome === "miss")}
                            onClick={() => setBattleMasterAttackOutcome(previous => ({ ...previous, [attack.id]: outcome }))}>
                            {outcome === "hit" ? "Találat" : "Melléfogás"}
                          </button>
                        ))}
                      </div>
                    )}
                    {pendingAttackContexts[attack.id] && !pendingAttackContexts[attack.id]?.appliedManeuver && battleMasterAttackOutcome[attack.id] === "miss" && precisionRolls[attack.id]?.adjusted === undefined && (precisionRolls[attack.id]?.natural ?? 0) > 1 && (precisionRolls[attack.id]?.natural ?? 20) < 20 && knownBattleMasterManeuvers(character.classLevels.find(item => item.classId === "fighter")?.level ?? 0, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []).includes("precision-attack") && (
                      <div className="ddb-button-row">
                        <button type="button" disabled={!rollReady || pendingRolls > 0 || hasIncapacitatingCondition(character.conditions) || (character.fighterBattleMasterSuperiorityDiceUsed ?? 0) >= battleMasterSuperiorityDiceCount(character.classLevels.find(item => item.classId === "fighter")?.level ?? 0)} onClick={() => void performPrecisionAttack(attack, "die")}>Pontos támadás · Fölénykocka</button>
                        {(character.classLevels.find(item => item.classId === "fighter")?.level ?? 0) >= 15 && <button type="button" disabled={!rollReady || pendingRolls > 0 || hasIncapacitatingCondition(character.conditions) || character.fighterBattleMasterRelentlessUsedThisTurn === true} onClick={() => void performPrecisionAttack(attack, "relentless")}>Pontos támadás · Könyörtelen d8</button>}
                      </div>
                    )}
                    {pendingAttackContexts[attack.id] && precisionRolls[attack.id]?.adjusted !== undefined && <small>Javított támadódobás: {precisionRolls[attack.id].adjusted}. A találatot a mesélő dönti el.</small>}
                    {character.subclasses?.fighter === "battle-master" && pendingAttackContexts[attack.id] && !pendingAttackContexts[attack.id]?.appliedManeuver && battleMasterAttackOutcome[attack.id] === "hit" && precisionRolls[attack.id]?.adjusted === undefined && (() => {
                      const level = character.classLevels.find(item => item.classId === "fighter")?.level ?? 0;
                      const known = knownBattleMasterManeuvers(level, character.subclasses?.fighter, character.fighterBattleMasterManeuverIds ?? []);
                      const options = HIT_MANEUVER_IDS.filter(id => known.includes(id) && (!(id === "pushing-attack" || id === "trip-attack" || id === "sweeping-attack") || isWeaponOrUnarmedStrike(attack)) && (id !== "sweeping-attack" || attack.attackType === "melee"));
                      const selected = hitManeuverSelections[attack.id];
                      const confirmation = hitManeuverConfirmations[attack.id] ?? { confirmed: false, target: "", ac: "" };
                      if (options.length === 0) return null;
                      return <div className="ddb-feature-controls">
                        <label className="ddb-inline-edit">Manőver találatkor
                          <select value={selected ?? ""} onChange={event => { setHitManeuverSelections(previous => ({ ...previous, [attack.id]: event.target.value as HitManeuver | "" })); setHitManeuverConfirmations(previous => ({ ...previous, [attack.id]: { confirmed: false, target: "", ac: "" } })); }}>
                            <option value="">Válassz manővert</option>
                            {options.map(id => <option key={id} value={id}>{hitManeuverName(id)}</option>)}
                          </select>
                        </label>
                        {selected && options.includes(selected) && <>
                          <small>{HIT_MANEUVER_EFFECTS[selected]}</small>
                          {selected === "sweeping-attack" && <>
                            <label className="ddb-inline-edit">Második célpont neve
                              <input value={confirmation.target} onChange={event => setHitManeuverConfirmations(previous => ({ ...previous, [attack.id]: { ...confirmation, target: event.target.value, confirmed: false } }))} />
                            </label>
                            <label className="ddb-inline-edit">Második célpont AC
                              <input type="number" min="0" step="1" value={confirmation.ac} onChange={event => setHitManeuverConfirmations(previous => ({ ...previous, [attack.id]: { ...confirmation, ac: event.target.value, confirmed: false } }))} />
                            </label>
                            <small>Eredeti támadásdobás: {precisionRolls[attack.id]?.total}</small>
                          </>}
                          {(selected === "sweeping-attack" || selected === "maneuvering-attack") && <label className="ddb-inline-edit">
                            <input type="checkbox" checked={confirmation.confirmed} onChange={event => setHitManeuverConfirmations(previous => ({ ...previous, [attack.id]: { ...confirmation, confirmed: event.target.checked } }))} />
                            {selected === "sweeping-attack" ? "A második célpont 5 lábon belül van az eredeti célponttól és elérem." : "A kiválasztott társ beleegyezik, lát vagy hall és van reakciója."}
                          </label>}
                          <div className="ddb-button-row">
                            {(["die", "relentless"] as const).filter(payment => payment === "die" || level >= 15).map(payment => (
                              <button key={payment} type="button" disabled={!rollReady || pendingRolls > 0 || hasIncapacitatingCondition(character.conditions) || ((selected === "sweeping-attack" || selected === "maneuvering-attack") && !confirmation.confirmed) || (selected === "sweeping-attack" && (!confirmation.target.trim() || !confirmation.ac.trim() || !Number.isSafeInteger(Number(confirmation.ac)) || Number(confirmation.ac) < 0)) || (payment === "die" ? (character.fighterBattleMasterSuperiorityDiceUsed ?? 0) >= battleMasterSuperiorityDiceCount(level) : character.fighterBattleMasterRelentlessUsedThisTurn === true)}
                                onClick={() => selected === "sweeping-attack" ? void performSweepingAttack(attack, payment) : void performDamageRoll(attack, false, { id: selected, payment })}>
                                {selected === "sweeping-attack" ? "Második célpont sebzése" : "Sebzés"} · {payment === "die" ? "Fölénykocka" : "Könyörtelen d8"}
                              </button>
                            ))}
                          </div>
                        </>}
                      </div>;
                    })()}
                    {lungingDieSides !== null && attack.attackType === "melee" && !pendingAttackContexts[attack.id]?.appliedManeuver && pendingAttackContexts[attack.id]?.actionType === "action" && battleMasterAttackOutcome[attack.id] !== "miss" && precisionRolls[attack.id]?.adjusted === undefined && (
                      <button type="button" disabled={!rollReady} onClick={() => void performDamageRoll(attack, true)}>
                        Kitörő sebzés · találat és 5 láb egyenes mozgás igazolása
                      </button>
                    )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
          {hitManeuverNotice && character.subclasses?.fighter === "battle-master" && <article className="ddb-panel ddb-feature-controls" role="status">{hitManeuverNotice}</article>}
          {remarkableAthleteMovement && (
            <article className="ddb-panel ddb-feature-controls" aria-live="polite">
              <strong>Bajnok · Figyelemre méltó sportoló</strong>
              <p>
                Kritikus találat után legfeljebb {remarkableAthleteMovement.distance.toLocaleString("hu-HU")} lábat mozoghatsz
                alkalmi támadás kiváltása nélkül ({remarkableAthleteMovement.attackName}). A token mozgatását a térképen végezd.
              </p>
              <button
                type="button"
                className="ddb-secondary-button"
                onClick={() => setRemarkableAthleteMovement(null)}
              >
                Mozgás felhasználva
              </button>
            </article>
          )}
          <article className="ddb-panel ddb-roll-log">
            <div className="ddb-panel-heading">
              <div>
                <span className="ddb-eyebrow">ELŐZMÉNYEK</span>
                <h3>Dobásnapló</h3>
              </div>
              <span>{rollLog.length}/20</span>
            </div>
            <RollJournal entries={rollLog} actions={entry => <>
                      {heroicRerollDraft && heroicRerollDraft.result.id === entry.localRollId && character.heroicInspiration === true && (
                        <div className="ddb-feature-controls">
                          <strong>Hősi ihlet · válassz egyetlen kockát az újradobáshoz</strong>
                          {heroicRerollDraft.result.dice.map((die, dieIndex) => (
                            <div className="ddb-choice-row" key={die.sides + "-" + dieIndex}>
                              {heroicRerollDraft.result.values[dieIndex]?.map((value, valueIndex) => {
                                const selected = selectedHeroicRerollDie?.dieIndex === dieIndex && selectedHeroicRerollDie?.valueIndex === valueIndex;
                                return (
                                  <button key={dieIndex + "-" + valueIndex} type="button"
                                    className={selected ? "ddb-primary-button" : "ddb-secondary-button"}
                                    aria-pressed={selected}
                                    disabled={pendingRolls > 0}
                                    onClick={() => setSelectedHeroicRerollDie({ dieIndex, valueIndex })}>
                                    {die.sides} oldalú kocka: {value}{selected ? " · kiválasztva" : " · kiválasztás"}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                          <button type="button" className="ddb-primary-button"
                            disabled={!selectedHeroicRerollDie || pendingRolls > 0}
                            onClick={() => selectedHeroicRerollDie && void rerollWithHeroicInspiration(selectedHeroicRerollDie.dieIndex, selectedHeroicRerollDie.valueIndex)}>
                            Kiválasztott kocka újradobása
                          </button>
                          {heroicRerollMessage && <small role="status">{heroicRerollMessage}</small>}
                        </div>
                      )}
                      {entry.localRollId && bardClassLevel(character) >= 14 && character.subclasses?.bard === "college-of-lore" &&
                        ["check", "skill", "initiative", "attack"].includes(entry.kind) &&
                        !(entry.kind === "attack" && entry.natural === 20) && (
                        <button type="button" className="ddb-spellbook-detail-button"
                          onClick={() => { setPeerlessSkillMessage(null); setPeerlessTargetDraft({ result: entry, targetNumber: "" }); }}>
                          Páratlan képesség használata
                        </button>
                      )}
                      {peerlessTargetDraft?.result === entry && (
                        <form className="ddb-inline-edit" onSubmit={(event) => { event.preventDefault(); void usePeerlessSkill(); }}>
                          <label>
                            Célszám (DC / AC)
                            <input type="number" min="1" step="1" value={peerlessTargetDraft.targetNumber}
                              onChange={(event) => setPeerlessTargetDraft({ result: entry, targetNumber: event.target.value })} />
                          </label>
                          <button type="submit" disabled={!rollReady || isRolling}>Bárdi inspiráció dobása</button>
                          <button type="button" onClick={() => { setPeerlessTargetDraft(null); setPeerlessSkillMessage(null); }}>Mégse</button>
                          {peerlessSkillMessage && <small role="status">{peerlessSkillMessage}</small>}
                        </form>
                      )}
            </>} />
          </article>
          {character.notes && (
            <article className="ddb-panel ddb-notes" id="jegyzetek">
              <div className="ddb-panel-heading">
                <h3>JEGYZETEK</h3>
              </div>
              <p>{character.notes}</p>
            </article>
          )}
          <article className="ddb-panel ddb-equipment-panel">
            <div className="ddb-panel-heading"><div><span className="ddb-eyebrow">KARAKTERFELSZERELÉS</span><h3>Felszerelés</h3></div><strong>{(character.equipment ?? []).reduce((sum, item) => sum + item.quantity * item.weight, 0).toLocaleString("hu-HU")} font összsúly</strong></div>
            <Inventory character={character} setCharacter={setCharacter} strength={scores.str} ac={armorClass} />
          </article>
          <article className="ddb-panel ddb-wild-shape-panel">
            <div className="ddb-panel-heading"><div><span className="ddb-eyebrow">DRUIDA · ALAK VÁLTÁSA</span><h3>Vad alakok</h3></div><strong>{(character.wildShapeForms ?? []).length}/{wildShapeLimits.knownForms} ismert forma</strong></div>
            <div className="ddb-wild-shape-rules"><span><strong>Alakváltás</strong>{wildShapeResource?.current ?? 0}/{wildShapeResource?.max ?? 0} használat</span><span><strong>Max. kihívási érték</strong>{formatWildShapeCr(wildShapeLimits.maximumChallengeRating)}</span><span><strong>Repülés</strong>{wildShapeLimits.canFly ? "Engedélyezett" : "8. druida szinttől"}</span><span><strong>Időtartam</strong>Legfeljebb {Math.max(1, Math.floor(druidLevel / 2))} óra</span><span><strong>Átváltozáskor kapott ideiglenes ÉP</strong>{isCircleOfTheMoon ? druidLevel * 3 : druidLevel}</span></div>
            {activeWildShapeForm && <div className="ddb-active-wild-shape"><strong>Aktív alak: {activeWildShapeForm.name}</strong><span>Hátralévő idő: {typeof character.wildShapeRemainingSeconds === "number" ? `${Math.floor(character.wildShapeRemainingSeconds / 3600)} óra ${Math.floor((character.wildShapeRemainingSeconds % 3600) / 60)} perc` : "régi mentésből betöltött forma – az idő nincs követve"}. Az időt a játékban eltelt idő szerint vezesd.</span><div className="ddb-wild-shape-time-controls"><button type="button" className="ddb-secondary-button" disabled={typeof character.wildShapeRemainingSeconds !== "number"} onClick={() => advanceWildShapeTime(600)}>+10 perc eltelt</button><button type="button" className="ddb-secondary-button" disabled={typeof character.wildShapeRemainingSeconds !== "number"} onClick={() => advanceWildShapeTime(3600)}>+1 óra eltelt</button></div><span>A forma statisztikái aktívak; az ideiglenes ÉP-t a karakterlap ÉP-mezője követi.</span><button type="button" className="ddb-secondary-button" disabled={character.turnActionUsage?.bonusAction === true} onClick={endWildShape}>Visszatérés normál alakba · bónuszakció</button></div>}
            <WildShapeBeastCatalog
              limits={wildShapeLimits}
              knownFormCount={(character.wildShapeForms ?? []).length}
              knownFormIds={(character.wildShapeForms ?? []).map((form) => form.id)}
              knownForms={(character.wildShapeForms ?? []).map(({ id, name }) => ({ id, name }))}
              canReplaceKnownForm={character.druidWildShapeFormReplacementAvailable === true && !character.druidWildShapeFormChangedSinceLongRest}
              onChoose={(form, replaceFormId) => {
                const invalid = validateWildShapeForm(form, wildShapeLimits);
                if (invalid) {
                  setSpellCastNotice(invalid);
                  return;
                }
                if (replaceFormId) {
                  const replacement = replaceKnownWildShapeForm(
                    character.wildShapeForms ?? [],
                    replaceFormId,
                    form,
                    character.druidWildShapeFormChangedSinceLongRest,
                    character.druidWildShapeFormReplacementAvailable === true,
                  );
                  if (!replacement) {
                    setSpellCastNotice("Hosszú pihenőnként csak egy ismert formát cserélhetsz le.");
                    return;
                  }
                  setCharacter((current) => ({
                    ...current,
                    wildShapeForms: replacement.forms,
                    druidWildShapeFormChangedSinceLongRest: replacement.changedSinceLongRest,
                    druidWildShapeFormReplacementAvailable: false,
                  }));
                  setSpellCastNotice(`${form.name}: lecserélted a kiválasztott ismert állatformát.`);
                  return;
                }
                if ((character.wildShapeForms ?? []).length >= wildShapeLimits.knownForms) {
                  setSpellCastNotice("Elérted az ismert állatformák számodra engedélyezett maximumát. Hosszú pihenő után egy meglévő formát lecserélhetsz.");
                  return;
                }
                setCharacter((current) => ({ ...current, wildShapeForms: [...(current.wildShapeForms ?? []), form] }));
                setSpellCastNotice(`${form.name}: az állatformát hozzáadtad az ismert formáidhoz.`);
              }}
            />
            <form className="ddb-wild-shape-form" onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const name = String(data.get("name") ?? "").trim();
              if (!name) return;
              const split = (key: string) => String(data.get(key) ?? "").split(",").map((part) => part.trim()).filter(Boolean);
              const speeds: WildShapeForm["speeds"] = {};
              (["walk", "climb", "swim", "fly", "burrow"] as const).forEach((key) => { const value = Number(data.get(key)); if (Number.isFinite(value) && value > 0) speeds[key] = value; });
              const abilityScores = Object.fromEntries((["str", "dex", "con"] as const).flatMap((ability) => {
                const value = Number(data.get(`ability-${ability}`));
                return Number.isFinite(value) && value >= 1 ? [[ability, Math.min(30, Math.floor(value))]] : [];
              })) as WildShapeForm["abilityScores"];
              const parseBonuses = (value: string, allowedKeys?: string[]) => Object.fromEntries(value.split(",").flatMap((part) => {
                const match = part.trim().match(/^([a-z][a-z-]{0,40})\s*:\s*([+-]?\d+)$/i);
                if (!match || (allowedKeys && !allowedKeys.includes(match[1]!))) return [];
                return [[match[1]!.toLowerCase(), Math.min(30, Math.max(-20, Number(match[2])))]];
              }));
              const skillBonuses = parseBonuses(String(data.get("skillBonuses") ?? ""));
              const savingThrowBonuses = parseBonuses(String(data.get("savingThrowBonuses") ?? ""), ["str", "dex", "con", "int", "wis", "cha"]) as WildShapeForm["savingThrowBonuses"];
              const form: WildShapeForm = { id: `wild-shape-${Date.now()}`, name, creatureType: "Beast", size: String(data.get("size") ?? "medium") as WildShapeForm["size"], challengeRating: String(data.get("cr") ?? "0"), armorClass: Math.max(1, Number(data.get("ac")) || 10), hitPoints: Math.max(1, Number(data.get("hp")) || 1), speeds, senses: split("senses"), traits: split("traits"), actions: split("actions"), bonusActions: split("bonusActions"), reactions: split("reactions"), attacks: parseWildShapeAttacks(String(data.get("attacks") ?? "")), ...(Object.keys(abilityScores ?? {}).length ? { abilityScores } : {}), ...(Object.keys(skillBonuses).length ? { skillBonuses } : {}), ...(Object.keys(savingThrowBonuses ?? {}).length ? { savingThrowBonuses } : {}) };
              const invalid = validateWildShapeForm(form, wildShapeLimits);
              if (invalid) { setSpellCastNotice(invalid); return; }
              const replaceFormId = String(data.get("replaceFormId") ?? "");
              const existingForms = character.wildShapeForms ?? [];
              if (replaceFormId) {
                if (!character.druidWildShapeFormReplacementAvailable || character.druidWildShapeFormChangedSinceLongRest) { setSpellCastNotice("Ismert állatformát csak hosszú pihenő befejezése után cserélhetsz, és pihenőnként csak egyet."); return; }
                if (!existingForms.some((entry) => entry.id === replaceFormId)) return;
                form.id = replaceFormId;
                setCharacter((current) => ({ ...current, wildShapeForms: (current.wildShapeForms ?? []).map((entry) => entry.id === replaceFormId ? form : entry), druidWildShapeFormChangedSinceLongRest: true, druidWildShapeFormReplacementAvailable: false }));
                setSpellCastNotice("Az ismert állatformát lecserélted. Újabb cserére a következő hosszú pihenő után lesz lehetőséged.");
              } else {
                if (existingForms.length >= wildShapeLimits.knownForms) { setSpellCastNotice("Elérted az ismert állatformák számodra engedélyezett maximumát. Hosszú pihenő után egy meglévő formát lecserélhetsz."); return; }
                setCharacter((current) => ({ ...current, wildShapeForms: [...(current.wildShapeForms ?? []), form] }));
                setSpellCastNotice("Az új állatformát elmentetted.");
              }
              event.currentTarget.reset();
            }}>
              <label>Forma neve<input name="name" required maxLength={120} placeholder="Pl. Farkas" /></label>
              {(character.wildShapeForms ?? []).length > 0 && <label>Ismert forma cseréje (hosszú pihenő után 1)<select name="replaceFormId" defaultValue="" disabled={!character.druidWildShapeFormReplacementAvailable || character.druidWildShapeFormChangedSinceLongRest}><option value="">Új forma hozzáadása</option>{(character.wildShapeForms ?? []).map((form) => <option key={form.id} value={form.id}>{form.name}</option>)}</select></label>}
              <label>Méret<select name="size" defaultValue="medium"><option value="tiny">Apró</option><option value="small">Kicsi</option><option value="medium">Közepes</option><option value="large">Nagy</option><option value="huge">Hatalmas</option></select></label>
              <label>Kihívási érték<input name="cr" defaultValue="1/4" /></label>
              <label>Védettség (AC)<input name="ac" type="number" min="1" max="40" defaultValue="13" /></label>
              <label>Állatforma ÉP (csak adatlaphoz)<input name="hp" type="number" min="1" defaultValue="11" /></label>
              <div className="ddb-wild-shape-ability-fields"><strong>Állati képességértékek (Erő, Ügyesség, Állóképesség)</strong><label>Erő<input name="ability-str" type="number" min="1" max="30" placeholder="Pl. 14" /></label><label>Ügyesség<input name="ability-dex" type="number" min="1" max="30" placeholder="Pl. 14" /></label><label>Állóképesség<input name="ability-con" type="number" min="1" max="30" placeholder="Pl. 12" /></label></div>
              <label>Képzettségbónuszok (pl. perception:+5, stealth:+4)<input name="skillBonuses" placeholder="perception:+5, stealth:+4" /></label>
              <label>Mentődobás-bónuszok (pl. dex:+3, con:+4)<input name="savingThrowBonuses" placeholder="dex:+3, con:+4" /></label>
              <label>Gyalogsebesség<input name="walk" type="number" min="0" placeholder="40" /></label>
              <label>Mászás<input name="climb" type="number" min="0" /></label><label>Úszás<input name="swim" type="number" min="0" /></label><label>Repülés<input name="fly" type="number" min="0" /></label><label>Ásás<input name="burrow" type="number" min="0" /></label>
              <label>Érzékek (vesszővel elválasztva)<input name="senses" placeholder="Sötétlátás 60 láb" /></label>
              <label>Jellemvonások<input name="traits" placeholder="Éles szaglás" /></label>
              <label>Akciók<input name="actions" placeholder="Többtámadás" /></label><label>Bónuszakciók<input name="bonusActions" placeholder="Pl. gyors mozgás" /></label><label>Reakciók<input name="reactions" placeholder="Pl. hárítás" /></label><label>Részletes támadások (soronként egy, | jellel elválasztva)<textarea name="attacks" rows={3} placeholder={"Harapás | 5 | 5 láb | | 1d8+3 | szúró | Különleges hatás"} /></label>
              <button type="submit" className="ddb-secondary-button">Forma mentése</button>
            </form>
            {(character.wildShapeForms ?? []).length === 0 ? <p className="ddb-empty-state">Még nincs mentett állatforma. Add hozzá a PHB 2024 vagy más engedélyezett szabályforrás alapján.</p> : <div className="ddb-wild-shape-list">{(character.wildShapeForms ?? []).map((form) => <div className={character.activeWildShapeFormId === form.id ? "ddb-wild-shape-card active" : "ddb-wild-shape-card"} key={form.id}><div><strong>{form.name}</strong><small>{WILD_SHAPE_SIZE_LABELS[form.size] ?? form.size} · Kihívási érték {form.challengeRating} · AC {form.armorClass} · Állatforma adat-ÉP {form.hitPoints}</small>{form.abilityScores && <small>Erő {form.abilityScores.str ?? "—"} · Ügyesség {form.abilityScores.dex ?? "—"} · Állóképesség {form.abilityScores.con ?? "—"}</small>}<small>Sebességek: {Object.entries(form.speeds).map(([kind, value]) => `${WILD_SHAPE_SPEED_LABELS[kind] ?? kind}: ${value} láb`).join(" · ") || "Nincs megadva"}</small>{form.senses.length > 0 && <small>Érzékek: {form.senses.join(", ")}</small>}{form.traits.length > 0 && <small>Jellemvonások: {form.traits.join(", ")}</small>}{form.actions.length > 0 && <small>Akciók: {form.actions.join(", ")}</small>}{(form.bonusActions?.length ?? 0) > 0 && <small>Bónuszakciók: {form.bonusActions!.join(", ")}</small>}{(form.reactions?.length ?? 0) > 0 && <small>Reakciók: {form.reactions!.join(", ")}</small>}{form.attacks?.map((attack) => <small key={attack.id}><strong>{attack.name}</strong> · támadás +{attack.attackBonus} · {attack.reach ? `elérés ${attack.reach}` : ""}{attack.range ? ` · hatótáv ${attack.range}` : ""} · {attack.damage} {attack.damageType}{attack.effect ? ` · ${attack.effect}` : ""}</small>)}</div><div><button type="button" disabled={character.turnActionUsage?.bonusAction === true || (character.activeWildShapeFormId !== form.id && (wildShapeResource?.current ?? 0) <= 0)} onClick={() => character.activeWildShapeFormId === form.id ? endWildShape() : activateWildShape(form.id)}>{character.activeWildShapeFormId === form.id ? "Aktív forma" : "Alakváltás · bónuszakció"}</button></div></div>)}</div>}
          </article>
        </section>
      </div>
      <footer className="ddb-footer">
        <span>OWLBEAR KARAKTERLAP</span>
        <span>Karakterlap D&D 5e (2024) szabályokhoz</span>
      </footer>

      {contentEditorOpen && (
        <div
          className="ddb-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setContentEditorOpen(false);
          }}
        >
          <form
            className="ddb-editor ddb-content-editor"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ddb-content-editor-title"
            onSubmit={saveContentPack}
          >
            <header className="ddb-editor-header">
              <div>
                <span className="ddb-eyebrow">HELYI TARTALOMCSOMAGOK</span>
                <h2 id="ddb-content-editor-title">Egyedi tartalom</h2>
              </div>
              <button
                type="button"
                className="ddb-close-button"
                aria-label="Tartalomszerkesztő bezárása"
                onClick={() => setContentEditorOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="ddb-editor-content">
              <label className="ddb-field">
                Helyi csomag szerkesztése
                <select
                  value={editingPackId ?? ""}
                  onChange={(event) => selectContentPack(event.target.value)}
                >
                  <option value="">Új tartalomcsomag</option>
                  {contentPacks.map((pack) => (
                    <option key={pack.id} value={pack.id}>
                      {pack.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ddb-field">
                Csomag azonosítója
                <input value={contentId} onChange={(event) => setContentId(event.target.value)} />
              </label>
              <label className="ddb-field">
                Csomag neve
                <input
                  value={contentName}
                  onChange={(event) => setContentName(event.target.value)}
                />
              </label>
              <label className="ddb-field">
                Forrás neve
                <input
                  value={contentSource}
                  onChange={(event) => setContentSource(event.target.value)}
                  placeholder="custom vagy csomagnév"
                />
              </label>
              <fieldset className="ddb-choice-group">
                <legend>Űrlap új elem gyors hozzáadásához</legend>
                <label className="ddb-field">
                  Elemtípus
                  <select
                    value={entityCollection}
                    onChange={(event) =>
                      setEntityCollection(event.target.value as EntityCollection)
                    }
                  >
                    {entityCollections.map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {entityCollection === "subclasses" && (
                  <label className="ddb-field">
                    Alaposztály
                    <select
                      value={entityClassId}
                      onChange={(event) => setEntityClassId(event.target.value)}
                    >
                      {classes.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="ddb-field">
                  Elem azonosítója
                  <input value={entityId} onChange={(event) => setEntityId(event.target.value)} />
                </label>
                <label className="ddb-field">
                  Elem neve
                  <input
                    value={entityName}
                    onChange={(event) => setEntityName(event.target.value)}
                  />
                </label>
                <button type="button" className="ddb-secondary-button" onClick={addContentEntity}>
                  Elem hozzáadása a JSON-hoz
                </button>
              </fieldset>
              <label className="ddb-field">
                Nyers JSON
                <textarea
                  rows={18}
                  spellCheck={false}
                  value={contentJson}
                  onChange={(event) => setContentJson(event.target.value)}
                />
              </label>
              {contentErrors.map((error, index) => (
                <p className="ddb-validation" key={`${index}-${error}`}>
                  {error}
                </p>
              ))}
              {contentMessage && (
                <p className="ddb-muted" role="status">
                  {contentMessage}
                </p>
              )}
            </div>
            <footer className="ddb-editor-footer">
              {editingPackId && (
                <button type="button" className="ddb-secondary-button" onClick={deleteContentPack}>
                  Csomag törlése
                </button>
              )}
              <button
                type="button"
                className="ddb-secondary-button"
                onClick={() => contentImportRef.current?.click()}
              >
                JSON importálása
              </button>
              <button type="button" className="ddb-secondary-button" onClick={exportContentPack}>
                JSON exportálása
              </button>
              <button type="submit" className="ddb-primary-button">
                Ellenőrzés és mentés
              </button>
            </footer>
          </form>
        </div>
      )}

              </>
      )}

      {editing && draft && (
        <section className="ddb-builder-view">
          <form
            className="ddb-editor ddb-editor-page"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ddb-editor-title"
            onSubmit={(event) => {
              if (step < steps.length - 1) {
                event.preventDefault();
                setStep(step + 1);
              } else finishEditing(event);
            }}
          >
            <header className="ddb-editor-header">
              <div>
                <span className="ddb-eyebrow">
                  KARAKTER BEÁLLÍTÁSA · {step + 1}/{steps.length}
                </span>
                <h2 id="ddb-editor-title">{steps[step]}</h2>
              </div>
              <button
                type="button"
                className="ddb-close-button"
                aria-label="Vissza a karakterlaphoz"
                onClick={() => setEditing(false)}
              >
                ×
              </button>
            </header>
            <div className="ddb-editor-content">
              {step === 0 && (
                <>
                  <label className="ddb-field">
                    Kaszt
                    <select
                      value={draft.classId}
                      onChange={(event) => updateClass(event.target.value)}
                    >
                      {classes.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ddb-field">
                    Szint (1–20)
                    <select
                      value={draft.level}
                      onChange={(event) => {
                        const level = Number(event.target.value);
                        const selectedSubclassId = draft.subclasses?.[draft.classId];
                        const selectedSubclass = subclasses.find(
                          (item) => item.id === selectedSubclassId,
                        );
                        const nextSubclasses = { ...(draft.subclasses ?? {}) };
                        if (selectedSubclass && level < selectedSubclass.selectionLevel) {
                          delete nextSubclasses[draft.classId];
                        }
                        setDraft({
                          ...draft,
                          level,
                          classLevels: [{ classId: draft.classId, level }],
                          subclasses: nextSubclasses,
                        });
                      }}
                    >
                      {Array.from({ length: 20 }, (_, index) => index + 1).map((level) => (
                        <option key={level} value={level}>
                          {level}. szint
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ddb-field">
                    Alkaszt
                    <select
                      value={draft.subclasses?.[draft.classId] ?? ""}
                      onChange={(event) => updateSubclass(event.target.value)}
                    >
                      <option value="">Nincs kiválasztva</option>
                      {subclasses
                        .filter((item) => item.classId === draft.classId)
                        .map((item) => (
                          <option
                            key={item.id}
                            value={item.id}
                            disabled={draft.level < item.selectionLevel}
                          >
                            {item.name}
                            {draft.level < item.selectionLevel
                              ? ` (${item.selectionLevel}. szinttől)`
                              : ""}
                          </option>
                        ))}
                    </select>
                    {subclasses.some(
                      (item) => item.classId === draft.classId && draft.level < item.selectionLevel,
                    ) && (
                      <small className="ddb-muted">
                        Az alkaszt a megfelelő kasztszint elérésekor választható ki.
                      </small>
                    )}
                  </label>
                  <fieldset className="ddb-choice-group">
                    <legend>
                      Válassz {classes.find((item) => item.id === draft.classId)?.skillChoices}{" "}
                      kasztképzettséget
                    </legend>
                    {selectedClassSkills(draft, classes).map((id) => {
                      const skill = SKILLS.find((item) => item.id === id);
                      const bgSkills =
                        backgrounds.find((item) => item.id === draft.backgroundId)?.skills ?? [];
                      const checked = draft.classSkills.includes(id);
                      return skill ? (
                        <label
                          className={bgSkills.includes(id) ? "ddb-check disabled" : "ddb-check"}
                          key={id}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={bgSkills.includes(id)}
                            onChange={() => {
                              if (
                                !checked &&
                                draft.classSkills.length >=
                                  (classes.find((item) => item.id === draft.classId)
                                    ?.skillChoices ?? 0)
                              )
                                return;
                              const selected = checked
                                ? draft.classSkills.filter((value) => value !== id)
                                : [...draft.classSkills, id];
                              setDraft({
                                ...draft,
                                classSkills: selected,
                                skills: updateTraining(
                                  draft.skills,
                                  draft.classSkills,
                                  selected,
                                  bgSkills,
                                ),
                              });
                            }}
                          />
                          {skill.name}
                          {bgSkills.includes(id) ? " · háttér adja" : ""}
                        </label>
                      ) : null;
                    })}
                  </fieldset>
                </>
              )}

              {step === 1 && (
                <>
                  <label className="ddb-field">
                    Háttér
                    <select
                      value={draft.backgroundId}
                      onChange={(event) => updateBackground(event.target.value)}
                    >
                      {backgrounds.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="ddb-origin-info">
                    <strong>Származási adottság</strong>                    <span>{backgrounds.find((item) => item.id === draft.backgroundId)?.feat}</span>
                  </div>
                  <fieldset className="ddb-choice-group">
                    <legend>Képességnövelés (csak a háttér képességeiből)</legend>
                    <div className="ddb-choice-row">
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="boostMode"
                          checked={draft.boostMode === "two"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              boostMode: "two",
                              backgroundBoosts: backgrounds
                                .find((item) => item.id === draft.backgroundId)!
                                .abilities.slice(0, 2),
                            })
                          }
                        />
                        +2 és +1
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="boostMode"
                          checked={draft.boostMode === "three"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              boostMode: "three",
                              backgroundBoosts: backgrounds
                                .find((item) => item.id === draft.backgroundId)!
                                .abilities.slice(0, 3),
                            })
                          }
                        />
                        +1, +1 és +1
                      </label>
                    </div>
                    {draft.backgroundBoosts.map((selected, index) => (
                      <label className="ddb-field" key={`${draft.boostMode}-${index}`}>
                        {draft.boostMode === "three"
                          ? `+1 képesség ${index + 1}.`
                          : index === 0
                            ? "+2 képesség"
                            : "+1 képesség"}
                        <select
                          value={selected}
                          onChange={(event) => {
                            const boosts = [...draft.backgroundBoosts];
                            boosts[index] = event.target.value as AbilityId;
                            setDraft({ ...draft, backgroundBoosts: boosts });
                          }}
                        >
                          {backgrounds
                            .find((item) => item.id === draft.backgroundId)!
                            .abilities.filter(
                              (ability) =>
                                ability === selected || !draft.backgroundBoosts.includes(ability),
                            )
                            .map((ability) => (
                              <option key={ability} value={ability}>
                                {ABILITIES.find((item) => item.id === ability)?.name}
                              </option>
                            ))}
                        </select>
                      </label>
                    ))}
                  </fieldset>
                  <label className="ddb-field">
                    Faj
                    <select
                      value={draft.speciesId}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          speciesId: event.target.value,
                          speed:
                            speciesRules.find((item) => item.id === event.target.value)?.speed ??
                            30,
                        })
                      }
                    >
                      {speciesRules.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {item.speed} láb
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="ddb-muted">A faj nem ad képességpont-növelést.</p>
                </>
              )}

              {step === 2 && (
                <>
                  <fieldset className="ddb-choice-group">
                    <legend>Képességpontok módszere</legend>
                    <div className="ddb-choice-row">
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "standard"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              abilityMethod: "standard",
                              abilities: assignStandardArray(),
                            })
                          }
                        />
                        Standard értéksor
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "point-buy"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              abilityMethod: "point-buy",
                              abilities: Object.fromEntries(
                                ABILITY_IDS.map((id) => [id, 8]),
                              ) as Character["abilities"],
                            })
                          }
                        />
                        Pontvásárlás
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "manual"}
                          onChange={() => setDraft({ ...draft, abilityMethod: "manual" })}
                        />
                        Kézi megadás
                      </label>
                    </div>
                  </fieldset>
                  {draft.abilityMethod === "point-buy" && (
                    <div className="ddb-points-used">
                      Elköltött pont:{" "}
                      {ABILITY_IDS.reduce(
                        (sum, id) =>
                          sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                        0,
                      )}{" "}
                      / {CHARACTER_OPTIONS.pointBuyBudget}
                    </div>
                  )}
                  <div className="ddb-score-editor">
                    {ABILITIES.map(({ id, name }) => (
                      <label className="ddb-field" key={id}>
                        {name}
                        {draft.abilityMethod === "standard" ? (
                          <select
                            value={draft.abilities[id]}
                            onChange={(event) => {
                              const nextScore = Number(event.target.value);
                              setDraft({
                                ...draft,
                                abilities: { ...draft.abilities, [id]: nextScore },
                              });
                            }}
                          >
                            {[
                              ...new Set([
                                draft.abilities[id],
                                ...CHARACTER_OPTIONS.standardArray.filter(
                                  (score) =>
                                    !ABILITY_IDS.some(
                                      (other) => other !== id && draft.abilities[other] === score,
                                    ),
                                ),
                              ]),
                            ]
                              .sort((a, b) => b - a)
                              .map((score) => (
                                <option key={score} value={score}>
                                  {score}
                                </option>
                              ))}
                          </select>
                        ) : draft.abilityMethod === "point-buy" ? (
                          <select
                            value={draft.abilities[id]}
                            onChange={(event) =>
                              setDraft({
                                ...draft,
                                abilities: { ...draft.abilities, [id]: Number(event.target.value) },
                              })
                            }
                          >
                            {Object.keys(CHARACTER_OPTIONS.pointBuyCosts).map((score) => (
                              <option key={score} value={score}>
                                {score}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            min="1"
                            max={manualAbilityLimit(draft.classLevels, id)}
                            value={draft.abilities[id]}
                            onChange={(event) =>
                              setDraft({
                                ...draft,
                                abilities: {
                                  ...draft.abilities,
                                  [id]: Math.min(manualAbilityLimit(draft.classLevels, id), Math.max(1, Number(event.target.value) || 1)),
                                },
                              })
                            }
                          />
                        )}
                        <small>
                          Háttérrel:{" "}
                          {draft.abilities[id] +
                            (draft.boostMode === "three"
                              ? draft.backgroundBoosts.filter((a) => a === id).length
                              : draft.backgroundBoosts[0] === id
                                ? 2
                                : draft.backgroundBoosts[1] === id
                                  ? 1
                                  : 0)}
                        </small>
                      </label>
                    ))}
                  </div>
                  {draft.abilityMethod === "point-buy" &&
                    ABILITY_IDS.reduce(
                      (sum, id) =>
                        sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                      0,
                    ) > CHARACTER_OPTIONS.pointBuyBudget && (
                      <p className="ddb-validation">
                        Túllépted a pontvásárlás {CHARACTER_OPTIONS.pointBuyBudget} pontos keretét.
                      </p>
                    )}
                </>
              )}

              {step === 3 && (
                <>
                  <label className="ddb-field">
                    Karakter neve
                    <input
                      autoFocus
                      maxLength={60}
                      value={draft.name}
                      onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                    />
                  </label>
                  <label className="ddb-field">
                    Jellem
                    <select
                      value={draft.alignment}
                      onChange={(event) => setDraft({ ...draft, alignment: event.target.value })}
                    >
                      {CHARACTER_OPTIONS.alignments.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ddb-field">
                    Jegyzetek
                    <textarea
                      rows={5}
                      value={draft.notes}
                      onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                    />
                  </label>
                </>
              )}
            </div>
            <footer className="ddb-editor-footer">
              <button
                type="button"
                className="ddb-secondary-button"
                onClick={() => {
                  if (step === 0) {
                    setEditing(false);
                    setDraft(null);
                  } else setStep(step - 1);
                }}
              >
                {step === 0 ? "Mégse" : "Vissza"}
              </button>
              <span>{steps[step]}</span>
              <button
                type="submit"
                className="ddb-primary-button"
                disabled={
                  (step === 0 &&
                    draft.classSkills.length !==
                      (classes.find((item) => item.id === draft.classId)?.skillChoices ?? 0)) ||
                  (step === 2 &&
                    draft.abilityMethod === "point-buy" &&
                    ABILITY_IDS.reduce(
                      (sum, id) =>
                        sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                      0,
                    ) > CHARACTER_OPTIONS.pointBuyBudget) ||
                  (step === steps.length - 1 && !draft.name.trim())
                }
              >
                {step === steps.length - 1 ? "Mentés" : "Tovább"}
              </button>
            </footer>
          </form>
        </section>
      )}

      {steelWindStrike && (
        <aside className="ddb-spell-damage-launcher" aria-live="polite">
          <div>
            <strong>{steelWindStrike.spellName}</strong>
            <span>
              {steelWindStrike.phase === "attack"
                ? `${steelWindStrike.beam}. célpont / legfeljebb 5 · külön varázslattámadás · bónusz: ${steelWindStrike.attackBonus >= 0 ? "+" : ""}${steelWindStrike.attackBonus}`
                : steelWindStrike.phase === "result"
                  ? `${steelWindStrike.beam}. célpont támadása: a KM visszajelzése szükséges`
                  : `${steelWindStrike.beam}. célpont · ${steelWindStrike.formula} erősebzés${steelWindStrike.critical ? " · kritikus találat" : ""}`}
            </span>
            <span>Összes eddigi sebzés: {steelWindStrike.totalDamage}</span>
          </div>
          {steelWindStrike.phase === "attack" ? (
            <button type="button" onClick={() => void rollSteelWindStrikeAttack()} disabled={!rollReady}>
              {steelWindStrike.beam}. támadás dobása
            </button>
          ) : steelWindStrike.phase === "result" ? (
            <div className="ddb-ice-knife-hit-actions">
              <button type="button" onClick={() => resolveSteelWindStrikeAttack(true)}>Találat</button>
              <button type="button" onClick={() => resolveSteelWindStrikeAttack(false)}>Elhibázta</button>
            </div>
          ) : (
            <button type="button" onClick={() => void rollSteelWindStrikeDamage()} disabled={!rollReady}>
              Sebzés dobása
            </button>
          )}
          <button type="button" className="ddb-spell-damage-dismiss" aria-label="Acél szélcsapás lezárása" onClick={finishSteelWindStrike}>×</button>
        </aside>
      )}
      {pendingSpellDamage && (
        <aside className="ddb-spell-damage-launcher" aria-live="polite">
          <div>
            <strong>{pendingSpellDamage.spellName}{pendingSpellDamage.maximized?" · Maximális sebzés":""}</strong>
            {!!pendingSpellDamage.sculpted?.length&&<small>Védett lények · {pendingSpellDamage.sculpted.join(", ")} · 0 sebzés</small>}
            <span>
              {pendingSpellDamage.stage === "attack-result"
                ? pendingSpellDamage.potentAttack?"Tévesztésnél fél sebzés, egyéb hatás nélkül":pendingSpellDamage.lightningArrow?"Az előző támadás eredménye · találatnál teljes, tévesztésnél fél sebzés":"Találat esetén 1d10 szúró sebzés · a robbanás mindig bekövetkezik"
                : pendingSpellDamage.stage === "secondary"
                  ? `${pendingSpellDamage.lightningArrow?"Célpont · "+pendingSpellDamage.primaryDamageTotal+" villámsebzés. 10 lábon belül · ":""}${pendingSpellDamage.secondaryFormula} · ${pendingSpellDamage.secondaryDamageType} robbanás`
                  : `${pendingSpellDamage.formula} · ${pendingSpellDamage.damageType}`}
            </span>
          </div>
          {pendingSpellDamage.stage === "attack-result" ? (
            <div className="ddb-ice-knife-hit-actions">
              <button type="button" onClick={() => setPendingSpellDamage({ ...pendingSpellDamage, stage: "primary" })}>Találat</button>
              <button type="button" onClick={() => setPendingSpellDamage({ ...pendingSpellDamage, stage: pendingSpellDamage.potentAttack||pendingSpellDamage.lightningArrow?"primary":"secondary",potentMiss:pendingSpellDamage.potentAttack,missedArrow:!!pendingSpellDamage.lightningArrow })}>Elhibázta</button>
            </div>
          ) : (
            <button type="button" onClick={() => void rollPendingSpellDamage()} disabled={!rollReady || pendingSpellDamageRoll !== null}>
              {pendingSpellDamage.stage === "secondary" ? "Robbanás dobása" : "Sebzés dobása"}
            </button>
          )}
          <button type="button" className="ddb-spell-damage-dismiss" aria-label="Sebzésdobás bezárása" onClick={() => { setPendingSpellDamage(null); setPendingSpellDamageRoll(null); }}>×</button>
        </aside>
      )}
      {pendingSpellDamage && pendingSpellDamageRoll && (pendingSpellDamage.secondarySaveSuccess || pendingSpellDamage.saveSuccess) && (
        <div className="ddb-spell-save-overlay" role="presentation">
          <section className="ddb-spell-save-dialog" role="dialog" aria-modal="true" aria-labelledby="ddb-spell-save-title">
            <span className="ddb-spell-save-eyebrow">MENTŐDOBÁS EREDMÉNYE</span>
            <h2 id="ddb-spell-save-title">{pendingSpellDamage.spellName}</h2>
            {!!pendingSpellDamage.sculpted?.length&&<p>Automatikus siker · 0 sebzés · {pendingSpellDamage.sculpted.join(", ")}. Az alábbi eredmény a többi célpontra vonatkozik.</p>}
            {pendingSpellDamage.potentSave&&<p>Sikeres mentőnél nincs további hatás.</p>}
            <p className="ddb-spell-save-raw">{pendingSpellDamageRoll.total} {pendingSpellDamage.secondaryDamageType ?? pendingSpellDamage.damageType} sebzés dobva</p>
            <p className="ddb-spell-save-instruction">{(pendingSpellDamage.secondarySaveDC ?? pendingSpellDamage.saveDC) ? `Mentő DC ${pendingSpellDamage.secondarySaveDC ?? pendingSpellDamage.saveDC}. ` : ""}Mit mondott a KM a célpont mentődobásáról?</p>
            {(character.fighterEldritchStrikeTargets ?? []).length > 0 && <>
              <label className="ddb-inline-edit">Mentődobás célpontja
                <select value={pendingSpellDamage.saveTargetName ?? ""} onChange={event => setPendingSpellDamage({ ...pendingSpellDamage, saveTargetName: event.target.value })}>
                  <option value="">Válassz célpontot…</option>
                  {(character.fighterEldritchStrikeTargets ?? []).map(mark => <option key={mark.name} value={mark.name}>{mark.name} · hátrány</option>)}
                  <option value="__other">Más célpont</option>
                </select>
              </label>
              <small>Eldritch Strike esetén a kiválasztott célpont következő mentődobását a KM hátránnyal dobja.</small>
            </>}
            <div className="ddb-spell-save-actions">
              <button type="button" className="ddb-spell-save-success" onClick={() => resolvePendingSpellDamage(true)}>
                <strong>SIKERES MENTŐ</strong>
                <span>{(pendingSpellDamage.secondarySaveSuccess ?? pendingSpellDamage.saveSuccess) === "half" ? `Fél sebzés · ${Math.floor(pendingSpellDamageRoll.total / 2)}` : "Nincs sebzés"}</span>
              </button>
              <button type="button" className="ddb-spell-save-failure" onClick={() => resolvePendingSpellDamage(false)}>
                <strong>SIKERTELEN MENTŐ</strong>
                <span>Teljes sebzés · {pendingSpellDamageRoll.total}</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function assignStandardArray(): Character["abilities"] {
  return Object.fromEntries(
    ABILITY_IDS.map((id, index) => [id, CHARACTER_OPTIONS.standardArray[index]]),
  ) as Character["abilities"];
}