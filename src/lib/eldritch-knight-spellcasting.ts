import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

/** Eldritch Knight progression from the 2024 Player's Handbook. */
const PREPARED_SPELLS = [
  0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13,
] as const;

/** Spell slots by Fighter level, indexed by spell level (index zero is unused). */
const SPELL_SLOTS: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 2, 0, 0, 0],
  [0, 3, 0, 0, 0],
  [0, 3, 0, 0, 0],
  [0, 3, 0, 0, 0],
  [0, 4, 2, 0, 0],
  [0, 4, 2, 0, 0],
  [0, 4, 2, 0, 0],
  [0, 4, 3, 0, 0],
  [0, 4, 3, 0, 0],
  [0, 4, 3, 0, 0],
  [0, 4, 3, 2, 0],
  [0, 4, 3, 2, 0],
  [0, 4, 3, 2, 0],
  [0, 4, 3, 3, 0],
  [0, 4, 3, 3, 0],
  [0, 4, 3, 3, 0],
  [0, 4, 3, 3, 1],
  [0, 4, 3, 3, 1],
] as const;

export function eldritchKnightLevel(character: Character): number {
  const level = character.classLevels
    ?.filter((entry) => entry.classId === "fighter")
    .reduce((sum, entry) => sum + entry.level, 0) ?? 0;
  const fighterLevel = level > 0 ? level : character.classId === "fighter" ? character.level : 0;
  return character.subclasses?.fighter === "eldritch-knight" ? fighterLevel : 0;
}

export function eldritchKnightPreparationLimit(level: number): number {
  const fighterLevel = Math.min(20, Math.max(0, Math.trunc(level)));
  return PREPARED_SPELLS[fighterLevel] ?? 0;
}

export function eldritchKnightSpellSlots(level: number): number[] {
  const fighterLevel = Math.min(20, Math.max(0, Math.trunc(level)));
  return [...(SPELL_SLOTS[fighterLevel] ?? [0, 0, 0, 0, 0])];
}

export function isWizardSpell(spell: SpellRule): boolean {
  const classes = spell.classIds ?? spell.classes;
  return classes?.some((id) => id.toLowerCase() === "wizard") ?? false;
}

export function eldritchKnightCanPrepareSpell(spell: SpellRule, fighterLevel: number): boolean {
  if (fighterLevel < 3 || !isWizardSpell(spell)) return false;
  if (spell.level < 1 || spell.level > 4) return false;
  return eldritchKnightSpellSlots(fighterLevel)[spell.level] > 0;
}
