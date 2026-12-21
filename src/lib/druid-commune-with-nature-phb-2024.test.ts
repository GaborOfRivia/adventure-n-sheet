import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Commune with Nature", () => {
  it("documents the outdoor and underground ranges and all five information choices", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "commune-with-nature");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Kommuna a természettel");
    expect(spell?.englishName).toBe("Commune with Nature");
    expect(spell?.level).toBe(5);
    expect(spell?.school).toBe("Jóslás");
    expect(spell?.castingTime).toBe("1 perc vagy rituálé");
    expect(spell?.range).toBe("Önmagad");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.ritual).toBe(true);
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.classes).toEqual(["druid", "ranger"]);
    expect(spell?.description).toContain("5 mérföldes");
    expect(spell?.description).toContain("300 lábra");
    expect(spell?.description).toContain("nem működik");
    expect(spell?.description).toContain("Válassz az alábbiak közül három tényt");
    expect(spell?.description).toContain("portálok elhelyezkedése");
    expect(spell?.description).toContain("10-es Kihívási Értékű");
    expect(spell?.description).toContain("Vízfelületek elhelyezkedése");
  });
});
