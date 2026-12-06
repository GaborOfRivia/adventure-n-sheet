import skillsData from "@/data/rules/skills.json";
import classesData from "@/data/rules/classes.json";
import speciesData from "@/data/rules/species.json";
import backgroundsData from "@/data/rules/backgrounds.json";
import abilitiesData from "@/data/rules/abilities.json";
import characterOptionsData from "@/data/rules/character-options.json";

export type AbilityId = "str" | "dex" | "con" | "int" | "wis" | "cha";
export interface SkillDef {
  id: string;
  name: string;
  ability: AbilityId;
}
export interface ClassDef {
  id: string;
  name: string;
  hitDie: number;
  primary: AbilityId[];
  saves: AbilityId[];
  skillChoices: number;
  skillOptions: string[] | "any";
}
export interface SpeciesDef {
  id: string;
  name: string;
  size: string;
  speed: number;
}
export interface BackgroundDef {
  id: string;
  name: string;
  abilities: AbilityId[];
  skills: string[];
  feat: string;
}
export interface AbilityDef {
  id: AbilityId;
  name: string;
  short: string;
}
export interface CharacterOptions {
  alignments: { id: string; name: string }[];
  standardArray: number[];
  pointBuyCosts: Record<string, number>;
  pointBuyBudget: number;
}

export const SKILLS = skillsData as SkillDef[];
export const CLASSES = classesData as ClassDef[];
export const SPECIES = speciesData as SpeciesDef[];
export const BACKGROUNDS = backgroundsData as BackgroundDef[];
export const ABILITIES = abilitiesData as AbilityDef[];
export const CHARACTER_OPTIONS = characterOptionsData as CharacterOptions;
export const ABILITY_IDS: AbilityId[] = ["str", "dex", "con", "int", "wis", "cha"];

export const abilityName = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.name ?? id;
export const abilityShort = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.short ?? id;
