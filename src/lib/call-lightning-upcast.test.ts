import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Call Lightning", () => {
  it("only increases damage with slots above level 5", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "call-lightning");
    expect(spell?.upcast).toEqual({ formulaPerLevel: "1d10", startsAtLevel: 5 });
    expect(spell?.rollOptions).toEqual([
      {
        id: "lightning-damage",
        label: "Villámhívás sebzése",
        formula: "3d10",
        damageType: "villám",
        upcast: { formulaPerLevel: "1d10", startsAtLevel: 5 },
      },
      {
        id: "storm-lightning-damage",
        label: "Villámhívás sebzése (kinti viharban)",
        formula: "4d10",
        damageType: "villám",
        upcast: { formulaPerLevel: "1d10", startsAtLevel: 5 },
      },
    ]);
    expect(spell?.description).toContain("6. vagy magasabb szintű varázslathely");
    expect(spell?.description).toContain("minden 5. szint feletti szint után");
  });
});
