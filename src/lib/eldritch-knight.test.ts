import { describe, expect, it } from "vitest";
import {
  eldritchKnightCantripsKnown,
  eldritchKnightSpellcastingProgression,
} from "./eldritch-knight";

describe("Eldritch Knight Spellcasting · PHB 2024", () => {
  it("matches the PHB spell preparation and slot table at key levels", () => {
    expect(eldritchKnightSpellcastingProgression(3)).toEqual({
      fighterLevel: 3, preparedSpells: 3, spellSlots: [2, 0, 0, 0], cantripsKnown: 2,
    });
    expect(eldritchKnightSpellcastingProgression(7)).toEqual({
      fighterLevel: 7, preparedSpells: 5, spellSlots: [4, 2, 0, 0], cantripsKnown: 2,
    });
    expect(eldritchKnightSpellcastingProgression(13)).toEqual({
      fighterLevel: 13, preparedSpells: 9, spellSlots: [4, 3, 2, 0], cantripsKnown: 3,
    });
    expect(eldritchKnightSpellcastingProgression(19)).toEqual({
      fighterLevel: 19, preparedSpells: 12, spellSlots: [4, 3, 3, 1], cantripsKnown: 3,
    });
    expect(eldritchKnightSpellcastingProgression(20)?.preparedSpells).toBe(13);
  });

  it("returns no spellcasting progression outside Fighter levels 3–20", () => {
    expect(eldritchKnightSpellcastingProgression(2)).toBeNull();
    expect(eldritchKnightSpellcastingProgression(21)).toBeNull();
  });

  it("learns two Wizard cantrips at level 3 and a third at level 10", () => {
    expect(eldritchKnightCantripsKnown(2)).toBe(0);
    expect(eldritchKnightCantripsKnown(3)).toBe(2);
    expect(eldritchKnightCantripsKnown(9)).toBe(2);
    expect(eldritchKnightCantripsKnown(10)).toBe(3);
  });
});
