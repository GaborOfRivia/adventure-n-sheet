import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Fire Storm", () => {
  const spell = druidPack.spells.find((entry) => entry.id === "fire-storm");

  it("contains the complete Druid spell entry and fire damage save rules", () => {
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Tűzvihar");
    expect(spell?.englishName).toBe("Fire Storm");
    expect(spell?.level).toBe(7);
    expect(spell?.school).toBe("Evokáció");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.classes).toEqual(["druid"]);
    expect(spell?.classIds).toEqual(["druid"]);
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.damageFormula).toBe("7d10");
    expect(spell?.damageType).toBe("tűz");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.description).toContain("legfeljebb tíz");
    expect(spell?.description).toContain("10 láb oldalhosszúságú kockából");
    expect(spell?.description).toContain("közvetlenül érintkeznie");
    expect(spell?.description).toContain("nem viselt és nem hordozott gyúlékony tárgyak");
  });
});
