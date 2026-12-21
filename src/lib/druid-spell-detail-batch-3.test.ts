import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("Druid PHB 2024 detailed spell descriptions — batch 3", () => {
  const spells = new Map(druidPack.spells.map((spell) => [spell.id, spell]));

  it("documents Goodberry's number, healing, nourishment, and expiration", () => {
    const spell = spells.get("goodberry");
    expect(spell?.description).toContain("Tíz mágikus bogyó");
    expect(spell?.description).toContain("bónuszakcióként");
    expect(spell?.description).toContain("1 életerőpontot");
    expect(spell?.description).toContain("24 órás időtartama");
  });

  it("documents Grasping Vine's attack, pull, grapple, release, and upcast", () => {
    const spell = spells.get("grasping-vine");
    expect(spell?.description).toContain("4d8 zúzó sebzést");
    expect(spell?.description).toContain("50 lábbal az inda felé húzza");
    expect(spell?.description).toContain("egyszerre legfeljebb egy lényt");
    expect(spell?.description).toContain("további egy lényt tarthat fogva");
  });

  it("documents Summon Fey's stat block, moods, Fey Step, and upcast", () => {
    const spell = spells.get("summon-fey");
    expect(spell?.description).toContain("Tündérszellem statisztikablokkját");
    expect(spell?.description).toContain("kis méretű tündérlény");
    expect(spell?.description).toContain("Dühöngő, Vidám vagy Csintalan");
    expect(spell?.description).toContain("2d6 + 3 + a varázslat szintje erősebzést");
    expect(spell?.description).toContain("Bölcsesség mentőt tesz");
    expect(spell?.description).toContain("varázslathely szintjét kell alkalmazni");
  });

  it("documents Conjure Woodland Beings' emanation, save, damage, and Disengage", () => {
    const spell = spells.get("conjure-woodland-beings");
    expect(spell?.description).toContain("10 láb sugarú kisugárzásban");
    expect(spell?.description).toContain("Ügyesség mentődobásra");
    expect(spell?.description).toContain("5d8 erősebzést");
    expect(spell?.description).toContain("Kivonulás akciót");
    expect(spell?.saveOrAttack).toEqual({ type: "save", ability: "dex" });
  });
});
