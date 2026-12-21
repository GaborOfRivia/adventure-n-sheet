import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Sleet Storm", () => {
  it("details the storm area, visibility, terrain, and failed saving throw", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "sleet-storm");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 1 perc");
    expect(spell?.concentration).toBe(true);
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.description).toContain("20 láb sugarú, 40 láb magas hengerben");
    expect(spell?.description).toContain("erősen homályosított");
    expect(spell?.description).toContain("fedetlen lángok kialszanak");
    expect(spell?.description).toContain("nehéz tereppé válik");
    expect(spell?.description).toContain("Elterült állapotba kerül, és elveszíti az összpontosítását");
  });
});
