import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Insect Plague", () => {
  const spell = druidPack.spells.find((entry) => entry.id === "insect-plague");

  it("includes the complete area, trigger, save, damage, and upcast rules", () => {
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Rovarfelhő");
    expect(spell?.englishName).toBe("Insect Plague");
    expect(spell?.level).toBe(5);
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer"]);
    expect(spell?.range).toBe("300 láb");
    expect(spell?.duration).toContain("10 perc");
    expect(spell?.description).toContain("20 láb sugarú Gömböt");
    expect(spell?.description).toContain("Enyhén homályosított és nehéz terep");
    expect(spell?.description).toContain("4d10 szúró sebzést");
    expect(spell?.description).toContain("először belép egy körben");
    expect(spell?.description).toContain("körönként csak egyszer");
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spell?.damageFormula).toBe("4d10");
    expect(spell?.upcast).toEqual({ formulaPerLevel: "1d10", startsAtLevel: 5 });
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.concentration).toBe(true);
  });
});
