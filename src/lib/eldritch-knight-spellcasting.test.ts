import { describe, expect, it } from "vitest";
import { defaultCharacter, type Character } from "./character";
import { SRD_CONTENT } from "./rules";
import {
  eldritchKnightCanPrepareSpell,
  eldritchKnightLevel,
  eldritchKnightPreparationLimit,
  eldritchKnightSpellSlots,
  isWizardSpell,
} from "./eldritch-knight-spellcasting";

function makeKnight(level: number): Character {
  const character = defaultCharacter();
  return {
    ...character,
    classId: "fighter",
    level,
    classLevels: [{ classId: "fighter", level }],
    subclasses: { ...character.subclasses, fighter: "eldritch-knight" },
  };
}

describe("Eldritch Knight spellcasting (2024 PHB)", () => {
  it("uses Fighter class level and requires the Eldritch Knight subclass", () => {
    expect(eldritchKnightLevel(makeKnight(7))).toBe(7);
    expect(eldritchKnightLevel({ ...makeKnight(7), subclasses: { ...makeKnight(7).subclasses, fighter: "champion" } })).toBe(0);
    expect(eldritchKnightLevel({
      ...makeKnight(7),
      classId: "wizard",
      level: 10,
      classLevels: [{ classId: "fighter", level: 3 }, { classId: "wizard", level: 7 }],
    })).toBe(3);
  });

  it("matches the PHB prepared-spell progression", () => {
    expect([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
      .map(eldritchKnightPreparationLimit))
      .toEqual([3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13]);
  });

  it("matches the PHB spell-slot progression", () => {
    expect([3, 4, 7, 10, 13, 16, 19, 20].map((level) => eldritchKnightSpellSlots(level)))
      .toEqual([
        [0, 2, 0, 0, 0],
        [0, 3, 0, 0, 0],
        [0, 4, 2, 0, 0],
        [0, 4, 3, 0, 0],
        [0, 4, 3, 2, 0],
        [0, 4, 3, 3, 0],
        [0, 4, 3, 3, 1],
        [0, 4, 3, 3, 1],
      ]);
  });

  it("limits preparation to Wizard spells of a level with an available slot", () => {
    const spells = SRD_CONTENT.spells.filter((spell) => spell.source === "PHB2024");
    const wizardLevel1 = spells.find((spell) => spell.id === "charm-person");
    const wizardLevel2 = spells.find((spell) => spell.id === "see-invisibility");
    expect(wizardLevel1 && isWizardSpell(wizardLevel1)).toBe(true);
    expect(wizardLevel2 && isWizardSpell(wizardLevel2)).toBe(true);
    if (wizardLevel1 && wizardLevel2) {
      expect(eldritchKnightCanPrepareSpell(wizardLevel1, 3)).toBe(true);
      expect(eldritchKnightCanPrepareSpell(wizardLevel2, 3)).toBe(false);
      expect(eldritchKnightCanPrepareSpell(wizardLevel2, 7)).toBe(true);
    }
  });
});
