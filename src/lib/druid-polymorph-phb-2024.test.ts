import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Polymorph", () => {
  const spell = druidPack.spells.find((entry) => entry.id === "polymorph");

  it("records the correct range and complete transformation limits", () => {
    expect(spell).toBeDefined();
    expect(spell?.range).toBe("60 láb");
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(spell?.duration).toContain("1 óra");
    expect(spell?.classes).toEqual(["bard", "druid", "sorcerer", "wizard"]);
    expect(spell?.description).toContain("Kihívási Értéke nem haladhatja meg");
    expect(spell?.description).toContain("megtartja beállítottságát, személyiségét, lénytípusát");
    expect(spell?.description).toContain("ideiglenes Életerőpontot kap");
    expect(spell?.description).toContain("nem tud beszélni");
    expect(spell?.description).toContain("nem használhatja");
    expect(spell?.concentration).toBe(true);
  });
});
