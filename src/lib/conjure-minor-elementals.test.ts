import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Conjure Minor Elementals", () => {
  it("applies extra damage to every attack hitting a creature in the emanation", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "conjure-minor-elementals");
    expect(spell?.level).toBe(4);
    expect(spell?.range).toContain("15 láb sugarú kisugárzás");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 10 perc");
    expect(spell?.concentration).toBe(true);
    expect(spell?.classes).toEqual(["druid", "wizard"]);
    expect(spell?.upcast).toEqual({ formulaPerLevel: "2d8", startsAtLevel: 4 });
    expect(spell?.description).toContain("minden támadásod");
    expect(spell?.description).toContain("az adott támadáskor");
    expect(spell?.description).not.toContain("általad választott lények");
  });
});
