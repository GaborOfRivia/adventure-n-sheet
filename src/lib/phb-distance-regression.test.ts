import { describe, expect, it } from "vitest";
import bard from "@/data/rules/bard-phb-2024.json";
import druid from "@/data/rules/druid-phb-2024.json";
import base from "@/data/rules/srd-content.json";

describe("2024 PHB distance OCR regressions", () => {
  const cases = [
    [bard.spells, "enthrall", "60 láb"],
    [bard.spells, "heat-metal", "60 láb"],
    [bard.spells, "knock", "60 láb"],
    [bard.spells, "magic-mouth", "30 láb"],
    [bard.spells, "programmed-illusion", "120 feet"],
    [bard.spells, "mordenkainens-magnificent-mansion", "300 feet"],
    [bard.spells, "dominate-monster", "60 feet"],
    [druid.spells, "flaming-sphere", "60 láb"],
    [druid.spells, "conjure-animals", "60 láb"],
    [druid.spells, "dominate-beast", "60 láb"],
    [druid.spells, "giant-insect", "60 láb"],
    [druid.spells, "grasping-vine", "60 láb"],
    [druid.spells, "summon-elemental", "90 láb"],
    [druid.spells, "conjure-elemental", "60 láb"],
    [druid.spells, "flesh-to-stone", "60 láb"],
    [druid.spells, "sleep", "60 láb"],
    [druid.spells, "starry-wisp", "60 láb"],
    [base.spells, "create-or-destroy-water", "30 láb"],
    [base.spells, "detect-evil-and-good", "Önmagad"],
    [base.spells, "detect-magic", "Önmagad (30 láb)"],
    [base.spells, "mass-healing-word", "60 láb"],
    [base.spells, "mass-cure-wounds", "60 láb (30 láb sugarú gömb)"],
    [base.spells, "forbiddance", "Érintés"],
    [base.spells, "sunbeam", "Önmagad (60 láb hosszú, 5 láb széles vonal)"],
    [base.spells, "mass-heal", "60 láb"],
  ] as const;

  for (const [spells, id, range] of cases) {
    it(`keeps the verified range for ${id}`, () => {
      const spell = spells.find((entry) => entry.id === id);
      expect(spell?.range).toBe(range);
      expect(spell?.description).toBeDefined();
      expect(spell?.description).not.toMatch(/\b50\s*(?:láb|feet|ft\b)/i);
    });
  }

  it("preserves actual 50-foot distances in the PHB", () => {
    expect(bard.spells.find(({ id }) => id === "guards-and-wards")?.description).toContain("50×50 lábas");
    expect(druid.spells.find(({ id }) => id === "wind-wall")?.description).toContain("50 láb hosszú");
    expect(druid.spells.find(({ id }) => id === "reverse-gravity")?.description).toContain("50 láb sugarú");
    const tsunami = druid.spells.find(({ id }) => id === "tsunami")?.description;
    expect(tsunami).toContain("50 láb vastag");
    expect(tsunami?.match(/50 lábbal/g)).toHaveLength(2);
  });

  it("corrects the historical class-feature distance copies", () => {
    const features = base.subclasses.flatMap((subclass) => subclass.features);
    for (const id of ["berserker-intimidating-presence", "zealot-rage-of-the-gods", "inspiring-movement", "invoke-duplicity", "starry-form", "cosmic-omen", "combat-superiority", "psionic-power"]) {
      const feature = features.find((feature) => feature.id === id);
      expect(feature?.description).toContain("30 láb");
      expect(feature?.description).not.toMatch(/\b50\s*láb/i);
    }
  });
});
