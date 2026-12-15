import { describe, expect, it } from "vitest";
import bardPhbContent from "@/data/rules/bard-phb-2024.json";
import { SPELLS } from "@/lib/rules";
import {
  bardAutomaticSpellIds,
  canChangeLoreMagicalDiscoveries,
  canReplaceBardSpellSelection,
  canCastCommandWithMantle,
  canChooseBardSpell,
  isBardSpell,
  manuallyPreparedBardSpells,
  preparedBardSpells,
  toggleBardSpell,
} from "@/lib/bard-spellbook";
import type { Character } from "@/lib/character";
import { contentPackSchema } from "@/types/rules";

describe("2024 PHB Bard spell catalogue", () => {
  const parsedSpellIds = (bardPhbContent.spells as Array<{ id: string }>).map((spell) => spell.id);
  it("validates the added Bard spell pack", () => {
    const parsed = contentPackSchema.parse(bardPhbContent);
    expect(parsed.spells).toHaveLength(80);
  });

  it("loads every added Bard cantrip and 1st-level spell into the shared catalogue", () => {
    const addedIds = [
      ...parsedSpellIds,
      "light", "mage-hand", "mending", "bane", "charm-person", "command", "cure-wounds",
      "detect-magic", "disguise-self", "faerie-fire", "healing-word", "speak-with-animals",
      "aid", "blindness-deafness", "calm-emotions", "enhance-ability", "hold-person",
      "invisibility", "lesser-restoration", "locate-object", "see-invisibility", "silence",
      "zone-of-truth", "bestow-curse", "clairvoyance", "dispel-magic", "feign-death",
      "glyph-of-warding", "hypnotic-pattern", "mass-healing-word", "nondetection",
      "sending", "speak-with-dead", "tongues",
      "charm-monster", "compulsion", "fount-of-moonlight", "freedom-of-movement",
      "greater-invisibility", "hallucinatory-terrain", "phantasmal-killer", "polymorph",
      "animate-objects", "awaken", "dream", "mislead", "rarys-telepathic-bond",
      "seeming", "synaptic-static", "teleportation-circle", "yolandes-regal-presence",
      "greater-restoration", "hold-monster",
    ];
    const bardSpells = new Set(SPELLS.filter(isBardSpell).map((spell) => spell.id));

    for (const id of addedIds) expect(bardSpells.has(id), id).toBe(true);
  });

  it("marks every added entry as a Bard spell and retains its English name", () => {
    const addedIds = new Set(parsedSpellIds);
    const added = SPELLS.filter((spell) => addedIds.has(spell.id));
    expect(added).toHaveLength(80);
    expect(added.every(isBardSpell)).toBe(true);
    expect(added.every((spell) => Boolean(spell.englishName))).toBe(true);
  });

  it("recognizes the complete PHB 2024 Bard 4th- and 5th-level spell lists", () => {
    const bardLevelFourAndFive = [
      "charm-monster", "compulsion", "confusion", "dimension-door", "fount-of-moonlight",
      "freedom-of-movement", "greater-invisibility", "hallucinatory-terrain", "locate-creature",
      "phantasmal-killer", "polymorph", "animate-objects", "awaken", "dominate-person",
      "dream", "geas", "greater-restoration", "hold-monster", "legend-lore",
      "mass-cure-wounds", "mislead", "modify-memory", "planar-binding", "raise-dead",
      "rarys-telepathic-bond", "scrying", "seeming", "synaptic-static",
      "teleportation-circle", "yolandes-regal-presence",
    ];
    const bardSpellIds = new Set(SPELLS.filter(isBardSpell).map((spell) => spell.id));
    for (const id of bardLevelFourAndFive) expect(bardSpellIds.has(id), id).toBe(true);
  });

  it("recognizes the complete PHB 2024 Bard 6th- through 9th-level spell lists", () => {
    const bardHighLevelSpellIds = [
      "eyebite", "find-the-path", "guards-and-wards", "heroes-feast", "mass-suggestion",
      "ottos-irresistible-dance", "programmed-illusion", "true-seeing",
      "etherealness", "forcecage", "mirage-arcane", "mordenkainens-magnificent-mansion",
      "mordenkainens-sword", "power-word-fortify", "prismatic-spray", "project-image",
      "regenerate", "resurrection", "symbol", "teleport",
      "antipathy-sympathy", "befuddlement", "dominate-monster", "glibness", "mind-blank",
      "power-word-stun", "foresight", "power-word-heal", "power-word-kill", "prismatic-wall",
      "true-polymorph",
    ];
    const bardSpellIds = new Set(SPELLS.filter(isBardSpell).map((spell) => spell.id));
    for (const id of bardHighLevelSpellIds) expect(bardSpellIds.has(id), id).toBe(true);
  });

  it("does not duplicate spell IDs in the combined catalogue", () => {
    const ids = SPELLS.map((spell) => spell.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});


describe("Bard · Teremtés szavai (Words of Creation)", () => {
  it("automatically prepares Power Word Heal and Power Word Kill only at Bard level 20", () => {
    expect(bardAutomaticSpellIds(19)).toEqual([]);
    expect(bardAutomaticSpellIds(20)).toEqual(["power-word-heal", "power-word-kill"]);
  });

  it("includes the automatic spells in the prepared list without counting them against the choice limit", () => {
    const character = {
      classId: "bard",
      level: 20,
      preparedSpellIds: ["power-word-fortify"],
    } as unknown as Character;
    expect(preparedBardSpells(character, SPELLS)).toEqual([
      "power-word-fortify", "power-word-heal", "power-word-kill",
    ]);
    expect(manuallyPreparedBardSpells(character, SPELLS)).toEqual(["power-word-fortify"]);
  });

  it("does not allow the automatically prepared spells to be removed manually", () => {
    const character = {
      classId: "bard",
      level: 20,
      preparedSpellIds: ["power-word-heal", "power-word-kill"],
    } as unknown as Character;
    const heal = SPELLS.find((spell) => spell.id === "power-word-heal");
    const kill = SPELLS.find((spell) => spell.id === "power-word-kill");
    expect(heal).toBeDefined();
    expect(kill).toBeDefined();
    expect(toggleBardSpell(character, heal!, SPELLS)).toBe(character);
    expect(toggleBardSpell(character, kill!, SPELLS)).toBe(character);
  });
});


describe("Bard · A Káprázat kollégiuma automatikusan előkészített varázslatai", () => {
  const glamourCharacter = (level: number): Character => ({
    classId: "bard",
    level,
    subclasses: { bard: "college-of-glamour" },
    preparedSpellIds: [],
  } as unknown as Character);

  it("automatically prepares Charm Person and Mirror Image from level 3", () => {
    const character = glamourCharacter(3);
    expect(bardAutomaticSpellIds(3, character.subclasses?.bard)).toEqual(["charm-person", "mirror-image"]);
    expect(preparedBardSpells(character, SPELLS)).toEqual(["charm-person", "mirror-image"]);
    const mirrorImage = SPELLS.find((spell) => spell.id === "mirror-image");
    expect(mirrorImage).toBeDefined();
    expect(canChooseBardSpell(mirrorImage!, 3, "college-of-glamour")).toBe(true);
    // Mirror Image is also on the general Bard spell list, so other Bard colleges may choose it normally.
    expect(canChooseBardSpell(mirrorImage!, 3, "college-of-lore")).toBe(true);
  });

  it("adds Command at level 6 without counting subclass spells against the manual preparation limit", () => {
    const character = glamourCharacter(6);
    expect(preparedBardSpells(character, SPELLS)).toEqual(["charm-person", "mirror-image", "command"]);
    expect(manuallyPreparedBardSpells(character, SPELLS)).toEqual([]);
  });

  it("does not grant Glamour spells to another Bard subclass or to a Bard without a subclass", () => {
    expect(bardAutomaticSpellIds(6, "college-of-lore")).toEqual([]);
    expect(bardAutomaticSpellIds(6)).toEqual([]);
  });

  it("prevents manually removing always-prepared Glamour spells", () => {
    const character = glamourCharacter(6);
    for (const id of ["charm-person", "mirror-image", "command"]) {
      const spell = SPELLS.find((entry) => entry.id === id);
      expect(spell, id).toBeDefined();
      expect(toggleBardSpell(character, spell!, SPELLS)).toBe(character);
    }
  });
});


describe("Bard · Fenség köpenye (Mantle of Majesty)", () => {
  it("allows bonus-action Command only while the Glamour Bard maintains the feature", () => {
    expect(canCastCommandWithMantle(6, "college-of-glamour", true)).toBe(true);
    expect(canCastCommandWithMantle(5, "college-of-glamour", true)).toBe(false);
    expect(canCastCommandWithMantle(6, "college-of-lore", true)).toBe(false);
    expect(canCastCommandWithMantle(6, "college-of-glamour", false)).toBe(false);
  });
});

describe("Bard · Tudás kollégiuma Mágikus felfedezések cseréje", () => {
  const loreCharacter = (
    level: number,
    selected: string[],
    lastChangedAtLevel?: number,
  ): Character => ({
    classId: "bard",
    level,
    classLevels: [{ classId: "bard", level }],
    subclasses: { bard: "college-of-lore" },
    bardLoreMagicalDiscoverySpellIds: selected,
    bardLoreMagicalDiscoveryLastChangedAtLevel: lastChangedAtLevel,
  } as unknown as Character);

  it("allows filling either missing discovery at level 6", () => {
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(6, []))).toBe(true);
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(6, ["bless"]))).toBe(true);
  });

  it("locks both choices until the Bard gains another level", () => {
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(6, ["bless", "guidance"], 6))).toBe(false);
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(7, ["bless", "guidance"], 6))).toBe(true);
  });

  it("allows only one replacement for each recorded Bard level", () => {
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(7, ["bless", "guidance"], 7))).toBe(false);
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(8, ["bless", "guidance"], 7))).toBe(true);
  });

  it("does not grant discovery changes to another subclass or below level 6", () => {
    const wrongSubclass = loreCharacter(8, ["bless", "guidance"], 7);
    wrongSubclass.subclasses = { bard: "college-of-valor" };
    expect(canChangeLoreMagicalDiscoveries(wrongSubclass)).toBe(false);
    expect(canChangeLoreMagicalDiscoveries(loreCharacter(5, [], 5))).toBe(false);
  });
});


describe("Bard · varázslatcsere szintlépéskor", () => {
  const spellCharacter = (level: number, prepared: string[], cantrips: string[], spellChangedAt?: number, cantripChangedAt?: number): Character => ({
    classId: "bard",
    level,
    preparedSpellIds: prepared,
    spellIds: cantrips,
    bardSpellReplacementLastChangedAtLevel: spellChangedAt,
    bardCantripReplacementLastChangedAtLevel: cantripChangedAt,
  } as unknown as Character);

  it("allows only one prepared-spell replacement at a Bard level", () => {
    const cureWounds = SPELLS.find((spell) => spell.id === "cure-wounds")!;
    const used = spellCharacter(3, ["cure-wounds"], [], 3);
    expect(canReplaceBardSpellSelection(used, false)).toBe(false);
    expect(toggleBardSpell(used, cureWounds, SPELLS)).toBe(used);

    const available = spellCharacter(4, ["cure-wounds"], [], 3);
    expect(canReplaceBardSpellSelection(available, false)).toBe(true);
    const changed = toggleBardSpell(available, cureWounds, SPELLS);
    expect(changed.preparedSpellIds).toEqual([]);
    expect(changed.bardSpellReplacementLastChangedAtLevel).toBe(4);
  });

  it("tracks cantrip replacement separately from prepared spells", () => {
    const light = SPELLS.find((spell) => spell.id === "light")!;
    const character = spellCharacter(5, [], ["light"], 5, 4);
    expect(canReplaceBardSpellSelection(character, true)).toBe(true);
    const changed = toggleBardSpell(character, light, SPELLS);
    expect(changed.spellIds).toEqual([]);
    expect(changed.bardCantripReplacementLastChangedAtLevel).toBe(5);
    expect(changed.bardSpellReplacementLastChangedAtLevel).toBe(5);
  });

  it("does not consume the replacement when adding a spell into an available slot", () => {
    const cureWounds = SPELLS.find((spell) => spell.id === "cure-wounds")!;
    const character = spellCharacter(3, [], [], 2);
    const changed = toggleBardSpell(character, cureWounds, SPELLS);
    expect(changed.preparedSpellIds).toContain("cure-wounds");
    expect(changed.bardSpellReplacementLastChangedAtLevel).toBe(2);
  });
});
