import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Befuddlement", () => {
  it("documents the psychic damage, lasting restrictions, and ways to end the effect", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "befuddlement");

    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Elmekábítás");
    expect(spell?.englishName).toBe("Befuddlement");
    expect(spell?.level).toBe(8);
    expect(spell?.school).toBe("Bűbáj");
    expect(spell?.castingTime).toBe("1 akció");
    expect(spell?.range).toBe("150 láb");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy kulcskarika kulcsok nélkül",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "int" });
    expect(spell?.damageFormula).toBe("10d12");
    expect(spell?.damageType).toBe("pszichikus");
    expect(spell?.saveSuccess).toBe("half");
    expect(spell?.classes).toEqual(["bard", "druid", "warlock", "wizard"]);
    expect(spell?.description).toContain("nem tud varázslatot elmondani");
    expect(spell?.description).toContain("Mágia akciót");
    expect(spell?.description).toContain("minden 30 nap elteltével");
    expect(spell?.description).toContain("Nagyobb helyreállítás");
    expect(spell?.description).toContain("Gyógyítás");
    expect(spell?.description).toContain("Kívánság");
    expect(spell?.description).toContain("csak a sebzés felét");
  });
});
