import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Tsunami", () => {
  it("uses the correct wall dimensions and documents its movement, damage, and swimming rules", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "tsunami");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Cunami");
    expect(spell?.englishName).toBe("Tsunami");
    expect(spell?.level).toBe(8);
    expect(spell?.castingTime).toBe("1 perc");
    expect(spell?.range).toBe("1 mérföld");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 6 kör");
    expect(spell?.concentration).toBe(true);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "str" });
    expect(spell?.damageFormula).toBe("6d10");
    expect(spell?.damageType).toBe("zúzó");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.classes).toEqual(["druid"]);
    expect(spell?.description).toContain("300 láb hosszú, 300 láb magas és 50 láb vastag");
    expect(spell?.description).toContain("6d10 zúzó sebzést");
    expect(spell?.description).toContain("50 lábbal távolodik tőled");
    expect(spell?.description).toContain("5d10 zúzó sebzést");
    expect(spell?.description).toContain("Nagy vagy kisebb");
    expect(spell?.description).toContain("50 lábbal csökken");
    expect(spell?.description).toContain("Erő (Atlétika)");
    expect(spell?.description).toContain("a földre zuhan");
    expect(spell?.rollOptions?.map((option) => option.formula)).toEqual([
      "6d10", "5d10", "4d10", "3d10", "2d10", "1d10",
    ]);
  });
});
