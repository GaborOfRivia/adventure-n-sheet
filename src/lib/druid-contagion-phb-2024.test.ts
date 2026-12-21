import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Contagion", () => {
  it("documents the initial Constitution save, damage, poisoned condition, and three-save ending", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "contagion");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Fertőzés");
    expect(spell?.englishName).toBe("Contagion");
    expect(spell?.level).toBe(5);
    expect(spell?.school).toBe("Nekromancia");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("7 nap");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spell?.damageFormula).toBe("11d8");
    expect(spell?.damageType).toBe("nekrotikus");
    expect(spell?.classes).toEqual(["cleric", "druid"]);
    expect(spell?.description).toContain("11d8 nekrotikus sebzést");
    expect(spell?.description).toContain("Mérgezett állapotot");
    expect(spell?.description).toContain("hátrányt kap");
    expect(spell?.description).toContain("három sikert vagy három kudarcot");
    expect(spell?.description).toContain("még 7 napig hat rá");
    expect(spell?.description).toContain("a Mérgezett állapot nem szűnik meg");
  });
});
