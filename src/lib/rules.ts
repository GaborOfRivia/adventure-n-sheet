import skillsData from "@/data/rules/skills.json";
import abilitiesData from "@/data/rules/abilities.json";
import characterOptionsData from "@/data/rules/character-options.json";
import srdContentData from "@/data/rules/srd-content.json";
import bardPhbContentData from "@/data/rules/bard-phb-2024.json";
import druidPhbContentData from "@/data/rules/druid-phb-2024.json";
import fighterPhbContentData from "@/data/rules/fighter-phb-2024.json";
import utilityPhbContentData from "@/data/rules/utility-phb-2024.json";
import {
  contentPackSchema,
  type BackgroundRule,
  type ClassRule,
  type ContentPack,
  type RuleFeature,
  type SpeciesRule,
} from "@/types/rules";

export type AbilityId = "str" | "dex" | "con" | "int" | "wis" | "cha";
export interface SkillDef {
  id: string;
  name: string;
  ability: AbilityId;
}
export interface ClassDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  hitDie: number;
  primary: AbilityId[];
  saves: AbilityId[];
  skillChoices: number;
  skillOptions: string[] | "any";
  casterType: "full" | "half" | "third" | "pact" | "none";
  spellcastingAbility?: AbilityId;
}
export interface SpeciesDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  size: string;
  speed: number;
}
export interface BackgroundDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  abilities: AbilityId[];
  skills: string[];
  featId?: string;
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

const BASE_SRD_CONTENT: ContentPack = contentPackSchema.parse(srdContentData);
const FIGHTER_PHB_CONTENT: ContentPack = contentPackSchema.parse(fighterPhbContentData);
export const SRD_CONTENT: ContentPack = contentPackSchema.parse({
  ...BASE_SRD_CONTENT,
  classes: BASE_SRD_CONTENT.classes.map((rule) =>
    rule.id === "fighter" ? FIGHTER_PHB_CONTENT.classes[0] ?? rule : rule,
  ),
  subclasses: [
    ...BASE_SRD_CONTENT.subclasses.filter((rule) => rule.classId !== "fighter"),
    ...FIGHTER_PHB_CONTENT.subclasses,
  ],
  feats: [...BASE_SRD_CONTENT.feats, ...FIGHTER_PHB_CONTENT.feats],
});
const BARD_PHB_CONTENT: ContentPack = contentPackSchema.parse(bardPhbContentData);
const DRUID_PHB_CONTENT: ContentPack = contentPackSchema.parse(druidPhbContentData);
const UTILITY_PHB_CONTENT: ContentPack = contentPackSchema.parse(utilityPhbContentData);
export const SKILLS = skillsData as SkillDef[];
export function toClassDef(rule: ClassRule): ClassDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    hitDie: rule.hitDie,
    primary: rule.primaryAbilities,
    saves: rule.savingThrows,
    skillChoices: rule.skillChoices,
    skillOptions: rule.skillOptions,
    casterType: rule.spellcasting?.casterType ?? "none",
    ...(rule.spellcasting?.ability ? { spellcastingAbility: rule.spellcasting.ability } : {}),
  };
}
export function toSpeciesDef(rule: SpeciesRule): SpeciesDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    size: rule.size,
    speed: rule.speed,
  };
}
export function toBackgroundDef(rule: BackgroundRule, content: ContentPack): BackgroundDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    abilities: rule.abilityOptions,
    skills: rule.skills,
    ...(rule.featId ? { featId: rule.featId } : {}),
    feat: content.feats.find((feat) => feat.id === rule.featId)?.name ?? "",
  };
}
export const CLASSES: ClassDef[] = SRD_CONTENT.classes.map(toClassDef);
export const SPECIES: SpeciesDef[] = SRD_CONTENT.species.map(toSpeciesDef);
export const BACKGROUNDS: BackgroundDef[] = SRD_CONTENT.backgrounds.map((rule) =>
  toBackgroundDef(rule, SRD_CONTENT),
);
export const SUBCLASSES = SRD_CONTENT.subclasses;
export const FEATS = SRD_CONTENT.feats;
export const ITEMS = SRD_CONTENT.items;
const spellContentPacks: ContentPack["spells"][] = [
  SRD_CONTENT.spells,
  BARD_PHB_CONTENT.spells,
  DRUID_PHB_CONTENT.spells,
  UTILITY_PHB_CONTENT.spells,
];

export const SPELLS = (() => {
  const catalogue = new Map<string, ContentPack["spells"][number]>();

  for (const spell of spellContentPacks.flat()) {
    const existing = catalogue.get(spell.id);
    if (!existing) {
      catalogue.set(spell.id, spell);
      continue;
    }

    catalogue.set(spell.id, {
      ...existing,
      ...spell,
      classes: [...new Set([...(existing.classes ?? []), ...(spell.classes ?? [])])],
      classIds: [...new Set([...(existing.classIds ?? []), ...(spell.classIds ?? [])])],
    });
  }

  return [...catalogue.values()];
})();

/** Display a localized spell name together with its original English title. */
export function spellDisplayName(spell: Pick<import("@/types/rules").SpellRule, "id" | "name" | "englishName">): string {
  const englishName = spell.englishName ?? spell.id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return `${spell.name} (${englishName})`;
}

export const ABILITIES = abilitiesData as AbilityDef[];
export const CHARACTER_OPTIONS = characterOptionsData as CharacterOptions;
export const ABILITY_IDS: AbilityId[] = ["str", "dex", "con", "int", "wis", "cha"];

export const abilityName = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.name ?? id;
export const abilityShort = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.short ?? id;
