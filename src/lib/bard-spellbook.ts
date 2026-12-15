import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

const BARD_PREPARED_SPELLS = [
  0, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22,
] as const;

/**
 * 2024 PHB Bard spell list entries already present in the bundled spell catalogue.
 * The catalogue is still being expanded; keeping this list explicit prevents
 * missing class metadata from silently hiding valid Bard spells.
 */
const BARD_SPELL_IDS = new Set([
  "light", "mage-hand", "mending",
  "bane", "charm-person", "command", "cure-wounds", "detect-magic",
  "disguise-self", "faerie-fire", "healing-word", "speak-with-animals",
  "aid", "blindness-deafness", "calm-emotions", "enhance-ability",
  "hold-person", "invisibility", "lesser-restoration", "locate-object",
  "see-invisibility", "silence", "zone-of-truth",
  "bestow-curse", "clairvoyance", "dispel-magic", "feign-death",
  "glyph-of-warding", "hypnotic-pattern", "mass-healing-word",
  "nondetection", "sending", "speak-with-dead", "tongues",
  "confusion", "dimension-door", "freedom-of-movement", "greater-restoration", "locate-creature",
  "dominate-person", "geas", "legend-lore", "mass-cure-wounds",
  "modify-memory", "planar-binding", "raise-dead", "scrying",
  "find-the-path", "heroes-feast", "true-seeing",
  "eyebite", "guards-and-wards", "mass-suggestion", "ottos-irresistible-dance", "programmed-illusion",
  "forcecage", "mirage-arcane", "mordenkainens-magnificent-mansion", "mordenkainens-sword",
  "prismatic-spray", "project-image", "teleport",
  "antipathy-sympathy", "befuddlement", "dominate-monster", "glibness", "mind-blank", "power-word-stun",
  "foresight", "power-word-kill", "prismatic-wall", "true-polymorph",
  "etherealness", "power-word-fortify", "regenerate", "resurrection", "symbol",
  "power-word-heal",
]);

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
  return BARD_SPELL_IDS.has(spell.id) || (spellClassIds(spell)?.includes("bard") ?? false);
}

/** Lore's discoveries exclude costly/consumed material components and use Bard spell-slot access. */
export function isEligibleLoreMagicalDiscovery(spell: SpellRule, bardLevel: number): boolean {
  const classes = spellClassIds(spell);
  if (bardLevel < 6 || !classes || !["cleric", "druid", "wizard"].some((id) => classes.includes(id))) return false;
  if (spell.level > Math.min(9, Math.floor((bardLevel + 1) / 2))) return false;
  if (!spell.components.material) return true;
  const material = (spell.components.materialDescription ?? "").toLocaleLowerCase("hu-HU");
  return !material.includes("worth") && !material.includes("értékű") &&
    !material.includes("felemészt") && !material.includes("elfogyaszt") && !material.includes("consume");
}

export function loreMagicalDiscoveryOptions(spells: SpellRule[], bardLevel: number): SpellRule[] {
  return spells.filter((spell) => isEligibleLoreMagicalDiscovery(spell, bardLevel));
}

/** A Lore Bard can fill missing discoveries at level 6, then replace one only after gaining a Bard level. */
export function canChangeLoreMagicalDiscoveries(character: Character): boolean {
  const level = bardClassLevel(character);
  if (character.subclasses?.bard !== "college-of-lore" || level < 6) return false;
  const selectedCount = [...new Set(character.bardLoreMagicalDiscoverySpellIds ?? [])].length;
  return selectedCount < 2 || level > (character.bardLoreMagicalDiscoveryLastChangedAtLevel ?? level);
}

export function loreMagicalDiscoverySpellIds(character: Character, spells: SpellRule[]): string[] {
  if (character.subclasses?.bard !== "college-of-lore" || bardClassLevel(character) < 6) return [];
  const selected = character.bardLoreMagicalDiscoverySpellIds ?? [];
  return [...new Set(selected.filter((id) => spells.some((spell) =>
    spell.id === id && isEligibleLoreMagicalDiscovery(spell, bardClassLevel(character))
  )))].slice(0, 2);
}

/** Magical Secrets applies from Bard 10 and makes these spells Bard spells for this character. */
export function canChooseBardSpell(
  spell: SpellRule,
  bardLevel: number,
  subclassId?: string,
  loreDiscoveryIds: string[] = [],
): boolean {
  const classes = spellClassIds(spell);
  if (isBardSpell(spell) || bardAutomaticSpellIds(bardLevel, subclassId, loreDiscoveryIds).includes(spell.id)) return true;
  if (!classes) return false;
  return bardLevel >= 10 && ["cleric", "druid", "wizard"].some((id) => classes.includes(id));
}

export function selectedBardCantrips(character: Character, spells: SpellRule[]): string[] {
  return spells
    .filter((spell) => isBardSpell(spell) && spell.level === 0 && (character.spellIds ?? []).includes(spell.id))
    .map((spell) => spell.id);
}

/** Always-prepared spells granted by Bard subclasses and class features. */
export function bardAutomaticSpellIds(level: number, subclassId?: string, loreDiscoveryIds: string[] = []): string[] {
  const spells = new Set<string>();
  if (subclassId === "college-of-lore" && level >= 6) loreDiscoveryIds.forEach((id) => spells.add(id));
  if (subclassId === "college-of-glamour") {
    if (level >= 3) {
      spells.add("charm-person");
      spells.add("mirror-image");
    }
    if (level >= 6) spells.add("command");
  }
  if (level >= 20) {
    spells.add("power-word-heal");
    spells.add("power-word-kill");
  }
  return [...spells];
}

export function manuallyPreparedBardSpells(character: Character, spells: SpellRule[]): string[] {
  const discoveryIds = loreMagicalDiscoverySpellIds(character, spells);
  const automaticIds = bardAutomaticSpellIds(bardClassLevel(character), character.subclasses?.bard, discoveryIds);
  return spells
    .filter((spell) => canChooseBardSpell(spell, bardClassLevel(character), character.subclasses?.bard, discoveryIds) &&
      spell.level > 0 && !automaticIds.includes(spell.id) && (character.preparedSpellIds ?? []).includes(spell.id))
    .map((spell) => spell.id);
}

export function preparedBardSpells(character: Character, spells: SpellRule[]): string[] {
  const level = bardClassLevel(character);
  const discoveryIds = loreMagicalDiscoverySpellIds(character, spells);
  const knownSpellIds = new Set(spells.filter((spell) =>
    canChooseBardSpell(spell, level, character.subclasses?.bard, discoveryIds)
  ).map((spell) => spell.id));
  return [...new Set([
    ...manuallyPreparedBardSpells(character, spells),
    ...bardAutomaticSpellIds(level, character.subclasses?.bard, discoveryIds).filter((id) => knownSpellIds.has(id)),
  ])];
}

/** A Bard can replace at most one prepared spell and one cantrip when gaining a Bard level. */
export function canReplaceBardSpellSelection(character: Character, isCantrip: boolean): boolean {
  const level = bardClassLevel(character);
  if (!level) return false;
  const lastChanged = isCantrip
    ? character.bardCantripReplacementLastChangedAtLevel
    : character.bardSpellReplacementLastChangedAtLevel;
  return lastChanged !== level;
}

/** Adds or removes one player-selected Bard spell without ever auto-preparing anything. */
export function toggleBardSpell(character: Character, spell: SpellRule, spells: SpellRule[]): Character {
  const level = bardClassLevel(character);
  const discoveryIds = loreMagicalDiscoverySpellIds(character, spells);
  if (!level || !canChooseBardSpell(spell, level, character.subclasses?.bard, discoveryIds)) return character;
  if (bardAutomaticSpellIds(level, character.subclasses?.bard, discoveryIds).includes(spell.id)) return character;

  const key = spell.level === 0 ? "spellIds" : "preparedSpellIds";
  const selected = character[key] ?? [];
  if (selected.includes(spell.id)) {
    if (spell.level > 0 && bardAutomaticSpellIds(level, character.subclasses?.bard).includes(spell.id)) return character;
    if (!canReplaceBardSpellSelection(character, spell.level === 0)) return character;
    return spell.level === 0
      ? {
          ...character,
          [key]: selected.filter((id) => id !== spell.id),
          bardCantripReplacementLastChangedAtLevel: level,
        }
      : {
          ...character,
          [key]: selected.filter((id) => id !== spell.id),
          bardSpellReplacementLastChangedAtLevel: level,
        };
  }

  if (spell.level > 0) {
    if (spell.level > Math.min(9, Math.floor((level + 1) / 2))) return character;
    if (manuallyPreparedBardSpells(character, spells).length >= bardPreparationLimit(level)) return character;
  } else if (selectedBardCantrips(character, spells).length >= bardCantripLimit(level)) {
    return character;
  }

  return { ...character, [key]: [...selected, spell.id] };
}


/** Mantle of Majesty lets a Glamour Bard cast Command as a Bonus Action without a slot while concentrating. */
export function canCastCommandWithMantle(bardLevel: number, subclassId: string | undefined, mantleActive: boolean): boolean {
  return bardLevel >= 6 && subclassId === "college-of-glamour" && mantleActive;
}
