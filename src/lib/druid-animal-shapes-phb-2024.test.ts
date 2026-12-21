import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Animal Shapes", () => {
  it("documents eligible forms, retained statistics, and temporary HP correctly", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "animal-shapes");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Állatalakok");
    expect(spell?.englishName).toBe("Animal Shapes");
    expect(spell?.level).toBe(8);
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("30 láb");
    expect(spell?.duration).toBe("24 óra");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.classes).toEqual(["druid"]);
    expect(spell?.description).toContain("tetszőleges számú");
    expect(spell?.description).toContain("Nagy vagy kisebb");
    expect(spell?.description).toContain("legfeljebb 4-es Kihívási Értékű");
    expect(spell?.description).toContain("Mágia akcióval");
    expect(spell?.description).toContain("az új alak anatómiája korlátozza");
    expect(spell?.description).toContain("nem tud varázslatokat elmondani");
    expect(spell?.description).toContain("egyik felszerelési tárgyát sem tudja használni");
    expect(spell?.description).toContain("elsőként felvett alak Életerőpontjaival");
    expect(spell?.description).toContain("az esetleg megmaradt ideiglenes Életerőpontok eltűnnek");
    expect(spell?.description).toContain("Bónuszakcióval meg nem szünteti");
    expect(spell?.description).not.toContain("elfogy az ideiglenes Életerőpontja");
  });
});
