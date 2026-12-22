import { describe, expect, it } from "vitest";
import { defaultCharacter, normalizeCharacter, type Character, type EquipmentEntry } from "./character";
import { bindEldritchKnightWeapon, eldritchKnightArcaneChargeAvailable, eldritchKnightBondedWeapons, eldritchKnightDisarmProtected, summonEldritchKnightWeapon, useEldritchKnightArcaneCharge } from "./eldritch-knight-combat";

const gear = (id: string, kind: EquipmentEntry["kind"] = "weapon", quantity = 1): EquipmentEntry =>
  ({ id, name: id, quantity, kind, weight: 1, equipped: false, slot: "other" });

const pc = (level = 15, extra: Partial<Character> = {}): Character => ({
  ...defaultCharacter(), classId: "fighter", level, classLevels: [{ classId: "fighter", level }],
  subclasses: { fighter: "eldritch-knight" }, hp: { current: 10, max: 10, temp: 0 },
  conditions: [], equipment: [gear("a"), gear("b"), gear("c"), gear("bag", "gear"), gear("stack", "weapon", 2)],
  ...extra,
});

describe("Eldritch Knight War Bond", () => {
  it("requires the ritual and an eligible individual weapon", () => {
    const character = pc();
    expect(bindEldritchKnightWeapon(character, "a", false)).toBe(character);
    for (const id of ["bag", "stack", "missing"]) expect(bindEldritchKnightWeapon(character, id, true)).toBe(character);
    expect(bindEldritchKnightWeapon(character, "a", true).fighterEldritchKnightBondedWeaponIds).toEqual(["a"]);
  });
  it("does not grant War Bond to another subclass or before Fighter 3", () => {
    const before = pc(2);
    const champion = pc(15, { subclasses: { fighter: "champion" } });
    expect(bindEldritchKnightWeapon(before, "a", true)).toBe(before);
    expect(bindEldritchKnightWeapon(champion, "a", true)).toBe(champion);
  });
  it("keeps up to two distinct bonds and requires explicit replacement for a third", () => {
    const one = bindEldritchKnightWeapon(pc(), "a", true);
    expect(bindEldritchKnightWeapon(one, "a", true)).toBe(one);
    const two = bindEldritchKnightWeapon(one, "b", true);
    expect(bindEldritchKnightWeapon(two, "c", true)).toBe(two);
    expect(bindEldritchKnightWeapon(two, "c", true, "missing")).toBe(two);
    expect(bindEldritchKnightWeapon(two, "c", true, "a").fighterEldritchKnightBondedWeaponIds).toEqual(["b", "c"]);
  });
  it("summons exactly one bonded same-plane weapon using the bonus action", () => {
    const character = pc(3, { fighterEldritchKnightBondedWeaponIds: ["a", "b"] });
    expect(summonEldritchKnightWeapon(character, "a", false)).toBe(character);
    expect(summonEldritchKnightWeapon(character, "c", true)).toBe(character);
    const summoned = summonEldritchKnightWeapon(character, "a", true);
    expect(summoned.equipment?.filter(item => item.equipped).map(item => item.id)).toEqual(["a"]);
    expect(summoned.turnActionUsage?.bonusAction).toBe(true);
    expect(summonEldritchKnightWeapon(summoned, "b", true)).toBe(summoned);
  });
  it("ignores deleted weapon entries and duplicate IDs", () => {
    const character = pc(3, { fighterEldritchKnightBondedWeaponIds: ["missing", "a", "a", "b"] });
    expect(eldritchKnightBondedWeapons(character).map(item => item.id)).toEqual(["a", "b"]);
  });
  it.each(["incapacitated", "stunned", "paralyzed", "unconscious", "petrified"] as const)("blocks summoning and disarm protection for %s", condition => {
    const character = pc(3, { conditions: [condition], fighterEldritchKnightBondedWeaponIds: ["a"] });
    expect(eldritchKnightDisarmProtected(character, "a")).toBe(false);
    expect(summonEldritchKnightWeapon(character, "a", true)).toBe(character);
  });
  it("protects only bonded weapons and preserves IDs when normalizing a save", () => {
    const character = pc(3, { fighterEldritchKnightBondedWeaponIds: ["a", "b"] });
    expect(eldritchKnightDisarmProtected(character, "a")).toBe(true);
    expect(eldritchKnightDisarmProtected(character, "c")).toBe(false);
    expect(normalizeCharacter(character)?.fighterEldritchKnightBondedWeaponIds).toEqual(["a", "b"]);
  });
});

describe("Eldritch Knight Arcane Charge", () => {
  it("requires Fighter 15 and the use of Action Surge", () => {
    expect(eldritchKnightArcaneChargeAvailable(pc(14, { fighterActionSurgeUsedThisTurn: true }))).toBe(false);
    expect(eldritchKnightArcaneChargeAvailable(pc(15))).toBe(false);
    expect(eldritchKnightArcaneChargeAvailable(pc(15, { fighterActionSurgeUsedThisTurn: true }))).toBe(true);
  });
  it.each([-1, 30.1, 50, NaN, Infinity])("rejects an invalid teleport distance (%s)", distance => {
    const character = pc(15, { fighterActionSurgeUsedThisTurn: true });
    expect(useEldritchKnightArcaneCharge(character, distance, true)).toBe(character);
  });
  it("requires a visible unoccupied destination and allows 30 feet once without another action", () => {
    const character = pc(15, { fighterActionSurgeUsedThisTurn: true, turnActionUsage: { action: true, bonusAction: true, reaction: false } });
    expect(useEldritchKnightArcaneCharge(character, 30, false)).toBe(character);
    const next = useEldritchKnightArcaneCharge(character, 30, true);
    expect(next.fighterEldritchKnightArcaneChargeUsedThisTurn).toBe(true);
    expect(next.turnActionUsage).toEqual(character.turnActionUsage);
    expect(eldritchKnightArcaneChargeAvailable(next)).toBe(false);
    expect(useEldritchKnightArcaneCharge(next, 5, true)).toBe(next);
  });
});
