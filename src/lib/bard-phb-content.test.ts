import { describe, expect, it } from "vitest";
import bardPhbContent from "@/data/rules/bard-phb-2024.json";
import { SPELLS } from "@/lib/rules";
import { isBardSpell } from "@/lib/bard-spellbook";
import { contentPackSchema } from "@/types/rules";

describe("2024 PHB Bard spell catalogue", () => {
  const parsedSpellIds = (bardPhbContent.spells as Array<{ id: string }>).map((spell) => spell.id);
  it("validates the added Bard spell pack", () => {
    const parsed = contentPackSchema.parse(bardPhbContent);
    expect(parsed.spells).toHaveLength(42);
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
    ];
    const bardSpells = new Set(SPELLS.filter(isBardSpell).map((spell) => spell.id));

    for (const id of addedIds) expect(bardSpells.has(id), id).toBe(true);
  });

  it("marks every added entry as a Bard spell and retains its English name", () => {
    const addedIds = new Set(parsedSpellIds);
    const added = SPELLS.filter((spell) => addedIds.has(spell.id));
    expect(added).toHaveLength(42);
    expect(added.every(isBardSpell)).toBe(true);
    expect(added.every((spell) => Boolean(spell.englishName))).toBe(true);
  });

  it("does not duplicate spell IDs in the combined catalogue", () => {
    const ids = SPELLS.map((spell) => spell.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
