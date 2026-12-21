import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Water Breathing", () => {
  const spell = druidPack.spells.find((entry) => entry.id === "water-breathing");

  it("matches the PHB class list and casting details", () => {
    expect(spell?.classes).toEqual(["druid", "ranger", "sorcerer", "wizard"]);
    expect(spell?.classIds).toEqual(["druid", "ranger", "sorcerer", "wizard"]);
    expect(spell?.castingTime).toBe("1 akció vagy rituálé");
    expect(spell?.range).toBe("30 láb");
    expect(spell?.duration).toBe("24 óra");
    expect(spell?.description).toContain("Legfeljebb tíz");
    expect(spell?.description).toContain("megszokott módon, levegőn is");
  });
});
