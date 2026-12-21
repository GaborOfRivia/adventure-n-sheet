import { describe, expect, it } from "vitest";
import { SPELLS } from "@/lib/rules";

describe("PHB 2024 – Locate Creature", () => {
  const spell = SPELLS.find((entry) => entry.id === "locate-creature");

  it("uses the PHB 2024 targeting, limitations, and class list", () => {
    expect(spell?.source).toBe("PHB2024");
    expect([...((spell?.classes ?? []) as string[])].sort()).toEqual(["bard", "cleric", "druid", "paladin", "ranger", "wizard"]);
    expect([...((spell?.classIds ?? []) as string[])].sort()).toEqual(["bard", "cleric", "druid", "paladin", "ranger", "wizard"]);
    expect(spell?.range).toBe("Önmagad");
    expect(spell?.duration).toBe("Összpontosítás, legfeljebb 1 óra");
    expect(spell?.description).toContain("1000 lábnyira");
    expect(spell?.description).toContain("30 lábon belül");
    expect(spell?.description).toContain("bármilyen vastagságú ólom");
    expect(spell?.description).not.toContain("folyó víz");
  });
});
