import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Mass Cure Wounds", () => {
  it("documents the six-target healing sphere and upcast scaling", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "mass-cure-wounds");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Tömeges sebgyógyítás");
    expect(spell?.englishName).toBe("Mass Cure Wounds");
    expect(spell?.level).toBe(5);
    expect(spell?.school).toBe("Abjuráció");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("60 láb (30 láb sugarú gömb)");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.classes).toEqual(["bard", "cleric", "druid"]);
    expect(spell?.description).toContain("legfeljebb hat lényt");
    expect(spell?.description).toContain("30 láb sugarú gömbben");
    expect(spell?.description).toContain("5d8");
    expect(spell?.description).toContain("varázslási képességed módosítójának");
    expect(spell?.description).toContain("1d8-cal nő minden 5. szint feletti");
  });
});
