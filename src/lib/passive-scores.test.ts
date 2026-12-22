import { describe, expect, it } from "vitest";
import { defaultCharacter } from "./character";
import { BUILTIN_CONTENT } from "./content";
import { deriveSheet, passiveScore, resolveRollMode } from "./engine";

describe("Overview passive scores", () => {
  it("uses each actual skill bonus including expertise", () => {
    const character = defaultCharacter();
    character.skills.insight = 2;
    const sheet = deriveSheet(character, BUILTIN_CONTENT);
    for (const id of ["perception", "insight", "investigation"] as const) {
      expect(sheet.passiveScores[id]).toBe(10 + sheet.skills[id].bonus);
    }
  });

  it("applies advantage and disadvantage only once and cancels opposing sources", () => {
    const advantage = { on: "skill.perception", type: "advantage" as const, source: "A" };
    const disadvantage = { on: "skill", type: "disadvantage" as const, source: "B" };
    expect(passiveScore(3, resolveRollMode([advantage, advantage], "skill.perception", "normal"))).toBe(18);
    expect(passiveScore(3, resolveRollMode([disadvantage], "skill.perception", "normal"))).toBe(8);
    expect(passiveScore(3, resolveRollMode([advantage, disadvantage], "skill.perception", "normal"))).toBe(13);
  });

  it("keeps passive Perception on Wisdom during Rage without changing active checks", () => {
    const hero = defaultCharacter();
    hero.classId = "barbarian";
    hero.classLevels = [{ classId: "barbarian", level: 3 }];
    hero.level = 3;
    hero.abilities = { ...hero.abilities, str: 18, wis: 10 };
    const calm = deriveSheet(hero, BUILTIN_CONTENT);
    const raging = deriveSheet({ ...hero, barbarianRageActive: true }, BUILTIN_CONTENT);
    expect(raging.passiveScores.perception).toBe(calm.passiveScores.perception);
    expect(raging.skills.perception.bonus).toBeGreaterThan(calm.skills.perception.bonus);
    expect(resolveRollMode(raging.rollAdjustments, "skill.perception", "normal")).toBe("advantage");
  });
});
