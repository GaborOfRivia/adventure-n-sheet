import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Symbol", () => {
  it("documents glyph placement, trigger, radius, and all six effects", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "symbol");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Szimbólum");
    expect(spell?.englishName).toBe("Symbol");
    expect(spell?.level).toBe(7);
    expect(spell?.castingTime).toBe("1 perc");
    expect(spell?.range).toBe("Érintés (60 láb)");
    expect(spell?.duration).toBe("Eloszlatásig vagy aktiválásig");
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "legalább 1000 arany értékű, elporított gyémánt, amelyet a varázslat felemészt",
    });
    expect(spell?.classes).toEqual(["bard", "cleric", "druid", "wizard"]);
    expect(spell?.description).toContain("10 láb átmérőjű");
    expect(spell?.description).toContain("Bölcsesség (Észlelés)");
    expect(spell?.description).toContain("60 láb sugarú gömbben");
    expect(spell?.description).toContain("10d10 nekrotikus");
    expect(spell?.description).toContain("hátrányt kap");
    expect(spell?.description).toContain("Rémült");
    expect(spell?.description).toContain("Cselekvőképtelen");
    expect(spell?.description).toContain("Eszméletlen");
    expect(spell?.description).toContain("Kábult");
  });
});
