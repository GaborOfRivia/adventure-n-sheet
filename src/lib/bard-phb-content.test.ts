import { describe, expect, it } from "vitest";
import bardPhbContent from "@/data/rules/bard-phb-2024.json";
import { SPELLS } from "@/lib/rules";
import { contentPackSchema } from "@/types/rules";

describe("2024 PHB Bard spell catalogue", () => {
  const parsedSpellIds = (bardPhbContent.spells as Array<{ id: string }>).map((spell) => spell.id);
  it("validates the added Bard spell pack", () => {
    const parsed = contentPackSchema.parse(bardPhbContent);
    expect(parsed.spells).toHaveLength(21);
  });

  it("loads every added Bard cantrip and 1st-level spell into the shared catalogue", () => {
    const addedIds = [
      "blade-ward", "dancing-lights", "friends", "light", "mage-hand", "mending", "message", "minor-illusion",
      "prestidigitation", "starry-wisp", "thunderclap", "true-strike", "vicious-mockery",
      "bane", "charm-person", "command", "cure-wounds", "detect-magic", "disguise-self",
      "faerie-fire", "healing-word", "light", "mage-hand", "mending", "speak-with-animals",
      "animal-friendship", "color-spray", "comprehend-languages",
      "dissonant-whispers", "feather-fall", "heroism", "identify",
      "illusory-script", "longstrider", "silent-image", "sleep",
    ];
    const bardSpells = new Set(SPELLS.filter((spell) => spell.classIds?.includes("bard")).map((spell) => spell.id));

    for (const id of addedIds) expect(bardSpells.has(id), id).toBe(true);
  });

  it("marks every added entry as a Bard spell and retains its English name", () => {
    const addedIds = new Set(parsedSpellIds);
    const added = SPELLS.filter((spell) => addedIds.has(spell.id));
    expect(added).toHaveLength(21);
    expect(added.every((spell) => spell.classIds?.includes("bard"))).toBe(true);
    expect(added.every((spell) => Boolean(spell.englishName))).toBe(true);
  });

  it("does not duplicate spell IDs in the combined catalogue", () => {
    const ids = SPELLS.map((spell) => spell.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
