import { describe, expect, it } from "vitest";
import { SRD_CONTENT } from "@/lib/rules";
import { isClericSpell } from "@/lib/cleric-spellbook";
import { validateContentPack } from "./rules";

describe("rules content schema", () => {
  it("keeps the Hungarian caster names tied to their class IDs", () => {
    for (const [id, name] of Object.entries({
      sorcerer: "Mágus", warlock: "Boszorkánymester", wizard: "Varázsló",
    })) {
      expect(SRD_CONTENT.classes.find(c => c.id === id)?.name).toBe(name);
    }
    const feat = SRD_CONTENT.feats.find(f => f.id === "magic-initiate-wizard");
    expect(feat?.name).toBe("Mágikus kezdő (Varázsló)");
    expect(feat?.features.find(f => f.id === "wizard-spells")?.name).toBe("Varázsló varázslatai");
  });

  it("validates the shipped SRD pack and its modeled entities", () => {
    const result = validateContentPack(SRD_CONTENT);

    expect(result.success).toBe(true);
    for(const id of ["alchemist","captain","craftsman"]){
      expect(SRD_CONTENT.classes.find(c=>c.id===id)?.source).toBe("Valda 2024");
    }
    expect(SRD_CONTENT.classes.find(c=>c.id==="paladin")?.source).toBe("2024 PHB");
    expect(SRD_CONTENT.classes.find(c=>c.id==="rogue")?.source).toBe("2024 PHB");
    expect(SRD_CONTENT.classes.find(c=>c.id==="ranger")?.source).toBe("2024 PHB");
    expect(SRD_CONTENT.classes.find(c=>c.id==="warlock")?.source).toBe("2024 PHB");
    expect(SRD_CONTENT.classes.find(c=>c.id==="wizard")?.source).toBe("2024 PHB");
    expect(SRD_CONTENT.classes.length).toBeGreaterThan(0);
    expect(SRD_CONTENT.spells.length).toBeGreaterThan(0);
    expect(
      [...SRD_CONTENT.classes, ...SRD_CONTENT.species, ...SRD_CONTENT.backgrounds].every(
        (entity) =>
          ((["alchemist","captain","craftsman"].includes(entity.id) && entity.source === "Valda 2024") || entity.source === "SRD5.2" || ((entity.id === "fighter" && entity.source === "PHB2024") || (["monk","paladin","ranger","rogue","warlock","wizard"].includes(entity.id) && entity.source === "2024 PHB"))) &&
          Array.isArray(entity.features),
      ),
    ).toBe(true);
  });

  it("defaults optional rule collections and keeps feature effects typed", () => {
    const result = validateContentPack({
      schemaVersion: 1,
      id: "srd-example",
      name: "SRD példa",
      source: "SRD5.2",
      classes: [
        {
          id: "fighter",
          name: "Harcos",
          source: "SRD5.2",
          hitDie: 10,
          features: [
            {
              id: "second-wind",
              name: "Második szél",
              level: 1,
              activation: "bonus",
              uses: { max: "@prof", recharge: "long" },
              effects: [
                { type: "modifier", target: "hp.current", value: "1d10+@level" },
                { type: "grantProficiency", target: "save.str" },
              ],
            },
          ],
        },
      ],
    });

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.classes[0]?.features[0]?.effects).toHaveLength(2);
    expect(result.data.spells).toEqual([]);
  });

  it("accepts spell descriptions and spell-reference metadata", () => {
    const result = validateContentPack({
      schemaVersion: 1,
      id: "spell-example",
      name: "Varázslat példa",
      source: "custom",
      spells: [
        {
          id: "example-spell",
          name: "Példavarázslat",
          source: "custom",
          description: "Rövid, magyar nyelvű játékmeneti összefoglaló.",
          duration: "1 perc",
          school: "Abjuráció",
          ritual: true,
          concentration: false,
          level: 1,
          castingTime: "1 akció",
          range: "Érintés",
          components: { verbal: true, somatic: true, material: false },
        },
      ],
    });

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.spells[0]?.description).toContain("magyar nyelvű");
    expect(result.data.spells[0]?.duration).toBe("1 perc");
    expect(result.data.spells[0]?.ritual).toBe(true);
  });

  it("includes the complete 2024 PHB Cleric spell list with descriptions and casting metadata", () => {
    const clericSpells = SRD_CONTENT.spells.filter((spell) => spell.source === "PHB2024" && isClericSpell(spell));
    const countsByLevel = Array.from({ length: 10 }, (_, level) =>
      clericSpells.filter((spell) => spell.level === level).length,
    );

    expect(countsByLevel).toEqual([9, 15, 17, 21, 10, 15, 11, 9, 5, 5]);
    expect(clericSpells).toHaveLength(117);
    expect(
      clericSpells.every(
        (spell) =>
          spell.description.trim().length > 0 &&
          Boolean(spell.school) &&
          Boolean(spell.castingTime) &&
          Boolean(spell.range) &&
          Boolean(spell.duration) &&
          spell.components !== undefined,
      ),
    ).toBe(true);
  });

  it("accepts full-restoration healing metadata for Power Word Heal", () => {
    const result = validateContentPack({
      schemaVersion: 1,
      id: "healing-example",
      name: "Gyógyító példa",
      source: "custom",
      spells: [{
        id: "power-word-heal",
        name: "Hatalomszó: gyógyítás",
        source: "custom",
        level: 9,
        castingTime: "1 akció",
        range: "Érintés",
        components: { verbal: true, somatic: false, material: false },
        healingMode: "full",
      }],
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.spells[0]?.healingMode).toBe("full");
  });

  it("reports invalid effect fields in Hungarian with a useful JSON path", () => {
    const result = validateContentPack({
      schemaVersion: 1,
      id: "broken",
      name: "Hibás",
      source: "custom",
      feats: [
        {
          id: "test",
          name: "Próba",
          source: "custom",
          features: [
            {
              id: "bad-feature",
              name: "Hibás képesség",
              level: 1,
              activation: "not-an-activation",
              effects: [{ type: "modifier", target: "ac", value: "1d6; alert(1)" }],
            },
          ],
        },
      ],
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors.some((error) => error.includes("feats.0.features.0.activation"))).toBe(
      true,
    );
    expect(result.errors.some((error) => error.includes("A képlet csak számokat"))).toBe(true);
  });

  it("rejects ability IDs outside the supported six abilities", () => {
    const result = validateContentPack({
      schemaVersion: 1,
      id: "bad-ability",
      name: "Hibás képesség",
      source: "custom",
      classes: [
        {
          id: "custom-class",
          name: "Egyedi",
          source: "custom",
          hitDie: 8,
          primaryAbilities: ["luck"],
        },
      ],
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors.some((error) => error.includes("primaryAbilities.0"))).toBe(true);
    expect(result.errors.every((error) => !/\b(invalid|expected|received)\b/i.test(error))).toBe(
      true,
    );
  });
});
