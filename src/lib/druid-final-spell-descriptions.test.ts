import { describe, expect, it } from "vitest";
import druidPack from "@/data/rules/druid-phb-2024.json";

describe("Remaining detailed PHB 2024 spell descriptions", () => {
  const spells = new Map(druidPack.spells.map((spell) => [spell.id, spell]));

  it("documents Ray of Frost damage scaling and speed reduction", () => {
    const spell = spells.get("ray-of-frost");
    expect(spell?.description).toContain("távolsági varázslattámadást");
    expect(spell?.description).toContain("10 lábbal csökken");
    expect(spell?.description).toContain("17. szinten 4d8-ra");
  });

  it("documents Misty Step's bonus action teleport", () => {
    const spell = spells.get("misty-step");
    expect(spell?.description).toContain("Bónuszakcióként");
    expect(spell?.description).toContain("30 lábnyira teleportálsz");
    expect(spell?.description).toContain("nem vált ki alkalmi támadást");
  });

  it("documents Shocking Grasp's 2024 opportunity attack restriction", () => {
    const spell = spells.get("shocking-grasp");
    expect(spell?.description).not.toContain("fémből készült páncélt visel");
    expect(spell?.description).toContain("a saját következő köre kezdetéig");
    expect(spell?.description).toContain("nem hajthat végre alkalmi támadást");
    expect(spell?.description).toContain("17. szinten 4d8");
  });

  it("documents Ray of Sickness damage, condition, and upcasting", () => {
    const spell = spells.get("ray-of-sickness");
    expect(spell?.description).toContain("2d8 méregsebzést");
    expect(spell?.description).toContain("Mérgezett állapotba kerül");
    expect(spell?.description).toContain("további 1d8-cal nő");
  });
});
