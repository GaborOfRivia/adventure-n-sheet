import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – True Resurrection", () => {
  it("documents the time limit, restored condition, and replacement body", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "true-resurrection");
    expect(spell).toBeDefined();
    expect(spell?.name).toBe("Valódi feltámasztás");
    expect(spell?.englishName).toBe("True Resurrection");
    expect(spell?.level).toBe(9);
    expect(spell?.school).toBe("Nekromancia");
    expect(spell?.castingTime).toBe("1 óra");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("Azonnali");
    expect(spell?.concentration).toBe(false);
    expect(spell?.components).toEqual({
      verbal: true,
      somatic: true,
      material: true,
      materialDescription: "legalább 25 000 arany értékű gyémántok, amelyeket a varázslat felemészt",
    });
    expect(spell?.classes).toEqual(["cleric", "druid"]);
    expect(spell?.description).toContain("legfeljebb 200 éve halott");
    expect(spell?.description).toContain("nem öregkor következtében");
    expect(spell?.description).toContain("teljes Életerőponttal");
    expect(spell?.description).toContain("minden mérget");
    expect(spell?.description).toContain("minden mágikus fertőzést");
    expect(spell?.description).toContain("nem Élőholt formájában");
    expect(spell?.description).toContain("új testet biztosít");
    expect(spell?.description).toContain("legfeljebb 10 lábra");
  });
});
