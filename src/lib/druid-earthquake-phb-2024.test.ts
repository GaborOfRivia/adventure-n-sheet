import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Earthquake", () => {
  it("documents the tremor, fissures, structural damage, and collapse", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "earthquake");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Földrengés");
    expect(spell?.englishName).toBe("Earthquake");
    expect(spell?.level).toBe(8);
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("500 láb");
    expect(spell?.duration).toBe("Koncentráció, legfeljebb 1 perc");
    expect(spell?.concentration).toBe(true);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy repedt kődarab",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer"]);
    expect(spell?.description).toContain("100 láb sugarú kör");
    expect(spell?.description).toContain("1d6 hasadék");
    expect(spell?.description).toContain("1d10 × 10 láb mély");
    expect(spell?.description).toContain("50 zúzó sebzést");
    expect(spell?.description).toContain("12d6 zúzó sebzést");
    expect(spell?.description).toContain("DC 20 Erő (Atlétika)");
  });
});
