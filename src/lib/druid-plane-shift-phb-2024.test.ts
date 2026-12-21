import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Plane Shift", () => {
  it("documents planar travel for up to nine willing linked creatures", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "plane-shift");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Síkutazás");
    expect(spell?.englishName).toBe("Plane Shift");
    expect(spell?.level).toBe(7);
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy elágazó, legalább 250 arany értékű fémpálca, amelyet egy létsíkhoz hangoltak",
    });
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer", "warlock", "wizard"]);
    expect(spell?.classIds).toEqual(["cleric", "druid", "sorcerer", "warlock", "wizard"]);
    expect(spell?.description).toContain("legfeljebb nyolc készséges lény");
    expect(spell?.description).toContain("szimbólumsorozatát");
    expect(spell?.description).toContain("legközelebbi szabad helyeken");
  });
});
