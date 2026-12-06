import { describe, expect, it } from "vitest";
import {
  defaultCharacter,
  effectiveAbilities,
  maximumHitPoints,
  proficiencyBonus,
  skillBonus,
} from "./character";

describe("2024 character calculations", () => {
  it("applies background boosts and recalculates dependent values", () => {
    const character = defaultCharacter();
    character.boostMode = "three";
    character.backgroundBoosts = ["str", "dex", "con"];
    character.level = 5;

    expect(effectiveAbilities(character)).toMatchObject({ str: 16, dex: 15, con: 14 });
    expect(proficiencyBonus(character.level)).toBe(3);
    expect(maximumHitPoints(character)).toBe(44);
    expect(skillBonus(character, "athletics")).toBe(6);
  });
});
