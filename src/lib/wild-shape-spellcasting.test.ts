import { describe, expect, it } from "vitest";
import { canCastMoonCircleSpellWhileWildShaped, hasBeastSpellsMaterialRestriction } from "./wild-shape-spellcasting";

describe("canCastMoonCircleSpellWhileWildShaped", () => {
  it("allows always-prepared Circle of the Moon spells from Druid level 3", () => {
    expect(canCastMoonCircleSpellWhileWildShaped(3, "circle-of-the-moon", "moonbeam", ["cure-wounds", "moonbeam", "starry-wisp"])).toBe(true);
  });

  it("does not allow Circle of the Moon spellcasting before level 3", () => {
    expect(canCastMoonCircleSpellWhileWildShaped(2, "circle-of-the-moon", "moonbeam", ["moonbeam"])).toBe(false);
  });

  it("does not allow ordinary Druid spells through the Moon Circle exception", () => {
    expect(canCastMoonCircleSpellWhileWildShaped(5, "circle-of-the-moon", "goodberry", ["cure-wounds", "moonbeam", "starry-wisp", "conjure-animals"])).toBe(false);
  });

  it("does not grant the exception to other Druid circles", () => {
    expect(canCastMoonCircleSpellWhileWildShaped(3, "circle-of-the-stars", "guiding-bolt", ["guiding-bolt"])).toBe(false);
  });
});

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
  
  it("blocks material components with a specified copper or silver value", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "legalább 5 réz értékű szent szimbólum" })).toBe(true);
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "egy legalább 1 ezüst értékű közelharci fegyver" })).toBe(true);
  });

  it("recognizes plus-suffixed costs and the Hungarian word felemészt", () => {
    expect(hasBeastSpellsMaterialRestriction({ material: true, materialDescription: "25+ arany értékű gyémántpor, amelyet a varázslat felemészt" })).toBe(true);
  });
});
