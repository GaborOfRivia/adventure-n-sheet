import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Shapechange", () => {
  it("documents eligible forms, retained statistics, temporary HP, and equipment", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "shapechange");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Alakváltás");
    expect(spell?.englishName).toBe("Shapechange");
    expect(spell?.level).toBe(9);
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("Önmagad");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 1 óra");
    expect(spell?.concentration).toBe(true);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "legalább 1500 arany értékű jáde fejdísz",
    });
    expect(spell?.classes).toEqual(["druid", "wizard"]);
    expect(spell?.description).toContain("Mágia akcióval");
    expect(spell?.description).toContain("Kihívási Értéke nem haladja meg a szintedet");
    expect(spell?.description).toContain("nem lehet Konstrukció vagy Élőholt");
    expect(spell?.description).toContain("ideiglenes Életerőpontot kapsz");
    expect(spell?.description).toContain("az esetleg megmaradt ideiglenes Életerőpontok eltűnnek");
    expect(spell?.description).toContain("Életerőpontjaidat, Életerőkockáidat");
    expect(spell?.description).toContain("Varázslás tulajdonsággal");
    expect(spell?.description).toContain("felszerelésed a földre hullik");
    expect(spell?.description).not.toContain("a varázslat véget ér, ha ezek elfogynak");
  });
});
