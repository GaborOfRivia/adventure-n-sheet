import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

// PHB 2024 Druid spells that are already represented in the shared catalogue.
// The catalogue is expanded in spell-data batches; this compatibility list ensures
// entries without class metadata are still recognized correctly.
const DRUID_SPELL_IDS = new Set([
  "guidance", "mending", "resistance", "charm-person", "create-or-destroy-water",
  "cure-wounds", "detect-magic", "detect-poison-and-disease", "faerie-fire",
  "protection-from-evil-and-good", "purify-food-and-drink", "speak-with-animals",
  "pass-without-trace", "aid", "augury", "enhance-ability", "find-traps",
  "hold-person", "lesser-restoration", "locate-object", "protection-from-poison",
  "aura-of-vitality", "daylight", "dispel-magic", "feign-death", "meld-into-stone",
  "protection-from-energy", "revivify", "water-walk", "control-water",
  "freedom-of-movement", "locate-creature", "stone-shape", "contagion", "geas",
  "greater-restoration", "insect-plague", "mass-cure-wounds", "planar-binding",
  "scrying", "find-the-path", "heal", "heroes-feast", "sunbeam", "fire-storm",
  "plane-shift", "regenerate", "symbol", "control-weather", "earthquake",
  "sunburst", "true-resurrection", "faerie-fire", "wall-of-fire", "fire-shield",
  "confusion", "charm-person", "beast-sense", "commune-with-nature",
]);

const DRUID_PREPARED_SPELLS = [
  0, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22,
] as const;

export function druidClassLevel(character: Character): number {
  const level = character.classLevels
    ?.filter((entry) => entry.classId === "druid")
    .reduce((sum, entry) => sum + entry.level, 0) ?? 0;
  return level > 0 ? level : character.classId === "druid" ? character.level : 0;
}

export function isDruidSpell(spell: SpellRule): boolean {
  const classes = spell.classIds ?? spell.classes;
  if (classes) return classes.some((id) => id.toLowerCase() === "druid");
  return DRUID_SPELL_IDS.has(spell.id);
}

export function druidPreparationLimit(level: number): number {
  return DRUID_PREPARED_SPELLS[Math.min(20, Math.max(0, Math.trunc(level)))] ?? 0;
}

export function druidCantripLimit(level: number, primalOrder?: "magician" | "warden"): number {
  if (level <= 0) return 0;
  return (level >= 10 ? 4 : level >= 4 ? 3 : 2) + (primalOrder === "magician" ? 1 : 0);
}

export function selectedDruidCantrips(character: Character, spells: SpellRule[]): string[] {
  return spells
    .filter((spell) => isDruidSpell(spell) && spell.level === 0 && (character.spellIds ?? []).includes(spell.id))
    .map((spell) => spell.id);
}

export function preparedDruidSpells(character: Character, spells: SpellRule[], automaticIds: string[] = []): string[] {
  return spells
    .filter((spell) => isDruidSpell(spell) && spell.level > 0 &&
      (character.preparedSpellIds ?? []).includes(spell.id) && !automaticIds.includes(spell.id))
    .map((spell) => spell.id);
}

export function druidAutomaticSpellIds(level: number): string[] {
  return level >= 1 ? ["speak-with-animals"] : [];
}

export function canCastDruidSpell(character: Character, spell: SpellRule, automaticIds: string[] = []): boolean {
  if (!isDruidSpell(spell)) return false;
  if (spell.level === 0) return (character.spellIds ?? []).includes(spell.id) || automaticIds.includes(spell.id);
  return (character.preparedSpellIds ?? []).includes(spell.id) || automaticIds.includes(spell.id);
}

export function canReplaceDruidCantrip(character: Character): boolean {
  const level = druidClassLevel(character);
  return level > 0 && character.druidCantripReplacementLastChangedAtLevel !== level;
}

/** Druid can replace one known cantrip whenever they gain a Druid level. */
export function toggleDruidSpell(
  character: Character,
  spell: SpellRule,
  spells: SpellRule[],
  automaticIds: string[] = druidAutomaticSpellIds(druidClassLevel(character)),
): Character {
  const level = druidClassLevel(character);
  if (!level || !isDruidSpell(spell) || automaticIds.includes(spell.id)) return character;

  const key = spell.level === 0 ? "spellIds" : "preparedSpellIds";
  const selected = character[key] ?? [];
  if (selected.includes(spell.id)) {
    if (spell.level === 0) {
      if (!canReplaceDruidCantrip(character)) return character;
      return {
        ...character,
        [key]: selected.filter((id) => id !== spell.id),
        druidCantripReplacementLastChangedAtLevel: level,
      };
    }
    return { ...character, [key]: selected.filter((id) => id !== spell.id) };
  }

  if (spell.level === 0) {
    if (selectedDruidCantrips(character, spells).length >= druidCantripLimit(level, character.druidPrimalOrder)) return character;
    return { ...character, [key]: [...selected, spell.id] };
  }

  if (spell.level > Math.min(9, Math.floor((level + 1) / 2))) return character;
  if (preparedDruidSpells(character, spells, automaticIds).length >= druidPreparationLimit(level)) return character;
  return { ...character, [key]: [...selected, spell.id] };
}
