import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

const BARD_PREPARED_SPELLS = [
  0, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22,
] as const;

export function bardClassLevel(character: Character): number {
  const level = character.classLevels
    ?.filter((entry) => entry.classId === "bard")
    .reduce((sum, entry) => sum + entry.level, 0) ?? 0;
  return level > 0 ? level : character.classId === "bard" ? character.level : 0;
}

/** The 2024 Bard Features table: this is a fixed class-level count, not CHA modifier. */
export function bardPreparationLimit(level: number): number {
  const bardLevel = Math.min(20, Math.max(0, Math.trunc(level)));
  return BARD_PREPARED_SPELLS[bardLevel] ?? 0;
}

export function bardCantripLimit(level: number): number {
  return level >= 10 ? 4 : level >= 4 ? 3 : level >= 1 ? 2 : 0;
}

function spellClassIds(spell: SpellRule): string[] | undefined {
  const ids = spell.classIds ?? spell.classes;
  return ids?.map((id) => id.toLowerCase());
}

export function isBardSpell(spell: SpellRule): boolean {
  return spellClassIds(spell)?.includes("bard") ?? false;
}

/** Magical Secrets applies from Bard 10 and makes these spells Bard spells for this character. */
export function canChooseBardSpell(spell: SpellRule, bardLevel: number): boolean {
  const classes = spellClassIds(spell);
  if (!classes) return false;
  if (classes.includes("bard")) return true;
  return bardLevel >= 10 && ["cleric", "druid", "wizard"].some((id) => classes.includes(id));
}

export function selectedBardCantrips(character: Character, spells: SpellRule[]): string[] {
  return spells
    .filter((spell) => isBardSpell(spell) && spell.level === 0 && (character.spellIds ?? []).includes(spell.id))
    .map((spell) => spell.id);
}

export function preparedBardSpells(character: Character, spells: SpellRule[]): string[] {
  return spells
    .filter((spell) => canChooseBardSpell(spell, bardClassLevel(character)) &&
      spell.level > 0 && (character.preparedSpellIds ?? []).includes(spell.id))
    .map((spell) => spell.id);
}

/** Adds or removes one player-selected Bard spell without ever auto-preparing anything. */
export function toggleBardSpell(character: Character, spell: SpellRule, spells: SpellRule[]): Character {
  const level = bardClassLevel(character);
  if (!level || !canChooseBardSpell(spell, level)) return character;

  const key = spell.level === 0 ? "spellIds" : "preparedSpellIds";
  const selected = character[key] ?? [];
  if (selected.includes(spell.id)) {
    return { ...character, [key]: selected.filter((id) => id !== spell.id) };
  }

  if (spell.level > 0) {
    if (spell.level > Math.min(9, Math.floor((level + 1) / 2))) return character;
    if (preparedBardSpells(character, spells).length >= bardPreparationLimit(level)) return character;
  } else if (selectedBardCantrips(character, spells).length >= bardCantripLimit(level)) {
    return character;
  }

  return { ...character, [key]: [...selected, spell.id] };
}
