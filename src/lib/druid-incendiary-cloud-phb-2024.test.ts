import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Incendiary Cloud", () => {
  it("documents the obscuring fire cloud, recurring save trigger, and movement", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "incendiary-cloud");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Gyújtófelhő");
    expect(spell?.englishName).toBe("Incendiary Cloud");
    expect(spell?.level).toBe(8);
    expect(spell?.school).toBe("Idézés");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 1 perc");
    expect(spell?.concentration).toBe(true);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: false,
      materialDescription: "",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
    expect(spell?.damageFormula).toBe("10d8");
    expect(spell?.damageType).toBe("tűz");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.classes).toEqual(["druid", "sorcerer", "wizard"]);
    expect(spell?.description).toContain("20 láb sugarú gömb");
    expect(spell?.description).toContain("erősen homályosított");
    expect(spell?.description).toContain("erős szél");
    expect(spell?.description).toContain("10d8 tűzsebzést");
    expect(spell?.description).toContain("körönként csak egyszer");
    expect(spell?.description).toContain("10 lábat mozog");
  });
});
