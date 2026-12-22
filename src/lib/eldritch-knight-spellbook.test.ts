import { describe, expect, it } from "vitest";
import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";
import {
  canReplaceEldritchKnightSelection,
  eldritchKnightCantripLimit,
  eldritchKnightMaximumSpellLevel,
  eldritchKnightPreparationLimit,
  eldritchKnightSpellSlots,
  isWizardSpell,
  manuallyPreparedEldritchKnightSpells,
  replaceEldritchKnightSpell,
  selectedEldritchKnightCantrips,
  toggleEldritchKnightSpell,
} from "./eldritch-knight-spellbook";

const character = (level: number, extra: Partial<Character> = {}): Character => ({
  version: 1,
  name: "Test",
  alignment: "",
  notes: "",
  classId: "fighter",
  level,
  experiencePoints: 0,
  advancementMode: "milestone",
  classLevels: [{ classId: "fighter", level }],
  subclasses: { fighter: "eldritch-knight" },
  spellIds: [],
  preparedSpellIds: [],
  ...extra,
});

const spell = (id: string, level: number, classes: string[] = ["wizard"]): SpellRule =>
  ({ id, name: id, source: "PHB2024", features: [], level, classes,
    castingTime: "Action", range: "Self", components: { verbal: false, somatic: false, material: false },
    description: "" }) as SpellRule;

describe("Eldritch Knight spellbook", () => {
  it("matches the PHB 2024 table for every Fighter level", () => {
    const rows = [
      [1,0,0,0,0,0,0], [2,0,0,0,0,0,0], [3,2,3,2,0,0,0], [4,2,4,3,0,0,0],
      [5,2,4,3,0,0,0], [6,2,4,3,0,0,0], [7,2,5,4,2,0,0], [8,2,6,4,2,0,0],
      [9,2,6,4,2,0,0], [10,3,7,4,3,0,0], [11,3,8,4,3,0,0], [12,3,8,4,3,0,0],
      [13,3,9,4,3,2,0], [14,3,10,4,3,2,0], [15,3,10,4,3,2,0], [16,3,11,4,3,3,0],
      [17,3,11,4,3,3,0], [18,3,11,4,3,3,0], [19,3,12,4,3,3,1], [20,3,13,4,3,3,1],
    ];
    for (const [level, cantrips, prepared, ...slots] of rows) {
      expect(eldritchKnightCantripLimit(level)).toBe(cantrips);
      expect(eldritchKnightPreparationLimit(level)).toBe(prepared);
      expect(eldritchKnightSpellSlots(level)).toEqual([0, ...slots]);
    }
  });
  it("uses Fighter class level for multiclass characters", () => {
    expect(eldritchKnightSpellSlots(3)).toEqual([0, 2, 0, 0, 0]);
    expect(eldritchKnightSpellSlots(7)).toEqual([0, 4, 2, 0, 0]);
    expect(eldritchKnightSpellSlots(19)).toEqual([0, 4, 3, 3, 1]);
    expect(eldritchKnightMaximumSpellLevel(12)).toBe(2);
    expect(eldritchKnightMaximumSpellLevel(13)).toBe(3);
  });

  it("matches the PHB preparation and cantrip progression", () => {
    expect(eldritchKnightPreparationLimit(3)).toBe(3);
    expect(eldritchKnightPreparationLimit(10)).toBe(7);
    expect(eldritchKnightPreparationLimit(20)).toBe(13);
    expect(eldritchKnightCantripLimit(3)).toBe(2);
    expect(eldritchKnightCantripLimit(10)).toBe(3);
  });

  it("only accepts Wizard spells of a level for which the Fighter has slots", () => {
    expect(isWizardSpell(spell("fire-bolt", 0))).toBe(true);
    expect(isWizardSpell(spell("healing-word", 1, ["bard", "cleric"]))).toBe(false);
    expect(toggleEldritchKnightSpell(character(3), spell("fire-bolt", 0), [])).not.toEqual(character(3));
    expect(toggleEldritchKnightSpell(character(3), spell("misty-step", 2), [])).toEqual(character(3));
    expect(toggleEldritchKnightSpell(character(7), spell("misty-step", 2), [])).not.toEqual(character(7));
  });

  it("does not auto-prepare spells and respects selection limits", () => {
    const cantrips = [spell("fire-bolt", 0), spell("mage-hand", 0), spell("prestidigitation", 0)];
    let pc = character(3);
    pc = toggleEldritchKnightSpell(pc, cantrips[0], cantrips);
    pc = toggleEldritchKnightSpell(pc, cantrips[1], cantrips);
    pc = toggleEldritchKnightSpell(pc, cantrips[2], cantrips);
    expect(selectedEldritchKnightCantrips(pc, cantrips)).toEqual(["fire-bolt", "mage-hand"]);
    const leveled = [spell("charm-person", 1), spell("detect-magic", 1), spell("see-invisibility", 2)];
    pc = toggleEldritchKnightSpell(pc, leveled[0], leveled);
    expect(manuallyPreparedEldritchKnightSpells(pc, leveled)).toEqual(["charm-person"]);
  });

  it("allows one cantrip and one prepared-spell replacement per Fighter level", () => {
    const oldCantrip = spell("fire-bolt", 0);
    const newCantrip = spell("mage-hand", 0);
    const oldSpell = spell("charm-person", 1);
    const newSpell = spell("detect-magic", 1);
    const all = [oldCantrip, newCantrip, oldSpell, newSpell];
    const pc = character(4, { fighterEldritchKnightCantripIds: ["fire-bolt"], fighterEldritchKnightPreparedSpellIds: ["charm-person"] });
    expect(canReplaceEldritchKnightSelection(pc, true)).toBe(true);
    const afterCantrip = replaceEldritchKnightSpell(pc, "fire-bolt", newCantrip, all, true);
    expect(afterCantrip.fighterEldritchKnightCantripIds).toEqual(["mage-hand"]);
    expect(canReplaceEldritchKnightSelection(afterCantrip, true)).toBe(false);
    const afterSpell = replaceEldritchKnightSpell(afterCantrip, "charm-person", newSpell, all, false);
    expect(afterSpell.fighterEldritchKnightPreparedSpellIds).toEqual(["detect-magic"]);
    expect(canReplaceEldritchKnightSelection(afterSpell, false)).toBe(false);
  });

  it("blocks spell selection before Fighter 3 and for another subclass", () => {
    const before = character(2);
    expect(toggleEldritchKnightSpell(before, spell("fire-bolt", 0), [])).toEqual(before);
    const other = character(3, { subclasses: { fighter: "champion" } });
    expect(toggleEldritchKnightSpell(other, spell("fire-bolt", 0), [])).toEqual(other);
  });
});
