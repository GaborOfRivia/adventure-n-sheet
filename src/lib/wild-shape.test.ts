import { describe, expect, it } from "vitest";
import { advanceDruidNatureSanctuaryDuration, advanceDruidStarryFormDuration, advanceDruidWrathOfSeaDuration, advanceWildShapeDuration, endsDruidNatureSanctuaryOnDeath, archdruidNatureMagicianSlotLevel, canArchdruidEvergreenWildShape, canManifestDruidNatureSanctuary, canManifestDruidStarryForm, canManifestDruidWrathOfSea, canMoveDruidNatureSanctuary, canRecoverDruidNaturalRecoverySlot, canRestoreMoonlightStepUse, canSummonWildCompanion, canUseArchdruidNatureMagician, canUseDruidPrimalStrike, canUseDruidWrathOfSea, canUseLunarForm, canUseMoonlightStep, canWildResurgenceRestoreShape, canWildResurgenceRestoreSpellSlot, druidCosmicOmenMaximumUses, druidLandsAidDamageDice, druidNaturalRecoveryBudget, druidNatureWardPoisonedImmunity, druidNatureWardResistance, druidPrimalStrikeDamageDice, druidStarryArcherDamageFormula, druidStarryChaliceHealingFormula, druidWildShapeLimits, druidWrathOfSeaDamageDice, endsDruidNatureSanctuaryOnCondition, isStarryDragonEligibleRoll, isWildShapeFormKnown, moonlightStepMaximumUses, parseChallengeRating, parseWildShapeAttacks, replaceKnownWildShapeForm, resolveDruidCosmicOmen, starryDragonMinimumD20, shouldEndDruidFormsOnZeroHitPoints, validateWildShapeForm, wildShapeAfterLongRest, shouldEndWildShapeOnCondition, wildShapeDurationSeconds } from "@/lib/wild-shape";

describe("Druid Wild Shape limits (2024 PHB)", () => {
  it("tracks known form counts, CR limits, and flight progression", () => {
    expect(druidWildShapeLimits(2)).toEqual({ knownForms: 4, maximumChallengeRating: 0.25, canFly: false });
    expect(druidWildShapeLimits(4)).toEqual({ knownForms: 6, maximumChallengeRating: 0.5, canFly: false });
    expect(druidWildShapeLimits(8)).toEqual({ knownForms: 8, maximumChallengeRating: 1, canFly: true });
    expect(druidWildShapeLimits(17).knownForms).toBe(8);
  });

  it("uses Circle of the Moon's level-third CR limit without granting early flight", () => {
    expect(druidWildShapeLimits(3, true)).toEqual({ knownForms: 4, maximumChallengeRating: 1, canFly: false });
    expect(druidWildShapeLimits(6, true).maximumChallengeRating).toBe(2);
    expect(druidWildShapeLimits(18, true).maximumChallengeRating).toBe(6);
    expect(druidWildShapeLimits(8, true).canFly).toBe(true);
  });

  it("parses integer and fractional challenge ratings", () => {
    expect(parseChallengeRating("1/4")).toBe(0.25);
    expect(parseChallengeRating("1/2")).toBe(0.5);
    expect(parseChallengeRating("1")).toBe(1);
    expect(parseChallengeRating("0")).toBe(0);
    expect(parseChallengeRating("1/0")).toBeNull();
    expect(parseChallengeRating("unknown")).toBeNull();
  });

  it("rejects non-Beasts, over-limit CR, and early flying forms", () => {
    const limits = druidWildShapeLimits(4);
    expect(validateWildShapeForm({ creatureType: "Beast", challengeRating: "1/4", speeds: { walk: 40 } }, limits)).toBeNull();
    expect(validateWildShapeForm({ creatureType: "Dragon", challengeRating: "1/4", speeds: {} }, limits)).toContain("csak Bestia");
    expect(validateWildShapeForm({ creatureType: "Beast", challengeRating: "1", speeds: {} }, limits)).toContain("legfeljebb");
    expect(validateWildShapeForm({ creatureType: "Beast", challengeRating: "1/4", speeds: { fly: 30 } }, limits)).toContain("8. szintjétől");
  });
});

describe("Wild Shape duration (2024 PHB)", () => {
  it("uses half the Druid level in hours, rounded down, with a one-hour minimum", () => {
    expect(wildShapeDurationSeconds(2)).toBe(3600);
    expect(wildShapeDurationSeconds(3)).toBe(3600);
    expect(wildShapeDurationSeconds(4)).toBe(7200);
    expect(wildShapeDurationSeconds(20)).toBe(36000);
  });

  it("subtracts elapsed in-world time and expires at zero", () => {
    expect(advanceWildShapeDuration(7200, 600)).toBe(6600);
    expect(advanceWildShapeDuration(300, 3600)).toBe(0);
    expect(advanceWildShapeDuration(300, -10)).toBe(300);
  });
});

describe("structured Wild Shape attacks", () => {
  it("parses attack bonus, reach, range, damage, type, and effects", () => {
    expect(parseWildShapeAttacks("Harapás | 5 | 5 láb | | 1d8+3 | szúró | A célpont elesik")).toEqual([{ id: "beast-attack-1", name: "Harapás", attackBonus: 5, reach: "5 láb", damage: "1d8+3", damageType: "szúró", effect: "A célpont elesik" }]);
  });
  it("ignores incomplete or invalid attacks and caps the number of entries", () => {
    expect(parseWildShapeAttacks("Hiányos | +4\nRossz bónusz | +99 | 5 láb | | 1d6 | vágó")).toEqual([]);
    expect(parseWildShapeAttacks(Array.from({ length: 25 }, (_, i) => `Támadás ${i} | 3 | 5 láb | | 1d4 | zúzó`).join("\n"))).toHaveLength(20);
  });
});


describe("Wild Shape known-form replacement", () => {
  const known = [
    { id: "known-wolf", name: "Farkas", creatureType: "Beast", size: "medium" as const, challengeRating: "1/4", armorClass: 13, hitPoints: 11, speeds: { walk: 40 }, senses: [], traits: [], actions: [], bonusActions: [], reactions: [], attacks: [] },
    { id: "known-bear", name: "Medve", creatureType: "Beast", size: "large" as const, challengeRating: "1/2", armorClass: 12, hitPoints: 19, speeds: { walk: 40 }, senses: [], traits: [], actions: [], bonusActions: [], reactions: [], attacks: [] },
  ];
  const replacement = { ...known[0], id: "catalog-owl", name: "Bagoly" };

  it("recognizes a replacement by its new Beast name even when its saved identity is preserved", () => {
    expect(isWildShapeFormKnown("wolf", "Bagoly", ["known-wolf"], ["Bagoly"])).toBe(true);
    expect(isWildShapeFormKnown("wolf", "Farkas", ["wild-shape-wolf-medium"], ["Medve"])).toBe(true);
    expect(isWildShapeFormKnown("wolf", "Farkas", [], ["Medve"])).toBe(false);
  });

  it("replaces exactly the selected form while preserving its saved identity", () => {
    const result = replaceKnownWildShapeForm(known, "known-wolf", replacement, false, true);
    expect(result?.forms.map((form) => [form.id, form.name])).toEqual([["known-wolf", "Bagoly"], ["known-bear", "Medve"]]);
    expect(result?.changedSinceLongRest).toBe(true);
  });

  it("rejects replacement if no Long Rest has made it available", () => {
    expect(replaceKnownWildShapeForm(known, "known-wolf", replacement, false, false)).toBeNull();
  });

  it("rejects a second replacement before the next Long Rest", () => {
    expect(replaceKnownWildShapeForm(known, "known-wolf", replacement, true, true)).toBeNull();
  });

  it("rejects an unknown replacement target", () => {
    expect(replaceKnownWildShapeForm(known, "missing", replacement, false, true)).toBeNull();
  });
});


describe("Druid Wild Companion activation", () => {
  it("requires an inactive familiar, an unused action, and a valid payment", () => {
    expect(canSummonWildCompanion(false, false, true)).toBe(true);
    expect(canSummonWildCompanion(true, false, true)).toBe(false);
    expect(canSummonWildCompanion(false, true, true)).toBe(false);
    expect(canSummonWildCompanion(false, false, false)).toBe(false);
  });
});


describe("Druid Wild Resurgence", () => {
  it("restores Wild Shape only when no uses remain, a spell slot is available, and it has not been used this turn", () => {
    expect(canWildResurgenceRestoreShape(0, 1, false)).toBe(true);
    expect(canWildResurgenceRestoreShape(1, 1, false)).toBe(false);
    expect(canWildResurgenceRestoreShape(0, 0, false)).toBe(false);
    expect(canWildResurgenceRestoreShape(0, 1, true)).toBe(false);
  });

  it("restores a 1st-level spell slot only by spending Wild Shape and once per Long Rest", () => {
    expect(canWildResurgenceRestoreSpellSlot(1, 0, 4, false)).toBe(true);
    expect(canWildResurgenceRestoreSpellSlot(0, 0, 4, false)).toBe(false);
    expect(canWildResurgenceRestoreSpellSlot(1, 4, 4, false)).toBe(false);
    expect(canWildResurgenceRestoreSpellSlot(1, 0, 4, true)).toBe(false);
  });
});


describe("Druid Elemental Fury", () => {
  it("uses 1d8 Primal Strike damage before level 15 and 2d8 from level 15", () => {
    expect(druidPrimalStrikeDamageDice(7)).toBe("1d8");
    expect(druidPrimalStrikeDamageDice(14)).toBe("1d8");
    expect(druidPrimalStrikeDamageDice(15)).toBe("2d8");
  });

  it("allows Primal Strike only when that option was chosen and it has not been used this turn", () => {
    expect(canUseDruidPrimalStrike("primal-strike", false)).toBe(true);
    expect(canUseDruidPrimalStrike("potent-spellcasting", false)).toBe(false);
    expect(canUseDruidPrimalStrike("primal-strike", true)).toBe(false);
    expect(canUseDruidPrimalStrike(undefined, false)).toBe(false);
  });
});


describe("Druid Archdruid Nature Magician", () => {
  it("converts one to four Wild Shape uses into an even-level spell slot", () => {
    expect(archdruidNatureMagicianSlotLevel(1)).toBe(2);
    expect(archdruidNatureMagicianSlotLevel(2)).toBe(4);
    expect(archdruidNatureMagicianSlotLevel(3)).toBe(6);
    expect(archdruidNatureMagicianSlotLevel(4)).toBe(8);
    expect(archdruidNatureMagicianSlotLevel(0)).toBeNull();
    expect(archdruidNatureMagicianSlotLevel(5)).toBeNull();
    expect(archdruidNatureMagicianSlotLevel(1.5)).toBeNull();
  });

  it("requires enough Wild Shape uses, an expended matching slot, and an unused Long Rest charge", () => {
    expect(canUseArchdruidNatureMagician(2, 0, 1, false, 2)).toBe(true);
    expect(canUseArchdruidNatureMagician(1, 0, 1, false, 2)).toBe(false);
    expect(canUseArchdruidNatureMagician(2, 1, 1, false, 2)).toBe(false);
    expect(canUseArchdruidNatureMagician(2, 0, 1, true, 2)).toBe(false);
  });
});


describe("Archdruid Evergreen Wild Shape", () => {
  it("restores a use on an initiative roll only at Druid level 20 with no uses remaining", () => {
    expect(canArchdruidEvergreenWildShape(20, 0)).toBe(true);
    expect(canArchdruidEvergreenWildShape(19, 0)).toBe(false);
    expect(canArchdruidEvergreenWildShape(20, 1)).toBe(false);
  });
});


describe("Circle of the Moon features", () => {
  it("uses at least one Moonlight Step charge and allows restoring a charge with a level 2+ spell slot", () => {
    expect(moonlightStepMaximumUses(3)).toBe(3);
    expect(moonlightStepMaximumUses(0)).toBe(1);
    expect(canUseMoonlightStep(1, false)).toBe(true);
    expect(canUseMoonlightStep(0, false)).toBe(false);
    expect(canUseMoonlightStep(1, true)).toBe(false);
    expect(canRestoreMoonlightStepUse(1, 3, 2, 1)).toBe(true);
    expect(canRestoreMoonlightStepUse(3, 3, 2, 1)).toBe(false);
    expect(canRestoreMoonlightStepUse(1, 3, 1, 1)).toBe(false);
    expect(canRestoreMoonlightStepUse(1, 3, 2, 0)).toBe(false);
  });

  it("allows Lunar Form's extra damage only while Wild Shaped and once per turn", () => {
    expect(canUseLunarForm(true, false)).toBe(true);
    expect(canUseLunarForm(false, false)).toBe(false);
    expect(canUseLunarForm(true, true)).toBe(false);
  });
});


describe("Circle of the Land features", () => {
  it("scales Lands Aid from 2d6 to 4d6 at Druid levels 10 and 14", () => {
    expect(druidLandsAidDamageDice(3)).toBe("2d6");
    expect(druidLandsAidDamageDice(9)).toBe("2d6");
    expect(druidLandsAidDamageDice(10)).toBe("3d6");
    expect(druidLandsAidDamageDice(14)).toBe("4d6");
  });

  it("grants Nature's Ward resistance based on the chosen land and Poisoned immunity at level 10", () => {
    expect(druidNatureWardResistance(10, "circle-of-the-land", "arid")).toBe("fire");
    expect(druidNatureWardResistance(10, "circle-of-the-land", "polar")).toBe("cold");
    expect(druidNatureWardResistance(10, "circle-of-the-land", "temperate")).toBe("lightning");
    expect(druidNatureWardResistance(10, "circle-of-the-land", "tropical")).toBe("poison");
    expect(druidNatureWardResistance(9, "circle-of-the-land", "arid")).toBeUndefined();
    expect(druidNatureWardResistance(10, "circle-of-the-moon", "arid")).toBeUndefined();
    expect(druidNatureWardPoisonedImmunity(10, "circle-of-the-land")).toBe(true);
    expect(druidNatureWardPoisonedImmunity(9, "circle-of-the-land")).toBe(false);
  });
});


describe("Druid Natural Recovery", () => {
  it("uses half the Druid level rounded up as the recovery budget", () => {
    expect(druidNaturalRecoveryBudget(6)).toBe(3);
    expect(druidNaturalRecoveryBudget(7)).toBe(4);
    expect(druidNaturalRecoveryBudget(20)).toBe(10);
  });
  it("recovers only expended level 1–5 spell slots within the remaining budget", () => {
    expect(canRecoverDruidNaturalRecoverySlot(6, true, 0, 3, 0, 2)).toBe(true);
    expect(canRecoverDruidNaturalRecoverySlot(6, true, 2, 1, 0, 4)).toBe(true);
    expect(canRecoverDruidNaturalRecoverySlot(6, true, 2, 2, 0, 4)).toBe(false);
    expect(canRecoverDruidNaturalRecoverySlot(6, true, 0, 6, 0, 1)).toBe(false);
    expect(canRecoverDruidNaturalRecoverySlot(6, true, 0, 1, 4, 4)).toBe(false);
    expect(canRecoverDruidNaturalRecoverySlot(5, true, 0, 1, 0, 4)).toBe(false);
  });
});


describe("Circle of the Land Nature's Sanctuary", () => {
  it("requires a level 14 Land Druid, a Wild Shape use, and an unused action to manifest", () => {
    expect(canManifestDruidNatureSanctuary(14, "circle-of-the-land", 1, false)).toBe(true);
    expect(canManifestDruidNatureSanctuary(13, "circle-of-the-land", 1, false)).toBe(false);
    expect(canManifestDruidNatureSanctuary(14, "circle-of-the-moon", 1, false)).toBe(false);
    expect(canManifestDruidNatureSanctuary(14, "circle-of-the-land", 0, false)).toBe(false);
    expect(canManifestDruidNatureSanctuary(14, "circle-of-the-land", 1, true)).toBe(false);
  });

  it("moves only while active and with an unused Bonus Action", () => {
    expect(canMoveDruidNatureSanctuary(true, false)).toBe(true);
    expect(canMoveDruidNatureSanctuary(false, false)).toBe(false);
    expect(canMoveDruidNatureSanctuary(true, true)).toBe(false);
  });

  it("expires after 60 seconds and ends when the Druid is incapacitated", () => {
    expect(advanceDruidNatureSanctuaryDuration(60, 10)).toBe(50);
    expect(advanceDruidNatureSanctuaryDuration(10, 60)).toBe(0);
    expect(endsDruidNatureSanctuaryOnCondition("incapacitated")).toBe(true);
    expect(endsDruidNatureSanctuaryOnCondition("paralyzed")).toBe(true);
    expect(endsDruidNatureSanctuaryOnCondition("stunned")).toBe(true);
    expect(endsDruidNatureSanctuaryOnCondition("poisoned")).toBe(false);
    expect(endsDruidNatureSanctuaryOnDeath(2)).toBe(false);
    expect(endsDruidNatureSanctuaryOnDeath(3)).toBe(true);
  });
});


describe("Circle of the Sea Wrath of the Sea", () => {
  it("uses at least one d6 based on the Wisdom modifier", () => {
    expect(druidWrathOfSeaDamageDice(3)).toBe("3d6");
    expect(druidWrathOfSeaDamageDice(0)).toBe("1d6");
    expect(druidWrathOfSeaDamageDice(-1)).toBe("1d6");
  });
  it("requires a Sea Druid, a Wild Shape use, an unused Bonus Action, and two uses for both emanations", () => {
    expect(canManifestDruidWrathOfSea(3, "circle-of-the-sea", 1, false, 1)).toBe(true);
    expect(canManifestDruidWrathOfSea(13, "circle-of-the-sea", 2, false, 2)).toBe(false);
    expect(canManifestDruidWrathOfSea(14, "circle-of-the-sea", 2, false, 2)).toBe(true);
    expect(canManifestDruidWrathOfSea(14, "circle-of-the-moon", 2, false, 2)).toBe(false);
    expect(canManifestDruidWrathOfSea(14, "circle-of-the-sea", 1, false, 2)).toBe(false);
    expect(canManifestDruidWrathOfSea(14, "circle-of-the-sea", 2, true, 2)).toBe(false);
  });
  it("requires an active emanation and an unused Bonus Action to use its effect", () => {
    expect(canUseDruidWrathOfSea(true, false)).toBe(true);
    expect(canUseDruidWrathOfSea(false, false)).toBe(false);
    expect(canUseDruidWrathOfSea(true, true)).toBe(false);
    expect(advanceDruidWrathOfSeaDuration(600, 60)).toBe(540);
    expect(advanceDruidWrathOfSeaDuration(10, 60)).toBe(0);
  });
});


describe("Circle of the Stars features", () => {
  it("requires a level 3 Stars Druid, a Wild Shape use, an unused Bonus Action, and no active Beast form", () => {
    expect(canManifestDruidStarryForm(3, "circle-of-the-stars", 1, false, false)).toBe(true);
    expect(canManifestDruidStarryForm(2, "circle-of-the-stars", 1, false, false)).toBe(false);
    expect(canManifestDruidStarryForm(3, "circle-of-the-moon", 1, false, false)).toBe(false);
    expect(canManifestDruidStarryForm(3, "circle-of-the-stars", 0, false, false)).toBe(false);
    expect(canManifestDruidStarryForm(3, "circle-of-the-stars", 1, true, false)).toBe(false);
    expect(canManifestDruidStarryForm(3, "circle-of-the-stars", 1, false, true)).toBe(false);
  });

  it("scales Archer and Chalice dice at level 10", () => {
    expect(druidStarryArcherDamageFormula(3, 3)).toBe("1d8+3");
    expect(druidStarryArcherDamageFormula(10, 3)).toBe("2d8+3");
    expect(druidStarryChaliceHealingFormula(3, 2)).toBe("1d8+2");
    expect(druidStarryChaliceHealingFormula(10, 2)).toBe("2d8+2");
  });

  it("applies the Dragon minimum to eligible checks and concentration saves only", () => {
    expect(starryDragonMinimumD20(7)).toBe(10);
    expect(starryDragonMinimumD20(15)).toBe(15);
    expect(isStarryDragonEligibleRoll("check", "ability-check.int")).toBe(true);
    expect(isStarryDragonEligibleRoll("skill", "skill.nature")).toBe(true);
    expect(isStarryDragonEligibleRoll("skill", "skill.perception")).toBe(true);
    expect(isStarryDragonEligibleRoll("skill", "skill.athletics")).toBe(false);
    expect(isStarryDragonEligibleRoll("save", "save.con")).toBe(false);
    expect(isStarryDragonEligibleRoll("save", "save.con", true)).toBe(true);
  });

  it("resolves Cosmic Omen parity and uses at least one charge", () => {
    expect(resolveDruidCosmicOmen(2)).toBe("weal");
    expect(resolveDruidCosmicOmen(3)).toBe("woe");
    expect(druidCosmicOmenMaximumUses(3)).toBe(3);
    expect(druidCosmicOmenMaximumUses(0)).toBe(1);
  });

  it("tracks the ten-minute Starry Form duration", () => {
    expect(advanceDruidStarryFormDuration(600, 60)).toBe(540);
    expect(advanceDruidStarryFormDuration(30, 60)).toBe(0);
  });
});


describe("Druid form ending conditions", () => {
  it("ends Wild Shape and other Druid forms when the Druid reaches 0 Hit Points", () => {
    expect(shouldEndDruidFormsOnZeroHitPoints(0)).toBe(true);
    expect(shouldEndDruidFormsOnZeroHitPoints(-1)).toBe(true);
    expect(shouldEndDruidFormsOnZeroHitPoints(1)).toBe(false);
  });
});


describe("Wild Shape duration during a Long Rest", () => {
  it("keeps a level 18–20 form active only for the time remaining after an eight-hour rest", () => {
    expect(wildShapeAfterLongRest("form-18", 9 * 3600)).toEqual({
      activeWildShapeFormId: "form-18",
      wildShapeRemainingSeconds: 3600,
    });
    expect(wildShapeAfterLongRest("form-20", 10 * 3600)).toEqual({
      activeWildShapeFormId: "form-20",
      wildShapeRemainingSeconds: 2 * 3600,
    });
  });

  it("ends a form whose duration expires during the rest", () => {
    expect(wildShapeAfterLongRest("form-16", 8 * 3600)).toEqual({
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
    });
    expect(wildShapeAfterLongRest("form-10", 5 * 3600)).toEqual({
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
    });
  });

  it("does not preserve an old form when its remaining duration is unknown", () => {
    expect(wildShapeAfterLongRest("legacy-form", undefined)).toEqual({
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
    });
  });
});


describe("Wild Shape ending conditions", () => {
  it.each(["incapacitated", "paralyzed", "petrified", "stunned", "unconscious"])("ends when the Druid is %s", (condition) => {
    expect(shouldEndWildShapeOnCondition([condition])).toBe(true);
  });

  it.each(["blinded", "charmed", "frightened", "grappled", "poisoned", "prone", "restrained"])("does not end for %s alone", (condition) => {
    expect(shouldEndWildShapeOnCondition([condition])).toBe(false);
  });
});
