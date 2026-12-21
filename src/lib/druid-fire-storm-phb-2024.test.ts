import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Fire Storm", () => {
  it("documents the contiguous cubes, Dexterity save, damage, and ignition", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "fire-storm");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Tűzvihar");
    expect(spell?.englishName).toBe("Fire Storm");
    expect(spell?.level).toBe(7);
    expect(spell?.school).toBe("Evokáció");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.damageFormula).toBe("7d10");
    expect(spell?.damageType).toBe("tűz");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer"]);
    expect(spell?.description).toContain("legfeljebb tíz");
    expect(spell?.description).toContain("10 láb oldalhosszúságú Kockából");
    expect(spell?.description).toContain("legalább egy másik Kockával szomszédosnak");
    expect(spell?.description).toContain("7d10 tűzsebzést");
    expect(spell?.description).toContain("gyúlékony tárgyak lángra kapnak");
  });
});
