import { druidLandCircleSpellIds } from "@/lib/druid-spellbook";
import { druidCantripRangeWithPotentSpellcasting } from "@/lib/druid-spellbook";
import { describe, expect, it } from "vitest";
import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";
import { SPELLS, spellDisplayName } from "./rules";

import {
  canCastDruidSpell,
  canReplaceDruidCantrip,
  druidAutomaticSpellIds,
  druidCantripLimit,
  druidClassLevel,
  druidPreparationLimit,
  isDruidSpell,
  preparedDruidSpells,
  selectedDruidCantrips,
  toggleDruidSpell,
} from "./druid-spellbook";

const spell = (id: string, level: number, classes?: string[]): SpellRule => ({
  id, name: id, source: "PHB2024", level, castingTime: "1 akció", range: "Érintés",
  components: { verbal: true, somatic: true, material: false, materialDescription: "" },
  description: "", ritual: false, concentration: false, features: [], classes,
});

const character = (level: number, extra: Partial<Character> = {}): Character => ({
  version: 1, name: "Druida", alignment: "neutral", notes: "", classId: "druid",
  level, experiencePoints: 0, advancementMode: "milestone",
  classLevels: [{ classId: "druid", level }], subclasses: {}, featIds: [], itemIds: [],
  spellIds: [], preparedSpellIds: [], conditions: [], speciesId: "human",
  backgroundId: "soldier", abilityMethod: "standard", boostMode: "two",
  backgroundBoosts: [], classSkills: [], abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, skills: {},
  acOverride: null, hp: { current: 8, max: 8, temp: 0 }, speed: 30, initiativeBonus: 0, attacks: [],
  ...extra,
});

describe("Druid spellbook rules", () => {
  it("uses the PHB prepared-spell progression, independent of Wisdom", () => {
    expect([1, 2, 5, 10, 20].map(druidPreparationLimit)).toEqual([4, 5, 9, 15, 22]);
  });

  it("uses the correct cantrip progression and grants Magician one extra", () => {
    expect([1, 4, 10].map((level) => druidCantripLimit(level))).toEqual([2, 3, 4]);
    expect(druidCantripLimit(1, "magician")).toBe(3);
  });

  it("resolves multiclass Druid level", () => {
    expect(druidClassLevel(character(8, { classId: "fighter", level: 8, classLevels: [
      { classId: "fighter", level: 6 }, { classId: "druid", level: 2 },
    ] }))).toBe(2);
  });

  it("recognizes PHB spells without class metadata and rejects explicit other-class lists", () => {
    expect(isDruidSpell(spell("cure-wounds", 1))).toBe(true);
    expect(isDruidSpell(spell("fireball", 3, ["wizard", "sorcerer"]))).toBe(false);
  });

  it("always prepares Speak with Animals without using the preparation limit", () => {
    const druid = character(1);
    const automatic = druidAutomaticSpellIds(1);
    expect(automatic).toContain("speak-with-animals");
    expect(canCastDruidSpell(druid, spell("speak-with-animals", 1), automatic)).toBe(true);
    expect(preparedDruidSpells(druid, [spell("speak-with-animals", 1)], automatic)).toEqual([]);
  });

  it("allows replacing one cantrip per Druid level, not repeatedly at the same level", () => {
    const spells = [spell("guidance", 0), spell("mending", 0), spell("resistance", 0)];
    const initial = character(2, { spellIds: ["guidance", "mending"] });
    expect(canReplaceDruidCantrip(initial)).toBe(true);
    const replaced = toggleDruidSpell(initial, spells[0], spells);
    expect(replaced.spellIds).toEqual(["mending"]);
    expect(canReplaceDruidCantrip(replaced)).toBe(false);
    expect(toggleDruidSpell(replaced, spells[2], spells).spellIds).toEqual(["mending", "resistance"]);
    expect(toggleDruidSpell(replaced, spells[1], spells)).toEqual(replaced);
  });

  it("enforces the prepared spell count and maximum spell level", () => {
    const spells = Array.from({ length: 5 }, (_, index) => spell("spell-" + index, 1, ["druid"]));
    const druid = character(1, { preparedSpellIds: ["spell-0", "spell-1", "spell-2", "spell-3"] });
    expect(toggleDruidSpell(druid, spells[4], spells)).toEqual(druid);
    expect(toggleDruidSpell(character(1), spell("too-high", 2, ["druid"]), [spell("too-high", 2, ["druid"])] )).toEqual(character(1));
  });


  it("loads the first verified Druid PHB spell-data batch with localized and original names", () => {
    const ids = ["druidcraft", "elementalism", "entangle", "fog-cloud", "goodberry", "ice-knife", "jump", "poison-spray", "produce-flame", "shillelagh", "thorn-whip", "thunderwave"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 0 && isDruidSpell(entry))).toHaveLength(13);
    expect(SPELLS.filter((entry) => entry.level === 1 && isDruidSpell(entry))).toHaveLength(18);
    expect(records.map((entry) => entry?.classIds?.includes("druid"))).toEqual(ids.map(() => true));
    expect(spellDisplayName(records.find((entry) => entry?.id === "entangle")!)).toBe("Indafonat (Entangle)");
    expect(spellDisplayName(records.find((entry) => entry?.id === "druidcraft")!)).toBe("Druida bűbáj (Druidcraft)");
    expect(spellDisplayName(records.find((entry) => entry?.id === "goodberry")!)).toBe("Finombogyó (Goodberry)");
    expect(SPELLS.find((entry) => entry.id === "cure-wounds")?.name).toBe("Sebek gyógyítása");
    const levelTwoIds = ["aid", "animal-messenger", "augury", "barkskin", "beast-sense", "continual-flame", "darkvision", "enhance-ability", "enlarge-reduce", "find-traps", "flame-blade", "flaming-sphere", "gust-of-wind", "heat-metal", "hold-person", "lesser-restoration", "locate-animals-or-plants", "locate-object", "moonbeam", "pass-without-trace", "protection-from-poison", "spike-growth", "summon-beast"];
    const levelTwoRecords = levelTwoIds.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(levelTwoRecords.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 2 && isDruidSpell(entry))).toHaveLength(23);
    expect(levelTwoRecords.map((entry) => entry?.classIds?.includes("druid") || isDruidSpell(entry!))).toEqual(levelTwoIds.map(() => true));
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "barkskin")!)).toBe("Kéregbőr (Barkskin)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "moonbeam")!)).toBe("Holdfénysugár (Moonbeam)");

  });

  it("loads all 17 third-level Druid PHB spells", () => {
    const ids = ["aura-of-vitality", "call-lightning", "conjure-animals", "daylight", "dispel-magic", "elemental-weapon", "feign-death", "meld-into-stone", "plant-growth", "protection-from-energy", "revivify", "sleet-storm", "speak-with-plants", "summon-fey", "water-breathing", "water-walk", "wind-wall"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 3 && isDruidSpell(entry))).toHaveLength(17);
    expect(records.map((entry) => entry?.classIds?.includes("druid") || isDruidSpell(entry!))).toEqual(ids.map(() => true));
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "call-lightning")!)).toBe("Villámhívás (Call Lightning)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "sleet-storm")!)).toBe("Jégesővihar (Sleet Storm)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "summon-fey")!)).toBe("Tündérlény megidézése (Summon Fey)");
  });

  it("loads all 21 fourth-level Druid PHB spells", () => {
    const ids = ["blight", "charm-monster", "confusion", "conjure-minor-elementals", "conjure-woodland-beings", "control-water", "divination", "dominate-beast", "fire-shield", "fount-of-moonlight", "freedom-of-movement", "giant-insect", "grasping-vine", "hallucinatory-terrain", "ice-storm", "locate-creature", "polymorph", "stone-shape", "stoneskin", "summon-elemental", "wall-of-fire"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 4 && isDruidSpell(entry))).toHaveLength(21);
    expect(records.map((entry) => entry?.classIds?.includes("druid") || isDruidSpell(entry!))).toEqual(ids.map(() => true));
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "conjure-woodland-beings")!)).toBe("Erdei lények megidézése (Conjure Woodland Beings)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "summon-elemental")!)).toBe("Elementál megidézése (Summon Elemental)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "conjure-minor-elementals")!)).toBe("Kisebb elementálok megidézése (Conjure Minor Elementals)");
  });

  it("loads all 15 fifth-level Druid PHB spells", () => {
    const ids = ["antilife-shell", "awaken", "commune-with-nature", "cone-of-cold", "conjure-elemental", "contagion", "geas", "greater-restoration", "insect-plague", "mass-cure-wounds", "planar-binding", "reincarnate", "scrying", "tree-stride", "wall-of-stone"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 5 && isDruidSpell(entry))).toHaveLength(15);
    expect(records.map((entry) => entry?.classIds?.includes("druid") || isDruidSpell(entry!))).toEqual(ids.map(() => true));
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "conjure-elemental")!)).toBe("Elementál megidézése (Conjure Elemental)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "cone-of-cold")!)).toBe("Fagykúp (Cone of Cold)");
  });

  it("loads all 10 sixth-level Druid PHB spells", () => {
    const ids = ["conjure-fey", "find-the-path", "flesh-to-stone", "heal", "heroes-feast", "move-earth", "sunbeam", "transport-via-plants", "wall-of-thorns", "wind-walk"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 6 && isDruidSpell(entry))).toHaveLength(10);
    expect(records.map((entry) => entry?.classIds?.includes("druid") || isDruidSpell(entry!))).toEqual(ids.map(() => true));
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "conjure-fey")!)).toBe("Tündérszellem megidézése (Conjure Fey)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "wind-walk")!)).toBe("Széljárás (Wind Walk)");
  });

  it("loads all four ninth-level Druid PHB spells", () => {
    const ids = ["foresight", "shapechange", "storm-of-vengeance", "true-resurrection"];
    const records = ids.map((id) => SPELLS.find((entry) => entry.id === id));
    expect(records.every(Boolean)).toBe(true);
    expect(SPELLS.filter((entry) => entry.level === 9 && isDruidSpell(entry))).toHaveLength(4);
    expect(records.map((entry) => isDruidSpell(entry!))).toEqual(ids.map(() => true));
    expect(records.map((entry) => entry?.englishName)).toEqual([
      "Foresight", "Shapechange", "Storm of Vengeance", "True Resurrection",
    ]);
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "foresight")!)).toBe("Előrelátás (Foresight)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "shapechange")!)).toBe("Alakváltás (Shapechange)");
    expect(spellDisplayName(SPELLS.find((entry) => entry.id === "storm-of-vengeance")!)).toBe("Bosszú vihara (Storm of Vengeance)");
  });

  it("tracks selected cantrips and only allows casting selected or always-prepared spells", () => {
    const spells = [spell("guidance", 0), spell("cure-wounds", 1)];
    const druid = character(1, { spellIds: ["guidance"], preparedSpellIds: ["cure-wounds"] });
    expect(selectedDruidCantrips(druid, spells)).toEqual(["guidance"]);
    expect(canCastDruidSpell(druid, spells[0])).toBe(true);
    expect(canCastDruidSpell(druid, spells[1])).toBe(true);
  });
});

  it("automatically prepares Circle of the Sea spells at subclass level milestones", () => {
    const expected = [
      "fog-cloud", "gust-of-wind", "ray-of-frost", "shatter", "thunderwave",
      "lightning-bolt", "water-breathing", "control-water", "ice-storm",
      "conjure-elemental", "hold-monster",
    ];
    expect(druidAutomaticSpellIds(2, "circle-of-the-sea")).toEqual(["speak-with-animals"]);
    expect(druidAutomaticSpellIds(3, "circle-of-the-sea").slice(1)).toEqual(expected.slice(0, 5));
    expect(druidAutomaticSpellIds(5, "circle-of-the-sea").slice(1)).toEqual(expected.slice(0, 7));
    expect(druidAutomaticSpellIds(7, "circle-of-the-sea").slice(1)).toEqual(expected.slice(0, 9));
    expect(druidAutomaticSpellIds(9, "circle-of-the-sea").slice(1)).toEqual(expected);
    const automatic = druidAutomaticSpellIds(9, "circle-of-the-sea");
    const preparedRecords = SPELLS.filter((entry) => automatic.includes(entry.id));
    expect(preparedRecords).toHaveLength(12);
    expect(preparedRecords.every((entry) => canCastDruidSpell(character(9), entry, automatic))).toBe(true);
    expect(isDruidSpell(SPELLS.find((entry) => entry.id === "ray-of-frost")!)).toBe(false);
    expect(preparedDruidSpells(character(9), preparedRecords, automatic)).toEqual([]);
  });

  it("has spell records for every Circle of the Land terrain and Circle of the Moon bonus spell", () => {
    const ids = [
      ...druidAutomaticSpellIds(9, "circle-of-the-land", "arid"),
      ...druidAutomaticSpellIds(9, "circle-of-the-land", "polar"),
      ...druidAutomaticSpellIds(9, "circle-of-the-land", "temperate"),
      ...druidAutomaticSpellIds(9, "circle-of-the-land", "tropical"),
      ...druidAutomaticSpellIds(9, "circle-of-the-moon"),
    ];
    expect(ids.every((id) => SPELLS.some((entry) => entry.id === id))).toBe(true);
  });

  it("automatically prepares Circle of the Moon spells at the PHB level milestones", () => {
    const moon = druidAutomaticSpellIds(9, "circle-of-the-moon");
    expect(druidAutomaticSpellIds(2, "circle-of-the-moon")).toEqual(["speak-with-animals"]);
    expect(druidAutomaticSpellIds(3, "circle-of-the-moon").slice(1)).toEqual(["cure-wounds", "moonbeam", "starry-wisp"]);
    expect(druidAutomaticSpellIds(5, "circle-of-the-moon").slice(1)).toEqual(["cure-wounds", "moonbeam", "starry-wisp", "conjure-animals"]);
    expect(druidAutomaticSpellIds(7, "circle-of-the-moon").slice(1)).toEqual(["cure-wounds", "moonbeam", "starry-wisp", "conjure-animals", "fount-of-moonlight"]);
    expect(moon.slice(1)).toEqual(["cure-wounds", "moonbeam", "starry-wisp", "conjure-animals", "fount-of-moonlight", "mass-cure-wounds"]);
    const moonSpells = moon.slice(1).map((id, index) => spell(id, [1, 2, 0, 3, 4, 5][index]));
    expect(moonSpells.every((entry) => canCastDruidSpell(character(9), entry, moon))).toBe(true);
    expect(preparedDruidSpells(character(9), moonSpells, moon)).toEqual([]);
  });

  it("automatically prepares only the selected Circle of the Land terrain up to Druid level", () => {
    const arid3 = druidAutomaticSpellIds(3, "circle-of-the-land", "arid");
    expect(arid3.slice(1)).toEqual(["blur", "burning-hands", "fire-bolt"]);
    expect(druidAutomaticSpellIds(5, "circle-of-the-land", "arid").slice(1)).toEqual(["blur", "burning-hands", "fire-bolt", "fireball"]);
    expect(druidAutomaticSpellIds(9, "circle-of-the-land", "polar").slice(1)).toEqual(["fog-cloud", "hold-person", "ray-of-frost", "sleet-storm", "ice-storm", "cone-of-cold"]);
    expect(druidAutomaticSpellIds(9, "circle-of-the-land", "temperate").slice(1)).toEqual(["misty-step", "shocking-grasp", "sleep", "lightning-bolt", "freedom-of-movement", "tree-stride"]);
    expect(druidAutomaticSpellIds(9, "circle-of-the-land", "tropical").slice(1)).toEqual(["acid-splash", "ray-of-sickness", "web", "stinking-cloud", "polymorph", "insect-plague"]);
    expect(druidAutomaticSpellIds(9, "circle-of-the-land")).toEqual(["speak-with-animals"]);
  });

  it("automatically prepares Guidance and Guiding Bolt for Circle of the Stars only", () => {
    const stars = druidAutomaticSpellIds(3, "circle-of-the-stars");
    expect(stars).toContain("guidance");
    expect(stars).toContain("guiding-bolt");
    expect(druidAutomaticSpellIds(2, "circle-of-the-stars")).toEqual(["speak-with-animals"]);
    const guidance = SPELLS.find((entry) => entry.id === "guidance")!;
    const guidingBolt = SPELLS.find((entry) => entry.id === "guiding-bolt")!;
    expect(canCastDruidSpell(character(3), guidance, stars)).toBe(true);
    expect(canCastDruidSpell(character(3), guidingBolt, stars)).toBe(true);
    expect(isDruidSpell(guidingBolt)).toBe(false);
    expect(preparedDruidSpells(character(3), [guidance, guidingBolt], stars)).toEqual([]);
  });



describe("Potent Spellcasting cantrip range", () => {
  it("adds 300 feet from Druid level 15 to cantrips with a range of at least 10 feet", () => {
    expect(druidCantripRangeWithPotentSpellcasting("30 láb", 15, "potent-spellcasting")).toBe("330 láb");
    expect(druidCantripRangeWithPotentSpellcasting("10 feet", 20, "potent-spellcasting")).toBe("310 feet");
  });

  it("does not change Touch, Self, short ranges, or other Elemental Fury choices", () => {
    expect(druidCantripRangeWithPotentSpellcasting("Érintés", 20, "potent-spellcasting")).toBe("Érintés");
    expect(druidCantripRangeWithPotentSpellcasting("9 láb", 20, "potent-spellcasting")).toBe("9 láb");
    expect(druidCantripRangeWithPotentSpellcasting("30 láb", 14, "potent-spellcasting")).toBe("30 láb");
    expect(druidCantripRangeWithPotentSpellcasting("30 láb", 20, "primal-strike")).toBe("30 láb");
  });
});


describe("Druid Land Circle spell selection", () => {
  it("returns only the selected land's Circle Spells unlocked at the Druid's level", () => {
    expect(druidLandCircleSpellIds(3, "arid")).toEqual(["blur", "burning-hands", "fire-bolt"]);
    expect(druidLandCircleSpellIds(5, "polar")).toContain("sleet-storm");
    expect(druidLandCircleSpellIds(5, "polar")).not.toContain("ice-storm");
    expect(druidLandCircleSpellIds(20, undefined)).toEqual([]);
  });
});
