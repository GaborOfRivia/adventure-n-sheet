import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";

// PHB 2024 Druid spells that are already represented in the shared catalogue.
// The catalogue is expanded in spell-data batches; this compatibility list ensures
// entries without class metadata are still recognized correctly.
const DRUID_SPELL_IDS = new Set([
  "druidcraft",
  "elementalism",
  "guidance",
  "mending",
  "message",
  "poison-spray",
  "produce-flame",
  "resistance",
  "shillelagh",
  "spare-the-dying",
  "starry-wisp",
  "thorn-whip",
  "thunderclap",
  "animal-friendship",
  "charm-person",
  "create-or-destroy-water",
  "cure-wounds",
  "detect-magic",
  "detect-poison-and-disease",
  "entangle",
  "faerie-fire",
  "fog-cloud",
  "goodberry",
  "healing-word",
  "ice-knife",
  "jump",
  "longstrider",
  "protection-from-evil-and-good",
  "purify-food-and-drink",
  "speak-with-animals",
  "thunderwave",
  "aid",
  "animal-messenger",
  "augury",
  "barkskin",
  "beast-sense",
  "continual-flame",
  "darkvision",
  "enhance-ability",
  "enlarge-reduce",
  "find-traps",
  "flame-blade",
  "flaming-sphere",
  "gust-of-wind",
  "heat-metal",
  "hold-person",
  "lesser-restoration",
  "locate-animals-or-plants",
  "locate-object",
  "moonbeam",
  "pass-without-trace",
  "protection-from-poison",
  "spike-growth",
  "summon-beast",
  "aura-of-vitality",
  "call-lightning",
  "conjure-animals",
  "daylight",
  "dispel-magic",
  "elemental-weapon",
  "feign-death",
  "meld-into-stone",
  "plant-growth",
  "protection-from-energy",
  "revivify",
  "sleet-storm",
  "speak-with-plants",
  "summon-fey",
  "water-breathing",
  "water-walk",
  "wind-wall",
  "blight",
  "charm-monster",
  "confusion",
  "conjure-minor-elementals",
  "conjure-woodland-beings",
  "control-water",
  "divination",
  "dominate-beast",
  "fire-shield",
  "fount-of-moonlight",
  "freedom-of-movement",
  "giant-insect",
  "grasping-vine",
  "hallucinatory-terrain",
  "ice-storm",
  "locate-creature",
  "polymorph",
  "stone-shape",
  "stoneskin",
  "summon-elemental",
  "wall-of-fire",
  "antilife-shell",
  "awaken",
  "commune-with-nature",
  "cone-of-cold",
  "conjure-elemental",
  "contagion",
  "geas",
  "greater-restoration",
  "insect-plague",
  "mass-cure-wounds",
  "planar-binding",
  "reincarnate",
  "scrying",
  "tree-stride",
  "wall-of-stone",
  "conjure-fey",
  "find-the-path",
  "flesh-to-stone",
  "heal",
  "heroes-feast",
  "move-earth",
  "sunbeam",
  "transport-via-plants",
  "wall-of-thorns",
  "wind-walk",
  "fire-storm",
  "mirage-arcane",
  "plane-shift",
  "regenerate",
  "reverse-gravity",
  "symbol",
  "animal-shapes",
  "antipathy-sympathy",
  "befuddlement",
  "control-weather",
  "earthquake",
  "incendiary-cloud",
  "sunburst",
  "tsunami",
  "foresight",
  "shapechange",
  "storm-of-vengeance",
  "true-resurrection"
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
  return (classes?.some((id) => id.toLowerCase() === "druid") ?? false) || DRUID_SPELL_IDS.has(spell.id);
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

export type DruidLandType = "arid" | "polar" | "temperate" | "tropical";

const LAND_CIRCLE_SPELLS: Record<DruidLandType, { level: number; ids: string[] }[]> = {
  arid: [
    { level: 3, ids: ["blur", "burning-hands", "fire-bolt"] },
    { level: 5, ids: ["fireball"] },
    { level: 7, ids: ["blight"] },
    { level: 9, ids: ["wall-of-stone"] },
  ],
  polar: [
    { level: 3, ids: ["fog-cloud", "hold-person", "ray-of-frost"] },
    { level: 5, ids: ["sleet-storm"] },
    { level: 7, ids: ["ice-storm"] },
    { level: 9, ids: ["cone-of-cold"] },
  ],
  temperate: [
    { level: 3, ids: ["misty-step", "shocking-grasp", "sleep"] },
    { level: 5, ids: ["lightning-bolt"] },
    { level: 7, ids: ["freedom-of-movement"] },
    { level: 9, ids: ["tree-stride"] },
  ],
  tropical: [
    { level: 3, ids: ["acid-splash", "ray-of-sickness", "web"] },
    { level: 5, ids: ["stinking-cloud"] },
    { level: 7, ids: ["polymorph"] },
    { level: 9, ids: ["insect-plague"] },
  ],
};

export function druidLandCircleSpellIds(level: number, landType?: DruidLandType): string[] {
  if (!landType) return [];
  return LAND_CIRCLE_SPELLS[landType].filter((tier) => level >= tier.level).flatMap((tier) => tier.ids);
}

export function druidAutomaticSpellIds(
  level: number,
  subclassId?: string,
  landType?: DruidLandType,
): string[] {
  const ids = level >= 1 ? ["speak-with-animals"] : [];
  if (subclassId === "circle-of-the-stars") {
    if (level >= 3) ids.push("guidance", "guiding-bolt");
  } else if (subclassId === "circle-of-the-sea") {
    if (level >= 3) ids.push("fog-cloud", "gust-of-wind", "ray-of-frost", "shatter", "thunderwave");
    if (level >= 5) ids.push("lightning-bolt", "water-breathing");
    if (level >= 7) ids.push("control-water", "ice-storm");
    if (level >= 9) ids.push("conjure-elemental", "hold-monster");
  } else if (subclassId === "circle-of-the-moon") {
    if (level >= 3) ids.push("cure-wounds", "moonbeam", "starry-wisp");
    if (level >= 5) ids.push("conjure-animals");
    if (level >= 7) ids.push("fount-of-moonlight");
    if (level >= 9) ids.push("mass-cure-wounds");
  } else if (subclassId === "circle-of-the-land" && landType) {
    for (const tier of LAND_CIRCLE_SPELLS[landType]) {
      if (level >= tier.level) ids.push(...tier.ids);
    }
  }
  return [...new Set(ids)];
}

export function canCastDruidSpell(character: Character, spell: SpellRule, automaticIds: string[] = []): boolean {
  if (!isDruidSpell(spell) && !automaticIds.includes(spell.id)) return false;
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


export function druidCantripRangeWithPotentSpellcasting(
  range: string,
  druidLevel: number,
  elementalFuryChoice: "potent-spellcasting" | "primal-strike" | undefined,
): string {
  if (druidLevel < 15 || elementalFuryChoice !== "potent-spellcasting") return range;
  const match = range.trim().match(/^(\d+(?:\.\d+)?)\s*(láb|feet|ft\.?)$/i);
  if (!match || Number(match[1]) < 10) return range;
  return `${Number(match[1]) + 300} ${match[2]}`;
}
