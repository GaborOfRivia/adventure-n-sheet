import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Conjure Animals", () => {
  it("matches the spectral pack, movement triggers, and damage scaling", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "conjure-animals");
    expect(spell?.level).toBe(3);
    expect(spell?.range).toBe("60 láb");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 10 perc");
    expect(spell?.concentration).toBe(true);
    expect(spell?.classes).toEqual(["druid", "ranger"]);
    expect(spell?.classIds).toEqual(["druid", "ranger"]);
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.damageFormula).toBe("3d10");
    expect(spell?.damageType).toBe("vágó");
    expect(spell?.upcast).toEqual({ formulaPerLevel: "1d10", startsAtLevel: 3 });
    expect(spell?.saveSuccess).toBe("none");
    expect(spell?.description).toContain("spektrális és testetlen állatfalkaként");
    expect(spell?.description).toContain("Amikor a falka egy általad látott lény 10 lábas körzetébe mozog");
    expect(spell?.description).toContain("Egy lény körönként csak egyszer");
  });
});
