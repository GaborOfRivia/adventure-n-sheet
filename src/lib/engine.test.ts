import { describe, expect, it } from "vitest";
import { defaultCharacter } from "./character";
import {
  isEligibleLoreMagicalDiscovery,
  loreMagicalDiscoverySpellIds,
  preparedBardSpells,
} from "./bard-spellbook";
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
  divineSparkDiceAtLevel,
  radianceOfTheDawnDamageFormula,
  improvedWardingFlareTempHpFormula,
  divineStrikeDamageFormula,
  barbarianFrenzyDamageFormula,
  barbarianDivineFuryDamageFormula,
  isWeaponOrUnarmedStrike,
  lifeDomainHealingFormula,
  maximizeHealingFormula,
  blessedHealerBonus,
  preserveLifeHealingPool,
  preserveLifeTargetLimit,
  potentSpellcastingDamageFormula,
  improvedPotentSpellcastingTempHp,
  isClericCantrip,
  spellSaveDC,
  canUseCountercharm,
  bardicInspirationDieAtLevel,
  canUseCuttingWords,
  cuttingWordsTotal,
  canUseCombatInspiration,
  combatInspirationBonus,
  valorExtraAttackCount,
  canReplaceValorAttackWithCantrip,
  canUseValorBattleMagic,
  canUsePeerlessSkill,
  peerlessSkillTotal,
  bardDanceUnarmoredArmorClass,
  equipmentArmorState,
  hasDanceVirtuosoAdvantage,
  canUseDanceAgileStrikes,
  danceUnarmedDamageFormula,
  canUseInspiringMovement,
  canUseTandemFootwork,
  leadingEvasionAppliesToAlly,
  canTriggerBeguilingMagic,
  canTriggerUnbreakableMajesty,
  jackOfAllTradesBonus,
  superiorInspirationUsesAfterInitiative,
  searUndeadDamageFormula,
  deriveSheet,
  evaluateFormula,
  resolveFormula,
  resolveRollMode,
  spellDamageFormulaAtLevel,
  scaleCantripDamageFormula,
  spellTargetCountAtLevel,
  spellRollOptionFormulaAtLevel,
} from "./engine";
import { ABILITY_IDS, SRD_CONTENT, SPELLS, type AbilityId } from "./rules";
import bardPhbContent from "@/data/rules/bard-phb-2024.json";
import druidPhbContent from "@/data/rules/druid-phb-2024.json";
import { contentPackSchema, type ContentPack, type SpellRule } from "@/types/rules";

import { bardCantripLimit, bardPreparationLimit, canChooseBardSpell, isBardSpell, toggleBardSpell } from "./bard-spellbook";
import { clericDomainSpellIds, clericPreparationLimit, isClericSpell, preparedClericSpells, toggleClericSpell } from "./cleric-spellbook";

const srd = contentPackSchema.parse({
  schemaVersion: 1,
  id: "srd-test",
  name: "SRD tesztadat",
  source: "SRD5.2",
  classes: [
    {
      id: "fighter",
      name: "Harcos",
      source: "SRD5.2",
      hitDie: 10,
      savingThrows: ["str", "con"],
      spellcasting: { casterType: "none" },
      features: [
        {
          id: "second-wind",
          name: "Új lendület",
          level: 1,
          activation: "bonus",
          uses: { max: "@prof", recharge: "short" },
          effects: [
            {
              type: "grantResource",
              id: "second-wind",
              name: "Új lendület",
              max: "@prof",
              recharge: "short",
            },
          ],
        },
      ],
    },
    {
      id: "wizard",
      name: "Varázsló",
      source: "SRD5.2",
      hitDie: 6,
      savingThrows: ["int", "wis"],
      spellcasting: { casterType: "full", ability: "int" },
    },
  ],
  subclasses: [
    {
      id: "eldritch-knight",
      name: "Misztikus lovag",
      source: "SRD5.2",
      classId: "fighter",
      features: [],
    },
    {
      id: "champion",
      name: "Bajnok",
      source: "SRD5.2",
      classId: "fighter",
      features: [
        {
          id: "remarkable-athlete",
          name: "Kiváló atléta",
          level: 3,
          activation: "passive",
          effects: [{ type: "modifier", target: "initiative", value: "@prof/2" }],
        },
      ],
    },
  ],
  species: [{ id: "human", name: "Ember", source: "SRD5.2", size: "medium", speed: 30 }],
  backgrounds: [
    {
      id: "soldier",
      name: "Katona",
      source: "SRD5.2",
      abilityOptions: ["str", "dex", "con"],
      skills: ["athletics", "intimidation"],
    },
  ],
});

function characterWithClass(classId: string, level: number) {
  const character = defaultCharacter();
  character.classId = classId;
  character.level = level;
  character.classLevels = [{ classId, level }];
  character.abilities.con = 14;
  character.hp = { current: 100, max: 100, temp: 0 };
  character.saves = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
  const classRule = srd.classes.find((item) => item.id === classId);
  for (const ability of classRule?.savingThrows ?? []) {
    if (ABILITY_IDS.includes(ability as AbilityId)) character.saves[ability as AbilityId] = 1;
  }
  return character;
}

describe("Cantrip damage scaling", () => {
  it("scales damage dice at character levels 5, 11 and 17", () => {
    expect(scaleCantripDamageFormula("1d8", 1)).toBe("1d8");
    expect(scaleCantripDamageFormula("1d8", 5)).toBe("2d8");
    expect(scaleCantripDamageFormula("1d8", 11)).toBe("3d8");
    expect(scaleCantripDamageFormula("1d8", 17)).toBe("4d8");
  });

  it("preserves multi-die bases and leaves non-simple formulas unchanged", () => {
    expect(scaleCantripDamageFormula("2d6", 11)).toBe("6d6");
    expect(scaleCantripDamageFormula("1d8+3", 17)).toBe("1d8+3");
  });
});

describe("Druid · Vad alak statisztikái", () => {
  it("uses the Beast's Strength, Dexterity and Constitution but retains Int, Wis and Cha", () => {
    const character = characterWithClass("fighter", 5);
    character.backgroundId = "soldier";
    character.abilities = { str: 10, dex: 12, con: 18, int: 11, wis: 14, cha: 9 };
    character.wildShapeForms = [{
      id: "wolf",
      name: "Farkas",
      creatureType: "Beast",
      size: "medium",
      challengeRating: "1/4",
      armorClass: 13,
      hitPoints: 11,
      speeds: { walk: 40 },
      senses: [],
      traits: [],
      actions: [],
      abilityScores: { str: 16, dex: 15, con: 14 },
    }];
    character.activeWildShapeFormId = "wolf";

    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.abilities.str.score).toBe(16);
    expect(sheet.abilities.dex.score).toBe(15);
    expect(sheet.abilities.con.score).toBe(14);
    expect(sheet.abilities.int.score).toBe(11);
    expect(sheet.abilities.wis.score).toBe(14);
    expect(sheet.abilities.cha.score).toBe(9);
    expect(sheet.speed).toBe(40);
  });

  it("uses the higher of the character's and Beast's skill/save bonuses without changing the character's HP maximum", () => {
    const character = characterWithClass("fighter", 5);
    character.backgroundId = "soldier";
    character.abilities = { str: 10, dex: 12, con: 18, int: 11, wis: 14, cha: 9 };
    character.wildShapeForms = [{
      id: "wolf",
      name: "Farkas",
      creatureType: "Beast",
      size: "medium",
      challengeRating: "1/4",
      armorClass: 13,
      hitPoints: 11,
      speeds: { walk: 40 },
      senses: [],
      traits: [],
      actions: [],
      abilityScores: { str: 16, dex: 15, con: 14 },
      skillBonuses: { perception: 5 },
      savingThrowBonuses: { dex: 4 },
    }];
    character.activeWildShapeFormId = "wolf";

    const shapedSheet = deriveSheet(character, SRD_CONTENT);
    const normalSheet = deriveSheet({ ...character, activeWildShapeFormId: undefined }, SRD_CONTENT);
    expect(shapedSheet.skills.perception?.bonus).toBe(5);
    expect(shapedSheet.savingThrows.dex.bonus).toBe(4);
    expect(shapedSheet.hitPoints.max).toBe(normalSheet.hitPoints.max);
  });
});

describe("Fighter · Champion Remarkable Athlete", () => {
  it("grants advantage on initiative and Strength (Athletics) checks from Fighter level 3", () => {
    const below = characterWithClass("fighter", 2);
    const atLevel = characterWithClass("fighter", 3);
    atLevel.subclasses = { fighter: "champion" };
    const belowSheet = deriveSheet(below, SRD_CONTENT);
    const atLevelSheet = deriveSheet(atLevel, SRD_CONTENT);

    expect(resolveRollMode(belowSheet.rollAdjustments, "initiative", "normal")).toBe("normal");
    expect(resolveRollMode(belowSheet.rollAdjustments, "skill.athletics", "normal")).toBe("normal");
    expect(resolveRollMode(atLevelSheet.rollAdjustments, "initiative", "normal")).toBe("advantage");
    expect(resolveRollMode(atLevelSheet.rollAdjustments, "skill.athletics", "normal")).toBe("advantage");
    expect(resolveRollMode(atLevelSheet.rollAdjustments, "skill.acrobatics", "normal")).toBe("normal");
  });

  it("does not grant the benefits to another Fighter subclass", () => {
    const character = characterWithClass("fighter", 3);
    character.subclasses = { fighter: "battle-master" };
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(resolveRollMode(sheet.rollAdjustments, "initiative", "normal")).toBe("normal");
    expect(resolveRollMode(sheet.rollAdjustments, "skill.athletics", "normal")).toBe("normal");
  });
});

describe("Barbarian · Vakmerő támadás", () => {
  it("can only be chosen before the first attack roll of the turn", () => {
    expect(canChooseRecklessAttack(false)).toBe(true);
    expect(canChooseRecklessAttack(true)).toBe(false);
  });
});

describe("Barbarian · Dühöngés időtartama", () => {
  it("allows the initial turn after Rage activation before requiring an extension", () => {
    expect(advanceBarbarianRageTurn(14, true, false, false)).toEqual({
      active: true, extensionDue: true, extendedThisTurn: false,
    });
  });

  it("ends Rage at the end of the following turn if it was not extended", () => {
    expect(advanceBarbarianRageTurn(14, true, true, false)).toEqual({
      active: false, extensionDue: false, extendedThisTurn: false,
    });
  });

  it("keeps Rage active for another round when an extension was made", () => {
    expect(advanceBarbarianRageTurn(14, true, true, true)).toEqual({
      active: true, extensionDue: true, extendedThisTurn: false,
    });
  });

  it("does not require extensions from level 15 onward", () => {
    expect(advanceBarbarianRageTurn(15, true, true, false)).toEqual({
      active: true, extensionDue: false, extendedThisTurn: false,
    });
  });

  it("clears duration trackers when Rage is inactive", () => {
    expect(advanceBarbarianRageTurn(14, false, true, true)).toEqual({
      active: false, extensionDue: false, extendedThisTurn: false,
    });
  });
});

describe("Barbarian · Dühöngés megszakadása", () => {
  it("blocks Charmed and Frightened while a level 6+ Berserker is raging", () => {
    expect(isMindlessRageImmuneCondition(6, true, true, "charmed")).toBe(true);
    expect(isMindlessRageImmuneCondition(6, true, true, "frightened")).toBe(true);
    expect(isMindlessRageImmuneCondition(5, true, true, "charmed")).toBe(false);
    expect(isMindlessRageImmuneCondition(6, false, true, "charmed")).toBe(false);
    expect(isMindlessRageImmuneCondition(6, true, false, "frightened")).toBe(false);
    expect(isMindlessRageImmuneCondition(6, true, true, "poisoned")).toBe(false);
  });

  it.each(["incapacitated", "paralyzed", "petrified", "stunned", "unconscious"] as const)(
    "ends Rage before level 15 when the character is %s",
    (condition) => {
      expect(shouldEndBarbarianRage(14, [condition])).toBe(true);
    },
  );

  it.each(["incapacitated", "paralyzed", "petrified", "stunned"] as const)(
    "does not end Persistent Rage at level 15 when the character is %s",
    (condition) => {
      expect(shouldEndBarbarianRage(15, [condition])).toBe(false);
    },
  );

  it("ends Persistent Rage at level 15 when the character is unconscious", () => {
    expect(shouldEndBarbarianRage(15, ["unconscious"])).toBe(true);
  });

  it("prevents Rage activation whenever an incapacitating condition is present", () => {
    expect(hasIncapacitatingCondition(["stunned"])).toBe(true);
    expect(hasIncapacitatingCondition(["petrified"])).toBe(true);
    expect(hasIncapacitatingCondition(["prone"])).toBe(false);
  });

  it.each(["paralyzed", "petrified", "unconscious"] as const)(
    "automatically fails Strength and Dexterity saves while %s",
    (condition) => {
      expect(automaticallyFailsSavingThrow([condition], "save.str")).toBe(true);
      expect(automaticallyFailsSavingThrow([condition], "save.dex")).toBe(true);
      expect(automaticallyFailsSavingThrow([condition], "save.con")).toBe(false);
    },
  );

  it("does not automatically fail saves for conditions without that rule", () => {
    expect(automaticallyFailsSavingThrow(["incapacitated"], "save.str")).toBe(false);
    expect(automaticallyFailsSavingThrow(["stunned"], "save.dex")).toBe(false);
    expect(automaticallyFailsSavingThrow(["petrified"], "check.str")).toBe(false);
  });
});

describe("Barbarian · Veszélyérzék", () => {
  it("grants Dexterity saving throw advantage from Barbarian level 2", () => {
    const below = deriveSheet(characterWithClass("barbarian", 1), SRD_CONTENT);
    const atLevel = deriveSheet(characterWithClass("barbarian", 2), SRD_CONTENT);
    expect(resolveRollMode(below.rollAdjustments, "save.dex", "normal")).toBe("normal");
    expect(resolveRollMode(atLevel.rollAdjustments, "save.dex", "normal")).toBe("advantage");
  });

  it.each(["incapacitated", "paralyzed", "stunned", "unconscious"] as const)(
    "does not grant advantage while the character is %s",
    (condition) => {
      const character = characterWithClass("barbarian", 2);
      character.conditions = [condition];
      const sheet = deriveSheet(character, SRD_CONTENT);
      expect(resolveRollMode(sheet.rollAdjustments, "save.dex", "normal")).toBe("normal");
    },
  );

  it("does not grant advantage while the character is petrified", () => {
    const character = characterWithClass("barbarian", 2);
    character.conditions = ["petrified"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(resolveRollMode(sheet.rollAdjustments, "save.dex", "normal")).toBe("normal");
  });

  it("does not grant the feature to a non-Barbarian", () => {
    const character = characterWithClass("fighter", 5);
    expect(resolveRollMode(deriveSheet(character, SRD_CONTENT).rollAdjustments, "save.dex", "normal")).toBe("normal");
  });
});

describe("Barbár · Ősi tudás", () => {
  it("grants the selected extra skill proficiency from Barbarian level 3", () => {
    const below = characterWithClass("barbarian", 2);
    below.barbarianPrimalKnowledgeSkill = "nature";
    expect(deriveSheet(below, SRD_CONTENT).skills.nature?.proficiency ?? 0).toBe(0);

    const atLevel = characterWithClass("barbarian", 3);
    atLevel.barbarianPrimalKnowledgeSkill = "nature";
    expect(deriveSheet(atLevel, SRD_CONTENT).skills.nature?.proficiency).toBe(1);
  });

  it("does not grant an extra proficiency for a skill outside the Barbarian list", () => {
    const character = characterWithClass("barbarian", 3);
    character.barbarianPrimalKnowledgeSkill = "arcana";
    expect(deriveSheet(character, SRD_CONTENT).skills.arcana?.proficiency ?? 0).toBe(0);
  });

  it("grants Strength-check advantage to all Primal Knowledge skills while raging", () => {
    const character = characterWithClass("barbarian", 3);
    character.barbarianRageActive = true;
    const sheet = deriveSheet(character, SRD_CONTENT);
    for (const skillId of ["acrobatics", "intimidation", "perception", "stealth", "survival"]) {
      expect(resolveRollMode(sheet.rollAdjustments, `skill.${skillId}`, "normal")).toBe("advantage");
    }
  });

  it("uses Strength for Primal Knowledge skill bonuses only while Rage is active", () => {
    const character = characterWithClass("barbarian", 3);
    character.abilities.str = 16;
    character.abilities.dex = 14;

    character.barbarianRageActive = true;
    const ragingSheet = deriveSheet(character, SRD_CONTENT);
    expect(ragingSheet.skills.acrobatics?.bonus).toBe(
      ragingSheet.abilities.str.modifier +
        (ragingSheet.skills.acrobatics?.proficiency ?? 0) * ragingSheet.proficiencyBonus,
    );

    character.barbarianRageActive = false;
    const normalSheet = deriveSheet(character, SRD_CONTENT);
    expect(normalSheet.skills.acrobatics?.bonus).toBe(
      normalSheet.abilities.dex.modifier +
        (normalSheet.skills.acrobatics?.proficiency ?? 0) * normalSheet.proficiencyBonus,
    );
  });

  it("does not grant Primal Knowledge skill advantage when Rage is inactive", () => {
    const character = characterWithClass("barbarian", 3);
    const sheet = deriveSheet(character, SRD_CONTENT);
    for (const skillId of ["acrobatics", "intimidation", "perception", "stealth", "survival"]) {
      expect(resolveRollMode(sheet.rollAdjustments, `skill.${skillId}`, "normal")).toBe("normal");
    }
  });
});

describe("Barbár · Gyors mozgás", () => {
  it("adds 10 feet from Barbarian level 5 unless wearing Heavy Armor", () => {
    const below = deriveSheet(characterWithClass("barbarian", 4), SRD_CONTENT);
    const atLevel = deriveSheet(characterWithClass("barbarian", 5), SRD_CONTENT);
    const heavyArmorCharacter = characterWithClass("barbarian", 5);
    heavyArmorCharacter.wearingHeavyArmor = true;
    const heavyArmor = deriveSheet(heavyArmorCharacter, SRD_CONTENT);

    expect(below.speed).toBe(30);
    expect(atLevel.speed).toBe(40);
    expect(heavyArmor.speed).toBe(30);
  });

  it("does not grant the speed bonus to a non-Barbarian", () => {
    expect(deriveSheet(characterWithClass("fighter", 5), SRD_CONTENT).speed).toBe(30);
  });
});

describe("Barbár · Extra támadás", () => {
  it("unlocks at Barbarian level 5, not from total character level", () => {
    const below = deriveSheet(characterWithClass("barbarian", 4), SRD_CONTENT);
    const atLevel = deriveSheet(characterWithClass("barbarian", 5), SRD_CONTENT);
    const multiclass = characterWithClass("barbarian", 2);
    multiclass.level = 5;
    multiclass.classLevels = [
      { classId: "barbarian", level: 2 },
      { classId: "wizard", level: 3 },
    ];
    const multiclassSheet = deriveSheet(multiclass, SRD_CONTENT);

    expect(below.features.some(({ feature }) => feature.id === "extra-attack")).toBe(false);
    expect(atLevel.features.some(({ feature }) => feature.id === "extra-attack")).toBe(true);
    expect(multiclassSheet.features.some(({ feature }) => feature.id === "extra-attack")).toBe(false);
  });
});

describe("Barbár · Vad ösztön", () => {
  it("grants initiative advantage from Barbarian level 7", () => {
    const below = deriveSheet(characterWithClass("barbarian", 6), SRD_CONTENT);
    const atLevel = deriveSheet(characterWithClass("barbarian", 7), SRD_CONTENT);
    const nonBarbarian = deriveSheet(characterWithClass("fighter", 7), SRD_CONTENT);

    expect(resolveRollMode(below.rollAdjustments, "initiative", "normal")).toBe("normal");
    expect(resolveRollMode(atLevel.rollAdjustments, "initiative", "normal")).toBe("advantage");
    expect(resolveRollMode(nonBarbarian.rollAdjustments, "initiative", "normal")).toBe("normal");
  });
});

describe("Vad szív útja · A vadon dühe", () => {
  it("grants Bear resistance to all damage except Force, Necrotic, Psychic, and Radiant while raging", () => {
    const character = characterWithClass("barbarian", 3);
    character.subclasses = { barbarian: "path-of-the-wild-heart" };
    character.barbarianRageActive = true;
    character.barbarianWildHeartRageChoice = "bear";
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.damageResistances).toEqual(expect.arrayContaining([
      "bludgeoning", "piercing", "slashing", "acid", "cold", "fire", "lightning", "poison", "thunder",
    ]));
    expect(sheet.damageResistances).not.toEqual(expect.arrayContaining(["force", "necrotic", "psychic", "radiant"]));
  });

  it("does not grant Wolf aura advantage to the Barbarian's own attacks", () => {
    const character = characterWithClass("barbarian", 3);
    character.subclasses = { barbarian: "path-of-the-wild-heart" };
    character.barbarianRageActive = true;
    character.barbarianWildHeartRageChoice = "wolf";
    character.barbarianWildHeartWolfTargetNearby = true;
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(resolveRollMode(sheet.rollAdjustments, "attack.str", "normal")).toBe("normal");
    expect(resolveRollMode(sheet.rollAdjustments, "attack.dex", "normal")).toBe("normal");
  });

  it("does not grant the Wild Heart options while Rage is inactive or to another path", () => {
    const character = characterWithClass("barbarian", 3);
    character.subclasses = { barbarian: "path-of-the-wild-heart" };
    character.barbarianWildHeartRageChoice = "bear";
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).not.toContain("fire");
    character.barbarianRageActive = true;
    character.subclasses = { barbarian: "path-of-the-berserker" };
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).not.toContain("fire");
  });
});

describe("Barbarian Rage scaling", () => {
  it("uses the 2024 PHB Rage uses progression at every breakpoint", () => {
    const expected = [
      [1, 2], [2, 2], [3, 3], [5, 3], [6, 4],
      [11, 4], [12, 5], [16, 5], [17, 6], [20, 6],
    ] as const;

    for (const [level, uses] of expected) {
      const character = defaultCharacter();
      character.classId = "barbarian";
      character.level = level;
      character.classLevels = [{ classId: "barbarian", level }];
      const derived = deriveSheet(character, SRD_CONTENT);
      expect(derived.resources.find((resource) => resource.id === "barbarian.rage")?.max).toBe(uses);
    }
  });

  it("restores one Rage use on a short rest and all uses on a long rest", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 6;
    character.classLevels = [{ classId: "barbarian", level: 6 }];
    const derived = deriveSheet(character, SRD_CONTENT);
    character.resources!.featureUses = { "barbarian.rage": 1 };
    const depleted = deriveSheet(character, SRD_CONTENT);

    expect(depleted.resources.find((resource) => resource.id === "barbarian.rage")).toMatchObject({
      max: 4, current: 1, recharge: "short",
    });
    expect(applyRest(character, depleted, "short").resources?.featureUses?.["barbarian.rage"]).toBe(2);
    expect(applyRest(character, depleted, "long").resources?.featureUses?.["barbarian.rage"]).toBe(4);
  });

  it("scales Rage damage at Barbarian levels 1, 9, and 16", () => {
    for (const [level, value] of [[1, "+2 sebzés"], [8, "+2 sebzés"], [9, "+3 sebzés"], [15, "+3 sebzés"], [16, "+4 sebzés"], [20, "+4 sebzés"]] as const) {
      const character = defaultCharacter();
      character.classId = "barbarian";
      character.level = level;
      character.classLevels = [{ classId: "barbarian", level }];
      const rage = deriveSheet(character, SRD_CONTENT).features.find(
        (feature) => feature.ownerId === "barbarian" && feature.feature.id === "rage",
      );
      expect(rage?.scalingValue).toBe(value);
    }
  });
});

  it("uses Barbarian class level, not total character level, for Rage uses", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 5;
    character.classLevels = [
      { classId: "barbarian", level: 2 },
      { classId: "cleric", level: 3 },
    ];
    const derived = deriveSheet(character, SRD_CONTENT);
    expect(derived.resources.find((resource) => resource.id === "barbarian.rage")?.max).toBe(2);
  });

  it("uses Barbarian class level, not total character level, for Rage damage scaling", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 10;
    character.classLevels = [
      { classId: "barbarian", level: 8 },
      { classId: "cleric", level: 2 },
    ];
    const rage = deriveSheet(character, SRD_CONTENT).features.find(
      (feature) => feature.ownerId === "barbarian" && feature.feature.id === "rage",
    );
    expect(rage?.scalingValue).toBe("+2 sebzés");
  });

describe("Cleric Channel Divinity", () => {
  it("maximizes all healing dice while preserving flat modifiers", () => {
    expect(maximizeHealingFormula("2d8+3")).toBe("16+3");
    expect(maximizeHealingFormula("1d4+2d6-1")).toBe("4+12-1");
    expect(maximizeHealingFormula("d8+@wis")).toBe("8+@wis");
  });

  it("calculates the saving throw DC from proficiency and Wisdom", () => {
    expect(spellSaveDC(2, 3)).toBe(13);
    expect(spellSaveDC(6, 5)).toBe(19);
  });
});


describe("Cleric · Domain spells are always prepared", () => {
  it.each([
    ["life-domain", 3, ["aid", "bless", "cure-wounds", "lesser-restoration"]],
    ["light-domain", 3, ["burning-hands", "faerie-fire", "scorching-ray", "see-invisibility"]],
    ["light-domain", 5, ["daylight", "fireball"]],
    ["trickery-domain", 3, ["charm-person", "disguise-self", "invisibility", "pass-without-trace"]],
    ["trickery-domain", 9, ["dominate-person", "modify-memory"]],
    ["war-domain", 3, ["guiding-bolt", "magic-weapon", "shield-of-faith", "spiritual-weapon"]],
    ["war-domain", 9, ["hold-monster", "steel-wind-strike"]],
  ])("%s unlocks its always-prepared spells at Cleric level %i", (domain, level, expectedIds) => {
    const character = characterWithClass("cleric", level);
    character.subclasses = { cleric: domain };
    expect(clericDomainSpellIds(character)).toEqual(expect.arrayContaining(expectedIds));
  });

  it("keeps non-Cleric domain spells out of the selectable Cleric spell list", () => {
    const faerieFire = SRD_CONTENT.spells.find((spell) => spell.id === "faerie-fire")!;
    expect(isClericSpell(faerieFire)).toBe(false);
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "light-domain" };
    expect(clericDomainSpellIds(character)).toContain("faerie-fire");
  });

  it("does not unlock domain spells before Cleric level 3 or at the wrong subclass", () => {
    const character = characterWithClass("cleric", 2);
    character.subclasses = { cleric: "light-domain" };
    expect(clericDomainSpellIds(character)).toEqual([]);
    character.level = 5;
    character.classLevels = [{ classId: "cleric", level: 5 }];
    character.subclasses = { cleric: "life-domain" };
    expect(clericDomainSpellIds(character)).not.toContain("fireball");
  });

  it("keeps always-prepared domain spells outside the player's preparation limit", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "life-domain" };
    const domainIds = clericDomainSpellIds(character);
    const spells = SRD_CONTENT.spells;
    character.preparedSpellIds = ["command", "healing-word", "sanctuary", "guiding-bolt", "bane", "detect-magic"];
    expect(preparedClericSpells(character, spells, domainIds)).toHaveLength(6);
    expect(clericPreparationLimit(3)).toBe(6);
    const atLimit = toggleClericSpell(character, spells.find((spell) => spell.id === "aid")!, spells, domainIds);
    expect(atLimit.preparedSpellIds).toEqual(character.preparedSpellIds);
  });

  it("uses the PHB prepared-spell table, not the Wisdom modifier", () => {
    expect(clericPreparationLimit(1)).toBe(4);
    expect(clericPreparationLimit(3)).toBe(6);
    expect(clericPreparationLimit(5)).toBe(9);
    expect(clericPreparationLimit(20)).toBe(22);
  });
});

describe("Life Domain · Domain Spells", () => {
  it("automatically grants the four level 3 domain spells", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "life-domain" };
    const ids = deriveSheet(character, SRD_CONTENT).spells.map((spell) => spell.id);
    expect(ids).toEqual(expect.arrayContaining(["aid", "bless", "cure-wounds", "lesser-restoration"]));
    expect(ids).not.toContain("mass-healing-word");
  });

  it("unlocks later domain spells at Cleric levels 5, 7 and 9", () => {
    const character = characterWithClass("cleric", 9);
    character.subclasses = { cleric: "life-domain" };
    const ids = deriveSheet(character, SRD_CONTENT).spells.map((spell) => spell.id);
    expect(ids).toEqual(expect.arrayContaining([
      "mass-healing-word", "revivify", "aura-of-life", "death-ward", "greater-restoration", "mass-cure-wounds",
    ]));
  });
});

describe("Life Domain · Disciple of Life", () => {
  it("adds 2 plus the expended spell slot level to healing spells", () => {
    expect(lifeDomainHealingFormula("1d8+3", 1)).toBe("1d8+3+2+1");
    expect(lifeDomainHealingFormula("2d8+4", 3)).toBe("2d8+4+2+3");
    expect(lifeDomainHealingFormula("1d8+3", 0)).toBe("1d8+3+2+1");
  });
});

describe("Life Domain · Blessed Healer", () => {
  it("heals the Cleric for 2 plus the spell level", () => {
    expect(blessedHealerBonus(1)).toBe(3);
    expect(blessedHealerBonus(3)).toBe(5);
    expect(blessedHealerBonus(0)).toBe(2);
  });
});

describe("Life Domain · Preserve Life", () => {
  it("calculates a healing pool equal to five times Cleric level", () => {
    expect(preserveLifeHealingPool(3)).toBe(15);
    expect(preserveLifeHealingPool(20)).toBe(100);
    expect(preserveLifeHealingPool(0)).toBe(0);
  });

  it("limits each Bloodied target to half its maximum HP", () => {
    expect(preserveLifeTargetLimit(4, 20)).toBe(6);
    expect(preserveLifeTargetLimit(9, 21)).toBe(1);
    expect(preserveLifeTargetLimit(10, 20)).toBe(0);
    expect(preserveLifeTargetLimit(11, 20)).toBe(0);
    expect(preserveLifeTargetLimit(21, 20)).toBe(0);
    expect(preserveLifeTargetLimit(-1, 20)).toBe(0);
  });
});

describe("Blessed Strikes", () => {
  it("adds Divine Strike damage and applies Potent Spellcasting to Cleric cantrips", () => {
    expect(divineStrikeDamageFormula("1d8+3", "radiant", 7)).toBe("1d8+3+1d8");
    expect(divineStrikeDamageFormula("1d6+2", "necrotic", 13)).toBe("1d6+2+1d8");
    expect(divineStrikeDamageFormula("1d8+3", "radiant", 14)).toBe("1d8+3+2d8");
    expect(divineStrikeDamageFormula("1d6+2", "necrotic", 20)).toBe("1d6+2+2d8");
    expect(improvedPotentSpellcastingTempHp(4)).toBe(8);
    expect(improvedPotentSpellcastingTempHp(0)).toBe(0);
    expect(improvedPotentSpellcastingTempHp(-1)).toBe(0);
    expect(potentSpellcastingDamageFormula("1d8", 3)).toBe("1d8+3");
    expect(potentSpellcastingDamageFormula("1d8", -1)).toBe("1d8-1");
    expect(potentSpellcastingDamageFormula("1d8", 0)).toBe("1d8");
    expect(isClericCantrip({ id: "sacred-flame", level: 0 } as unknown as SpellRule)).toBe(true);
    expect(isClericCantrip({ id: "fire-bolt", level: 0 } as SpellRule)).toBe(false);
  });
});

describe("Trickery Domain · Invoke Duplicity", () => {
  it("is an available Bonus Action from Cleric level 3", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "trickery-domain" };
    const feature = deriveSheet(character, SRD_CONTENT).features.find(
      (entry) => entry.ownerType === "subclass" && entry.ownerId === "trickery-domain" && entry.feature.id === "invoke-duplicity",
    );
    expect(feature?.feature.activation).toBe("bonus");
  });

  it("ends the tracked illusion after a long rest", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "trickery-domain" };
    character.invokeDuplicityActive = true;
    character.invokeDuplicityLocation = "A kőoszlop mellett";
    const rested = applyRest(character, deriveSheet(character, SRD_CONTENT), "long");
    expect(rested.invokeDuplicityActive).toBe(false);
    expect(rested.invokeDuplicityLocation).toBe("");
  });
});

describe("Cleric · Epic Boon", () => {
  it("shows the level 19 Epic Boon feature on a level 19 Cleric", () => {
    const character = characterWithClass("cleric", 19);
    const feature = deriveSheet(character, SRD_CONTENT).features.find(
      (entry) => entry.ownerType === "class" && entry.ownerId === "cleric" && entry.feature.id === "epic-boon",
    );
    expect(feature?.feature.level).toBe(19);
    expect(feature?.feature.name).toBe("Epikus áldás");
  });

  it("does not show the level 19 feature before Cleric level 19", () => {
    const character = characterWithClass("cleric", 18);
    const feature = deriveSheet(character, SRD_CONTENT).features.find(
      (entry) => entry.ownerType === "class" && entry.ownerId === "cleric" && entry.feature.id === "epic-boon",
    );
    expect(feature).toBeUndefined();
  });
});

describe("Divine Spark", () => {
  it("uses the correct number of d8s at Cleric level breakpoints", () => {
    expect([2, 6, 7, 12, 13, 17, 18, 20].map(divineSparkDiceAtLevel)).toEqual([
      "1d8", "1d8", "2d8", "2d8", "3d8", "3d8", "4d8", "4d8",
    ]);
  });
});

describe("Light Domain · Improved Warding Flare", () => {
  it("calculates temporary hit points as 2d6 plus the Wisdom modifier", () => {
    expect(improvedWardingFlareTempHpFormula(3)).toBe("2d6+3");
    expect(improvedWardingFlareTempHpFormula(0)).toBe("2d6+0");
    expect(improvedWardingFlareTempHpFormula(-2)).toBe("2d6-2");

    const character = characterWithClass("cleric", 6);
    character.subclasses = { cleric: "light-domain" };
    const feature = deriveSheet(character, SRD_CONTENT).features.find(
      (entry) => entry.ownerType === "subclass" && entry.ownerId === "light-domain" && entry.feature.id === "improved-warding-flare",
    );
    expect(feature?.feature.activation).toBe("passive");
  });
});

describe("Light Domain · Radiance of the Dawn", () => {
  it("deals 2d10 plus Cleric level and appears as an action from level 3", () => {
    expect(radianceOfTheDawnDamageFormula(3)).toBe("2d10+3");
    expect(radianceOfTheDawnDamageFormula(20)).toBe("2d10+20");
    expect(radianceOfTheDawnDamageFormula(0)).toBe("2d10+1");

    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "light-domain" };
    const feature = deriveSheet(character, SRD_CONTENT).features.find(
      (entry) => entry.ownerType === "subclass" && entry.ownerId === "light-domain" && entry.feature.id === "radiance-of-the-dawn",
    );
    expect(feature?.feature.activation).toBe("action");
  });
});

describe("Light Domain · Warding Flare", () => {
  it("uses Wisdom modifier with a minimum of one and recharges on a long rest before level 6", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "light-domain" };
    character.abilities.wis = 14;
    const derived = deriveSheet(character, SRD_CONTENT);
    const resource = derived.resources.find((entry) => entry.id === "light-domain.warding-flare");

    expect(resource).toMatchObject({ max: 2, current: 2, recharge: "long" });
    character.resources!.featureUses = { "light-domain.warding-flare": 0 };
    const depleted = deriveSheet(character, SRD_CONTENT);
    expect(applyRest(character, depleted, "short").resources?.featureUses?.["light-domain.warding-flare"]).toBe(0);
    expect(applyRest(character, depleted, "long").resources?.featureUses?.["light-domain.warding-flare"]).toBe(2);
  });

  it("recharges all Warding Flare uses on a short rest from Cleric level 6", () => {
    const character = characterWithClass("cleric", 6);
    character.subclasses = { cleric: "light-domain" };
    character.abilities.wis = 14;
    character.resources!.featureUses = { "light-domain.warding-flare": 0 };
    const derived = deriveSheet(character, SRD_CONTENT);
    const resource = derived.resources.find((entry) => entry.id === "light-domain.warding-flare");

    expect(resource).toMatchObject({ max: 2, current: 0, recharge: "short" });
    expect(applyRest(character, derived, "short").resources?.featureUses?.["light-domain.warding-flare"]).toBe(2);
  });

  it("does not grant more than one use when Wisdom modifier is negative", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "light-domain" };
    character.abilities.wis = 8;
    const derived = deriveSheet(character, SRD_CONTENT);
    expect(derived.resources.find((entry) => entry.id === "light-domain.warding-flare")?.max).toBe(1);
  });
});

describe("War Domain · Hadisten áldása", () => {
  it("adds +2 AC while Shield of Faith is active on this character", () => {
    const character = defaultCharacter();
    character.warGodsBlessing = { shieldOfFaith: { targetName: character.name, targetIsSelf: true, roundsRemaining: 10 } };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(deriveSheet(defaultCharacter(), SRD_CONTENT).armorClass + 2);
  });
  it("does not add AC when Shield of Faith targets an ally", () => {
    const character = defaultCharacter();
    character.warGodsBlessing = { shieldOfFaith: { targetName: "Szövetséges", targetIsSelf: false, roundsRemaining: 10 } };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(deriveSheet(defaultCharacter(), SRD_CONTENT).armorClass);
  });

  it("adds +2 AC for a self-targeted concentration Shield of Faith", () => {
    const character = defaultCharacter();
    character.concentrationSpell = { spellId: "shield-of-faith", name: "Hit Pajzsa", targetIsSelf: true };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(deriveSheet(defaultCharacter(), SRD_CONTENT).armorClass + 2);
  });

  it("does not add AC for a Shield of Faith cast on an ally", () => {
    const character = defaultCharacter();
    character.concentrationSpell = { spellId: "shield-of-faith", name: "Hit Pajzsa", targetIsSelf: false };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(deriveSheet(defaultCharacter(), SRD_CONTENT).armorClass);
  });

  it("does not stack two Shield of Faith sources on the same character", () => {
    const character = defaultCharacter();
    character.concentrationSpell = { spellId: "shield-of-faith", name: "Hit Pajzsa", targetIsSelf: true };
    character.warGodsBlessing = { shieldOfFaith: { targetName: character.name, targetIsSelf: true, roundsRemaining: 10 } };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(deriveSheet(defaultCharacter(), SRD_CONTENT).armorClass + 2);
  });
  it("ends active War Gods Blessing spells after a rest", () => {
    const character = defaultCharacter();
    character.warGodsBlessing = { shieldOfFaith: { targetName: character.name, targetIsSelf: true, roundsRemaining: 8 }, spiritualWeapon: { location: "a közelben", roundsRemaining: 8 } };
    const rested = applyRest(character, deriveSheet(character, SRD_CONTENT), "short");
    expect(rested.warGodsBlessing).toEqual({});
  });
});

describe("War Domain · Avatar of Battle", () => {
  it("grants bludgeoning, piercing, and slashing resistance from Cleric level 17", () => {
    const character = characterWithClass("cleric", 16);
    character.subclasses = { cleric: "war-domain" };
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).toEqual([]);

    character.classLevels = [{ classId: "cleric", level: 17 }];
    character.level = 17;
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).toEqual([
      "bludgeoning",
      "piercing",
      "slashing",
    ]);
  });
});

describe("War Domain · War Priest", () => {
  it("tracks uses based on Wisdom modifier with a minimum of one", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "war-domain" };
    character.abilities.wis = 16;
    const derived = deriveSheet(character, SRD_CONTENT);
    const feature = derived.features.find(
      (entry) => entry.ownerType === "subclass" && entry.ownerId === "war-domain" && entry.feature.id === "war-priest",
    );
    const resource = derived.resources.find((entry) => entry.id === "war-domain.war-priest");

    expect(feature?.feature.activation).toBe("bonus");
    expect(resource).toMatchObject({ max: 3, current: 3, recharge: "short" });

    character.resources!.featureUses = { "war-domain.war-priest": 0 };
    const depleted = deriveSheet(character, SRD_CONTENT);
    expect(applyRest(character, depleted, "short").resources?.featureUses?.["war-domain.war-priest"]).toBe(3);
    expect(applyRest(character, depleted, "long").resources?.featureUses?.["war-domain.war-priest"]).toBe(3);
  });

  it("grants at least one use when the Wisdom modifier is zero or negative", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "war-domain" };
    character.abilities.wis = 8;
    const derived = deriveSheet(character, SRD_CONTENT);
    expect(derived.resources.find((entry) => entry.id === "war-domain.war-priest")?.max).toBe(1);
  });
});

describe("Light Domain · Corona of Light", () => {
  it("uses Wisdom modifier with a minimum of one and recharges on a long rest", () => {
    const character = characterWithClass("cleric", 17);
    character.subclasses = { cleric: "light-domain" };
    character.abilities.wis = 16;
    const derived = deriveSheet(character, SRD_CONTENT);
    const feature = derived.features.find(
      (entry) => entry.ownerType === "subclass" && entry.ownerId === "light-domain" && entry.feature.id === "corona-of-light",
    );
    const resource = derived.resources.find((entry) => entry.id === "light-domain.corona-of-light");

    expect(feature?.feature.activation).toBe("action");
    expect(resource).toMatchObject({ max: 3, current: 3, recharge: "long" });
    character.resources!.featureUses = { "light-domain.corona-of-light": 0 };
    const depleted = deriveSheet(character, SRD_CONTENT);
    expect(applyRest(character, depleted, "short").resources?.featureUses?.["light-domain.corona-of-light"]).toBe(0);
    expect(applyRest(character, depleted, "long").resources?.featureUses?.["light-domain.corona-of-light"]).toBe(3);
  });

  it("grants at least one use when Wisdom modifier is zero or negative", () => {
    const character = characterWithClass("cleric", 17);
    character.subclasses = { cleric: "light-domain" };
    character.abilities.wis = 8;
    const derived = deriveSheet(character, SRD_CONTENT);
    expect(derived.resources.find((entry) => entry.id === "light-domain.corona-of-light")?.max).toBe(1);
  });
});

describe("Cleric Divine Order", () => {
  it("grants martial weapon proficiency and heavy armor training to Protector", () => {
    const character = characterWithClass("cleric", 1);
    character.divineOrder = "protector";
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.otherProficiencies["Martial weapons"]).toBe(1);
    expect(sheet.otherProficiencies["Heavy armor"]).toBe(1);
  });

  it("adds Wisdom to Arcana and Religion and grants the selected Thaumaturge cantrip", () => {
    const character = characterWithClass("cleric", 1);
    character.divineOrder = "thaumaturge";
    character.divineOrderCantripId = "guidance";
    character.abilities.wis = 16;
    character.abilities.int = 12;
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.arcana?.bonus).toBe(4);
    expect(sheet.skills.religion?.bonus).toBe(4);
    expect(sheet.spells.some((spell) => spell.id === "guidance")).toBe(true);
  });
});

describe("data-driven rules engine", () => {
  it("applies the background feat and avoids duplicate feature resources", () => {
    const sheet = deriveSheet(defaultCharacter(), SRD_CONTENT);

    expect(
      sheet.features.some(
        (entry) => entry.ownerType === "feat" && entry.ownerId === "savage-attacker",
      ),
    ).toBe(true);
    expect(sheet.rollAdjustments).toContainEqual(
      expect.objectContaining({ type: "advantage", on: "damage" }),
    );
    expect(sheet.resources.filter((resource) => resource.name === "Új lendület")).toHaveLength(1);
  });

  it("derives a level 1 fighter, hit die, saves, and feature resources", () => {
    const sheet = deriveSheet(characterWithClass("fighter", 1), srd);

    expect(sheet.proficiencyBonus).toBe(2);
    expect(sheet.hitPoints.max).toBe(12);
    expect(sheet.savingThrows.str?.proficiency).toBe(1);
    expect(sheet.resources).toContainEqual(
      expect.objectContaining({ id: "fighter.second-wind", name: "Új lendület", max: 2 }),
    );
    expect(sheet.hitDice).toEqual([{ classId: "fighter", current: 1, max: 1, die: 10 }]);
  });

  it("calculates Bardic Inspiration uses from Charisma modifier with a minimum of one", () => {
    const character = defaultCharacter();
    character.classId = "bard";
    character.level = 1;
    character.classLevels = [{ classId: "bard", level: 1 }];
    character.abilities.cha = 8;
    let sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.resources).toContainEqual(
      expect.objectContaining({ id: "bard.bardic-inspiration", max: 1, current: 1 }),
    );

    character.abilities.cha = 16;
    character.resources!.featureUses = { "bard.bardic-inspiration": 2 };
    sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.resources).toContainEqual(
      expect.objectContaining({ id: "bard.bardic-inspiration", max: 3, current: 2 }),
    );
  });

  it("Font of Inspiration restores uses on a Short Rest from Bard level 5", () => {
    const character = defaultCharacter();
    character.classId = "bard";
    character.level = 4;
    character.classLevels = [{ classId: "bard", level: 4 }];
    character.resources!.featureUses = { "bard.bardic-inspiration": 0 };

    const level4 = deriveSheet(character, SRD_CONTENT);
    expect(level4.resources.find((resource) => resource.id === "bard.bardic-inspiration")?.recharge).toBe("long");
    expect(applyRest(character, level4, "short").resources?.featureUses?.["bard.bardic-inspiration"]).toBe(0);
    expect(applyRest(character, level4, "long").resources?.featureUses?.["bard.bardic-inspiration"]).toBe(1);

    character.level = 5;
    character.classLevels = [{ classId: "bard", level: 5 }];
    const level5 = deriveSheet(character, SRD_CONTENT);
    expect(level5.resources.find((resource) => resource.id === "bard.bardic-inspiration")?.recharge).toBe("short");
    expect(applyRest(character, level5, "short").resources?.featureUses?.["bard.bardic-inspiration"]).toBe(1);
  });

  it("scales Bardic Inspiration die at Bard class levels 1, 5, 10, and 15", () => {
    for (const [level, die] of [[1, "d6"], [4, "d6"], [5, "d8"], [9, "d8"], [10, "d10"], [14, "d10"], [15, "d12"], [20, "d12"]] as const) {
      const character = defaultCharacter();
      character.classId = "bard";
      character.level = level;
      character.classLevels = [{ classId: "bard", level }];
      const sheet = deriveSheet(character, SRD_CONTENT);
      expect(sheet.features.find((entry) => entry.feature.id === "bardic-inspiration")?.scalingValue).toBe(die);
    }
  });

  it("uses recorded Hit Die rolls when calculating maximum HP", () => {
    const character = characterWithClass("fighter", 2);
    character.hitPointGains = { fighter: [10, 10] };
    const rolled = deriveSheet(character, srd);
    const fixedCharacter = characterWithClass("fighter", 2);
    const fixed = deriveSheet(fixedCharacter, srd);

    expect(rolled.hitPoints.max).toBe(fixed.hitPoints.max + 4);
  });

  it("derives a level 5 wizard and full-caster spell slots", () => {
    const character = characterWithClass("wizard", 5);
    character.abilities.int = 16;
    const sheet = deriveSheet(character, srd);

    expect(sheet.proficiencyBonus).toBe(3);
    expect(sheet.hitPoints.max).toBe(32);
    expect(sheet.abilities.int).toEqual({ score: 16, modifier: 3 });
    expect(sheet.spellSlots.map(({ level, max }) => [level, max])).toEqual([
      [1, 4],
      [2, 3],
      [3, 2],
    ]);
  });

  it("derives Eldritch Knight third-caster spell slots from Fighter level", () => {
    const level6 = characterWithClass("fighter", 6);
    level6.subclasses = { fighter: "eldritch-knight" };
    const level7 = characterWithClass("fighter", 7);
    level7.subclasses = { fighter: "eldritch-knight" };

    expect(deriveSheet(level6, srd).spellSlots.map(({ level, max }) => [level, max])).toEqual([[1, 3]]);
    expect(deriveSheet(level7, srd).spellSlots.map(({ level, max }) => [level, max])).toEqual([[1, 4], [2, 2]]);
  });

  it("applies the selected class-matched subclass features at their level", () => {
    const character = characterWithClass("fighter", 3);
    character.subclasses = { fighter: "champion" };

    const sheet = deriveSheet(character, srd);

    expect(sheet.features).toContainEqual(
      expect.objectContaining({ ownerType: "subclass", ownerId: "champion" }),
    );
    expect(sheet.initiative).toBe(3);
  });

  it("rejects a subclass before its selection level", () => {
    const character = characterWithClass("fighter", 2);
    character.subclasses = { fighter: "champion" };

    expect(() => deriveSheet(character, srd)).toThrow("3. szinttől választható");
  });

  it("combines class levels and caster progression for multiclass characters", () => {
    const character = characterWithClass("fighter", 5);
    character.classLevels = [
      { classId: "fighter", level: 2 },
      { classId: "wizard", level: 3 },
    ];
    const sheet = deriveSheet(character, srd);

    expect(sheet.level).toBe(5);
    expect(sheet.hitPoints.max).toBe(38);
    expect(sheet.proficiencyBonus).toBe(3);
    expect(sheet.spellSlots.map(({ level, max }) => [level, max])).toEqual([
      [1, 4],
      [2, 2],
    ]);
    expect(sheet.hitDice.map(({ classId, max }) => [classId, max])).toEqual([
      ["fighter", 2],
      ["wizard", 3],
    ]);
  });

  it("runs a custom JSON class through the same engine without code changes", () => {
    const customContent: ContentPack = contentPackSchema.parse({
      schemaVersion: 1,
      id: "custom-pack",
      name: "Saját kaszt",
      source: "custom",
      classes: [
        {
          id: "storm-warden",
          name: "Vih őr",
          source: "custom",
          hitDie: 12,
          features: [
            {
              id: "storm-step",
              name: "Viharlépés",
              level: 1,
              activation: "passive",
              effects: [
                { type: "setValue", target: "speed", value: "40" },
                { type: "grantProficiency", target: "skill.athletics", level: "expertise" },
              ],
            },
          ],
        },
      ],
      species: [{ id: "human", name: "Ember", source: "SRD5.2", speed: 30 }],
      backgrounds: [
        {
          id: "soldier",
          name: "Katona",
          source: "SRD5.2",
          abilityOptions: ["str", "dex", "con"],
          skills: [],
        },
      ],
    });
    const sheet = deriveSheet(characterWithClass("storm-warden", 1), customContent);

    expect(sheet.hitPoints.max).toBe(14);
    expect(sheet.speed).toBe(40);
    expect(sheet.skills["athletics"]?.proficiency).toBe(2);
    expect(sheet.features[0]?.feature.name).toBe("Viharlépés");
  });

  it("evaluates variables and arithmetic without executing arbitrary code", () => {
    expect(
      evaluateFormula("(@str.mod + @prof) * 2 + @class.fighter.level", {
        abilities: { str: 16, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        proficiencyBonus: 3,
        level: 5,
        classLevels: { fighter: 2 },
      }),
    ).toBe(14);
    expect(() =>
      evaluateFormula("@unknown + 1", {
        abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        proficiencyBonus: 2,
        level: 1,
        classLevels: {},
      }),
    ).toThrow("Ismeretlen képletváltozó");
  });

  it("resolves variables in roll formulas and scales damage when upcast", () => {
    const spell = contentPackSchema.parse({
      schemaVersion: 1,
      id: "spell-test",
      name: "Varázslatteszt",
      source: "custom",
      spells: [
        {
          id: "spark",
          name: "Szikra",
          source: "custom",
          level: 1,
          castingTime: "action",
          range: "30 láb",
          components: {},
          damageFormula: "1d6+@int.mod",
          damageType: "fire",
          upcast: { formulaPerLevel: "1d6", startsAtLevel: 1 },
        },
      ],
    }).spells[0]!;
    const character = characterWithClass("wizard", 5);
    character.abilities.int = 16;
    const derived = deriveSheet(character, srd);
    const context = {
      abilities: { str: 10, dex: 10, con: 10, int: 16, wis: 10, cha: 10 },
      proficiencyBonus: 3,
      level: 5,
      classLevels: { wizard: 5 },
    };

    expect(resolveFormula(spellDamageFormulaAtLevel(spell, 3)!, context)).toBe("1d6+3+1d6+1d6");
    expect(derived.level).toBe(5);

    const healSpell = SRD_CONTENT.spells.find((entry) => entry.id === "heal")!;
    expect(spellDamageFormulaAtLevel(healSpell, 8)).toBe("70+10+10");

    const prayerOfHealing = SRD_CONTENT.spells.find((entry) => entry.id === "prayer-of-healing")!;
    expect(spellDamageFormulaAtLevel(prayerOfHealing, 2)).toBe("2d8");
    expect(spellDamageFormulaAtLevel(prayerOfHealing, 4)).toBe("2d8+1d8+1d8");

    const massHealingWord = SRD_CONTENT.spells.find((entry) => entry.id === "mass-healing-word")!;
    expect(spellDamageFormulaAtLevel(massHealingWord, 3)).toBe("2d4+@spell.mod");
    expect(spellDamageFormulaAtLevel(massHealingWord, 5)).toBe("2d4+@spell.mod+1d4+1d4");

    const spiritGuardians = SRD_CONTENT.spells.find((entry) => entry.id === "spirit-guardians")!;
    expect(spiritGuardians.rollOptions?.map((option) => spellRollOptionFormulaAtLevel(option, 7))).toEqual([
      "3d8+1d8+1d8",
      "5d8+1d8+1d8",
    ]);

    const celestialOptions = contentPackSchema.parse({
      schemaVersion: 1,
      id: "celestial-test",
      name: "Égi lény teszt",
      source: "custom",
      spells: [{
        id: "conjure-celestial",
        name: "Égi lény megidézése",
        source: "custom",
        level: 7,
        castingTime: "action",
        range: "90 láb",
        components: {},
        rollOptions: [
          { id: "healing-light", label: "Gyógyító fény", formula: "4d12+@wis.mod", damageType: "gyógyítás", upcast: { formulaPerLevel: "1d12", startsAtLevel: 7 } },
          { id: "searing-light", label: "Sebző fény", formula: "6d12", damageType: "sugárzó", upcast: { formulaPerLevel: "1d12", startsAtLevel: 7 } },
        ],
      }],
    }).spells[0]!;
    expect(spellRollOptionFormulaAtLevel(celestialOptions.rollOptions![0]!, 9)).toBe("4d12+@wis.mod+1d12+1d12");
    expect(spellRollOptionFormulaAtLevel(celestialOptions.rollOptions![1]!, 9)).toBe("6d12+1d12+1d12");
  });

  it("scales core damage and healing spells with the selected spell slot", () => {
    const expected = [
      ["cure-wounds", 3, "2d8+@spell.mod+2d8+2d8"],
      ["healing-word", 3, "2d4+@spell.mod+2d4+2d4"],
      ["burning-hands", 3, "3d6+1d6+1d6"],
      ["guiding-bolt", 3, "4d6+1d6+1d6"],
      ["inflict-wounds", 3, "2d10+1d10+1d10"],
      ["mass-cure-wounds", 7, "5d8+@spell.mod+1d8+1d8"],
      ["spiritual-weapon", 4, "1d8+@wis.mod+1d8+1d8"],
    ] as const;

    for (const [spellId, slotLevel, formula] of expected) {
      const spell = SRD_CONTENT.spells.find((entry) => entry.id === spellId);
      expect(spell, `Missing spell data: ${spellId}`).toBeDefined();
      expect(spellDamageFormulaAtLevel(spell!, slotLevel), spellId).toBe(formula);
    }
  });

  it("keeps Summon Celestial's per-slot companion damage scaling in the spell data", () => {
    const summonCelestial = SRD_CONTENT.spells.find((entry) => entry.id === "summon-celestial");
    expect(summonCelestial?.upcast).toEqual({ formulaPerLevel: "1", startsAtLevel: 5 });
  });

  it("restores only short-rest resources on a short rest", () => {
    const character = characterWithClass("fighter", 1);
    character.hp.current = 8;
    character.resources = {
      hitDice: { fighter: 0 },
      featureUses: { "fighter.second-wind": 0, "long-feature": 0 },
      spellSlots: {},
      deathSaves: { successes: 2, failures: 1 },
    };
    const derived = deriveSheet(character, srd);
    const rested = applyRest(character, derived, "short");

    expect(rested.resources?.featureUses?.["fighter.second-wind"]).toBe(2);
    expect(rested.resources?.featureUses?.["long-feature"]).toBe(0);
    expect(rested.resources?.hitDice?.["fighter"]).toBe(0);
    expect(rested.resources?.deathSaves).toEqual({ successes: 2, failures: 1 });
    expect(rested.hp.current).toBe(character.hp.current);
  });

  it("restores long-rest resources, HP, hit dice, and death saves", () => {
    const character = characterWithClass("fighter", 1);
    character.resources = {
      hitDice: { fighter: 0 },
      featureUses: { "fighter.second-wind": 0 },
      spellSlots: {},
      deathSaves: { successes: 2, failures: 1 },
    };
    character.hp.current = 1;
    const derived = deriveSheet(character, srd);
    const rested = applyRest(character, derived, "long");

    expect(rested.hp.current).toBe(derived.hitPoints.max);
    expect(rested.resources?.hitDice?.["fighter"]).toBe(1);
    expect(rested.resources?.featureUses?.["fighter.second-wind"]).toBe(2);
    expect(rested.resources?.deathSaves).toEqual({ successes: 0, failures: 0 });
  });

  it("scales Cleric Channel Divinity uses at Cleric levels 2, 6, and 18", () => {
    for (const [level, uses] of [[2, 2], [5, 2], [6, 3], [17, 3], [18, 4], [20, 4]] as const) {
      const character = defaultCharacter();
      character.classId = "cleric";
      character.level = level;
      character.classLevels = [{ classId: "cleric", level }];
      const sheet = deriveSheet(character, SRD_CONTENT);
      expect(sheet.resources.find((resource) => resource.id === "cleric.channel-divinity")?.max).toBe(uses);
    }
  });

  it("restores one Cleric Channel Divinity use on a short rest and all on a long rest", () => {
    const character = defaultCharacter();
    character.classId = "cleric";
    character.level = 6;
    character.classLevels = [{ classId: "cleric", level: 6 }];
    character.resources!.featureUses = { "cleric.channel-divinity": 1 };
    const derived = deriveSheet(character, SRD_CONTENT);

    const shortRested = applyRest(character, derived, "short");
    expect(shortRested.resources?.featureUses?.["cleric.channel-divinity"]).toBe(2);

    const longRested = applyRest(character, derived, "long");
    expect(longRested.resources?.featureUses?.["cleric.channel-divinity"]).toBe(3);
  });

  it("keeps Greater Divine Intervention unavailable for the rolled number of long rests", () => {
    const character = defaultCharacter();
    character.classId = "cleric";
    character.level = 20;
    character.classLevels = [{ classId: "cleric", level: 20 }];
    character.divineInterventionCooldown = 2;
    character.resources!.featureUses = { "cleric.divine-intervention": 0 };
    const derived = deriveSheet(character, SRD_CONTENT);

    const firstRest = applyRest(character, derived, "long");
    expect(firstRest.divineInterventionCooldown).toBe(1);
    expect(firstRest.resources?.featureUses?.["cleric.divine-intervention"]).toBe(0);

    const secondRest = applyRest(firstRest, derived, "long");
    expect(secondRest.divineInterventionCooldown).toBe(0);
    expect(secondRest.resources?.featureUses?.["cleric.divine-intervention"]).toBe(1);
  });

  it("restores Greater Divine Intervention after four completed long rests", () => {
    const character = defaultCharacter();
    character.classId = "cleric";
    character.level = 20;
    character.classLevels = [{ classId: "cleric", level: 20 }];
    character.divineInterventionCooldown = 4;
    character.resources!.featureUses = { "cleric.divine-intervention": 0 };
    const derived = deriveSheet(character, SRD_CONTENT);

    let rested = character;
    for (let index = 0; index < 4; index += 1) {
      rested = applyRest(rested, deriveSheet(rested, SRD_CONTENT), "long");
    }

    expect(rested.divineInterventionCooldown).toBe(0);
    expect(rested.resources?.featureUses?.["cleric.divine-intervention"]).toBe(1);
  });

  it("calculates Sear Undead damage dice from Wisdom modifier with a minimum of one die", () => {
    expect(searUndeadDamageFormula(-2)).toBe("1d8");
    expect(searUndeadDamageFormula(0)).toBe("1d8");
    expect(searUndeadDamageFormula(1)).toBe("1d8");
    expect(searUndeadDamageFormula(3)).toBe("3d8");
  });

  it("applies Trickster's Blessing to Stealth and clears it after a Long Rest", () => {
    const character = characterWithClass("cleric", 3);
    character.subclasses = { cleric: "trickery-domain" };
    character.tricksterBlessingActive = true;

    const blessedSheet = deriveSheet(character, SRD_CONTENT);
    expect(resolveRollMode(blessedSheet.rollAdjustments, "skill.stealth", "normal")).toBe("advantage");
    expect(resolveRollMode(blessedSheet.rollAdjustments, "skill.perception", "normal")).toBe("normal");

    const afterShortRest = applyRest(character, blessedSheet, "short");
    expect(afterShortRest.tricksterBlessingActive).toBe(true);

    const afterLongRest = applyRest(character, blessedSheet, "long");
    expect(afterLongRest.tricksterBlessingActive).toBe(false);
    expect(resolveRollMode(deriveSheet(afterLongRest, SRD_CONTENT).rollAdjustments, "skill.stealth", "normal")).toBe("normal");
  });

  it("applies condition roll adjustments and resolves advantage conflicts", () => {
    const character = characterWithClass("fighter", 1);
    character.conditions = ["restrained", "poisoned"];
    const sheet = deriveSheet(character, srd);

    expect(sheet.speed).toBe(0);
    expect(resolveRollMode(sheet.rollAdjustments, "attack", "normal")).toBe("disadvantage");
    expect(resolveRollMode(sheet.rollAdjustments, "attack.against", "normal")).toBe("advantage");

    character.conditions.push("invisible");
    const invisibleSheet = deriveSheet(character, srd);
    expect(resolveRollMode(invisibleSheet.rollAdjustments, "attack", "normal")).toBe("normal");
  });
});


describe("Spell target-count upcasting", () => {
  it.each([
    ["bless", 1, 3, 3],
    ["bless", 3, 3, 5],
    ["command", 2, 1, 2],
    ["blindness-deafness", 2, 1, 1],
    ["blindness-deafness", 4, 1, 3],
    ["hold-person", 5, 1, 4],
  ])("%s at slot level %i adds the correct number of targets", (spellId, slotLevel, baseTargets, expected) => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === spellId);
    expect(spell).toBeDefined();
    expect(spellTargetCountAtLevel(spell!, slotLevel, baseTargets)).toBe(expected);
  });

  it("does not reduce targets below the base count for a lower slot level", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "hold-person")!;
    expect(spellTargetCountAtLevel(spell, 1, 1)).toBe(1);
  });
});

describe("Barbarian · Páncélozatlan védelem", () => {
  it("adds Dexterity and Constitution modifiers while a Barbarian wears no armor", () => {
    const character = characterWithClass("barbarian", 1);
    character.abilities.dex = 16;
    character.abilities.con = 16;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(16);
  });

  it("adds +2 AC when the unarmored Barbarian uses a shield", () => {
    const character = characterWithClass("barbarian", 1);
    character.abilities.dex = 16;
    character.abilities.con = 16;
    character.usingShield = true;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(18);
  });

  it("does not use Unarmored Defense while the Barbarian wears armor", () => {
    const character = characterWithClass("barbarian", 1);
    character.abilities.dex = 16;
    character.abilities.con = 16;
    character.wearingArmor = true;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(13);
  });

  it("adds a shield bonus to a manually entered armor AC", () => {
    const character = characterWithClass("barbarian", 1);
    character.acOverride = 16;
    character.usingShield = true;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(18);
  });

  it("adds a shield bonus for non-Barbarians without applying Unarmored Defense", () => {
    const character = characterWithClass("fighter", 1);
    character.usingShield = true;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(14);
  });
});

describe("Barkskin · Armor Class", () => {
  it("sets AC to at least 17 while self-targeted concentration is active", () => {
    const character = defaultCharacter();
    character.acOverride = 14;
    character.concentrationSpell = { spellId: "barkskin", name: "Kéregbőr", targetIsSelf: true };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(17);
  });

  it("does not lower an AC already above 17", () => {
    const character = defaultCharacter();
    character.acOverride = 19;
    character.concentrationSpell = { spellId: "barkskin", name: "Kéregbőr", targetIsSelf: true };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(19);
  });

  it("does not change AC when Barkskin targets another creature or ends", () => {
    const character = defaultCharacter();
    character.acOverride = 14;
    character.concentrationSpell = { spellId: "barkskin", name: "Kéregbőr", targetIsSelf: false };
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(14);
    character.concentrationSpell = undefined;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(14);
  });
});


describe("Barbarian · Vakmerő támadás", () => {
  it("grants Strength-based attack advantage while active from level 2", () => {
    const below = characterWithClass("barbarian", 1);
    below.barbarianRecklessAttackActive = true;
    const atLevel = characterWithClass("barbarian", 2);
    atLevel.barbarianRecklessAttackActive = true;
    const inactive = characterWithClass("barbarian", 2);

    expect(resolveRollMode(deriveSheet(below, SRD_CONTENT).rollAdjustments, "attack.str", "normal")).toBe("normal");
    expect(resolveRollMode(deriveSheet(atLevel, SRD_CONTENT).rollAdjustments, "attack.str", "normal")).toBe("advantage");
    expect(resolveRollMode(deriveSheet(atLevel, SRD_CONTENT).rollAdjustments, "attack.dex", "normal")).toBe("normal");
    expect(resolveRollMode(deriveSheet(inactive, SRD_CONTENT).rollAdjustments, "attack.str", "normal")).toBe("normal");
  });

  it("does not cancel disadvantage when Reckless Attack grants advantage", () => {
    const character = characterWithClass("barbarian", 2);
    character.barbarianRecklessAttackActive = true;
    character.conditions = ["poisoned"];
    expect(resolveRollMode(deriveSheet(character, SRD_CONTENT).rollAdjustments, "attack.str", "normal")).toBe("normal");
    expect(resolveRollMode(deriveSheet(character, SRD_CONTENT).rollAdjustments, "attack.dex", "normal")).toBe("disadvantage");
  });
});



describe("Barbarian · Ősi tudás", () => {
  it("grants one selected additional proficiency from the Barbarian skill list at level 3", () => {
    const character = characterWithClass("barbarian", 3);
    character.barbarianPrimalKnowledgeSkill = "nature";
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.nature?.proficiency).toBeGreaterThanOrEqual(1);
  });

  it("uses Strength for the five listed skill checks only while Rage is active", () => {
    const character = characterWithClass("barbarian", 3);
    character.abilities.str = 18;
    character.abilities.dex = 10;
    character.abilities.cha = 10;
    character.abilities.wis = 10;
    character.barbarianRageActive = true;
    const active = deriveSheet(character, SRD_CONTENT);
    expect(active.skills.acrobatics?.bonus).toBe(active.abilities.str.modifier + (active.skills.acrobatics?.proficiency ?? 0) * active.proficiencyBonus);
    expect(active.skills.intimidation?.bonus).toBe(active.abilities.str.modifier + (active.skills.intimidation?.proficiency ?? 0) * active.proficiencyBonus);
    for (const skill of ["acrobatics", "intimidation", "perception", "stealth", "survival"]) {
      expect(resolveRollMode(active.rollAdjustments, `skill.${skill}`, "normal")).toBe("advantage");
    }
    character.barbarianRageActive = false;
    const inactive = deriveSheet(character, SRD_CONTENT);
    expect(inactive.skills.acrobatics?.bonus).toBe(inactive.abilities.dex.modifier + (inactive.skills.acrobatics?.proficiency ?? 0) * inactive.proficiencyBonus);
    expect(resolveRollMode(inactive.rollAdjustments, "skill.acrobatics", "normal")).toBe("normal");
  });

  it("does not grant the extra proficiency below level 3 or from an invalid skill", () => {
    const below = characterWithClass("barbarian", 2);
    below.barbarianPrimalKnowledgeSkill = "nature";
    expect(deriveSheet(below, SRD_CONTENT).skills.nature?.proficiency).toBe(0);
    const invalid = characterWithClass("barbarian", 3);
    invalid.barbarianPrimalKnowledgeSkill = "arcana";
    expect(deriveSheet(invalid, SRD_CONTENT).skills.arcana?.proficiency).toBe(0);
  });
});


describe("Barbarian · Vad ösztön", () => {
  it("grants initiative advantage from Barbarian level 7", () => {
    const below = deriveSheet(characterWithClass("barbarian", 6), SRD_CONTENT);
    const atLevel = deriveSheet(characterWithClass("barbarian", 7), SRD_CONTENT);
    expect(resolveRollMode(below.rollAdjustments, "initiative", "normal")).toBe("normal");
    expect(resolveRollMode(atLevel.rollAdjustments, "initiative", "normal")).toBe("advantage");
  });
});

describe("Barbarian Rage · aktív hatások", () => {
  it("adds physical damage resistance and Strength save advantage while active", () => {
    const character = characterWithClass("barbarian", 2);
    character.barbarianRageActive = true;
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.damageResistances).toEqual(expect.arrayContaining(["bludgeoning", "piercing", "slashing"]));
    expect(resolveRollMode(sheet.rollAdjustments, "save.str", "normal")).toBe("advantage");
    expect(resolveRollMode(sheet.rollAdjustments, "ability-check.str", "normal")).toBe("advantage");
    expect(resolveRollMode(sheet.rollAdjustments, "skill.athletics", "normal")).toBe("advantage");
    expect(resolveRollMode(sheet.rollAdjustments, "ability-check.dex", "normal")).toBe("normal");
    expect(resolveRollMode(sheet.rollAdjustments, "skill.stealth", "normal")).toBe("normal");
  });

  it("does not grant Rage benefits while inactive", () => {
    const character = characterWithClass("barbarian", 5);
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.damageResistances).not.toEqual(expect.arrayContaining(["bludgeoning", "piercing", "slashing"]));
    expect(resolveRollMode(sheet.rollAdjustments, "save.str", "normal")).toBe("normal");
    expect(resolveRollMode(sheet.rollAdjustments, "ability-check.str", "normal")).toBe("normal");
    expect(resolveRollMode(sheet.rollAdjustments, "skill.athletics", "normal")).toBe("normal");
  });

  it("limits Zealot Divine Fury to weapon and Unarmed Strike attacks", () => {
    expect(isWeaponOrUnarmedStrike({ weaponId: "longsword", attackType: "melee" })).toBe(true);
    expect(isWeaponOrUnarmedStrike({ weaponId: "longbow", attackType: "ranged" })).toBe(true);
    expect(isWeaponOrUnarmedStrike({ attackType: "melee" })).toBe(true);
    expect(isWeaponOrUnarmedStrike({ attackType: "ranged" })).toBe(false);
    expect(isWeaponOrUnarmedStrike({})).toBe(false);
  });

  it("calculates Barbarian Berserker Frenzy and Zealot Divine Fury damage formulas", () => {
    expect(barbarianFrenzyDamageFormula(2)).toBe("2d6");
    expect(barbarianFrenzyDamageFormula(3)).toBe("3d6");
    expect(barbarianFrenzyDamageFormula(4)).toBe("4d6");
    expect(barbarianFrenzyDamageFormula(0)).toBe("0d6");
    expect(barbarianDivineFuryDamageFormula(3)).toBe("1d6+1");
    expect(barbarianDivineFuryDamageFormula(9)).toBe("1d6+4");
    expect(barbarianDivineFuryDamageFormula(20)).toBe("1d6+10");
  });

});

describe("Barbarian · Legyőzhetetlen erő", () => {
  it("recognizes all Strength-based skill checks, including active Primal Knowledge skills", () => {
    expect(indomitableMightTarget("skill.athletics", false)).toBe("ability-check.str");
    for (const skillId of ["acrobatics", "intimidation", "perception", "stealth", "survival"]) {
      expect(indomitableMightTarget(`skill.${skillId}`, true)).toBe("ability-check.str");
      expect(indomitableMightTarget(`skill.${skillId}`, false)).toBe(`skill.${skillId}`);
    }
    expect(indomitableMightTarget("skill.acrobatics", false)).toBe("skill.acrobatics");
    expect(indomitableMightTarget("save.str", true)).toBe("save.str");
  });

  it.each(["ability-check.str", "save.str"])(
    "uses the Strength score instead of a lower total for %s from level 18",
    (target) => {
      expect(indomitableMightTotal(12, 18, 18, target)).toBe(18);
      expect(indomitableMightTotal(18, 18, 18, target)).toBe(18);
      expect(indomitableMightTotal(21, 18, 18, target)).toBe(21);
    },
  );

  it("does not apply below Barbarian level 18 or to other abilities", () => {
    expect(indomitableMightTotal(12, 18, 17, "save.str")).toBe(12);
    expect(indomitableMightTotal(12, 18, 18, "save.dex")).toBe(12);
    expect(indomitableMightTotal(12, 18, 18, "ability-check.dex")).toBe(12);
  });
});


describe("Barbarian · Vad szív rituális varázslatai", () => {
  it("grants Speak with Animals and Beast Sense from level 3, then Commune with Nature from level 10", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 3;
    character.classLevels = [{ classId: "barbarian", level: 3 }];
    character.subclasses = { barbarian: "path-of-the-wild-heart" };
    const level3 = deriveSheet(character, SRD_CONTENT);
    expect(level3.spells.map((spell) => spell.id)).toEqual(expect.arrayContaining(["speak-with-animals", "beast-sense"]));
    expect(level3.spells.find((spell) => spell.id === "speak-with-animals")?.ritual).toBe(true);
    expect(level3.spells.find((spell) => spell.id === "beast-sense")?.ritual).toBe(true);
    expect(level3.spells.some((spell) => spell.id === "commune-with-nature")).toBe(false);

    character.level = 10;
    character.classLevels = [{ classId: "barbarian", level: 10 }];
    const level10 = deriveSheet(character, SRD_CONTENT);
    expect(level10.spells.map((spell) => spell.id)).toEqual(expect.arrayContaining(["speak-with-animals", "beast-sense", "commune-with-nature"]));
  });

  it("does not grant the Wild Heart rituals to another Barbarian subclass", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 10;
    character.classLevels = [{ classId: "barbarian", level: 10 }];
    character.subclasses = { barbarian: "path-of-the-berserker" };
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.spells.map((spell) => spell.id)).not.toEqual(expect.arrayContaining(["speak-with-animals", "beast-sense", "commune-with-nature"]));
  });
});


describe("Bard · Szakértelem", () => {
  it("grants Expertise to two proficient skills from Bard level 2", () => {
    const character = characterWithClass("bard", 2);
    character.skills.acrobatics = 1;
    character.skills.perception = 1;
    character.bardExpertiseSkills = ["acrobatics", "perception"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.proficiency).toBe(2);
    expect(sheet.skills.perception?.proficiency).toBe(2);
  });

  it("allows four Expertise skills from Bard level 9", () => {
    const character = characterWithClass("bard", 9);
    for (const id of ["acrobatics", "perception", "stealth", "survival"]) character.skills[id] = 1;
    character.bardExpertiseSkills = ["acrobatics", "perception", "stealth", "survival"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    for (const id of character.bardExpertiseSkills) expect(sheet.skills[id]?.proficiency).toBe(2);
  });

  it("ignores unproficient and unknown skill selections", () => {
    const character = characterWithClass("bard", 9);
    character.skills.acrobatics = 1;
    character.bardExpertiseSkills = ["acrobatics", "arcana", "perception"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.proficiency).toBe(2);
    expect(sheet.skills.perception?.proficiency).toBe(0);
  });

  it("counts duplicate selections only once", () => {
    const character = characterWithClass("bard", 9);
    character.skills.acrobatics = 1;
    character.skills.perception = 1;
    character.bardExpertiseSkills = ["acrobatics", "acrobatics", "perception"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.proficiency).toBe(2);
    expect(sheet.skills.perception?.proficiency).toBe(2);
  });

  it("does not grant Expertise before Bard level 2", () => {
    const character = characterWithClass("bard", 1);
    character.skills.acrobatics = 1;
    character.bardExpertiseSkills = ["acrobatics"];
    expect(deriveSheet(character, SRD_CONTENT).skills.acrobatics?.proficiency).toBe(1);
  });

  it("uses Bard class level rather than total character level", () => {
    const character = characterWithClass("fighter", 9);
    character.classId = "bard";
    character.classLevels = [{ classId: "bard", level: 1 }, { classId: "fighter", level: 8 }];
    character.skills.acrobatics = 1;
    character.bardExpertiseSkills = ["acrobatics"];
    expect(deriveSheet(character, SRD_CONTENT).skills.acrobatics?.proficiency).toBe(1);
  });

  it("does not apply Jack of All Trades to an Expertise skill", () => {
    const character = characterWithClass("bard", 2);
    character.skills.acrobatics = 1;
    character.bardExpertiseSkills = ["acrobatics"];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.bonus).toBe(sheet.abilities.dex.modifier + 2 * sheet.proficiencyBonus);
  });
});

describe("Bard · Mindenes mestere", () => {
  it("adds half proficiency bonus to unproficient skill checks from Bard level 2", () => {
    expect(jackOfAllTradesBonus(1, 3, 0)).toBe(0);
    expect(jackOfAllTradesBonus(2, 2, 0)).toBe(1);
    expect(jackOfAllTradesBonus(2, 3, 0)).toBe(1);
    expect(jackOfAllTradesBonus(2, 4, 0)).toBe(2);
  });

  it("does not add the bonus to proficient or Expertise skills", () => {
    expect(jackOfAllTradesBonus(2, 3, 1)).toBe(0);
    expect(jackOfAllTradesBonus(9, 4, 2)).toBe(0);
  });

  it("uses Bard class level rather than total character level", () => {
    const character = characterWithClass("bard", 2);
    character.abilities.dex = 14;
    character.skills.acrobatics = 0;
    character.classSkills = [];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.bonus).toBe(sheet.abilities.dex.modifier + 1);

    const multiclass = characterWithClass("fighter", 4);
    multiclass.classLevels = [{ classId: "bard", level: 1 }, { classId: "fighter", level: 3 }];
    multiclass.classId = "bard";
    multiclass.abilities.dex = 14;
    multiclass.skills.acrobatics = 0;
    multiclass.classSkills = [];
    const multiclassSheet = deriveSheet(multiclass, SRD_CONTENT);
    expect(multiclassSheet.skills.acrobatics?.bonus).toBe(multiclassSheet.abilities.dex.modifier);
  });

  it("does not stack Jack of All Trades on a proficient skill", () => {
    const character = characterWithClass("bard", 2);
    character.skills.acrobatics = 1;
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.skills.acrobatics?.bonus).toBe(
      sheet.abilities.dex.modifier + sheet.proficiencyBonus,
    );
  });
});


describe("Bard · Bűbájtörés (Countercharm)", () => {
  it("is available from Bard level 7 after a failed save against a Charmed or Frightened effect", () => {
    expect(canUseCountercharm(7, true, true)).toBe(true);
    expect(canUseCountercharm(20, true, true)).toBe(true);
  });

  it("is unavailable before Bard level 7", () => {
    expect(canUseCountercharm(6, true, true)).toBe(false);
  });

  it("requires an unused reaction", () => {
    expect(canUseCountercharm(7, false, true)).toBe(false);
  });

  it("cannot be used for a successful save or an unrelated effect", () => {
    expect(canUseCountercharm(7, true, false)).toBe(false);
  });
});

describe("2024 Bard spell preparation and Magical Secrets", () => {
  const spell = (id: string, level: number, classes: string[]) => ({
    id, level, classes, name: id, source: "PHB2024", castingTime: "1 action", range: "60 feet",
    components: { verbal: true, somatic: false, material: false, materialDescription: "" },
    description: "", features: [],
  }) as unknown as SpellRule;

  it("uses the Bard Features table for prepared spell and cantrip limits", () => {
    expect(bardPreparationLimit(1)).toBe(4);
    expect(bardPreparationLimit(5)).toBe(9);
    expect(bardPreparationLimit(10)).toBe(15);
    expect(bardPreparationLimit(20)).toBe(22);
    expect(bardCantripLimit(3)).toBe(2);
    expect(bardCantripLimit(4)).toBe(3);
    expect(bardCantripLimit(10)).toBe(4);
  });

  it("keeps Magical Secrets unavailable before Bard 10", () => {
    expect(canChooseBardSpell(spell("cleric-only-spell", 1, ["cleric"]), 9)).toBe(false);
    expect(canChooseBardSpell(spell("healing-word", 1, ["cleric"]), 10)).toBe(true);
    expect(canChooseBardSpell(spell("fireball", 3, ["wizard"]), 10)).toBe(true);
    expect(canChooseBardSpell(spell("cure-wounds", 1, ["druid"]), 10)).toBe(true);
    expect(canChooseBardSpell(spell("bard-spell", 1, ["bard"]), 1)).toBe(true);
    expect(canChooseBardSpell(spell("paladin-only", 1, ["paladin"]), 20)).toBe(false);
  });

  it("recognizes Bard spells in the 2024 PHB list even when the bundled entry lacks class metadata", () => {
    const cureWounds = SRD_CONTENT.spells.find((entry) => entry.id === "cure-wounds")!;
    const speakWithAnimals = SRD_CONTENT.spells.find((entry) => entry.id === "speak-with-animals")!;
    expect(isBardSpell(cureWounds)).toBe(true);
    expect(isBardSpell(speakWithAnimals)).toBe(true);
    expect(isBardSpell(SRD_CONTENT.spells.find((entry) => entry.id === "shield-of-faith")!)).toBe(false);
  });

  it("recognizes class metadata regardless of classes field spelling", () => {
    expect(isBardSpell(spell("mockery", 0, ["bard"]))).toBe(true);
    expect(isBardSpell({ ...spell("mockery", 0, []), classIds: ["bard"], classes: undefined })).toBe(true);
  });

  it("does not automatically prepare spells and enforces the level-based limit", () => {
    const bard = { ...defaultCharacter(), classId: "bard", classLevels: [{ classId: "bard", level: 1 }] };
    const known = spell("charm-person", 1, ["bard"]);
    const extra = spell("guiding-bolt", 1, ["cleric"]);
    const spells = [known, extra];
    expect(preparedBardSpells(bard, spells)).toEqual([]);
    const selected = toggleBardSpell(bard, known, spells);
    expect(selected.preparedSpellIds).toEqual(["charm-person"]);
    expect(toggleBardSpell(selected, extra, spells)).toEqual(selected);
  });

  it("allows a Bard 10 character to select a cross-list spell as a Bard spell", () => {
    const bard = { ...defaultCharacter(), classId: "bard", classLevels: [{ classId: "bard", level: 10 }] };
    const secret = spell("healing-word", 1, ["cleric"]);
    const selected = toggleBardSpell(bard, secret, [secret]);
    expect(selected.preparedSpellIds).toEqual(["healing-word"]);
    expect(preparedBardSpells(selected, [secret])).toEqual(["healing-word"]);
  });
});


describe("Bard · Felsőbbrendű inspiráció (Superior Inspiration)", () => {
  it("restores expended Bardic Inspiration uses to two on an initiative roll from Bard level 18", () => {
    expect(superiorInspirationUsesAfterInitiative(0, 18)).toBe(2);
    expect(superiorInspirationUsesAfterInitiative(1, 18)).toBe(2);
  });

  it("does not reduce a pool that already has at least two uses", () => {
    expect(superiorInspirationUsesAfterInitiative(2, 18)).toBe(2);
    expect(superiorInspirationUsesAfterInitiative(4, 18)).toBe(4);
  });

  it("does not restore uses before Bard level 18", () => {
    expect(superiorInspirationUsesAfterInitiative(0, 17)).toBe(0);
    expect(superiorInspirationUsesAfterInitiative(1, 5)).toBe(1);
  });

  it("uses the Bard class level, not total character level", () => {
    expect(superiorInspirationUsesAfterInitiative(0, 1)).toBe(0);
  });
});


describe("Bard · Bűvölő mágia", () => {
  it("triggers after a Glamour Bard 3+ spends a slot on an Enchantment spell", () => {
    expect(canTriggerBeguilingMagic(3, "college-of-glamour", 1, "Bűbáj", true)).toBe(true);
  });

  it("triggers after a Glamour Bard spends a slot on an Illusion spell", () => {
    expect(canTriggerBeguilingMagic(6, "college-of-glamour", 3, "Illúzió", true)).toBe(true);
  });

  it("does not trigger for cantrips, rituals without slots, or spells cast without a slot", () => {
    expect(canTriggerBeguilingMagic(3, "college-of-glamour", 0, "Illúzió", false)).toBe(false);
    expect(canTriggerBeguilingMagic(3, "college-of-glamour", 1, "Bűbáj", false)).toBe(false);
  });

  it("does not trigger for another Bard college or below Bard level 3", () => {
    expect(canTriggerBeguilingMagic(3, "college-of-lore", 1, "Bűbáj", true)).toBe(false);
    expect(canTriggerBeguilingMagic(2, "college-of-glamour", 1, "Bűbáj", true)).toBe(false);
  });

  it("does not trigger for spells from other schools", () => {
    expect(canTriggerBeguilingMagic(3, "college-of-glamour", 1, "Nekromancia", true)).toBe(false);
  });
});


describe("Bardic Inspiration die progression", () => {
  it.each([
    [1, "1d6"],
    [4, "1d6"],
    [5, "1d8"],
    [9, "1d8"],
    [10, "1d10"],
    [14, "1d10"],
    [15, "1d12"],
    [20, "1d12"],
  ] as const)("uses %s Bard levels for %s", (level, expected) => {
    expect(bardicInspirationDieAtLevel(level)).toBe(expected);
  });
});


describe("Unbreakable Majesty", () => {
  it("ends its one-minute active state when the character takes a rest", () => {
    const character = defaultCharacter();
    character.unbreakableMajestyActive = true;
    character.unbreakableMajestyTriggeredThisTurn = true;
    const rested = applyRest(character, deriveSheet(character, SRD_CONTENT), "short");
    expect(rested.unbreakableMajestyActive).toBe(false);
    expect(rested.unbreakableMajestyTriggeredThisTurn).toBe(false);
  });


  it("only triggers for an active level-14-or-higher College of Glamour Bard", () => {
    expect(canTriggerUnbreakableMajesty(14, "college-of-glamour", true, false, false)).toBe(true);
    expect(canTriggerUnbreakableMajesty(13, "college-of-glamour", true, false, false)).toBe(false);
    expect(canTriggerUnbreakableMajesty(14, "college-of-lore", true, false, false)).toBe(false);
    expect(canTriggerUnbreakableMajesty(14, "college-of-glamour", false, false, false)).toBe(false);
  });

  it("triggers only once per turn and cannot protect an incapacitated Bard", () => {
    expect(canTriggerUnbreakableMajesty(14, "college-of-glamour", true, true, false)).toBe(false);
    expect(canTriggerUnbreakableMajesty(14, "college-of-glamour", true, false, true)).toBe(false);
  });
});


describe("College of Dance", () => {
  it("uses Dexterity plus Charisma for Unarmored Defense only without armor or a shield", () => {
    expect(bardDanceUnarmoredArmorClass(3, "college-of-dance", 3, 4, false, false)).toBe(17);
    expect(bardDanceUnarmoredArmorClass(2, "college-of-dance", 3, 4, false, false)).toBeUndefined();
    expect(bardDanceUnarmoredArmorClass(3, "college-of-lore", 3, 4, false, false)).toBeUndefined();
    expect(bardDanceUnarmoredArmorClass(3, "college-of-dance", 3, 4, true, false)).toBeUndefined();
    expect(bardDanceUnarmoredArmorClass(3, "college-of-dance", 3, 4, false, true)).toBeUndefined();
  });

  it("requires the level-6 trigger, reaction, and Bardic Inspiration for Inspiring Movement", () => {
    expect(canUseInspiringMovement(6, "college-of-dance", true, true, true)).toBe(true);
    expect(canUseInspiringMovement(5, "college-of-dance", true, true, true)).toBe(false);
    expect(canUseInspiringMovement(6, "college-of-lore", true, true, true)).toBe(false);
    expect(canUseInspiringMovement(6, "college-of-dance", false, true, true)).toBe(false);
    expect(canUseInspiringMovement(6, "college-of-dance", true, false, true)).toBe(false);
    expect(canUseInspiringMovement(6, "college-of-dance", true, true, false)).toBe(false);
  });

  it("allows Tandem Footwork on initiative only when conscious and inspiration is available", () => {
    expect(canUseTandemFootwork(6, "college-of-dance", false, true)).toBe(true);
    expect(canUseTandemFootwork(5, "college-of-dance", false, true)).toBe(false);
    expect(canUseTandemFootwork(6, "college-of-valor", false, true)).toBe(false);
    expect(canUseTandemFootwork(6, "college-of-dance", true, true)).toBe(false);
    expect(canUseTandemFootwork(6, "college-of-dance", false, false)).toBe(false);
  });

  it("shares Leading Evasion only with an ally making the same Dexterity save within 5 feet", () => {
    expect(leadingEvasionAppliesToAlly(14, "college-of-dance", false, true, true)).toBe(true);
    expect(leadingEvasionAppliesToAlly(13, "college-of-dance", false, true, true)).toBe(false);
    expect(leadingEvasionAppliesToAlly(14, "college-of-lore", false, true, true)).toBe(false);
    expect(leadingEvasionAppliesToAlly(14, "college-of-dance", true, true, true)).toBe(false);
    expect(leadingEvasionAppliesToAlly(14, "college-of-dance", false, false, true)).toBe(false);
    expect(leadingEvasionAppliesToAlly(14, "college-of-dance", false, true, false)).toBe(false);
  });
});

describe("College of Dance Dazzling Footwork", () => {
  it("grants Dance Virtuoso advantage only on dancing-related Charisma Performance checks without armor or shield", () => {
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", false, false, "cha", "performance", true)).toBe(true);
    expect(hasDanceVirtuosoAdvantage(2, "college-of-dance", false, false, "cha", "performance", true)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-lore", false, false, "cha", "performance", true)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", true, false, "cha", "performance", true)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", false, true, "cha", "performance", true)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", false, false, "cha", "performance", false)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", false, false, "dex", "performance", true)).toBe(false);
    expect(hasDanceVirtuosoAdvantage(3, "college-of-dance", false, false, "cha", "acrobatics", true)).toBe(false);
  });

  it("allows Agile Strikes only when Bardic Inspiration is expended as part of an action, without armor or shield", () => {
    expect(canUseDanceAgileStrikes(3, "college-of-dance", false, false, true)).toBe(true);
    expect(canUseDanceAgileStrikes(2, "college-of-dance", false, false, true)).toBe(false);
    expect(canUseDanceAgileStrikes(3, "college-of-glamour", false, false, true)).toBe(false);
    expect(canUseDanceAgileStrikes(3, "college-of-dance", true, false, true)).toBe(false);
    expect(canUseDanceAgileStrikes(3, "college-of-dance", false, true, true)).toBe(false);
    expect(canUseDanceAgileStrikes(3, "college-of-dance", false, false, false)).toBe(false);
  });

  it("uses the Bardic Inspiration die plus Dexterity modifier for Dance unarmed strike damage", () => {
    expect(danceUnarmedDamageFormula(3, 3)).toBe("1d6+3");
    expect(danceUnarmedDamageFormula(5, 2)).toBe("1d8+2");
    expect(danceUnarmedDamageFormula(10, 4)).toBe("1d10+4");
    expect(danceUnarmedDamageFormula(15, -1)).toBe("1d12-1");
  });
});


describe("College of Lore", () => {
  it("grants up to three selected skill proficiencies only to a level-3 Lore Bard", () => {
    const character = defaultCharacter();
    character.classId = "bard";
    character.classLevels = [{ classId: "bard", level: 3 }];
    character.level = 3;
    character.subclasses = { bard: "college-of-lore" };
    character.bardLoreBonusSkills = ["arcana", "history", "nature", "stealth"];
    const derived = deriveSheet(character, SRD_CONTENT);
    expect(derived.skills.arcana?.proficiency).toBe(1);
    expect(derived.skills.history?.proficiency).toBe(1);
    expect(derived.skills.nature?.proficiency).toBe(1);
    expect(derived.skills.stealth?.proficiency).toBe(0);
  });

  it("does not grant Lore proficiencies to another Bard subclass", () => {
    const character = defaultCharacter();
    character.classId = "bard";
    character.classLevels = [{ classId: "bard", level: 3 }];
    character.level = 3;
    character.subclasses = { bard: "college-of-glamour" };
    character.bardLoreBonusSkills = ["arcana", "history", "nature"];
    expect(deriveSheet(character, SRD_CONTENT).skills.arcana?.proficiency).toBe(0);
  });

  it("does not grant Lore proficiencies below Bard level 3", () => {
    const character = defaultCharacter();
    character.classId = "bard";
    character.classLevels = [{ classId: "bard", level: 2 }];
    character.level = 2;
    character.bardLoreBonusSkills = ["arcana", "history", "nature"];
    expect(deriveSheet(character, SRD_CONTENT).skills.arcana?.proficiency).toBe(0);
  });

  it("allows Cutting Words only for the correct trigger and available reaction/inspiration", () => {
    expect(canUseCuttingWords(3, "college-of-lore", true, true, true, true, "attack")).toBe(true);
    expect(canUseCuttingWords(2, "college-of-lore", true, true, true, true, "attack")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-glamour", true, true, true, true, "attack")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-lore", false, true, true, true, "attack")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-lore", true, false, true, true, "damage")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-lore", true, true, false, true, "ability-check")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-lore", true, true, true, false, "damage")).toBe(false);
    expect(canUseCuttingWords(3, "college-of-lore", true, true, true, true, "saving-throw")).toBe(false);
  });

  it("allows Peerless Skill only for failed Lore Bard ability checks and attack rolls at level 14", () => {
    expect(canUsePeerlessSkill(14, "college-of-lore", "check", 12, 15, true)).toBe(true);
    expect(canUsePeerlessSkill(14, "college-of-lore", "skill", 12, 15, true)).toBe(true);
    expect(canUsePeerlessSkill(14, "college-of-lore", "initiative", 12, 15, true)).toBe(true);
    expect(canUsePeerlessSkill(14, "college-of-lore", "attack", 12, 15, true)).toBe(true);
    expect(canUsePeerlessSkill(13, "college-of-lore", "check", 12, 15, true)).toBe(false);
    expect(canUsePeerlessSkill(14, "college-of-glamour", "check", 12, 15, true)).toBe(false);
    expect(canUsePeerlessSkill(14, "college-of-lore", "save", 12, 15, true)).toBe(false);
    expect(canUsePeerlessSkill(14, "college-of-lore", "damage", 12, 15, true)).toBe(false);
    expect(canUsePeerlessSkill(14, "college-of-lore", "check", 15, 15, true)).toBe(false);
    expect(canUsePeerlessSkill(14, "college-of-lore", "check", 12, 15, false)).toBe(false);
  });

  it("adds the Bardic Inspiration die to the original d20 total without going below it", () => {
    expect(peerlessSkillTotal(12, 5)).toBe(17);
    expect(peerlessSkillTotal(12, 0)).toBe(12);
    expect(peerlessSkillTotal(12, -3)).toBe(12);
  });

  it("subtracts the Bardic Inspiration die from the triggering roll", () => {
    expect(cuttingWordsTotal(22, 6)).toBe(16);
    expect(cuttingWordsTotal(4, 8)).toBe(-4);
    expect(cuttingWordsTotal(12, -2)).toBe(12);
  });
});

describe("College of Lore Magical Discoveries", () => {
  const spell = (overrides: Partial<SpellRule> = {}): SpellRule => ({
    id: "discovery-test",
    name: "Felfedezés",
    source: "PHB2024",
    features: [],
    level: 2,
    castingTime: "Akció",
    range: "60 láb",
    components: { verbal: true, somatic: true, material: false, materialDescription: "" },
    classes: ["wizard"],
    description: "",
    ritual: false,
    concentration: false,
    ...overrides,
  });

  it("allows Cleric, Druid, or Wizard spells within the Bard's available spell-slot level", () => {
    expect(isEligibleLoreMagicalDiscovery(spell({ classes: ["cleric"] }), 6)).toBe(true);
    expect(isEligibleLoreMagicalDiscovery(spell({ classes: ["druid"], level: 0 }), 6)).toBe(true);
    expect(isEligibleLoreMagicalDiscovery(spell({ classes: ["wizard"], level: 4 }), 6)).toBe(false);
    expect(isEligibleLoreMagicalDiscovery(spell({ classes: ["bard"] }), 6)).toBe(false);
    expect(isEligibleLoreMagicalDiscovery(spell(), 5)).toBe(false);
  });

  it("rejects costly or consumed material components", () => {
    expect(isEligibleLoreMagicalDiscovery(spell({ components: { verbal: true, somatic: false, material: true, materialDescription: "25+ arany értékű gyémántpor" } }), 6)).toBe(false);
    expect(isEligibleLoreMagicalDiscovery(spell({ components: { verbal: true, somatic: false, material: true, materialDescription: "a varázslat felemészti" } }), 6)).toBe(false);
    expect(isEligibleLoreMagicalDiscovery(spell({ components: { verbal: true, somatic: false, material: true, materialDescription: "egy csipet homok" } }), 6)).toBe(true);
  });

  it("keeps selected discoveries always prepared without using the Bard preparation limit", () => {
    const chosen = spell({ id: "chosen-discovery", level: 2 });
    const character = defaultCharacter();
    character.classId = "bard";
    character.level = 6;
    character.classLevels = [{ classId: "bard", level: 6 }];
    character.subclasses = { bard: "college-of-lore" };
    character.bardLoreMagicalDiscoverySpellIds = ["chosen-discovery"];
    expect(loreMagicalDiscoverySpellIds(character, [chosen])).toEqual(["chosen-discovery"]);
    expect(preparedBardSpells(character, [chosen])).toContain("chosen-discovery");
    expect(character.preparedSpellIds ?? []).not.toContain("chosen-discovery");
  });

  it("ignores invalid selections and only keeps two eligible spells", () => {
    const one = spell({ id: "one" });
    const two = spell({ id: "two", classes: ["druid"] });
    const invalid = spell({ id: "invalid", classes: ["bard"] });
    const character = defaultCharacter();
    character.classId = "bard";
    character.level = 6;
    character.classLevels = [{ classId: "bard", level: 6 }];
    character.subclasses = { bard: "college-of-lore" };
    character.bardLoreMagicalDiscoverySpellIds = ["one", "two", "invalid"];
    expect(loreMagicalDiscoverySpellIds(character, [one, two, invalid])).toEqual(["one", "two"]);
  });
});

describe("College of Valor Battle Magic", () => {
  it("allows a weapon attack as a Bonus Action after an action-time spell from Bard level 14", () => {
    expect(canUseValorBattleMagic(14, "college-of-valor", "1 akció")).toBe(true);
    expect(canUseValorBattleMagic(13, "college-of-valor", "1 akció")).toBe(false);
    expect(canUseValorBattleMagic(14, "college-of-lore", "1 akció")).toBe(false);
    expect(canUseValorBattleMagic(14, "college-of-valor", "1 bónuszakció")).toBe(false);
  });
});

describe("College of Valor Extra Attack", () => {
  it("grants two attacks from Bard level 6 only to the College of Valor", () => {
    expect(valorExtraAttackCount(5, "college-of-valor")).toBe(1);
    expect(valorExtraAttackCount(6, "college-of-valor")).toBe(2);
    expect(valorExtraAttackCount(20, "college-of-lore")).toBe(1);
  });

  it("allows replacing one attack only with an action-time Bard cantrip", () => {
    expect(canReplaceValorAttackWithCantrip(6, "college-of-valor", true, "1 akció")).toBe(true);
    expect(canReplaceValorAttackWithCantrip(6, "college-of-valor", false, "1 akció")).toBe(false);
    expect(canReplaceValorAttackWithCantrip(6, "college-of-valor", true, "1 bónuszakció")).toBe(false);
    expect(canReplaceValorAttackWithCantrip(5, "college-of-valor", true, "1 akció")).toBe(false);
    expect(canReplaceValorAttackWithCantrip(6, "college-of-lore", true, "1 akció")).toBe(false);
  });
});

describe("College of Valor Combat Inspiration", () => {
  it("allows the die holder to use it defensively or offensively", () => {
    expect(canUseCombatInspiration(3, "college-of-valor", true, "defense")).toBe(true);
    expect(canUseCombatInspiration(3, "college-of-valor", true, "offense")).toBe(true);
  });

  it("rejects the wrong subclass, insufficient level, or a die not granted by this Bard", () => {
    expect(canUseCombatInspiration(2, "college-of-valor", true, "defense")).toBe(false);
    expect(canUseCombatInspiration(3, "college-of-lore", true, "offense")).toBe(false);
    expect(canUseCombatInspiration(3, "college-of-valor", false, "defense")).toBe(false);
  });

  it("uses the Bardic Inspiration roll as a nonnegative bonus", () => {
    expect(combatInspirationBonus(5)).toBe(5);
    expect(combatInspirationBonus(-1)).toBe(0);
  });
});


describe("Felszerelés · automatikus páncélosztály", () => {
  it("uses the full Dexterity modifier for light armor and caps medium armor at +2", () => {
    const light = equipmentArmorState([{
      id: "leather", name: "Bőrvért", quantity: 1, weight: 10, equipped: true,
      slot: "armor", armorClass: 11, armorType: "light",
    }], 4);
    const medium = equipmentArmorState([{
      id: "scale", name: " pikkelyvért", quantity: 1, weight: 45, equipped: true,
      slot: "armor", armorClass: 14, armorType: "medium",
    }], 4);
    expect(light.armorClass).toBe(15);
    expect(medium.armorClass).toBe(16);
  });

  it("does not add Dexterity to heavy armor and adds an equipped shield once", () => {
    const character = defaultCharacter();
    character.equipment = [
      { id: "plate", name: "Vértezet", quantity: 1, weight: 65, equipped: true, slot: "armor", armorClass: 18, armorType: "heavy" },
      { id: "shield", name: "Pajzs", quantity: 1, weight: 6, equipped: true, slot: "shield", shieldBonus: 2 },
    ];
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.armorClass).toBe(20);
  });

  it("keeps the legacy armor and shield toggles working for older characters", () => {
    const character = defaultCharacter();
    character.usingShield = true;
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(14);
  });
});

describe("Druida · aktív Vad alak harci értékei", () => {
  it("uses the Beast AC and walking speed without changing the character's own data", () => {
    const character = characterWithClass("druid", 3);
    const form = {
      id: "wolf", name: "Farkas", creatureType: "Beast" as const, size: "medium" as const,
      challengeRating: "1/4", armorClass: 13, hitPoints: 11,
      speeds: { walk: 40, climb: 20 }, senses: ["Éles szaglás"], traits: ["Falka taktika"], actions: ["Harapás"],
    };
    character.wildShapeForms = [form];
    character.activeWildShapeFormId = "wolf";
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.armorClass).toBe(13);
    expect(sheet.speed).toBe(40);
    expect(sheet.activeWildShapeForm?.name).toBe("Farkas");
    expect(character.abilities).toEqual({ str: 15, dex: 14, con: 14, int: 12, wis: 10, cha: 8 });
  });

  it("grants Starry Dragon flight and Full of Stars resistances at the correct levels", () => {
    const level10 = characterWithClass("druid", 10);
    level10.subclasses = { druid: "circle-of-the-stars" };
    level10.druidStarryFormActive = true;
    level10.druidStarryFormConstellation = "dragon";
    const dragon = deriveSheet(level10, SRD_CONTENT);
    expect(dragon.flySpeed).toBe(20);
    expect(dragon.canHover).toBe(true);
    expect(dragon.damageResistances).not.toContain("bludgeoning");

    const level14 = characterWithClass("druid", 14);
    level14.subclasses = { druid: "circle-of-the-stars" };
    level14.druidStarryFormActive = true;
    const fullOfStars = deriveSheet(level14, SRD_CONTENT);
    expect(fullOfStars.damageResistances).toEqual(expect.arrayContaining(["bludgeoning", "piercing", "slashing"]));
  });

  it("grants Sea Circle Swim Speed at level 6 and Fly Speed plus resistances while Wrath is active at level 10", () => {
    const level6 = characterWithClass("druid", 6);
    level6.subclasses = { druid: "circle-of-the-sea" };
    const aquatic = deriveSheet(level6, SRD_CONTENT);
    expect(aquatic.swimSpeed).toBe(aquatic.speed);
    expect(aquatic.flySpeed).toBeUndefined();
    expect(aquatic.damageResistances).not.toContain("cold");

    const level10 = characterWithClass("druid", 10);
    level10.subclasses = { druid: "circle-of-the-sea" };
    level10.druidWrathOfSeaActive = true;
    const stormborn = deriveSheet(level10, SRD_CONTENT);
    expect(stormborn.flySpeed).toBe(stormborn.speed);
    expect(stormborn.damageResistances).toEqual(expect.arrayContaining(["cold", "lightning", "thunder"]));
  });

  it("adds Circle of the Land's selected Nature's Ward resistance at level 10", () => {
    const character = characterWithClass("druid", 10);
    character.subclasses = { druid: "circle-of-the-land" };
    character.druidLandType = "polar";
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.damageResistances).toContain("cold");
  });

  it("adds the Wisdom modifier to Constitution saves while a level 6+ Moon Druid is Wild Shaped", () => {
    const character = characterWithClass("druid", 6);
    character.subclasses = { druid: "circle-of-the-moon" };
    character.abilities.wis = 16;
    character.wildShapeForms = [{
      id: "bear", name: "Medve", creatureType: "Beast", size: "large",
      challengeRating: "1", armorClass: 12, hitPoints: 30,
      speeds: { walk: 40 }, senses: [], traits: [], actions: [],
    }];
    character.activeWildShapeFormId = "bear";
    const shaped = deriveSheet(character, SRD_CONTENT);
    expect(shaped.savingThrows.con.bonus).toBe(5);
    character.activeWildShapeFormId = undefined;
    expect(deriveSheet(character, SRD_CONTENT).savingThrows.con.bonus).toBe(2);
  });

  it("applies Circle of the Moon's level 3 AC floor when it exceeds the Beast's AC", () => {
    const character = characterWithClass("druid", 3);
    character.subclasses = { druid: "circle-of-the-moon" };
    character.abilities.wis = 16;
    character.wildShapeForms = [{
      id: "bear", name: "Medve", creatureType: "Beast", size: "large",
      challengeRating: "1", armorClass: 12, hitPoints: 30,
      speeds: { walk: 40 }, senses: [], traits: [], actions: [],
    }];
    character.activeWildShapeFormId = "bear";
    expect(deriveSheet(character, SRD_CONTENT).armorClass).toBe(16);
  });
});


describe("Moonlight Step attack advantage", () => {
  it("adds advantage to the next attack roll and cancels existing disadvantage", () => {
    const adjustments = [
      { type: "disadvantage" as const, on: "attack", source: "Blinded" },
      { type: "advantage" as const, on: "attack", source: "Holdfénylépés" },
    ];
    expect(resolveRollMode(adjustments, "attack.str", "normal")).toBe("normal");
    expect(resolveRollMode([{ type: "advantage", on: "attack", source: "Holdfénylépés" }], "attack.str", "normal")).toBe("advantage");
  });
});

describe("Druida · Ősi rend", () => {
  it("adds at least +1, or the Wisdom modifier, to Intelligence (Arcana and Nature) checks for the Magician", () => {
    const minimumBonus = characterWithClass("druid", 1);
    minimumBonus.druidPrimalOrder = "magician";
    const minimumSheet = deriveSheet(minimumBonus, SRD_CONTENT);
    expect(minimumSheet.skills.arcana?.bonus).toBe(2);
    expect(minimumSheet.skills.nature?.bonus).toBe(2);
    expect(minimumSheet.skills.insight?.bonus).toBe(0);

    const higherBonus = characterWithClass("druid", 1);
    higherBonus.druidPrimalOrder = "magician";
    higherBonus.abilities.wis = 16;
    const higherSheet = deriveSheet(higherBonus, SRD_CONTENT);
    expect(higherSheet.skills.arcana?.bonus).toBe(4);
    expect(higherSheet.skills.nature?.bonus).toBe(4);
  });

  it("grants Martial weapon and Medium armor proficiency to the Warden, but not Heavy armor", () => {
    const warden = characterWithClass("druid", 1);
    warden.druidPrimalOrder = "warden";
    const sheet = deriveSheet(warden, SRD_CONTENT);
    expect(sheet.otherProficiencies["Martial weapons"]).toBe(1);
    expect(sheet.otherProficiencies["Medium armor"]).toBe(1);
    expect(sheet.otherProficiencies["Heavy armor"]).toBeUndefined();
  });

  it("does not grant either Primal Order benefit when no order is selected or to another class", () => {
    const unchosen = characterWithClass("druid", 1);
    const unchosenSheet = deriveSheet(unchosen, SRD_CONTENT);
    expect(unchosenSheet.skills.arcana?.bonus).toBe(1);
    expect(unchosenSheet.otherProficiencies["Martial weapons"]).toBeUndefined();

    const otherClass = characterWithClass("fighter", 5);
    otherClass.druidPrimalOrder = "warden";
    const otherClassSheet = deriveSheet(otherClass, SRD_CONTENT);
    expect(otherClassSheet.otherProficiencies["Martial weapons"]).toBeUndefined();
    expect(otherClassSheet.otherProficiencies["Medium armor"]).toBeUndefined();
  });
});

describe("Druida · Vad alak ellenállásai", () => {
  it("adds the active Beast form's damage resistances to the character", () => {
    const character = characterWithClass("druid", 6);
    character.subclasses = { druid: "circle-of-the-moon" };
    character.wildShapeForms = [{
      id: "polar-bear", name: "Jegesmedve", creatureType: "Beast", size: "large",
      challengeRating: "2", armorClass: 12, hitPoints: 42, speeds: { walk: 40, swim: 40 },
      senses: [], traits: [], actions: [], damageResistances: ["cold"],
    }];
    character.activeWildShapeFormId = "polar-bear";
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).toContain("cold");
    character.activeWildShapeFormId = undefined;
    expect(deriveSheet(character, SRD_CONTENT).damageResistances).not.toContain("cold");
  });
});


describe("PHB 2024 healing spell data", () => {
  it("uses the correct Power Word Heal range and removes the listed conditions", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "power-word-heal");
    expect(spell).toBeDefined();
    expect(spell?.range).toBe("60 láb");
    expect(spell?.healingMode).toBe("full");
    expect(spell?.description).toContain("Bűvölt");
    expect(spell?.description).toContain("Rettegett");
    expect(spell?.description).toContain("Bénult");
    expect(spell?.description).toContain("Mérgezett");
    expect(spell?.description).toContain("Kábult");
    expect(spell?.description).toContain("reakciójával felállhat");
  });

  it("keeps Mass Cure Wounds on the 2024 PHB formula and class list", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "mass-cure-wounds");
    expect(spell?.damageFormula).toBe("5d8+@spell.mod");
    expect(spell?.upcast).toEqual({ formulaPerLevel: "1d8", startsAtLevel: 5 });
    expect(spell?.classIds).toEqual(["bard", "cleric", "druid"]);
  });

  it("uses the PHB range and pool wording for Mass Heal", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "mass-heal");
    expect(spell?.range).toBe("60 láb");
    expect(spell?.healingMode).toBe("pool");
    expect(spell?.components.somatic).toBe(true);
    expect(spell?.description).toContain("Legfeljebb 700 ÉP-t oszthatsz szét");
    expect(spell?.description).toContain("60 lábon belüli");
  });

  it("includes Paladin in Cure Wounds availability", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "cure-wounds");
    expect(spell?.classIds).toEqual(["bard", "cleric", "druid", "paladin"]);
  });
});


describe("PHB 2024 detailed spell descriptions", () => {
  it("explains the complete mechanics of core SRD spells", () => {
    const descriptions = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell.description]));
    expect(descriptions.get("aid")).toContain("aktuális és maximális ÉP-je 5-tel nő");
    expect(descriptions.get("animate-dead")).toContain("legfeljebb 60 lábra");
    expect(descriptions.get("antimagic-field")).toContain("Teleportáció és síkok közötti utazás");
    expect(descriptions.get("arcane-eye")).toContain("legalább 1 hüvelyk átmérőjű nyíláson");
  });

  it("explains targeting, duration, and upcasting for Bard spells", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell.description]));
    expect(spells.get("animal-friendship")).toContain("az 1. szint feletti minden további szint");
    expect(spells.get("animal-messenger")).toContain("legfeljebb 25 szóból álló üzenetet");
    expect(spells.get("animate-objects")).toContain("Közepes vagy kisebb tárgynál +1d4");
    expect(spells.get("awaken")).toContain("30 napig Bűvölt állapotban");
    expect(spells.get("antipathy-sympathy")).toContain("Hatalmas vagy kisebb");
  });

  it("explains the full area, save, and scaling of Acid Splash", () => {
    const spell = druidPhbContent.spells.find((entry) => entry.id === "acid-splash");
    expect(spell?.description).toContain("5 láb sugarú gömbben");
    expect(spell?.description).toContain("17. szinten 4d6");
  });

  it("explains the full mechanics of B spells in the SRD and class packs", () => {
    const core = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell.description]));
    expect(core.get("bane")).toContain("Karizma-mentődobást");
    expect(core.get("bane")).toContain("minden támadódobásából és mentődobásából 1d4-et levon");
    expect(core.get("bless")).toContain("Minden 1. szint feletti varázslathely után");
    expect(core.get("blindness-deafness")).toContain("minden saját köre végén");
    expect(core.get("beacon-of-hope")).toContain("halálmentő dobásaira");
    expect(core.get("bestow-curse")).toContain("5–6. szintű hely esetén");
    expect(core.get("blade-barrier")).toContain("háromnegyed fedezéket");
    expect(core.get("beast-sense")).toContain("saját érzékeid mellett");
    expect(core.get("beast-sense")).not.toContain("saját környezetedben vak és süket vagy");
    expect(core.get("burning-hands")).toContain("15 láb hosszú kúpban");
    const druid = new Map(druidPhbContent.spells.map((spell) => [spell.id, spell.description]));
    expect(druid.get("blight")).toContain("nem lénynek számító növényt is megcélozhatsz");
    expect(druid.get("blur")).toContain("Vaklátással");
    expect(druid.get("barkskin")).toContain("Védettsége (AC) 17 alá nem csökken");
    const bard = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell.description]));
    expect(bard.get("blade-ward")).toContain("ellenállást kapsz az ütő, szúró és vágó sebzéssel szemben");
  });

  it("documents complete healing, control, utility, and revival spells", () => {
    const spells = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("cure-wounds")?.description).toContain("2d8 + a varázslásodhoz használt képességmódosítóddal");
    expect(spells.get("command")?.description).toContain("Bölcsesség mentőt dob");
    expect(spells.get("guiding-bolt")?.description).toContain("4d6 sugárzó sebzést");
    expect(spells.get("healing-word")?.description).toContain("2d4 + a varázslásodhoz használt képességmódosítóddal");
    expect(spells.get("hold-person")?.description).toContain("minden köre végén");
    expect(spells.get("lesser-restoration")?.description).toContain("Vakult, Siketült, Bénult vagy Mérgezett");
    expect(spells.get("silence")?.description).toContain("a kijelölt pont körül marad");
    expect(spells.get("spiritual-weapon")?.description).toContain("1d8 + a Bölcsesség-módosítód");
    expect(spells.get("zone-of-truth")?.description).toContain("nem mondhat tudatosan hazugságot");
    expect(spells.get("daylight")?.description).toContain("napfénynek számít");
    expect(spells.get("revivify")?.description).toContain("az elmúlt percben halt meg");
    expect(spells.get("sending")?.description).toContain("5% esély");
    expect(spells.get("speak-with-dead")?.description).toContain("10 napon belül");
    expect(spells.get("death-ward")?.description).toContain("sebzés nélkül azonnal megölné");
    expect(spells.get("banishment")?.description).toContain("ártalmatlan zseblétsíkban");
  });

  it("documents complete utility and control spell mechanics in the Bard pack", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell.description]));
    expect(spells.get("dancing-lights")).toContain("legfeljebb 60 lábbal");
    expect(spells.get("friends")).toContain("Bölcsesség mentődobást");
    expect(bardPhbContent.spells.find((spell) => spell.id === "friends")?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(spells.get("message")).toContain("legalább 1 láb kő, fém vagy fa");
    expect(spells.get("minor-illusion")).toContain("Intelligencia (Vizsgálódás) próbával");
    expect(spells.get("prestidigitation")).toContain("legfeljebb három");
    expect(spells.get("color-spray")).toContain("Állóképesség mentődobást");
    expect(bardPhbContent.spells.find((spell) => spell.id === "color-spray")?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spells.get("color-spray")).not.toContain("6d10");
    expect(spells.get("comprehend-languages")).toContain("Rituáléként");
    expect(spells.get("feather-fall")).toContain("legfeljebb öt");
    expect(spells.get("heroism")).toContain("ideiglenes Életerőpontot");
    expect(spells.get("identify")).toContain("ráhangolódás");
    expect(spells.get("longstrider")).toContain("egy további lényt");
    expect(spells.get("silent-image")).toContain("legfeljebb 10 percig");
  });

  it("documents complete Druid spell mechanics and correct save/upcast metadata", () => {
    const spells = new Map(druidPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("fog-cloud")?.description).toContain("20 láb sugarú");
    expect(spells.get("jump")?.description).toContain("legfeljebb 30 lábnyit ugorhat");
    expect(spells.get("poison-spray")?.description).toContain("Állóképesség mentődobást");
    expect(spells.get("poison-spray")?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spells.get("barkskin")?.description).toContain("nem igényel összpontosítást");
    expect(spells.get("darkvision")?.description).toContain("150 láb hatótávolságú Sötétlátást");
    expect(spells.get("water-breathing")?.description).toContain("rituáléként");
    expect(spells.get("conjure-minor-elementals")?.description).toContain("további 2d8 többletsebzést ad");
    expect(spells.get("ice-storm")?.description).toContain("2d10 zúzó és 4d6 hideg");
    expect(spells.get("stoneskin")?.description).toContain("összpontosítást igényel");
    expect(spells.get("foresight")?.description).toContain("minden D20-próbáját előnnyel");
    expect(spells.get("foresight")?.description).not.toContain("nem érheti meglepetés");
  });


  it("documents complete utility, cantrip damage, and healing mechanics in the SRD", () => {
    const spells = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("light")?.description).toContain("20 láb sugarú körben Erős fényt");
    expect(spells.get("mending")?.description).toContain("legfeljebb 1 láb");
    expect(spells.get("sacred-flame")?.description).toContain("5. szinten 2d8");
    expect(spells.get("word-of-radiance")?.description).toContain("Állóképesség mentődobást");
    expect(spells.get("inflict-wounds")?.description).toContain("minden, az 1. szint feletti");
    expect(spells.get("purify-food-and-drink")?.description).toContain("5 láb sugarú gömbben");
    expect(spells.get("shield-of-faith")?.description).toContain("Bónuszakcióként");
    expect(spells.get("aura-of-vitality")?.description).toContain("2d6 Életerőpontot");
    expect(spells.get("create-food-and-water")?.description).toContain("45 font");
    expect(spells.get("mass-healing-word")?.description).toContain("legfeljebb hat");
    expect(spells.get("mass-healing-word")?.description).toContain("minden, a 3. szint feletti");
  });

  
  it("documents True Strike scaling and Mirror Image duplicate rules", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("true-strike")?.description).toContain("varázslásra használt képességmódosítódat");
    expect(spells.get("true-strike")?.description).toContain("17. szintjén 3d6");
    expect(spells.get("mirror-image")?.description).toContain("legalább 3");
    expect(spells.get("mirror-image")?.description).toContain("Igazlátással");
  });

  it("documents full targeting and outcomes for Locate Animals and Plants and Sleep", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("locate-animals-or-plants")?.description).toContain("5 mérföldön belül");
    expect(spells.get("sleep")?.description).toContain("5 láb sugarú gömbben");
    expect(spells.get("sleep")?.description).toContain("Eszméletlen");
    expect(spells.get("sleep")?.description).toContain("Kimerültség állapottal szemben immunis");
  });

  it("documents complete Bard combat cantrip effects and scaling", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("blade-ward")?.description).toContain("ellenállást kapsz");
    expect(spells.get("starry-wisp")?.description).toContain("Láthatatlan állapot");
    expect(spells.get("thunderclap")?.description).toContain("100 láb távolságra");
    expect(spells.get("thunderclap")?.description).toContain("4d6-ra");
    expect(spells.get("vicious-mockery")?.description).toContain("hátrányt kap");
  });

  it("expands five PHB 2024 Bard utility and control spells", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("enthrall")?.description).toContain("−10 büntetést");
    expect(spells.get("minor-illusion")?.description).toContain("5 láb élű kockába");
    expect(spells.get("magic-mouth")?.description).toContain("25 szóból");
    expect(spells.get("plant-growth")?.description).toContain("fél mérföldes körzet");
    expect(spells.get("knock")?.description).toContain("300 láb távolságra");
  });

  it("expands five more PHB 2024 utility and support spells", () => {
    const srd = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell]));
    const druid = new Map(druidPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(srd.get("gentle-repose")?.description).toContain("nem válhat élőholttá");
    expect(srd.get("freedom-of-movement")?.description).toContain("úszási sebességet");
    expect(srd.get("guidance")?.description).toContain("kiválasztott készséget");
    expect(srd.get("resistance")?.description).toContain("ütő");
    expect(druid.get("jump")?.description).toContain("30 lábnyit ugorhat");
  });

  it("provides expanded rules text for four core utility cantrips", () => {
    const spells = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("guidance")?.description).toContain("kiválasztott készséget");
    expect(spells.get("resistance")?.description).toContain("körönként csak egyszer");
    expect(spells.get("spare-the-dying")?.description).toContain("stabilizálódik");
    expect(spells.get("thaumaturgy")?.description).toContain("legfeljebb három");
  });

  it("documents Summon Celestial forms, scaling, and full combat rules", () => {
    const spell = SRD_CONTENT.spells.find((entry) => entry.id === "summon-celestial");
    expect(spell?.classes).toEqual(["cleric", "paladin"]);
    expect(spell?.classIds).toEqual(["cleric", "paladin"]);
    expect(spell?.description).toContain("Bosszúálló (Avenger) vagy Védelmező (Defender)");
    expect(spell?.description).toContain("2d6 + 2 + a varázslat szintje");
    expect(spell?.description).toContain("1d10 + 3 + a varázslat szintje");
    expect(spell?.description).toContain("2d8 + a varázslat szintjének megfelelő");
    expect(spell?.description).toContain("közvetlenül utánad cselekszik");
  });

  it("details Control Weather, Gate, Tongues, and Protection from Energy", () => {
    const spells = new Map(SRD_CONTENT.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("control-weather")?.description).toContain("5 mérföldes körzetben");
    expect(spells.get("control-weather")?.description).toContain("1d4 × 10 perc");
    expect(spells.get("gate")?.description).toContain("5–20 láb átmérőjű");
    expect(spells.get("gate")?.description).toContain("másik létsík pontosan meghatározott helyére");
    expect(spells.get("tongues")?.description).toContain("az írott szövegek olvasását");
    expect(spells.get("protection-from-energy")?.description).toContain("sav, hideg, tűz, villám vagy mennydörgés");
  });
  
  it("documents complete Bard spell effects for Cloud of Daggers, Fount of Moonlight, Hallucinatory Terrain, and Mordenkainen's Sword", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("cloud-of-daggers")?.description).toContain("5 láb élű kockát");
    expect(spells.get("cloud-of-daggers")?.description).toContain("2d4-gyel nő");
    expect(spells.get("fount-of-moonlight")?.description).toContain("2d6 sugárzó sebzést");
    expect(spells.get("fount-of-moonlight")?.classIds).toEqual(["bard", "druid"]);
    expect(spells.get("hallucinatory-terrain")?.description).toContain("1 mérföld oldalhosszúságú");
    expect(spells.get("hallucinatory-terrain")?.duration).toBe("10 nap");
    expect(spells.get("mordenkainens-sword")?.description).toContain("4d12 erősebzést");
    expect(spells.get("mordenkainens-sword")?.classIds).toEqual(["bard", "wizard"]);
  });

  it("details Mass Suggestion and Rary's Telepathic Bond from the 2024 Bard list", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("mass-suggestion")?.description).toContain("legfeljebb 25 szóból álló");
    expect(spells.get("mass-suggestion")?.description).toContain("366 nap");
    expect(spells.get("rarys-telepathic-bond")?.description).toContain("nyolc általad választott, készséges");
    expect(spells.get("rarys-telepathic-bond")?.description).toContain("ugyanazon a létsíkon");
  });

  it("documents full Bard divination, illusion, and control spell effects", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    expect(spells.get("detect-thoughts")?.description).toContain("felszínes gondolataiba");
    expect(spells.get("leomunds-tiny-hut")?.description).toContain("10 láb sugarú");
    expect(spells.get("stinking-cloud")?.description).toContain("Állóképesség mentődobást");
    expect(spells.get("polymorph")?.description).toContain("választott Bestia alakjává");
    expect(spells.get("dream")?.description).toContain("álomküldöttként");
    expect(spells.get("mislead")?.description).toContain("illuzórikus másolatod");
    expect(spells.get("seeming")?.description).toContain("legfeljebb kilenc");
    expect(spells.get("teleportation-circle")?.description).toContain("állandó teleportációs körhöz");
  });
  

  it("documents complete Bard ward and illusion spell mechanics", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    const wards = spells.get("guards-and-wards");
    expect(wards?.castingTime).toBe("1 hour");
    expect(wards?.classIds).toEqual(["bard", "wizard"]);
    expect(wards?.description).toContain("50×50 lábas négyzet");
    expect(wards?.description).toContain("10 perc alatt újranő");
    expect(wards?.description).toContain("365 egymást követő napon");
    const programmed = spells.get("programmed-illusion");
    expect(programmed?.classIds).toEqual(["bard", "wizard"]);
    expect(programmed?.description).toContain("30 láb élű kockán belül");
    expect(programmed?.description).toContain("10 percig inaktív");
    const projected = spells.get("project-image");
    expect(projected?.classIds).toEqual(["bard", "wizard"]);
    expect(projected?.description).toContain("legfeljebb 500 mérföldre");
    expect(projected?.description).toContain("legfeljebb 60 lábbal");
    const mirage = spells.get("mirage-arcane");
    expect(mirage?.classIds).toEqual(["bard", "druid", "wizard"]);
    expect(mirage?.description).toContain("1 mérföld oldalhosszúságú");
    expect(mirage?.description).toContain("10 napig tart");
  });


  it("documents complete Bard teleportation, forcecage, and dance mechanics", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    const dance = spells.get("ottos-irresistible-dance");
    expect(dance?.classIds).toEqual(["bard", "wizard"]);
    expect(dance?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(dance?.description).toContain("a többi lény pedig előnnyel támadja");
    expect(dance?.description).toContain("összeszedje magát");
    const cage = spells.get("forcecage");
    expect(cage?.classIds).toEqual(["bard", "warlock", "wizard"]);
    expect(cage?.components.materialDescription).toContain("1500 arany");
    expect(cage?.description).toContain("az Éteri Síkra is kiterjed");
    expect(cage?.description).toContain("nem szüntetheti meg");
    const teleport = spells.get("teleport");
    expect(teleport?.classIds).toEqual(["bard", "sorcerer", "wizard"]);
    expect(teleport?.description).toContain("legfeljebb nyolc");
    expect(teleport?.description).toContain("3d10 Erő sebzést");
    expect(teleport?.description).toContain("2d12 mérföldre");
  });


  it("documents complete Bard high-level enchantment, protection, and prismatic spells", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    const eyebite = spells.get("eyebite");
    expect(eyebite?.name).toBe("Átoktekintet");
    expect(eyebite?.classIds).toEqual(["bard", "sorcerer", "warlock", "wizard"]);
    expect(eyebite?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(eyebite?.description).toContain("legalább 60 lábra");
    expect(eyebite?.description).toContain("nem célozhatod újra");
    const mansion = spells.get("mordenkainens-magnificent-mansion");
    expect(mansion?.classIds).toEqual(["bard", "wizard"]);
    expect(mansion?.components.materialDescription).toContain("15 arany");
    expect(mansion?.description).toContain("ötven");
    expect(mansion?.description).toContain("100 fős");
    const spray = spells.get("prismatic-spray");
    expect(spray?.classIds).toEqual(["bard", "sorcerer", "wizard"]);
    expect(spray?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spray?.description).toContain("12d6 tűzsebzés");
    expect(spray?.description).toContain("három sikertelenséggel");
    const blank = spells.get("mind-blank");
    expect(blank?.classIds).toEqual(["bard", "wizard"]);
    expect(blank?.description).toContain("még a Kívánság (Wish) sem");
    const stun = spells.get("power-word-stun");
    expect(stun?.classIds).toEqual(["bard", "sorcerer", "warlock", "wizard"]);
    expect(stun?.description).toContain("Sebessége 0-ra csökken");
    expect(stun?.description).toContain("Állóképesség-mentődobást");
  });


  it("documents complete Bard 8th- and 9th-level spell rules", () => {
    const spells = new Map(bardPhbContent.spells.map((spell) => [spell.id, spell]));
    const antipathy = spells.get("antipathy-sympathy");
    expect(antipathy?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(antipathy?.components.materialDescription).toContain("ecet és méz");
    expect(antipathy?.description).toContain("120 láb");
    expect(antipathy?.description).toContain("Bármely sikeres mentődobás");
    expect(antipathy?.description).toContain("1 percig immunis");

    const dominate = spells.get("dominate-monster");
    expect(dominate?.range).toBe("60 feet");
    expect(dominate?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(dominate?.description).toContain("előnnyel teszi meg a kezdeti mentődobást");
    expect(dominate?.description).toContain("9. szintű varázslathely");

    const foresight = spells.get("foresight");
    expect(foresight?.components.materialDescription).toContain("kolibri tolla");
    expect(foresight?.description).toContain("minden D20-próbát");
    expect(foresight?.description).toContain("Nem igényel Koncentrációt");

    const wall = spells.get("prismatic-wall");
    expect(wall?.description).toContain("90 láb hosszúságban");
    expect(wall?.description).toContain("12d6 tűzsebzés");
    expect(wall?.description).toContain("három sikertelenség");
    expect(wall?.description).toContain("Mágiaellenes mező nincs hatással");

    const polymorph = spells.get("true-polymorph");
    expect(polymorph?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(polymorph?.components.materialDescription).toContain("gumiarábikum");
    expect(polymorph?.description).toContain("Kihívási értéke legfeljebb 9");
    expect(polymorph?.description).toContain("nem emlékszik az átalakulás ideje alatt történtekre");
  });

});

describe("Psi Warrior PHB 2024 sheet effects", () => {
  it("uses Fighter level for the pool and restores one energy die on a short rest", () => {
    const character = characterWithClass("fighter", 15);
    character.subclasses = { fighter: "psi-warrior" };
    character.resources.featureUses = { "psi-warrior.psionic-power": 2, "psi-warrior.telekinetic-movement": 0, "psi-warrior.psi-powered-leap": 0, "psi-warrior.bulwark-of-force": 0 };
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.resources.find(resource => resource.id === "psi-warrior.psionic-power")).toMatchObject({ max: 10, current: 2, shortRestRecovery: 1 });
    const short = applyRest(character, sheet, "short");
    expect(short.resources.featureUses).toMatchObject({ "psi-warrior.psionic-power": 3, "psi-warrior.telekinetic-movement": 1, "psi-warrior.psi-powered-leap": 1, "psi-warrior.bulwark-of-force": 0 });
    const long = applyRest(character, sheet, "long");
    expect(long.resources.featureUses).toMatchObject({ "psi-warrior.psionic-power": 10, "psi-warrior.bulwark-of-force": 1 });
  });
  it("derives resistance, flight and half cover only while eligible", () => {
    const character = characterWithClass("fighter", 15);
    character.subclasses = { fighter: "psi-warrior" };
    character.hp.current = 10;
    const baseline = deriveSheet(character, SRD_CONTENT);
    expect(baseline.damageResistances).toContain("psychic");
    const boosted = deriveSheet({ ...character, psiWarriorLeapActive: true, psiWarriorBulwarkSelf: true, psiWarriorBulwarkRounds: 10 }, SRD_CONTENT);
    expect(boosted.armorClass).toBe(baseline.armorClass + 2);
    expect(boosted.savingThrows.dex.bonus).toBe(baseline.savingThrows.dex.bonus + 2);
    expect(boosted.flySpeed).toBe(baseline.speed * 2);
    const expired = deriveSheet({ ...character, psiWarriorBulwarkSelf: true, psiWarriorBulwarkRounds: 0 }, SRD_CONTENT);
    expect(expired.armorClass).toBe(baseline.armorClass);
    const incapacitated = deriveSheet({ ...character, psiWarriorBulwarkSelf: true, psiWarriorBulwarkRounds: 10, conditions: ["incapacitated"] }, SRD_CONTENT);
    expect(incapacitated.armorClass).toBe(baseline.armorClass);
  });
});


describe("Warrior of Shadow level 3 derived abilities", () => {
  it("automatically grants Minor Illusion and 60-foot Darkvision at level 3", () => {
    const character = characterWithClass("monk", 3);
    character.subclasses = { monk: "warrior-of-shadow" };
    const sheet = deriveSheet(character, [{ ...SRD_CONTENT, spells: SPELLS }]);
    expect(sheet.spells.map(spell => spell.id)).toContain("minor-illusion");
    expect(sheet.darkvisionFeet).toBe(60);
  });
  it("does not grant Shadow Arts before level 3", () => {
    const character = characterWithClass("monk", 2);
    const sheet = deriveSheet(character, SRD_CONTENT);
    expect(sheet.darkvisionFeet).toBe(0);
  });
  it("extends a species' existing 60-foot Darkvision to 120 feet", () => {
    const character = characterWithClass("monk", 3);
    character.subclasses = { monk: "warrior-of-shadow" };
    character.speciesId = "human";
    const content = { ...SRD_CONTENT, species: SRD_CONTENT.species.map(species =>
      species.id === "human" ? { ...species, features: [...species.features, { id: "darkvision-feature", name: "Darkvision", description: "Darkvision 60 feet", level: 1, activation: "passive" as const, effects: [] }] } : species) };
    expect(deriveSheet(character, { ...content, spells: SPELLS }).darkvisionFeet).toBe(120);
  });
});
