import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Sunburst", () => {
  it("documents the radiant burst, blindness recovery, and magical darkness dispel", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "sunburst");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Naprobbanás");
    expect(spell?.englishName).toBe("Sunburst");
    expect(spell?.level).toBe(8);
    expect(spell?.school).toBe("Evokáció");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy napkődarab",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spell?.damageFormula).toBe("12d6");
    expect(spell?.damageType).toBe("sugárzó");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer", "wizard"]);
    expect(spell?.description).toContain("60 láb sugarú gömb");
    expect(spell?.description).toContain("12d6 sugárzó sebzést");
    expect(spell?.description).toContain("Megvakult");
    expect(spell?.description).toContain("minden saját körének végén");
    expect(spell?.description).toContain("Sötétség");
  });
});
