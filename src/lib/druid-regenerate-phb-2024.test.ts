import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – Regenerate", () => {
  it("documents the initial healing, recurring healing, and regrowth", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "regenerate");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Regeneráció");
    expect(spell?.englishName).toBe("Regenerate");
    expect(spell?.level).toBe(7);
    expect(spell?.school).toBe("Transzmutáció");
    expect(spell?.castingTime).toBe("1 perc");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("1 óra");
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "egy imakerék",
    });
    expect(spell?.classes).toEqual(["bard", "cleric", "druid"]);
    expect(spell?.classIds).toEqual(["bard", "cleric", "druid"]);
    expect(spell?.description).toContain("4d8 + 15");
    expect(spell?.description).toContain("minden saját körének kezdetén");
    expect(spell?.description).toContain("2 perc");
  });
});
