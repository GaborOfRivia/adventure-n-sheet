import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – részletes druida varázslatok", () => {
  const description = (id: string) => druidPack.spells.find((entry) => entry.id === id)?.description ?? "";

  it("details Druidcraft's harmless nature effects", () => {
    expect(description("druidcraft")).toContain("következő 24 óra");
    expect(description("druidcraft")).toContain("nem okozhat közvetlen sebzést");
  });

  it("documents Goodberry's healing, nourishment, and expiration", () => {
    expect(description("goodberry")).toContain("Tíz mágikus bogyó");
    expect(description("goodberry")).toContain("1 életerőpontot");
    expect(description("goodberry")).toContain("24 órás időtartama");
  });

  it("explains Entangle's area, restrained condition, and escape", () => {
    expect(description("entangle")).toContain("20 láb oldalhosszúságú négyzetet");
    expect(description("entangle")).toContain("Megkötözött állapotba");
    expect(description("entangle")).toContain("Erő (Atlétika) próbát");
  });

  it("documents Gust of Wind's forced movement and movement cost", () => {
    expect(description("gust-of-wind")).toContain("15 lábbal");
    expect(description("gust-of-wind")).toContain("2 láb mozgásba");
  });

  it("details Moonbeam's trigger, save, and shapeshifter effect", () => {
    expect(description("moonbeam")).toContain("2d10 sugárzó sebzést");
    expect(description("moonbeam")).toContain("visszaváltozik eredeti alakjába");
  });

  it("explains Spike Growth's movement damage", () => {
    expect(description("spike-growth")).toContain("minden megtett 5 láb után 2d4");
    expect(description("spike-growth")).toContain("nehéz tereppé");
  });

  it("documents Sleet Storm's obscured area and prone save", () => {
    expect(description("sleet-storm")).toContain("erősen homályosított");
    expect(description("sleet-storm")).toContain("Elterült állapotba");
  });

  it("documents Conjure Elemental's class list and exact restraint trigger", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "conjure-elemental");
    expect(spell?.classes).toEqual(["druid", "wizard"]);
    expect(description("conjure-elemental")).toContain("egyetlen lényt sem tart Megkötözött állapotban");
    expect(description("conjure-elemental")).toContain("a szellem helyére");
    expect(description("conjure-elemental")).toContain("5 lábán belül kezdi a körét");
    expect(description("conjure-elemental")).toContain("további 4d8");
  });

  it("documents Wall of Stone panel geometry, escape, and durability", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "wall-of-stone");
    expect(spell?.classes).toEqual(["druid", "sorcerer", "wizard"]);
    expect(description("wall-of-stone")).toContain("tíz, egyenként 10×10 lábas");
    expect(description("wall-of-stone")).toContain("Ügyesség mentődobást tehet");
    expect(description("wall-of-stone")).toContain("Reakcióját felhasználva");
    expect(description("wall-of-stone")).toContain("AC-je 15");
    expect(description("wall-of-stone")).toContain("180");
    expect(description("wall-of-stone")).toContain("nem lehet eloszlatni");
  });

  it("documents Awaken's eligible classes and consumed 1,000 GP agate", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "awaken");
    expect(spell?.classes).toEqual(["bard", "druid"]);
    expect(spell?.components.materialDescription).toContain("1000 arany");
    expect(description("awaken")).toContain("legalább 1000 arany értékű achátba");
    expect(description("awaken")).toContain("30 napig Bűvölt állapotban");
  });


  it("documents Cone of Cold's PHB 2024 classes, cone, save, damage, and upcasting", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "cone-of-cold");
    expect(spell?.classes).toEqual(["druid", "sorcerer", "wizard"]);
    expect(spell?.range).toContain("60 láb hosszú kúp");
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "con" });
    expect(spell?.damageFormula).toBe("8d8");
    expect(description("cone-of-cold")).toContain("megfagyott szoborrá válik");
    expect(spell?.upcast?.formulaPerLevel).toBe("1d8");
    expect(spell?.upcast?.startsAtLevel).toBe(5);
  });


  it("documents Wall of Thorns damage triggers, movement cost, and upcasting", () => {
    const spell = druidPack.spells.find((entry) => entry.id === "wall-of-thorns");
    expect(spell?.classes).toEqual(["druid"]);
    expect(description("wall-of-thorns")).toContain("60 láb hosszú, 10 láb magas és 5 láb vastag");
    expect(description("wall-of-thorns")).toContain("7d8 szúró sebzést");
    expect(description("wall-of-thorns")).toContain("4 láb mozgásba kerül");
    expect(description("wall-of-thorns")).toContain("minden körben legfeljebb egyszer");
    expect(description("wall-of-thorns")).toContain("7d8 vágó sebzést");
    expect(spell?.upcast?.formulaPerLevel).toBe("1d8");
    expect(spell?.upcast?.startsAtLevel).toBe(6);
  });

  it("details Blight's save, plant interaction, and upcasting", () => {
    expect(description("blight")).toContain("8d8 nekrotikus sebzést");
    expect(description("blight")).toContain("Növény típusú lények");
    expect(description("blight")).toContain("4. szint feletti minden");
  });
});

import sharedSpellPack from "@/data/rules/srd-content.json";

describe("PHB 2024 – Locate Creature", () => {
  const spell = sharedSpellPack.spells.find((entry) => entry.id === "locate-creature");

  it("uses the PHB 2024 search limits and class list", () => {
    expect(spell?.description).toContain("1000 lábon belül");
    expect(spell?.description).toContain("30 lábon belül");
    expect(spell?.description).toContain("bármilyen vastagságú ólom");
    expect(spell?.description).toContain("más alakban van");
    expect(spell?.classes).toEqual(["bard", "cleric", "druid", "paladin", "ranger", "wizard"]);
  });
});
