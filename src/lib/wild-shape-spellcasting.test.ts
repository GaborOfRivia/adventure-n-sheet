import { describe, expect, it } from "vitest";
import { hasBeastSpellsMaterialRestriction } from "./wild-shape-spellcasting";

describe("hasBeastSpellsMaterialRestriction", () => {
  it("allows spells without material components", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: false })).toBe(false);
  });

  it("allows ordinary material components with no specified cost", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "egy fagyöngyág" })).toBe(false);
  });

  it("blocks material components with a specified gold cost", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "egy legalább 200 arany értékű aranyozott makk" })).toBe(true);
  });

  it("blocks material components consumed by the spell", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "legalább 100 arany értékű gyémántpor, amelyet a varázslat elfogyaszt" })).toBe(true);
  });

  it("does not apply restrictions when a spell has no material component", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: false, materialDescription: "legalább 1500 arany értékű jáde fejdísz" })).toBe(false);
  });
});
