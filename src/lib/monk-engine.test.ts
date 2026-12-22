import { describe, expect, it } from "vitest";
import { defaultCharacter, type Character } from "./character";
import { deriveSheet } from "./engine";
import { BUILTIN_CONTENT } from "./content";

describe("Monk unarmored defenses and movement", () => {
  const monk = (level: number, extra: Partial<Character> = {}): Character => ({
    ...defaultCharacter(), classId: "monk", level, classLevels: [{ classId: "monk", level }],
    abilities: { ...defaultCharacter().abilities, dex: 16, wis: 18 },
    hp: { current: 20, max: 20, temp: 0 }, ...extra,
  });
  it("uses Dexterity plus Wisdom for unarmored AC and scales movement", () => {
    const level2 = deriveSheet(monk(2), [BUILTIN_CONTENT]);
    expect(level2.armorClass).toBe(17);
    expect(level2.speed).toBe(40);
    expect(deriveSheet(monk(6), [BUILTIN_CONTENT]).speed).toBe(45);
    expect(deriveSheet(monk(18), [BUILTIN_CONTENT]).speed).toBe(60);
  });
  it("does not grant Monk unarmored benefits while using a shield", () => {
    const result = deriveSheet(monk(6, { usingShield: true }), [BUILTIN_CONTENT]);
    expect(result.armorClass).toBe(13);
    expect(result.speed).toBe(30);
  });
  it("uses the higher unarmored defense when multiclassed with Barbarian", () => {
    const c = { ...monk(6), classLevels: [{ classId: "monk", level: 6 }, { classId: "barbarian", level: 1 }] };
    expect(deriveSheet(c, [BUILTIN_CONTENT]).armorClass).toBe(17);
  });
});