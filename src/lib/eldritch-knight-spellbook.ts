import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

const EK_PREPARED_SPELLS = [
  0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13,
] as const;

const EK_SPELL_SLOTS: readonly (readonly number[])[] = [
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
  return level > 0 ? level : character.classId === "fighter" ? character.level : 0;
}

export function eldritchKnightCantripLimit(level: number): number {
  return level >= 10 ? 3 : level >= 3 ? 2 : 0;
}

export function eldritchKnightPreparationLimit(level: number): number {
  return EK_PREPARED_SPELLS[Math.min(20, Math.max(0, Math.trunc(level)))] ?? 0;
}

/** Index zero is unused; returned entries are spell-slot counts for levels 1–4. */
export function eldritchKnightSpellSlots(level: number): number[] {
  return [...(EK_SPELL_SLOTS[Math.min(20, Math.max(0, Math.trunc(level)))] ?? EK_SPELL_SLOTS[0])];
}

export function eldritchKnightMaximumSpellLevel(level: number): number {
  const slots = eldritchKnightSpellSlots(level);
  for (let spellLevel = 4; spellLevel >= 1; spellLevel -= 1) {
    if ((slots[spellLevel] ?? 0) > 0) return spellLevel;
  }
  return 0;
}

function spellClasses(spell: SpellRule): string[] {
  return [...(spell.classIds ?? []), ...(spell.classes ?? [])].map((id) => id.toLowerCase());
}

export function isWizardSpell(spell: SpellRule): boolean {
  return spellClasses(spell).includes("wizard");
}

export function eldritchKnightCanPrepareSpell(spell: SpellRule, fighterLevel: number): boolean {
  return fighterLevel >= 3 && spell.level >= 1 && spell.level <= 4 &&
    spell.level <= eldritchKnightMaximumSpellLevel(fighterLevel) && isWizardSpell(spell);
}

export function selectedEldritchKnightCantrips(character: Character, spells: SpellRule[]): string[] {
  const level = eldritchKnightLevel(character);
  if (character.subclasses?.fighter !== "eldritch-knight" || level < 3) return [];
  return spells.filter((spell) => spell.level === 0 && isWizardSpell(spell) &&
    (character.fighterEldritchKnightCantripIds ?? []).includes(spell.id)).map((spell) => spell.id);
}

export function manuallyPreparedEldritchKnightSpells(character: Character, spells: SpellRule[]): string[] {
  const level = eldritchKnightLevel(character);
  if (character.subclasses?.fighter !== "eldritch-knight" || level < 3) return [];
  return spells.filter((spell) => eldritchKnightCanPrepareSpell(spell, level) &&
    (character.fighterEldritchKnightPreparedSpellIds ?? []).includes(spell.id)).map((spell) => spell.id);
}

export function canReplaceEldritchKnightSelection(character: Character, isCantrip: boolean): boolean {
  const level = eldritchKnightLevel(character);
  if (character.subclasses?.fighter !== "eldritch-knight" || level < 3) return false;
  const lastChanged = isCantrip
    ? character.fighterEldritchKnightCantripReplacementLastChangedAtLevel
    : character.fighterEldritchKnightSpellReplacementLastChangedAtLevel;
  return lastChanged !== level;
}

/** Replaces one selection on gaining a Fighter level, preserving the PHB one-per-level limit. */
export function replaceEldritchKnightSpell(
  character: Character,
  oldSpellId: string,
  newSpell: SpellRule,
  spells: SpellRule[],
  isCantrip: boolean,
): Character {
  const level = eldritchKnightLevel(character);
  if (!canReplaceEldritchKnightSelection(character, isCantrip)) return character;
  if (isCantrip ? newSpell.level !== 0 || !isWizardSpell(newSpell) :
    !eldritchKnightCanPrepareSpell(newSpell, level)) return character;
  const key = isCantrip ? "fighterEldritchKnightCantripIds" : "fighterEldritchKnightPreparedSpellIds";
  const selected = character[key] ?? [];
  if (!selected.includes(oldSpellId) || selected.includes(newSpell.id)) return character;
  if (!spells.some((spell) => spell.id === oldSpellId &&
    (isCantrip ? spell.level === 0 : eldritchKnightCanPrepareSpell(spell, level)))) return character;
  return {
    ...character,
    [key]: [...selected.filter((id) => id !== oldSpellId), newSpell.id],
    ...(isCantrip
      ? { fighterEldritchKnightCantripReplacementLastChangedAtLevel: level }
      : { fighterEldritchKnightSpellReplacementLastChangedAtLevel: level }),
  };
}

/** Adds a newly learned cantrip or prepared spell without auto-selecting any spell. */
export function toggleEldritchKnightSpell(
  character: Character,
  spell: SpellRule,
  spells: SpellRule[],
): Character {
  const level = eldritchKnightLevel(character);
  if (character.subclasses?.fighter !== "eldritch-knight" || level < 3) return character;
  const isCantrip = spell.level === 0;
  if (isCantrip ? !isWizardSpell(spell) : !eldritchKnightCanPrepareSpell(spell, level)) return character;
  const key = isCantrip ? "fighterEldritchKnightCantripIds" : "fighterEldritchKnightPreparedSpellIds";
  const selected = character[key] ?? [];
  if (selected.includes(spell.id)) return character;
  const current = isCantrip
    ? selectedEldritchKnightCantrips(character, spells)
    : manuallyPreparedEldritchKnightSpells(character, spells);
  const limit = isCantrip ? eldritchKnightCantripLimit(level) : eldritchKnightPreparationLimit(level);
  if (current.length >= limit) return character;
  return { ...character, [key]: [...selected, spell.id] };
}
