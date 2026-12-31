import { describe, expect, it } from "vitest";
import {
  defaultCharacter,
  BARBARIAN_WEAPON_MASTERY_WEAPONS,
  barbarianWeaponMasteryCount,
  fighterWeaponMasteryCount,
  batteringRootsMasteryOptions,
  abilityScoreImprovementLevels,
  grantsAbilityScoreImprovement,
  grantsEpicBoon,
  experienceForLevel,
  experienceForNextLevel,
  effectiveAbilities,
  damageFormula,
  maximumHitPoints,
  normalizeCharacter,
  proficiencyBonus,
  skillBonus,
} from "./character";
import { CLASSES, SRD_CONTENT } from "./rules";
import { contentPackSchema } from "@/types/rules";
import { WEAPON_CATALOG, WEAPON_BY_ID } from "./weapons";
import { deriveSheet } from "./engine";

describe("Champion turn state persistence", () => {
  it("preserves combat, turn, Inspiration, and action-use markers across normalization", () => {
    const character = defaultCharacter();
    const saved = {
      ...character,
      combatActive: true,
      fighterChampionTurnStarted: true,
      heroicInspiration: true,
      turnActionUsage: { action: true, bonusAction: false, reaction: true },
      fighterActionSurgeUsedThisTurn: true,
    };

    const normalized = normalizeCharacter(saved, [SRD_CONTENT]);
    expect(normalized).toMatchObject({
      combatActive: true,
      fighterChampionTurnStarted: true,
      heroicInspiration: true,
      turnActionUsage: { action: true, bonusAction: false, reaction: true },
      fighterActionSurgeUsedThisTurn: true,
    });

    const reloaded = normalizeCharacter(normalized, [SRD_CONTENT]);
    expect(reloaded).toMatchObject({
      combatActive: true,
      fighterChampionTurnStarted: true,
      heroicInspiration: true,
      turnActionUsage: { action: true, bonusAction: false, reaction: true },
      fighterActionSurgeUsedThisTurn: true,
    });
  });

  it("keeps explicitly cleared turn markers cleared", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      combatActive: false,
      fighterChampionTurnStarted: false,
      heroicInspiration: false,
      turnActionUsage: { action: false, bonusAction: false, reaction: false },
      fighterActionSurgeUsedThisTurn: false,
    }, [SRD_CONTENT]);

    expect(normalized).toMatchObject({
      combatActive: false,
      fighterChampionTurnStarted: false,
      heroicInspiration: false,
      turnActionUsage: { action: false, bonusAction: false, reaction: false },
      fighterActionSurgeUsedThisTurn: false,
    });
  });
});

describe("Battle Master character state", () => {
  it("preserves selected maneuvers, save ability, and expended Superiority Dice", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      subclasses: { ...character.subclasses, fighter: "battle-master" },
      fighterBattleMasterManeuverIds: ["ambush", "rally", "trip-attack"],
      fighterBattleMasterSaveAbility: "dex",
      fighterBattleMasterSuperiorityDiceUsed: 2,
    }, [SRD_CONTENT]);
    expect(normalized).toMatchObject({
      fighterBattleMasterManeuverIds: ["ambush", "rally", "trip-attack"],
      fighterBattleMasterSaveAbility: "dex",
      fighterBattleMasterSuperiorityDiceUsed: 2,
    });
  });
});

describe("Equipment and Wild Shape character data", () => {
  it("initializes empty inventory and saved-form collections", () => {
    const character = defaultCharacter();
    expect(character.equipment).toEqual([]);
    expect(character.wildShapeForms).toEqual([]);
    expect(character.activeWildShapeFormId).toBeUndefined();
  });

  it("normalizes equipment quantities, weights, slots, and armor fields", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      equipment: [
        { id: "chain-mail", itemId: "chain-mail", name: "Láncing", quantity: 2.8, weight: 55.5, equipped: true, slot: "armor", armorClass: 16, armorType: "heavy", dexterityCap: 0, stealthDisadvantage: true, strengthRequirement: 13 },
        { id: "bad", name: "Érvénytelen mennyiség", quantity: -4, weight: -10, equipped: false, slot: "invalid" },
        { id: "empty", name: "   " },
      ],
    }, [SRD_CONTENT]);
    expect(normalized?.equipment).toHaveLength(2);
    expect(normalized?.equipment[0]).toMatchObject({ quantity: 2, weight: 55.5, equipped: true, slot: "armor", armorClass: 16, armorType: "heavy", dexterityCap: 0, stealthDisadvantage: true, strengthRequirement: 13 });
    expect(normalized?.equipment[1]).toMatchObject({ quantity: 1, weight: 0, slot: "other" });
  });

  it("normalizes saved Beast forms and only retains a valid active form ID", () => {
    const character = defaultCharacter();
    const form = {
      id: "wolf", name: "Farkas", creatureType: "Beast", size: "medium", challengeRating: "1/4",
      armorClass: 13, hitPoints: 11, speeds: { walk: 40, climb: -5, fly: 600 },
      senses: ["Sötétlátás 60 láb"], traits: ["Éles szaglás"], actions: ["Harapás"],
    };
    const normalized = normalizeCharacter({ ...character, wildShapeForms: [form], activeWildShapeFormId: "wolf" }, [SRD_CONTENT]);
    expect(normalized?.wildShapeForms).toHaveLength(1);
    expect(normalized?.wildShapeForms[0]).toMatchObject({ size: "medium", challengeRating: "1/4", armorClass: 13, hitPoints: 11, speeds: { walk: 40, fly: 500 }, senses: ["Sötétlátás 60 láb"], traits: ["Éles szaglás"], actions: ["Harapás"] });
    expect(normalized?.activeWildShapeFormId).toBe("wolf");

    const invalidActive = normalizeCharacter({ ...character, wildShapeForms: [form], activeWildShapeFormId: "owl" }, [SRD_CONTENT]);
    expect(invalidActive?.activeWildShapeFormId).toBeUndefined();
  });

  it("keeps older character saves valid when the new collections are absent", () => {
    const character = defaultCharacter();
    const legacy = { ...character } as Record<string, unknown>;
    delete legacy.equipment;
    delete legacy.wildShapeForms;
    delete legacy.activeWildShapeFormId;
    const normalized = normalizeCharacter(legacy, [SRD_CONTENT]);
    expect(normalized?.equipment).toEqual([]);
    expect(normalized?.wildShapeForms).toEqual([]);
    expect(normalized?.activeWildShapeFormId).toBeUndefined();
  });
});

describe("Barbarian Weapon Mastery progression", () => {
  it("grants the PHB 2024 number of weapon mastery choices at each level threshold", () => {
    expect([0, 1, 3, 4, 7, 8, 9, 10, 11, 15, 16, 19, 20].map(barbarianWeaponMasteryCount)).toEqual([
      0, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4,
    ]);
  });
});

describe("Fighter Weapon Mastery progression", () => {
  it("grants 3 choices at level 1, then 4, 5, and 6 at the PHB thresholds", () => {
    expect([0, 1, 3, 4, 8, 9, 10, 15, 16, 20].map(fighterWeaponMasteryCount)).toEqual([
      0, 3, 3, 4, 4, 4, 5, 5, 6, 6,
    ]);
  });

  it("normalizes Fighter choices to the class limit and valid unique PHB weapons", () => {
    const character = defaultCharacter();
    character.classLevels = [{ classId: "fighter", level: 4 }];
    character.fighterWeaponMasteryChoices = ["longsword", "longsword", "longbow", "rapier", "invalid"];
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.fighterWeaponMasteryChoices).toEqual(["longsword", "", "longbow", "rapier"]);
  });
});

describe("World Tree Battering Roots mastery options", () => {
  it("offers only a different mastery property from Push or Topple", () => {
    expect(batteringRootsMasteryOptions("push")).toEqual(["topple"]);
    expect(batteringRootsMasteryOptions("topple")).toEqual(["push"]);
    expect(batteringRootsMasteryOptions("sap")).toEqual(["push", "topple"]);
    expect(batteringRootsMasteryOptions(undefined)).toEqual(["push", "topple"]);
  });
});

describe("2024 PHB weapon catalog", () => {
  it("contains all 38 simple and martial melee and ranged weapons with complete table data", () => {
    expect(WEAPON_CATALOG).toHaveLength(38);
    expect(new Set(WEAPON_CATALOG.map((weapon) => weapon.id)).size).toBe(38);
    expect(WEAPON_CATALOG.filter((weapon) => weapon.category === "simple" && weapon.attackType === "melee")).toHaveLength(10);
    expect(WEAPON_CATALOG.filter((weapon) => weapon.category === "simple" && weapon.attackType === "ranged")).toHaveLength(4);
    expect(WEAPON_CATALOG.filter((weapon) => weapon.category === "martial" && weapon.attackType === "melee")).toHaveLength(18);
    expect(WEAPON_CATALOG.filter((weapon) => weapon.category === "martial" && weapon.attackType === "ranged")).toHaveLength(6);
    expect(WEAPON_CATALOG.every((weapon) => weapon.name && weapon.englishName && weapon.damage && weapon.damageType && weapon.mastery && weapon.weight && weapon.cost)).toBe(true);
    expect(WEAPON_BY_ID.longsword).toMatchObject({ damage: "1d8", versatileDamage: "1d10", mastery: "sap", weight: "3 lb.", cost: "15 GP" });
    expect(WEAPON_BY_ID["heavy-crossbow"]).toMatchObject({ normalRange: 100, longRange: 400, ammunitionType: "számszeríjvessző" });
    expect(WEAPON_BY_ID.lance.properties).toContain("two-handed-unless-mounted");
    expect(WEAPON_BY_ID.lance.properties).not.toContain("two-handed");
  });

  it("limits Barbarian Weapon Mastery choices to simple and martial melee weapons", () => {
    const rangedIds = ["dart", "light-crossbow", "shortbow", "sling", "blowgun", "hand-crossbow", "heavy-crossbow", "longbow", "musket", "pistol"];
    expect(BARBARIAN_WEAPON_MASTERY_WEAPONS.some((weapon) => rangedIds.includes(weapon.id))).toBe(false);
    expect(BARBARIAN_WEAPON_MASTERY_WEAPONS).toHaveLength(28);
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.classLevels = [{ classId: "barbarian", level: 1 }];
    const normalized = normalizeCharacter({
      ...character,
      barbarianWeaponMasteryChoices: ["longsword", "longbow"],
    }, [SRD_CONTENT]);
    expect(normalized?.barbarianWeaponMasteryChoices).toEqual(["longsword", ""]);
  });
});

describe("Barbarian · Őserejű bajnok", () => {
  it("adds four Strength and Constitution at Barbarian level 20, capped at 25", () => {
    const character = defaultCharacter();
    character.classId = "barbarian";
    character.level = 20;
    character.classLevels = [{ classId: "barbarian", level: 20 }];
    // Isolate Primal Champion from the default Soldier background's ability boosts.
    character.backgroundBoosts = [];
    character.abilities.str = 20;
    character.abilities.con = 19;
    character.abilities.dex = 16;

    const withChampion = effectiveAbilities(character);
    const withoutChampion = effectiveAbilities({
      ...character,
      classId: "fighter",
      classLevels: [{ classId: "fighter", level: 20 }],
    });
    expect(withChampion.str).toBe(Math.min(25, withoutChampion.str + 4));
    expect(withChampion.con).toBe(Math.min(25, withoutChampion.con + 4));
    expect(withChampion.dex).toBe(withoutChampion.dex);

    character.abilities.str = 23;
    character.abilities.con = 25;
    const capped = effectiveAbilities(character);
    expect(capped.str).toBe(25);
    expect(capped.con).toBe(25);
  });

  it("does not grant Primal Champion before Barbarian level 20 or from total character level", () => {
    const level19 = defaultCharacter();
    level19.classId = "barbarian";
    level19.level = 19;
    level19.classLevels = [{ classId: "barbarian", level: 19 }];
    level19.backgroundBoosts = [];
    const level19WithoutFeature = effectiveAbilities({
      ...level19,
      classId: "fighter",
      classLevels: [{ classId: "fighter", level: 19 }],
    });
    expect(effectiveAbilities(level19).str).toBe(level19WithoutFeature.str);
    expect(effectiveAbilities(level19).con).toBe(level19WithoutFeature.con);

    const multiclass = defaultCharacter();
    multiclass.classId = "barbarian";
    multiclass.level = 20;
    multiclass.classLevels = [
      { classId: "barbarian", level: 19 },
      { classId: "cleric", level: 1 },
    ];
    multiclass.backgroundBoosts = [];
    const multiclassWithoutFeature = effectiveAbilities({
      ...multiclass,
      classId: "fighter",
      classLevels: [
        { classId: "fighter", level: 19 },
        { classId: "cleric", level: 1 },
      ],
    });
    expect(effectiveAbilities(multiclass).str).toBe(multiclassWithoutFeature.str);
    expect(effectiveAbilities(multiclass).con).toBe(multiclassWithoutFeature.con);
  });

  it("supports legacy single-class level data when classLevels is empty", () => {
    const legacy = defaultCharacter();
    legacy.classId = "barbarian";
    legacy.level = 20;
    legacy.classLevels = [];
    legacy.abilities.str = 21;
    legacy.abilities.con = 22;
    expect(effectiveAbilities(legacy)).toMatchObject({ str: 25, con: 25 });
  });
});

describe("Multiclass normalization", () => {
  it("filters invalid class entries and caps the combined level at 20", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      classId: "barbarian",
      level: 20,
      classLevels: [
        { classId: "barbarian", level: 15 },
        { classId: "cleric", level: 10 },
        { classId: "not-a-class", level: 4 },
        { classId: "wizard", level: 0 },
      ],
    }, [SRD_CONTENT]);

    expect(normalized?.level).toBe(20);
    expect(normalized?.classLevels).toEqual([
      { classId: "barbarian", level: 15 },
      { classId: "cleric", level: 5 },
    ]);
  });

  it("restores the legacy single-class level when imported classLevels are empty", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      classId: "barbarian",
      level: 7,
      classLevels: [],
    }, [SRD_CONTENT]);

    expect(normalized?.level).toBe(7);
    expect(normalized?.classLevels).toEqual([{ classId: "barbarian", level: 7 }]);
  });
});

describe("Legacy armor normalization", () => {
  it("does not infer Heavy Armor from the legacy any-armor flag", () => {
    const character = defaultCharacter();
    const legacy = normalizeCharacter({
      ...character,
      wearingArmor: true,
      wearingHeavyArmor: undefined,
    }, [SRD_CONTENT]);
    expect(legacy?.wearingArmor).toBe(true);
    expect(legacy?.wearingHeavyArmor).toBe(false);

    const modernHeavy = normalizeCharacter({
      ...character,
      wearingArmor: true,
      wearingHeavyArmor: true,
    }, [SRD_CONTENT]);
    expect(modernHeavy?.wearingHeavyArmor).toBe(true);

    const modernMedium = normalizeCharacter({
      ...character,
      wearingArmor: true,
      wearingHeavyArmor: false,
    }, [SRD_CONTENT]);
    expect(modernMedium?.wearingHeavyArmor).toBe(false);
  });
});

describe("Rage of the Gods duration normalization", () => {
  it("defaults missing duration progress to zero and clamps saved progress to ten rounds", () => {
    const character = defaultCharacter();
    const legacy = normalizeCharacter({
      ...character,
      barbarianZealotRageOfTheGodsActive: true,
    }, [SRD_CONTENT]);
    expect(legacy?.barbarianZealotRageOfTheGodsRoundsElapsed).toBe(0);

    const savedProgress = normalizeCharacter({
      ...character,
      barbarianZealotRageOfTheGodsActive: true,
      barbarianZealotRageOfTheGodsRoundsElapsed: 4.8,
    }, [SRD_CONTENT]);
    expect(savedProgress?.barbarianZealotRageOfTheGodsRoundsElapsed).toBe(4);

    const excessiveProgress = normalizeCharacter({
      ...character,
      barbarianZealotRageOfTheGodsRoundsElapsed: 99,
    }, [SRD_CONTENT]);
    expect(excessiveProgress?.barbarianZealotRageOfTheGodsRoundsElapsed).toBe(10);
  });
});

describe("2024 character calculations", () => {
  it("persists the mounted state for a Lance and its conditional two-handed property", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      attacks: [{ ...character.attacks[0], weaponId: "lance", usingMount: true, weaponProperties: ["heavy", "reach", "two-handed-unless-mounted"] }],
    }, [SRD_CONTENT]);
    expect(normalized?.attacks[0].usingMount).toBe(true);
    expect(normalized?.attacks[0].weaponProperties).toContain("two-handed-unless-mounted");
  });

  it("uses the alternate damage formula only when a Versatile weapon is wielded with two hands", () => {
    const character = defaultCharacter();
    const attack = {
      ...character.attacks[0],
      damage: "1d8",
      versatileDamage: "1d10",
      weaponProperties: ["versatile"] as ["versatile"],
    };
    expect(damageFormula(character, { ...attack, usingTwoHands: false })).toBe("1d8+3");
    expect(damageFormula(character, { ...attack, usingTwoHands: true })).toBe("1d10+3");
    expect(damageFormula(character, { ...attack, weaponProperties: [], usingTwoHands: true })).toBe("1d8+3");
  });

  it("stores and validates weapon properties and mastery for attacks", () => {
    const character = defaultCharacter();
    expect(character.attacks[0]).toMatchObject({
      attackType: "melee",
      weaponProperties: ["versatile"],
      mastery: "sap",
    });
    const normalized = normalizeCharacter({
      ...character,
      attacks: [{
        ...character.attacks[0],
        attackType: "ranged",
        batteringRootsMastery: "push",
        weaponProperties: ["heavy", "versatile", "not-a-property", "special", "range"],
        mastery: "topple",
      }],
    }, [SRD_CONTENT]);
    expect(normalized?.attacks[0].attackType).toBe("ranged");
    expect(normalized?.attacks[0].batteringRootsMastery).toBe("push");
    expect(normalized?.attacks[0].weaponProperties).toEqual(["heavy", "versatile"]);
    expect(normalized?.attacks[0].mastery).toBe("topple");
    const invalidMastery = normalizeCharacter({
      ...character,
      attacks: [{ ...character.attacks[0], mastery: "invalid" }],
    }, [SRD_CONTENT]);
    expect(invalidMastery?.attacks[0].mastery).toBeUndefined();
    const invalidAttackType = normalizeCharacter({
      ...character,
      attacks: [{ ...character.attacks[0], attackType: "thrown", batteringRootsMastery: "cleave" }],
    }, [SRD_CONTENT]);
    expect(invalidAttackType?.attacks[0].attackType).toBeUndefined();
    expect(invalidAttackType?.attacks[0].batteringRootsMastery).toBeUndefined();
  });

  it("uses the 2024 Ability Score Improvement levels for all twelve classes", () => {
    const expected: Record<string, number[]> = {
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

    for (const [classId, levels] of Object.entries(expected)) {
      expect(abilityScoreImprovementLevels(classId), classId).toEqual(levels);
      for (const level of levels) {
        expect(grantsAbilityScoreImprovement(classId, level), `${classId} level ${level}`).toBe(true);
      }
      expect(grantsAbilityScoreImprovement(classId, 19), `${classId} level 19`).toBe(false);
    }
    expect(grantsAbilityScoreImprovement("fighter", 6)).toBe(true);
    expect(grantsAbilityScoreImprovement("rogue", 10)).toBe(true);
  });

  it("grants an Epic Boon at class level 19 for all twelve core classes", () => {
    const classes = [
      "barbarian", "bard", "cleric", "druid", "fighter", "monk",
      "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard",
    ];
    for (const classId of classes) {
      expect(grantsEpicBoon(classId, 19), classId).toBe(true);
      expect(grantsEpicBoon(classId, 18), classId).toBe(false);
      expect(grantsEpicBoon(classId, 20), classId).toBe(false);
    }
    expect(grantsEpicBoon("custom-class", 19)).toBe(false);
  });

  it("provides all four 2024 PHB subclasses for each core class", () => {
    const classIds = [
      "barbarian", "bard", "cleric", "druid", "fighter", "monk",
      "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard",
    ];
    expect(SRD_CONTENT.subclasses.filter(s => classIds.includes(s.classId))).toHaveLength(48);
    for (const classId of classIds) {
      const options = SRD_CONTENT.subclasses.filter((subclass) => subclass.classId === classId);
      expect(options, classId).toHaveLength(4);
      expect(options.every((subclass) => subclass.source === (classId === "fighter" ? "PHB2024" : "2024 PHB")), classId).toBe(true);
      expect(new Set(options.map((subclass) => subclass.id)).size, classId).toBe(4);
    }
    expect(SRD_CONTENT.subclasses.filter((subclass) => subclass.classId === "wizard").map((subclass) => subclass.id))
      .toEqual(["abjurer", "diviner", "evoker", "illusionist"]);
  });

  it("includes Barbarian class features from level 1 through level 20", () => {
    const barbarian = SRD_CONTENT.classes.find((entry) => entry.id === "barbarian");
    expect(barbarian).toBeDefined();
    const levels = new Set(barbarian!.features.map((entry) => entry.level));
    for (const level of [1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 18, 20]) {
      expect(levels.has(level), `Barbarian level ${level}`).toBe(true);
    }
    expect(barbarian!.features.every((entry) => entry.description.trim().length > 0)).toBe(true);
  });

  it("includes Bard class features from level 1 through level 20", () => {
    const bard = SRD_CONTENT.classes.find((entry) => entry.id === "bard");
    expect(bard).toBeDefined();
    const levels = new Set(bard!.features.map((entry) => entry.level));
    for (const level of [1, 2, 5, 7, 9, 10, 18, 20]) {
      expect(levels.has(level), `Bard level ${level}`).toBe(true);
    }
    expect(bard!.features.every((entry) => entry.description.trim().length > 0)).toBe(true);
  });

  it("includes the complete 2024 PHB subclass feature progression for all four Bard colleges", () => {
    const expected: Record<string, number[]> = {
      "college-of-dance": [3, 6, 6, 14],
      "college-of-glamour": [3, 3, 6, 14],
      "college-of-lore": [3, 3, 6, 14],
      "college-of-valor": [3, 3, 6, 14],
    };
    for (const [id, levels] of Object.entries(expected)) {
      const subclass = SRD_CONTENT.subclasses.find((entry) => entry.id === id);
      expect(subclass, id).toBeDefined();
      expect(subclass!.features.map((entry) => entry.level).sort((a, b) => a - b), id).toEqual(levels);
      expect(subclass!.features.every((entry) => entry.description.trim().length > 0), id).toBe(true);
    }
  });

  it("includes the complete 2024 PHB subclass feature progression for all four Barbarian paths", () => {
    const expected: Record<string, number[]> = {
      "path-of-the-berserker": [3, 6, 10, 14],
      "path-of-the-wild-heart": [3, 3, 6, 10, 14],
      "path-of-the-world-tree": [3, 6, 10, 14],
      "path-of-the-zealot": [3, 3, 6, 10, 14],
    };
    for (const [id, levels] of Object.entries(expected)) {
      const subclass = SRD_CONTENT.subclasses.find((entry) => entry.id === id);
      expect(subclass, id).toBeDefined();
      expect(subclass!.features.map((entry) => entry.level).sort((a, b) => a - b), id).toEqual(levels);
      expect(subclass!.features.every((entry) => entry.description.trim().length > 0), id).toBe(true);
    }
  });

  it("persists valid Wild Heart Rage choices and nearby-target state", () => {
    const character = defaultCharacter();
    character.barbarianWildHeartRageChoice = "wolf";
    character.barbarianWildHeartWolfTargetNearby = true;
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.barbarianWildHeartRageChoice).toBe("wolf");
    expect(normalized?.barbarianWildHeartWolfTargetNearby).toBe(true);
    const invalid = normalizeCharacter({ ...character, barbarianWildHeartRageChoice: "owl" } as unknown, [SRD_CONTENT]);
    expect(invalid?.barbarianWildHeartRageChoice).toBeUndefined();
  });

  it("persists triggered spell damage settings for Guardian of Faith and Forbiddance", () => {
    const character = defaultCharacter();
    character.activeSpellEffects = [
      { spellId: "guardian-of-faith", name: "Hit őrzője", remainingSeconds: 28800, damageDealt: 35 },
      { spellId: "forbiddance", name: "Tiltott terület", remainingSeconds: 86400, damageType: "necrotic", creatureTypes: ["undead", "fiend"] },
    ];
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.activeSpellEffects?.find((effect) => effect.spellId === "guardian-of-faith")?.damageDealt).toBe(35);
    const forbiddance = normalized?.activeSpellEffects?.find((effect) => effect.spellId === "forbiddance");
    expect(forbiddance?.damageType).toBe("necrotic");
    expect(forbiddance?.creatureTypes).toEqual(["undead", "fiend"]);
  });

  it("persists a valid Cleric Divine Order and its extra cantrip", () => {
    const character = defaultCharacter();
    character.classId = "cleric";
    character.level = 1;
    character.classLevels = [{ classId: "cleric", level: 1 }];
    character.divineOrder = "thaumaturge";
    character.divineOrderCantripId = "guidance";
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.divineOrder).toBe("thaumaturge");
    expect(normalized?.divineOrderCantripId).toBe("guidance");
  });

  it("removes Divine Order choices when the character has no Cleric level", () => {
    const character = defaultCharacter();
    character.divineOrder = "protector";
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.divineOrder).toBeUndefined();
  });

  it("tracks XP thresholds and normalizes imported XP safely", () => {
    const character = defaultCharacter();
    expect(character.experiencePoints).toBe(0);
    expect(experienceForLevel(5)).toBe(5500);
    expect(experienceForLevel(15)).toBe(155000);
    expect(experienceForLevel(18)).toBe(255000);
    expect(experienceForNextLevel(4)).toBe(5500);
    expect(experienceForNextLevel(20)).toBeNull();
    expect(normalizeCharacter({ ...character, experiencePoints: 1234.9 })?.experiencePoints).toBe(1234);
    expect(normalizeCharacter({ ...character, experiencePoints: -50 })?.experiencePoints).toBe(0);
    expect(character.advancementMode).toBe("xp");
    expect(normalizeCharacter({ ...character, advancementMode: "milestone" })?.advancementMode).toBe("milestone");
    expect(normalizeCharacter({ ...character, advancementMode: "unknown" } as unknown)?.advancementMode).toBe("xp");
    expect(normalizeCharacter({ ...character, hitPointGains: { fighter: [99, 0, 4], unknown: [5] } })?.hitPointGains).toEqual({ fighter: [10, 1, 4] });
  });

  it("keeps custom rule IDs when normalizing with loaded content packs", () => {
    const customPack = contentPackSchema.parse({
      schemaVersion: 1,
      id: "local-rules",
      name: "Helyi szabályok",
      source: "custom",
      classes: [
        {
          id: "custom-class",
          name: "Egyedi kaszt",
          source: "custom",
          hitDie: 8,
          skillChoices: 0,
          skillOptions: [],
        },
      ],
      subclasses: [
        {
          id: "custom-subclass",
          name: "Egyedi alosztály",
          source: "custom",
          classId: "custom-class",
          selectionLevel: 1,
        },
      ],
      species: [
        { id: "custom-species", name: "Egyedi faj", source: "custom", size: "small", speed: 25 },
      ],
      backgrounds: [
        { id: "custom-background", name: "Egyedi háttér", source: "custom", abilityOptions: [] },
      ],
    });
    const character = defaultCharacter();
    character.classId = "custom-class";
    character.classLevels = [{ classId: "custom-class", level: 1 }];
    character.speciesId = "custom-species";
    character.backgroundId = "custom-background";
    character.subclasses = { "custom-class": "custom-subclass", fighter: "not-a-subclass" };

    const normalized = normalizeCharacter(character, [SRD_CONTENT, customPack]);

    expect(normalized?.classId).toBe("custom-class");
    expect(normalized?.speciesId).toBe("custom-species");
    expect(normalized?.backgroundId).toBe("custom-background");
    expect(normalized?.subclasses).toEqual({ "custom-class": "custom-subclass" });
  });

  it("removes a selected subclass when the character is below its selection level", () => {
    const character = defaultCharacter();
    character.classId = "custom-class";
    character.classLevels = [{ classId: "custom-class", level: 2 }];
    character.subclasses = { "custom-class": "custom-subclass" };
    const customPack = contentPackSchema.parse({
      schemaVersion: 1,
      id: "subclass-level-test",
      name: "Alkaszt szintteszt",
      source: "custom",
      classes: [
        { id: "custom-class", name: "Egyedi kaszt", source: "custom", hitDie: 8 },
      ],
      subclasses: [
        {
          id: "custom-subclass",
          name: "Egyedi alkaszt",
          source: "custom",
          classId: "custom-class",
          selectionLevel: 3,
        },
      ],
      species: [{ id: "human", name: "Ember", source: "custom" }],
      backgrounds: [{ id: "soldier", name: "Katona", source: "custom" }],
    });

    expect(normalizeCharacter(character, [SRD_CONTENT, customPack])?.subclasses).toEqual({});
  });

  it("applies background boosts and recalculates dependent values", () => {
    const character = defaultCharacter();
    character.boostMode = "three";
    character.backgroundBoosts = ["str", "dex", "con"];
    character.level = 5;

    expect(effectiveAbilities(character)).toMatchObject({ str: 16, dex: 15, con: 14 });
    expect(proficiencyBonus(character.level)).toBe(3);
    expect(maximumHitPoints(character)).toBe(44);
    expect(skillBonus(character, "athletics")).toBe(6);
  });
  it("includes the 2024 Cleric class features at their correct class levels", () => {
    const cleric = SRD_CONTENT.classes.find((entry) => entry.id === "cleric");
    expect(cleric).toBeDefined();
    const expected = [
      ["spellcasting", 1],
      ["divine-order", 1],
      ["channel-divinity", 2],
      ["sear-undead", 5],
      ["blessed-strikes", 7],
      ["divine-intervention", 10],
      ["improved-blessed-strikes", 14],
      ["greater-divine-intervention", 20],
    ];
    for (const [id, level] of expected) {
      expect(cleric!.features).toContainEqual(
        expect.objectContaining({ id, level, description: expect.any(String) }),
      );
    }
    expect(cleric!.features.every((feature) => feature.description.trim().length > 0)).toBe(true);
  });

  it("includes the complete 2024 PHB feature progression for all four Cleric domains", () => {
    const expected: Record<string, number[]> = {
      "life-domain": [3, 3, 3, 6, 17],
      "light-domain": [3, 3, 3, 6, 17],
      "trickery-domain": [3, 3, 3, 6, 17],
      "war-domain": [3, 3, 3, 6, 17],
    };
    for (const [id, levels] of Object.entries(expected)) {
      const subclass = SRD_CONTENT.subclasses.find((entry) => entry.id === id);
      expect(subclass, id).toBeDefined();
      expect(subclass!.features.map((feature) => feature.level).sort((a, b) => a - b), id).toEqual(levels);
      expect(subclass!.features.every((feature) => feature.description.trim().length > 0), id).toBe(true);
    }
  });

  it("persists valid active concentration and rejects malformed imported values", () => {
    const character = defaultCharacter();
    const active = normalizeCharacter({
      ...character,
      concentrationSpell: { spellId: "bless", name: "Áldás", duration: "1 perc", slotLevel: 3 },
    }, [SRD_CONTENT]);
    expect(active?.concentrationSpell).toEqual({ spellId: "bless", name: "Áldás", duration: "1 perc", slotLevel: 3 });
    const invalid = normalizeCharacter({
      ...character,
      concentrationSpell: { spellId: "", name: 42, duration: null },
    }, [SRD_CONTENT]);
    expect(invalid?.concentrationSpell).toBeUndefined();
  });

  it("persists the self-target flag for Shield of Faith and ignores invalid flag values", () => {
    const character = defaultCharacter();
    const active = normalizeCharacter({
      ...character,
      concentrationSpell: { spellId: "shield-of-faith", name: "Hit Pajzsa", targetIsSelf: true },
    }, [SRD_CONTENT]);
    expect(active?.concentrationSpell?.targetIsSelf).toBe(true);
    const invalid = normalizeCharacter({
      ...character,
      concentrationSpell: { spellId: "shield-of-faith", name: "Hit Pajzsa", targetIsSelf: "true" },
    }, [SRD_CONTENT]);
    expect(invalid?.concentrationSpell?.targetIsSelf).toBeUndefined();
  });

  it("persists valid timed spell effects and rejects malformed imported values", () => {
    const character = defaultCharacter();
    const active = normalizeCharacter({
      ...character,
      activeSpellEffects: [
        { spellId: "bless", name: "Áldás", duration: "1 perc", remainingSeconds: 42.8 },
        { spellId: "aid", name: "Segítség", remainingSeconds: 0 },
        { spellId: "", name: "Hibás", remainingSeconds: 20 },
        { spellId: "shield", name: 42, remainingSeconds: 20 },
        { spellId: "long", name: "Túl hosszú", remainingSeconds: 90000 },
      ],
    }, [SRD_CONTENT]);
    expect(active?.activeSpellEffects).toEqual([
      { spellId: "bless", name: "Áldás", duration: "1 perc", remainingSeconds: 42 },
      { spellId: "long", name: "Túl hosszú", remainingSeconds: 86400 },
    ]);
  });

  it("persists valid active defenses and rejects malformed imported values", () => {
    const character = defaultCharacter();
    const normalized = normalizeCharacter({
      ...character,
      activeDefenses: [
        { id: "manual-fire", kind: "resistance", damageType: "fire", active: true, source: "manual" },
        { id: "manual-poison", kind: "immunity", damageType: "poison", active: false, source: "manual" },
        { id: "bad-kind", kind: "weakness", damageType: "cold", active: true, source: "manual" },
        { id: "bad-type", kind: "resistance", damageType: "water", active: true, source: "manual" },
        { id: "bad-source", kind: "resistance", damageType: "acid", active: true, source: "monster" },
      ],
    }, [SRD_CONTENT]);
    expect(normalized?.activeDefenses).toEqual([
      { id: "manual-fire", kind: "resistance", damageType: "fire", active: true, source: "manual" },
      { id: "manual-poison", kind: "immunity", damageType: "poison", active: false, source: "manual" },
    ]);
  });

  it("persists Geas daily triggered damage usage", () => {
    const character = defaultCharacter();
    character.activeSpellEffects = [
      { spellId: "geas", name: "Kényszerítő parancs", remainingSeconds: 86400, dailyDamageUsed: true },
    ];
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.activeSpellEffects?.find((effect) => effect.spellId === "geas")?.dailyDamageUsed).toBe(true);
  });


  it("uses the agreed Hungarian names and complete level 3 rules text for Barbarian paths", () => {
    const expectedNames: Record<string, string> = {
      "path-of-the-berserker": "Berserker útja",
      "path-of-the-wild-heart": "Vad szív útja",
      "path-of-the-world-tree": "Világfa útja",
      "path-of-the-zealot": "Fanatikus útja",
    };
    for (const [id, name] of Object.entries(expectedNames)) {
      expect(SRD_CONTENT.subclasses.find((entry) => entry.id === id)?.name).toBe(name);
    }

    const featureDescription = (id: string) =>
      SRD_CONTENT.subclasses.flatMap((entry) => entry.features).find((feature) => feature.id === id)?.description ?? "";

    expect(featureDescription("berserker-frenzy")).toContain("Vakmerő támadásodat");
    expect(featureDescription("wild-heart-animal-speaker")).toContain("rituáléként");
    expect(featureDescription("wild-heart-rage-of-the-wilds")).toContain("erő, nekrotikus, pszichikus és sugárzó");
    expect(featureDescription("world-tree-vitality-of-the-tree")).toContain("Dühsebzés bónuszoddal megegyező számú d6");
    expect(featureDescription("zealot-divine-fury")).toContain("minden alkalommal te választasz");
    expect(featureDescription("zealot-warrior-of-the-gods")).toContain("6., 12. és 17. barbárszinten");
  });


  it("persists Barbarian once-per-turn subclass feature usage and Divine Fury damage type", () => {
    const character = defaultCharacter();
    character.barbarianFrenzyUsedThisTurn = true;
    character.barbarianDivineFuryUsedThisTurn = true;
    character.barbarianDivineFuryDamageType = "necrotic";
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.barbarianFrenzyUsedThisTurn).toBe(true);
    expect(normalized?.barbarianDivineFuryUsedThisTurn).toBe(true);
    expect(normalized?.barbarianDivineFuryDamageType).toBe("necrotic");
  });


  it("persists the World Tree's once-per-Rage 150-foot teleport usage", () => {
    const character = defaultCharacter();
    character.barbarianWorldTreeTravel150UsedThisRage = true;
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.barbarianWorldTreeTravel150UsedThisRage).toBe(true);
    const invalid = normalizeCharacter({
      ...character,
      barbarianWorldTreeTravel150UsedThisRage: "true",
    } as unknown, [SRD_CONTENT]);
    expect(invalid?.barbarianWorldTreeTravel150UsedThisRage).toBe(false);
  });


  it("persists the Zealot choice to assume Rage of the Gods on Rage activation", () => {
    const character = defaultCharacter();
    character.barbarianZealotRageOfTheGodsOnNextRage = true;
    expect(normalizeCharacter(character, [SRD_CONTENT])?.barbarianZealotRageOfTheGodsOnNextRage).toBe(true);
    expect(normalizeCharacter({ ...character, barbarianZealotRageOfTheGodsOnNextRage: "true" } as unknown, [SRD_CONTENT])?.barbarianZealotRageOfTheGodsOnNextRage).toBe(false);
  });

  it("persists and clamps the Zealot Warrior of the Gods healing dice pool", () => {
    const character = defaultCharacter();
    character.barbarianZealotHealingDiceSpent = 3;
    expect(normalizeCharacter(character, [SRD_CONTENT])?.barbarianZealotHealingDiceSpent).toBe(3);
    expect(normalizeCharacter({ ...character, barbarianZealotHealingDiceSpent: 99 }, [SRD_CONTENT])?.barbarianZealotHealingDiceSpent).toBe(7);
    expect(normalizeCharacter({ ...character, barbarianZealotHealingDiceSpent: -2 }, [SRD_CONTENT])?.barbarianZealotHealingDiceSpent).toBe(0);
    expect(normalizeCharacter({ ...character, barbarianZealotHealingDiceSpent: "3" } as unknown, [SRD_CONTENT])?.barbarianZealotHealingDiceSpent).toBe(0);
  });

});

describe("Fighter Fighting Style feat selection", () => {
  it("normalizes the selected Fighter Fighting Style to a valid single feat", () => {
    const character = defaultCharacter();
    character.classLevels = [{ classId: "fighter", level: 1 }];
    character.fighterFightingStyleFeatIds = ["archery", "defense", "not-a-fighting-style"];
    const normalized = normalizeCharacter(character, [SRD_CONTENT]);
    expect(normalized?.fighterFightingStyleFeatIds).toEqual(["archery"]);
    expect(deriveSheet(normalized!, SRD_CONTENT).features.some((entry) => entry.feature.id === "archery-benefit")).toBe(true);
  });
});

describe("Fighter PHB 2024 class progression data", () => {
  it("uses the PHB Fighter class features and scaling resource thresholds", () => {
    const fighter = CLASSES.find((entry) => entry.id === "fighter");
    expect(fighter?.source).toBe("PHB2024");
    expect(fighter?.features.map((feature) => feature.id)).toEqual([
      "fighting-style", "second-wind", "weapon-mastery", "action-surge", "tactical-mind",
      "fighter-subclass", "ability-score-improvement", "extra-attack", "tactical-shift",
      "indomitable", "tactical-master", "two-extra-attacks", "studied-attacks", "epic-boon",
      "three-extra-attacks",
    ]);
    const secondWind = fighter?.features.find((feature) => feature.id === "second-wind");
    expect(secondWind?.uses).toMatchObject({
      max: "2", recharge: "short", shortRestRecovery: 1,
      scaling: { classId: "fighter", values: [{ level: 4, value: "3" }, { level: 10, value: "4" }] },
    });
    const actionSurge = fighter?.features.find((feature) => feature.id === "action-surge");
    expect(actionSurge?.uses?.scaling?.values).toEqual([{ level: 17, value: "2" }]);
    const indomitable = fighter?.features.find((feature) => feature.id === "indomitable");
    expect(indomitable?.uses?.scaling?.values).toEqual([{ level: 13, value: "2" }, { level: 17, value: "3" }]);
    expect(SRD_CONTENT.classes.find((entry) => entry.id === "fighter")?.source).toBe("PHB2024");
    const interception = SRD_CONTENT.feats.find((feat) => feat.id === "interception")?.features[0]?.description ?? "";
    const protection = SRD_CONTENT.feats.find((feat) => feat.id === "protection")?.features[0]?.description ?? "";
    expect(interception).toContain("tőled legfeljebb 5 lábra lévő");
    expect(protection).toContain("pajzsot tartasz");
  });
});

