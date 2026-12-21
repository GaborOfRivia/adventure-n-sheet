import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Control Weather", () => {
  it("documents the five-mile weather control and all weather stages", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "control-weather");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Időjárás irányítása");
    expect(spell?.englishName).toBe("Control Weather");
    expect(spell?.level).toBe(8);
    expect(spell?.castingTime).toBe("10 perc");
    expect(spell?.range).toBe("Önmaga (5 mérföld)");
    expect(spell?.duration).toBe("Koncentráció, legfeljebb 8 óra");
    expect(spell?.concentration).toBe(true);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "égő tömjén",
    });
    expect(spell?.classes).toEqual(["cleric", "druid", "wizard"]);
    expect(spell?.description).toContain("1d4 × 10 perc");
    expect(spell?.description).toContain("talajködös");
    expect(spell?.description).toContain("hóvihar");
    expect(spell?.description).toContain("hőhullám");
    expect(spell?.description).toContain("szélcsend");
    expect(spell?.description).toContain("szél irányát");
    expect(spell?.description).toContain("beltérbe mész");
  });
});
