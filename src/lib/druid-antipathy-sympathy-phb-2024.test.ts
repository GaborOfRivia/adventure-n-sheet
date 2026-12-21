import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Antipathy/Sympathy", () => {
  it("documents both modes, their movement, ending save, and immunity", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "antipathy-sympathy");

    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Ellenszenv/Szimpátia");
    expect(spell?.englishName).toBe("Antipathy/Sympathy");
    expect(spell?.level).toBe(8);
    expect(spell?.school).toBe("Bűbáj");
    expect(spell?.castingTime).toBe("1 óra");
    expect(spell?.range).toBe("60 láb");
    expect(spell?.duration).toBe("10 nap");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "ecet és méz keveréke",
    });
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "wis" });
    expect(spell?.classes).toEqual(["bard", "druid", "wizard"]);
    expect(spell?.description).toContain("Hatalmas vagy kisebb lényt vagy tárgyat");
    expect(spell?.description).toContain("120 lábon belül");
    expect(spell?.description).toContain("Megrémült");
    expect(spell?.description).toContain("Bűvölt");
    expect(spell?.description).toContain("5 lábon belül nem távolodhat el tőle önként");
    expect(spell?.description).toContain("a célpont sebzést okoz");
    expect(spell?.description).toContain("a köre végén 120 lábnál távolabb");
    expect(spell?.description).toContain("1 percig immunis");
  });
});
