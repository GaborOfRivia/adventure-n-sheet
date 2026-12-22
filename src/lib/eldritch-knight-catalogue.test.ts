import { describe, expect, it } from "vitest";
import { BUILTIN_CONTENT } from "./content";
import { PHB_WIZARD_SPELL_IDS_BY_LEVEL, SPELLS } from "./rules";
import { eldritchKnightCanPrepareSpell, isWizardSpell } from "./eldritch-knight-spellbook";

describe("PHB 2024 Wizard catalogue in the actual character sheet", () => {
  it("uses the full merged catalogue on the character sheet", () => {
    expect(BUILTIN_CONTENT.spells).toEqual(SPELLS);
    for (const id of ["ray-of-frost", "shocking-grasp", "flaming-sphere", "web", "fireball", "wall-of-fire"]) {
      expect(BUILTIN_CONTENT.spells.find(spell => spell.id === id)).toBeDefined();
    }
  });
  it("includes Wizard membership for every implemented level 0–4 PHB Wizard spell", () => {
    for (const [level, ids] of PHB_WIZARD_SPELL_IDS_BY_LEVEL.entries()) {
      for (const id of ids) {
        const spell = BUILTIN_CONTENT.spells.find(entry => entry.id === id);
        // Missing records must not surface as blank or fake spells.
        if (!spell) continue;
        expect(spell.level).toBe(level);
        expect(isWizardSpell(spell)).toBe(true);
        expect(spell.description.trim().length).toBeGreaterThan(0);
      }
    }
  });
  it("makes the recommended initial spells selectable and preserves level limits", () => {
    const spells = BUILTIN_CONTENT.spells;
    for (const id of ["ray-of-frost", "shocking-grasp"]) {
      const spell = spells.find(entry => entry.id === id)!;
      expect(isWizardSpell(spell)).toBe(true);
      expect(spell.level).toBe(0);
    }
    for (const id of ["burning-hands", "jump", "shield", "mage-armor", "magic-missile"]) {
      expect(eldritchKnightCanPrepareSpell(spells.find(entry => entry.id === id)!, 3)).toBe(true);
    }
    expect(eldritchKnightCanPrepareSpell(spells.find(entry => entry.id === "misty-step")!, 3)).toBe(false);
    expect(eldritchKnightCanPrepareSpell(spells.find(entry => entry.id === "healing-word")!, 3)).toBe(false);
  });
  it("preserves shared Cleric, Bard and Druid spells in the runtime catalogue", () => {
    for (const [id, classes] of [["light", ["bard", "cleric", "wizard"]], ["mending", ["bard", "cleric", "druid", "wizard"]], ["detect-magic", ["bard", "cleric", "druid", "wizard"]], ["animate-dead", ["cleric", "wizard"]], ["shatter", ["bard", "wizard"]]] as const) {
      const spell = BUILTIN_CONTENT.spells.find(entry => entry.id === id)!;
      expect(spell.classes).toEqual(expect.arrayContaining(classes));
      expect(spell.classIds).toEqual(expect.arrayContaining(classes));
    }
  });
  it("uses the 2024 Shocking Grasp effect rather than the older metal-armor rule", () => {
    const spell = BUILTIN_CONTENT.spells.find(entry => entry.id === "shocking-grasp")!;
    expect(spell.description).toContain("saját következő köre kezdetéig");
    expect(spell.description).not.toContain("fémből");
  });
});
