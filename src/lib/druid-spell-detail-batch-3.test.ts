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

  it("documents Summon Fey's attack, fear, teleport, and upcast", () => {
    const spell = spells.get("summon-fey");
    expect(spell?.description).toContain("3d12");
    expect(spell?.description).toContain("Megrémült állapotba");
    expect(spell?.description).toContain("30 lábra lévő");
    expect(spell?.description).toContain("további 2d12-vel");
  });

  it("documents Conjure Woodland Beings' emanation, save, damage, and Disengage", () => {
    const spell = spells.get("conjure-woodland-beings");
    expect(spell?.description).toContain("10 láb sugarú kisugárzásban");
    expect(spell?.description).toContain("Bölcsesség mentődobásra");
    expect(spell?.description).toContain("5d8 erősebzést");
    expect(spell?.description).toContain("Kivonulás akciót");
  });
});
