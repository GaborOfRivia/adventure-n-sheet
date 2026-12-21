import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida varázslatok részletes leírása, 4. csomag", () => {
  const spells = new Map(druidPack.spells.map((spell) => [spell.id, spell]));

  it("documents Barkskin's willing target, AC floor, and duration", () => {
    const spell = spells.get("barkskin");
    expect(spell?.description).toContain("készséges lényt");
    expect(spell?.description).toContain("AC) 17");
    expect(spell?.description).toContain("1 órán át");
    expect(spell?.concentration).toBe(false);
  });

  it("documents Darkvision's 150-foot range and 8-hour duration", () => {
    const spell = spells.get("darkvision");
    expect(spell?.description).toContain("150 láb hatótávolságú Sötétlátást");
    expect(spell?.description).toContain("szürkeárnyalatosan");
    expect(spell?.range).toBe("Érintés");
    expect(spell?.duration).toBe("8 óra");
  });

  it("documents Elemental Weapon's damage choice and both upcast improvements", () => {
    const spell = spells.get("elemental-weapon");
    expect(spell?.description).toContain("sav-, hideg-, tűz-, villám- vagy mennydörgéssebzést");
    expect(spell?.description).toContain("további 1d4 sebzést");
    expect(spell?.description).toContain("2d4-re");
    expect(spell?.description).toContain("3d4-re");
    expect(spell?.classes).toEqual(["druid", "paladin", "ranger"]);
    expect(spell?.concentration).toBe(true);
  });

  it("documents Water Breathing's ten willing targets, ritual casting, and duration", () => {
    const spell = spells.get("water-breathing");
    expect(spell?.description).toContain("Legfeljebb tíz");
    expect(spell?.description).toContain("a megszokott módon, levegőn is");
    expect(spell?.castingTime).toContain("rituálé");
    expect(spell?.duration).toBe("24 óra");
    expect(spell?.ritual).toBe(true);
  });

  it("documents Wind Wall's shape, damage, save, and projectile protection", () => {
    const spell = spells.get("wind-wall");
    expect(spell?.description).toContain("4d8 ütő sebzést");
    expect(spell?.description).toContain("siker esetén ennek felét");
    expect(spell?.description).toContain("automatikusan célt tévesztenek");
    expect(spell?.description).not.toContain("hátralökődik");
    expect(spell?.damageFormula).toBe("4d8");
    expect(spell?.saveSuccess).toBe("half");
  });

  it("documents Stoneskin's three damage resistances and consumed component", () => {
    const spell = spells.get("stoneskin");
    expect(spell?.description).toContain("ütő, szúró és vágó sebzéssel");
    expect(spell?.description).toContain("csak a felét szenvedi el");
    expect(spell?.description).toContain("elfogyaszt");
    expect(spell?.concentration).toBe(true);
  });
});
