import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("PHB 2024 – druida részletes varázslatai, 8. csomag", () => {
  const spell = (id: string) => druidPack.spells.find((entry) => entry.id === id);

  it("details Jump's willing target, once-per-turn leap, and upcasting", () => {
    const jump = spell("jump");
    expect(jump?.description).toContain("minden saját körében egyszer");
    expect(jump?.description).toContain("legfeljebb 30 lábnyit");
    expect(jump?.description).toContain("10 láb mozgást");
    expect(jump?.description).toContain("egy további készséges lényt");
  });

  it("details Stinking Cloud's obscuration, start-of-turn save, and action denial", () => {
    const cloud = spell("stinking-cloud");
    expect(cloud?.description).toContain("erősen homályosított");
    expect(cloud?.description).toContain("a körét a felhőben kezdi");
    expect(cloud?.description).toContain("nem hajthat végre akciót vagy bónuszakciót");
    expect(cloud?.saveOrAttack).toEqual({ type: "save", ability: "con" });
  });

  it("details Mirage Arcane's sensory terrain and True Sight interaction", () => {
    const mirage = spell("mirage-arcane");
    expect(mirage?.description).toContain("1 mérföld oldalhosszúságú");
    expect(mirage?.description).toContain("nem rejthet el, nem álcázhat és nem hozhat létre lényeket");
    expect(mirage?.description).toContain("A valódi látással rendelkező lények átlátnak az illúzión");
    expect(mirage?.duration).toBe("10 nap");
  });

  it("includes the Elemental Spirit stat block essentials and spell-slot scaling", () => {
    const elemental = spell("summon-elemental");
    expect(elemental?.description).toContain("Védettség 11 + a varázslat szintje");
    expect(elemental?.description).toContain("Életerő 50 + 10");
    expect(elemental?.description).toContain("Sötétlátása 50 láb");
    expect(elemental?.description).toContain("1d10 + 4 + a varázslat szintje");
    expect(elemental?.description).toContain("lefelé kerekítve");
    expect(elemental?.concentration).toBe(true);
  });
});
