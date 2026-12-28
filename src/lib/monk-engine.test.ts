import { describe, expect, it } from "vitest";
import { defaultCharacter, type Character } from "./character";
import { deriveSheet, applyRest } from "./engine";
import { BUILTIN_CONTENT } from "./content";

describe("Monk unarmored defenses and movement", () => {
  const monk = (level: number, extra: Partial<Character> = {}): Character => ({
    ...defaultCharacter(), classId: "monk", level, classLevels: [{ classId: "monk", level }],
    abilities: { ...defaultCharacter().abilities, dex: 16, wis: 18 },
    hp: { current: 20, max: 20, temp: 0 }, ...extra,
  });
  it("adds all twelve non-force resistances only during active Superior Defense", () => {
    const resistances = (level: number, rounds: number, conditions: Character["conditions"] = []) =>
      deriveSheet(monk(level, { monkSuperiorDefenseRounds: rounds, conditions }), [BUILTIN_CONTENT]).damageResistances;
    expect(resistances(18, 1).sort()).toEqual([
      "acid", "bludgeoning", "cold", "fire", "lightning", "necrotic", "piercing",
      "poison", "psychic", "radiant", "slashing", "thunder",
    ]);
    expect(resistances(17, 10)).not.toContain("slashing");
    expect(resistances(18, 0)).not.toContain("slashing");
    expect(resistances(18, 10, ["stunned"])).not.toContain("slashing");
  });
  it("tracks one focus pool and restores it on either rest", () => {
    const id = "monk.monks-focus";
    expect(deriveSheet(monk(1), [BUILTIN_CONTENT]).resources.some(r => r.id === id)).toBe(false);
    const c = monk(5);
    const initial = deriveSheet(c, [BUILTIN_CONTENT]);
    expect(initial.resources.filter(r => r.id === id)).toHaveLength(1);
    expect(initial.resources.find(r => r.id === id)).toMatchObject({ max: 5, current: 5 });
    expect(initial.resources.some(r => r.id === "monk.focus-points")).toBe(false);
    const spent = { ...c, resources: { ...c.resources, featureUses: { ...c.resources?.featureUses, [id]: 2 } } };
    const derived = deriveSheet(spent, [BUILTIN_CONTENT]);
    expect(derived.resources.find(r => r.id === id)?.current).toBe(2);
    for (const rest of ["short", "long"] as const) expect(applyRest(spent, derived, rest).resources?.featureUses?.[id]).toBe(5);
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
    expect(result.armorClass).toBe(15);
    expect(result.speed).toBe(30);
  });
  it("grants all saving throw proficiencies at Monk 14 and improves Dex/Wis at Monk 20", () => {
    const survivor = deriveSheet(monk(14), [BUILTIN_CONTENT]);
    expect(Object.values(survivor.savingThrows).every(save => save.proficiency >= 1)).toBe(true);
    const perfected = deriveSheet(monk(20), [BUILTIN_CONTENT]);
    expect(perfected.abilities.dex.score).toBe(21);
    expect(perfected.abilities.wis.score).toBe(22);
  });
  it("applies Body and Mind only at Monk 20, without changing stored scores", () => {
    const c = monk(20, { abilities: { ...defaultCharacter().abilities, dex: 20, wis: 20 } });
    const before = deriveSheet(monk(19, { abilities: c.abilities }), [BUILTIN_CONTENT]);
    const after = deriveSheet(c, [BUILTIN_CONTENT]);
    expect(before.abilities.dex.score).toBe(20);
    expect(after.abilities.dex).toMatchObject({ score: 24, modifier: 7 });
    expect(after.abilities.wis).toMatchObject({ score: 24, modifier: 7 });
    expect(after.armorClass).toBe(24);
    expect(c.abilities.dex).toBe(20);
    expect(deriveSheet(c, [BUILTIN_CONTENT]).abilities.dex.score).toBe(24);
  });
  it("uses the higher unarmored defense when multiclassed with Barbarian", () => {
    const c = { ...monk(6), classLevels: [{ classId: "monk", level: 6 }, { classId: "barbarian", level: 1 }] };
    expect(deriveSheet(c, [BUILTIN_CONTENT]).armorClass).toBe(17);
  });
});