import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Blight", () => {
  it("makes Plant creatures automatically fail and does not exclude Undead or Constructs", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "blight");
    expect(spell?.level).toBe(4);
    expect(spell?.range).toBe("30 láb");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spell?.damageFormula).toBe("8d8");
    expect(spell?.damageType).toBe("nekrotikus");
    expect(spell?.upcast).toEqual({ formulaPerLevel: "1d8", startsAtLevel: 4 });
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.description).toContain("Növény típusú lények automatikusan elbukják");
    expect(spell?.description).not.toContain("hátránnyal");
    expect(spell?.description).not.toContain("nem hat az élőhalottakra");
  });
});
