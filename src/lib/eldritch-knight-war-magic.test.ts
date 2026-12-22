import { describe, expect, it } from "vitest";
import { defaultCharacter, normalizeCharacter, type Character } from "./character";
import { BUILTIN_CONTENT } from "./content";
import { applyRest, deriveSheet } from "./engine";
import type { SpellRule } from "@/types/rules";
import { canUseEldritchKnightAttackAction, canUseEldritchKnightImprovedWarMagic, canUseEldritchKnightWarMagic, consumeEldritchKnightAttack, consumeEldritchKnightImprovedWarMagic, isEldritchKnightImprovedWarMagicSpell, eldritchKnightAttackActionRemaining, eldritchKnightAttackCount, hasEldritchKnightWarMagic, isEldritchKnightWarMagicCantrip, isOneActionCastingTime, resetEldritchKnightAttackActions } from "./eldritch-knight-war-magic";

const spells = BUILTIN_CONTENT.spells;
const spell = (id: string) => spells.find(entry => entry.id === id)!;
const fire = spell("fire-bolt");
const frost = spell("ray-of-frost");
const pc = (level = 7, extra: Partial<Character> = {}): Character => ({
  ...defaultCharacter(), classId: "fighter", level, classLevels: [{ classId: "fighter", level }],
  subclasses: { fighter: "eldritch-knight" }, hp: { current: 20, max: 20, temp: 0 },
  conditions: [], fighterChampionTurnStarted: true,
  fighterEldritchKnightCantripIds: ["fire-bolt", "ray-of-frost", "mending"], ...extra,
});

describe("PHB 2024 Eldritch Knight War Magic", () => {
  it.each([[1, 1], [4, 1], [5, 2], [7, 2], [10, 2], [11, 3], [19, 3], [20, 4]])("has %i Fighter level -> %i attacks", (level, attacks) => {
    expect(eldritchKnightAttackCount(level)).toBe(attacks);
  });
  it("uses Fighter level rather than total level and only the Eldritch Knight subclass", () => {
    expect(hasEldritchKnightWarMagic(pc(6))).toBe(false);
    expect(hasEldritchKnightWarMagic(pc(7))).toBe(true);
    expect(hasEldritchKnightWarMagic(pc(7, { subclasses: { fighter: "champion" } }))).toBe(false);
    expect(hasEldritchKnightWarMagic(pc(15, { classLevels: [{ classId: "fighter", level: 6 }, { classId: "wizard", level: 9 }] }))).toBe(false);
  });
  it.each(["Action", "1 Action", "1 action", "Akció", "1 akció"])("accepts one action timing %s", time => expect(isOneActionCastingTime(time)).toBe(true));
  it.each(["1 perc", "1 bonus action", "1 bónuszakció", "Reaction", "1 reakció", "10 minutes", "Action or Ritual"])("rejects other timing %s", time => expect(isOneActionCastingTime(time)).toBe(false));
  it("only lets the character select learned one-action Wizard cantrips", () => {
    const character = pc();
    expect(isEldritchKnightWarMagicCantrip(character, fire)).toBe(true);
    expect(isEldritchKnightWarMagicCantrip(character, frost)).toBe(true);
    expect(isEldritchKnightWarMagicCantrip(character, spell("mending"))).toBe(false);
    expect(isEldritchKnightWarMagicCantrip(character, spell("mage-hand"))).toBe(false);
    expect(isEldritchKnightWarMagicCantrip(pc(7, { fighterEldritchKnightCantripIds: ["healing-word"] }), spell("healing-word"))).toBe(false);
    const nonWizard = { ...fire, classes: ["druid"], classIds: ["druid"] } satisfies SpellRule;
    expect(isEldritchKnightWarMagicCantrip(character, nonWizard)).toBe(false);
  });
  it("accepts only prepared one-action Wizard spells of level 1 or 2 from Fighter 18", () => {
    const mm = spell("magic-missile"); const shield = spell("shield");
    const c = pc(18, { fighterEldritchKnightPreparedSpellIds: ["magic-missile", "shield"] });
    expect(isEldritchKnightImprovedWarMagicSpell(c, mm)).toBe(true);
    expect(isEldritchKnightImprovedWarMagicSpell(c, shield)).toBe(false);
    expect(isEldritchKnightImprovedWarMagicSpell(pc(17, { fighterEldritchKnightPreparedSpellIds: ["magic-missile"] }), mm)).toBe(false);
    expect(isEldritchKnightImprovedWarMagicSpell(pc(18), mm)).toBe(false);
  });
  it("replaces two attacks once per action and keeps cantrip replacement independent", () => {
    const mm = spell("magic-missile"); let c = pc(18, { fighterEldritchKnightPreparedSpellIds: ["magic-missile"] });
    expect(canUseEldritchKnightImprovedWarMagic(c, mm, "normal")).toBe(true);
    c = consumeEldritchKnightImprovedWarMagic(c, "normal", mm);
    expect(c.fighterEldritchKnightAttackActions?.normal).toEqual({ used: 2, warMagicUsed: false, improvedWarMagicUsed: true });
    expect(eldritchKnightAttackActionRemaining(c, "normal")).toBe(1);
    expect(canUseEldritchKnightImprovedWarMagic(c, mm, "normal")).toBe(false);
    expect(canUseEldritchKnightWarMagic(c, fire, "normal")).toBe(true);
    c = consumeEldritchKnightAttack(c, "normal", fire);
    expect(c.fighterEldritchKnightAttackActions?.normal).toEqual({ used: 3, warMagicUsed: true, improvedWarMagicUsed: true });
  });
  it("requires two remaining attacks and blocks while unable to cast", () => {
    const mm = spell("magic-missile"); const c = pc(18, { fighterEldritchKnightPreparedSpellIds: ["magic-missile"] });
    const oneRemaining = consumeEldritchKnightAttack(consumeEldritchKnightAttack(c, "normal"), "normal");
    expect(canUseEldritchKnightImprovedWarMagic(oneRemaining, mm, "normal")).toBe(false);
    expect(canUseEldritchKnightImprovedWarMagic(pc(18, { fighterEldritchKnightPreparedSpellIds: ["magic-missile"], barbarianRageActive: true }), mm, "normal")).toBe(false);
  });
  it("replaces exactly one attack and does not spend a slot or extra action", () => {
    const character = pc(7, { turnActionUsage: { action: false, bonusAction: true, reaction: true }, resources: { spellSlots: { "spell.1": 3 } } });
    const cast = consumeEldritchKnightAttack(character, "normal", fire);
    expect(cast.fighterEldritchKnightAttackActions?.normal).toEqual({ used: 1, warMagicUsed: true });
    expect(cast.turnActionUsage).toEqual({ action: true, bonusAction: true, reaction: true });
    expect(cast.resources).toEqual(character.resources);
    expect(eldritchKnightAttackActionRemaining(cast, "normal")).toBe(1);
    expect(consumeEldritchKnightAttack(cast, "normal", frost)).toBe(cast);
    const weapon = consumeEldritchKnightAttack(cast, "normal");
    expect(eldritchKnightAttackActionRemaining(weapon, "normal")).toBe(0);
    expect(consumeEldritchKnightAttack(weapon, "normal")).toBe(weapon);
  });
  it("allows the weapon attack before the cantrip, but not after all attacks are spent", () => {
    const character = consumeEldritchKnightAttack(pc(), "normal");
    expect(canUseEldritchKnightWarMagic(character, fire, "normal")).toBe(true);
    const exhausted = consumeEldritchKnightAttack(character, "normal");
    expect(canUseEldritchKnightWarMagic(exhausted, fire, "normal")).toBe(false);
  });
  it("uses independent normal and Action Surge attack pools, including surge before normal", () => {
    const character = pc(11, { fighterActionSurgeUsedThisTurn: true });
    const surged = consumeEldritchKnightAttack(character, "surge", fire);
    expect(surged.turnActionUsage?.action).toBe(false);
    expect(canUseEldritchKnightWarMagic(surged, fire, "surge")).toBe(false);
    expect(canUseEldritchKnightWarMagic(surged, frost, "normal")).toBe(true);
    const both = consumeEldritchKnightAttack(surged, "normal", frost);
    expect(eldritchKnightAttackActionRemaining(both, "normal")).toBe(2);
    expect(eldritchKnightAttackActionRemaining(both, "surge")).toBe(2);
    expect(canUseEldritchKnightWarMagic(both, fire, "normal")).toBe(false);
  });
  it("blocks Action Surge until activated and cannot convert an already-spent non-Attack action", () => {
    const character = pc(7, { turnActionUsage: { action: true, bonusAction: false, reaction: false } });
    expect(canUseEldritchKnightAttackAction(character, "normal")).toBe(false);
    expect(canUseEldritchKnightAttackAction(character, "surge")).toBe(false);
    expect(canUseEldritchKnightAttackAction({ ...character, fighterActionSurgeUsedThisTurn: true }, "surge")).toBe(true);
  });
  it("does not grant a replacement outside the own turn or while unable to cast", () => {
    for (const extra of [{ fighterChampionTurnStarted: false }, { conditions: ["incapacitated"] as const }, { hp: { current: 0, max: 20, temp: 0 } }, { barbarianRageActive: true }, { activeWildShapeFormId: "wolf" }]) {
      const character = pc(7, extra as Partial<Character>);
      expect(canUseEldritchKnightWarMagic(character, fire, "normal")).toBe(false);
      expect(consumeEldritchKnightAttack(character, "normal", fire)).toBe(character);
    }
  });
  it("allows only one replaced cantrip even when the Fighter has four attacks", () => {
    let character = consumeEldritchKnightAttack(pc(20), "normal", fire);
    for (let i = 0; i < 3; i++) character = consumeEldritchKnightAttack(character, "normal");
    expect(character.fighterEldritchKnightAttackActions?.normal).toEqual({ used: 4, warMagicUsed: true });
    expect(canUseEldritchKnightWarMagic(character, frost, "normal")).toBe(false);
  });
  it("preserves spent attack state on save and restores it on a new turn", () => {
    const character = consumeEldritchKnightAttack(pc(), "normal", fire);
    const normalized = normalizeCharacter(character, [BUILTIN_CONTENT])!;
    expect(normalized.fighterEldritchKnightAttackActions?.normal).toEqual({ used: 1, warMagicUsed: true, improvedWarMagicUsed: false });
    expect(normalized.turnActionUsage?.action).toBe(true);
    expect(canUseEldritchKnightWarMagic(normalized, fire, "normal")).toBe(false);
    const next = { ...normalized, ...resetEldritchKnightAttackActions(), turnActionUsage: { action: false, bonusAction: false, reaction: false } };
    expect(canUseEldritchKnightWarMagic(next, fire, "normal")).toBe(true);
  });
  it.each(["short", "long"] as const)("clears the attack record on a %s rest", rest => {
    const character = consumeEldritchKnightAttack(pc(), "normal", fire);
    const rested = applyRest(character, deriveSheet(character, [BUILTIN_CONTENT]), rest);
    expect(rested.fighterEldritchKnightAttackActions).toEqual({});
    expect(rested.fighterChampionTurnStarted).toBe(false);
  });
});
