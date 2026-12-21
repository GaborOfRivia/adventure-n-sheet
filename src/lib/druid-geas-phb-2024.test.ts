import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Geas", () => {
  it("documents the command, daily psychic punishment, ending conditions, and upcast duration", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "geas");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Parancs");
    expect(spell?.englishName).toBe("Geas");
    expect(spell?.level).toBe(5);
    expect(spell?.school).toBe("Bűbáj");
    expect(spell?.castingTime).toBe("1 perc");
    expect(spell?.range).toBe("60 láb");
    expect(spell?.duration).toBe("30 nap");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: false,
      material: false,
      materialDescription: "",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(spell?.damageFormula).toBe("5d10");
    expect(spell?.damageType).toBe("pszichikus");
    expect(spell?.classes).toEqual(["bard", "cleric", "druid", "paladin", "wizard"]);
    expect(spell?.description).toContain("nem érti a parancsodat");
    expect(spell?.description).toContain("legfeljebb naponta egyszer");
    expect(spell?.description).toContain("biztos halálhoz");
    expect(spell?.description).toContain("365 nap");
    expect(spell?.description).toContain("9. szintű varázslathely");
  });
});
