import type { Character } from './character';
import type { DerivedSpellSlot } from './engine';
import type { SpellRule } from '@/types/rules';

// Compatibility for the small SRD list predating class-list metadata, not a spell database.
const LEGACY_CLERIC_IDS = new Set(['cure-wounds', 'guidance', 'sacred-flame', 'thaumaturgy', 'light', 'mending', 'resistance', 'spare-the-dying', 'toll-the-dead', 'word-of-radiance']);
export function isClericSpell(spell: SpellRule): boolean {
  const classes = spell.classes ?? spell.classIds;
  if (classes) return classes.some((id) => id.toLowerCase() === 'cleric');
  if (spell.source === 'PHB2024') return true;
  return LEGACY_CLERIC_IDS.has(spell.id);
}
/** Highest spell level a class can access from its own class level (2024 PHB progression). */
export function maximumSpellLevelForCaster(
  casterType: "full" | "half" | "third" | "pact" | "none",
  classLevel: number,
): number {
  const level = Math.min(20, Math.max(0, Math.trunc(classLevel)));
  if (level === 0 || casterType === "none") return 0;
  const thresholds: Record<Exclude<typeof casterType, "none">, number[]> = {
    full: [1, 3, 5, 7, 9, 11, 13, 15, 17],
    half: [2, 5, 9, 13, 17],
    third: [3, 7, 13, 19],
    pact: [1, 3, 5, 7, 9],
  };
  return thresholds[casterType].filter((requiredLevel) => level >= requiredLevel).length;
}

const CLERIC_DOMAIN_SPELLS: Record<string, Array<{ level: number; ids: string[] }>> = {
  "life-domain": [
    { level: 3, ids: ["aid", "bless", "cure-wounds", "lesser-restoration"] },
    { level: 5, ids: ["mass-healing-word", "revivify"] },
    { level: 7, ids: ["aura-of-life", "death-ward"] },
    { level: 9, ids: ["greater-restoration", "mass-cure-wounds"] },
  ],
  "light-domain": [
    { level: 3, ids: ["burning-hands", "faerie-fire", "scorching-ray", "see-invisibility"] },
    { level: 5, ids: ["daylight", "fireball"] },
    { level: 7, ids: ["arcane-eye", "wall-of-fire"] },
    { level: 9, ids: ["flame-strike", "scrying"] },
  ],
  "trickery-domain": [
    { level: 3, ids: ["charm-person", "disguise-self", "invisibility", "pass-without-trace"] },
    { level: 5, ids: ["hypnotic-pattern", "nondetection"] },
    { level: 7, ids: ["confusion", "dimension-door"] },
    { level: 9, ids: ["dominate-person", "modify-memory"] },
  ],
  "war-domain": [
    { level: 3, ids: ["guiding-bolt", "magic-weapon", "shield-of-faith", "spiritual-weapon"] },
    { level: 5, ids: ["crusaders-mantle", "spirit-guardians"] },
    { level: 7, ids: ["fire-shield", "freedom-of-movement"] },
    { level: 9, ids: ["hold-monster", "steel-wind-strike"] },
  ],
};

export function clericDomainSpellIds(character: Character): string[] {
  const level = clericClassLevel(character);
  const domain = character.subclasses?.cleric;
  if (level < 3 || !domain) return [];
  return (CLERIC_DOMAIN_SPELLS[domain] ?? [])
    .filter((unlock) => level >= unlock.level)
    .flatMap((unlock) => unlock.ids);
}

export function clericClassLevel(character: Character): number {
  const classLevel = character.classLevels
    ?.filter((entry) => entry.classId === 'cleric')
    .reduce((sum, entry) => sum + entry.level, 0) ?? 0;
  return classLevel > 0 ? classLevel : character.classId === 'cleric' ? character.level : 0;
}
const CLERIC_PREPARED_SPELLS = [0, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22] as const;

/** The 2024 PHB Cleric Features table sets prepared spells by Cleric level; Wisdom doesn't change this count. */
export function clericPreparationLimit(level: number): number {
  const clericLevel = Math.min(20, Math.max(0, Math.trunc(level)));
  return CLERIC_PREPARED_SPELLS[clericLevel] ?? 0;
}
export function clericCantripLimit(level: number): number {
  return level >= 10 ? 5 : level >= 4 ? 4 : level >= 1 ? 3 : 0;
}
export function extraClericCantrip(character: Character): string | undefined {
  return clericClassLevel(character) > 0 && character.divineOrder === 'thaumaturge' ? character.divineOrderCantripId : undefined;
}
export function selectedClericCantrips(character: Character, spells: SpellRule[]): string[] {
  return spells.filter((spell) => isClericSpell(spell) && spell.level === 0 && (character.spellIds ?? []).includes(spell.id) && spell.id !== extraClericCantrip(character)).map((spell) => spell.id);
}
export function preparedClericSpells(character: Character, spells: SpellRule[], automaticIds: string[] = []): string[] {
  return spells.filter((spell) => isClericSpell(spell) && spell.level > 0 && (character.preparedSpellIds ?? []).includes(spell.id) && !automaticIds.includes(spell.id)).map((spell) => spell.id);
}
export function canCastClericSpell(character: Character, spell: SpellRule, automaticIds: string[] = []): boolean {
  if (spell.level === 0) return (character.spellIds ?? []).includes(spell.id) || extraClericCantrip(character) === spell.id || automaticIds.includes(spell.id);
  return (character.preparedSpellIds ?? []).includes(spell.id) || automaticIds.includes(spell.id);
}
export function toggleClericSpell(character: Character, spell: SpellRule, spells: SpellRule[], automaticIds: string[] = []): Character {
  const level = clericClassLevel(character);
  if (!level || !isClericSpell(spell) || automaticIds.includes(spell.id) || extraClericCantrip(character) === spell.id) return character;
  const key = spell.level === 0 ? 'spellIds' : 'preparedSpellIds';
  const ids = character[key] ?? [];
  if (ids.includes(spell.id)) return { ...character, [key]: ids.filter((id) => id !== spell.id) };
  if (spell.level === 0) {
    if (selectedClericCantrips(character, spells).length >= clericCantripLimit(level)) return character;
  } else {
    if (spell.level > maximumSpellLevelForCaster("full", level)) return character;
    if (preparedClericSpells(character, spells, automaticIds).length >= clericPreparationLimit(level)) return character;
  }
  return { ...character, [key]: [...ids, spell.id] };
}
export function adjustSpellSlot(character: Character, slot: DerivedSpellSlot, delta: number): Character {
  const value = character.resources?.spellSlots?.[slot.id] ?? slot.max;
  const current = Number.isFinite(value) ? Math.min(slot.max, Math.max(0, Math.floor(value))) : slot.max;
  return { ...character, resources: { ...character.resources, spellSlots: { ...character.resources?.spellSlots, [slot.id]: Math.min(slot.max, Math.max(0, current + delta)) } } };
}
export function lowestAvailableSlot(slots: DerivedSpellSlot[], spellLevel: number, reserved: ReadonlySet<string> = new Set()): DerivedSpellSlot | undefined {
  if (spellLevel === 0) return undefined;
  return slots.filter((slot) => slot.current > 0 && slot.level >= spellLevel && !reserved.has(slot.id)).sort((a, b) => a.level - b.level || (a.casterType === b.casterType ? 0 : a.casterType === 'spell' ? -1 : 1))[0];
}
