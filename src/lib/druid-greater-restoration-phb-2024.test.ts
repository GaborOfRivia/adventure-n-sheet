import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Greater Restoration", () => {
  it("lists every effect it can remove and its consumed material component", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "greater-restoration");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Nagyobb helyreállítás");
    expect(spell?.englishName).toBe("Greater Restoration");
    expect(spell?.level).toBe(5);
    expect(spell?.school).toBe("Abjuráció");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "Legalább 100 arany értékű gyémántpor, amelyet a varázslat felhasznál.",
    });
    expect(spell?.classes).toEqual(["bard", "cleric", "druid", "paladin", "ranger", "artificer"]);
    expect(spell?.description).toContain("egy Kimerültség-szint");
    expect(spell?.description).toContain("Megbűvölt vagy Megkövült");
    expect(spell?.description).toContain("elátkozott mágikus tárggyal fennálló Ráhangolódást");
    expect(spell?.description).toContain("Tulajdonságának bármilyen csökkenése");
    expect(spell?.description).toContain("Életerőpont-maximumának bármilyen csökkenése");
  });
});
