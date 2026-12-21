import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Plane Shift", () => {
  it("documents planar travel, the attuned fork, and circle destinations", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "plane-shift");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Síkeltolás");
    expect(spell?.englishName).toBe("Plane Shift");
    expect(spell?.level).toBe(7);
    expect(spell?.school).toBe("Idézés");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy legalább 250 arany értékű, elágazó fémrúd, amelyet egy létsíkhoz hangoltak",
    });
    expect(spell?.classes).toEqual(["cleric", "druid", "sorcerer", "warlock", "wizard"]);
    expect(spell?.description).toContain("legfeljebb nyolc készséges lény");
    expect(spell?.description).toContain("egy másik létsíkra");
    expect(spell?.description).toContain("szigil-sorozatát");
    expect(spell?.description).toContain("legközelebbi szabad helyeken");
  });
});
