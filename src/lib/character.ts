import { ABILITY_IDS, SKILLS, type AbilityId } from "./rules";
import { BACKGROUNDS, CLASSES, SPECIES } from "./rules";

/** 0 = none, 1 = proficient, 2 = expertise */
export type ProfLevel = 0 | 1 | 2;

export interface Attack {
  id: string;
  name: string;
  ability: AbilityId;
  proficient: boolean;
  bonus: number;
  damage: string;
  damageType: string;
}

export interface Character {
  version: 1;
  name: string;
  alignment: string;
  notes: string;
  classId: string;
  level: number;
  speciesId: string;
  backgroundId: string;
  abilityMethod: "standard" | "point-buy" | "manual";
  boostMode: "two" | "three";
  backgroundBoosts: AbilityId[];
  classSkills: string[];
  abilities: Record<AbilityId, number>;
  saves: Record<AbilityId, ProfLevel>;
  skills: Record<string, ProfLevel>;
  acOverride: number | null;
  hp: { current: number; max: number; temp: number };
  speed: number;
  initiativeBonus: number;
  attacks: Attack[];
}

const abilityRecord = <T>(v: T) =>
  Object.fromEntries(ABILITY_IDS.map((a) => [a, v])) as Record<AbilityId, T>;

export function defaultCharacter(): Character {
  const defaults: Record<AbilityId, number> = {
    str: 15,
    dex: 14,
    con: 13,
    int: 12,
    wis: 10,
    cha: 8,
  };
  const background = BACKGROUNDS.find((item) => item.id === "soldier")!;
  const characterClass = CLASSES.find((item) => item.id === "fighter")!;
  const classSkillOptions =
    characterClass.skillOptions === "any"
      ? SKILLS.map((skill) => skill.id)
      : characterClass.skillOptions;
  const classSkills = classSkillOptions
    .filter((skill) => !background.skills.includes(skill))
    .slice(0, characterClass.skillChoices);
  const saves = abilityRecord<ProfLevel>(0);
  for (const ability of characterClass.saves) saves[ability] = 1;
  const character: Character = {
    version: 1,
    name: "Névtelen hős",
    alignment: "neutral",
    notes: "",
    classId: characterClass.id,
    level: 1,
    speciesId: "human",
    backgroundId: background.id,
    abilityMethod: "standard",
    boostMode: "two",
    backgroundBoosts: background.abilities.slice(0, 2),
    classSkills,
    abilities: defaults,
    saves,
    skills: Object.fromEntries(
      SKILLS.map((s) => [
        s.id,
        background.skills.includes(s.id) || classSkills.includes(s.id)
          ? (1 as ProfLevel)
          : (0 as ProfLevel),
      ]),
    ),
    acOverride: null,
    hp: { current: 0, max: 0, temp: 0 },
    speed: 30,
    initiativeBonus: 0,
    attacks: [
      {
        id: "a1",
        name: "Hosszúkard",
        ability: "str",
        proficient: true,
        bonus: 0,
        damage: "1d8",
        damageType: "vágó",
      },
    ],
  };
  const maxHp = maximumHitPoints(character);
  character.hp = { current: maxHp, max: maxHp, temp: 0 };
  return character;
}

export const clampLevel = (l: number) => Math.min(20, Math.max(1, Math.floor(l || 1)));
export const abilityMod = (score: number) => Math.floor((score - 10) / 2);
export const proficiencyBonus = (level: number) => 2 + Math.floor((clampLevel(level) - 1) / 4);

export function backgroundAbilityBonuses(c: Character): Record<AbilityId, number> {
  const bonuses = abilityRecord(0);
  if (c.boostMode === "three") {
    for (const ability of c.backgroundBoosts.slice(0, 3)) bonuses[ability] += 1;
  } else {
    const [first, second] = c.backgroundBoosts;
    if (first) bonuses[first] += 2;
    if (second && second !== first) bonuses[second] += 1;
  }
  return bonuses;
}

export function effectiveAbilities(c: Character): Record<AbilityId, number> {
  const bonuses = backgroundAbilityBonuses(c);
  return Object.fromEntries(ABILITY_IDS.map((a) => [a, c.abilities[a] + bonuses[a]])) as Record<
    AbilityId,
    number
  >;
}

export function maximumHitPoints(c: Character): number {
  const hitDie = CLASSES.find((item) => item.id === c.classId)?.hitDie ?? 8;
  const conModifier = abilityMod(effectiveAbilities(c).con);
  const firstLevel = Math.max(1, hitDie + conModifier);
  const laterLevels = Math.max(1, Math.ceil(hitDie / 2) + 1 + conModifier);
  return firstLevel + (c.level - 1) * laterLevels;
}

export function saveBonus(c: Character, a: AbilityId) {
  return abilityMod(effectiveAbilities(c)[a]) + (c.saves[a] ?? 0) * proficiencyBonus(c.level);
}
export function skillBonus(c: Character, skillId: string) {
  const def = SKILLS.find((s) => s.id === skillId);
  if (!def) return 0;
  return (
    abilityMod(effectiveAbilities(c)[def.ability]) +
    (c.skills[skillId] ?? 0) * proficiencyBonus(c.level)
  );
}
export const initiative = (c: Character) =>
  abilityMod(effectiveAbilities(c).dex) + c.initiativeBonus;
export const passivePerception = (c: Character) => 10 + skillBonus(c, "perception");
export function attackBonus(c: Character, atk: Attack) {
  return (
    abilityMod(effectiveAbilities(c)[atk.ability]) +
    (atk.proficient ? proficiencyBonus(c.level) : 0) +
    atk.bonus
  );
}
/** Damage formula with the ability modifier added (2024 rules). */
export function damageFormula(c: Character, atk: Attack) {
  const mod = abilityMod(effectiveAbilities(c)[atk.ability]);
  const base = atk.damage.trim() || "0";
  return mod === 0 ? base : `${base}${mod > 0 ? "+" : ""}${mod}`;
}
export const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

/** Merge unknown/partial data (imports, old saves) onto defaults. */
export function normalizeCharacter(raw: unknown): Character | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Character>;
  const d = defaultCharacter();
  const classId = CLASSES.some((item) => item.id === r.classId) ? r.classId! : d.classId;
  const speciesId = SPECIES.some((item) => item.id === r.speciesId) ? r.speciesId! : d.speciesId;
  const backgroundId = BACKGROUNDS.some((item) => item.id === r.backgroundId)
    ? r.backgroundId!
    : d.backgroundId;
  const background = BACKGROUNDS.find((item) => item.id === backgroundId)!;
  const validLevels = (value: unknown, fallback: Record<string, ProfLevel>) =>
    Object.fromEntries(
      Object.entries(fallback).map(([key, defaultValue]) => {
        const candidate = (value as Record<string, unknown> | undefined)?.[key];
        return [
          key,
          candidate === 1 || candidate === 2 ? candidate : candidate === 0 ? 0 : defaultValue,
        ];
      }),
    );
  const rawAbilities = r.abilities as Record<string, unknown> | undefined;
  const abilities = Object.fromEntries(
    ABILITY_IDS.map((ability) => {
      const value = rawAbilities?.[ability];
      return [
        ability,
        typeof value === "number" && Number.isFinite(value)
          ? Math.min(20, Math.max(1, Math.floor(value)))
          : d.abilities[ability],
      ];
    }),
  ) as Record<AbilityId, number>;
  const abilityMethod =
    r.abilityMethod === "point-buy" || r.abilityMethod === "manual"
      ? r.abilityMethod
      : d.abilityMethod;
  const boostMode = r.boostMode === "three" ? "three" : "two";
  const backgroundBoosts = Array.isArray(r.backgroundBoosts)
    ? [
        ...new Set(
          r.backgroundBoosts.filter((a): a is AbilityId =>
            background.abilities.includes(a as AbilityId),
          ),
        ),
      ].slice(0, boostMode === "three" ? 3 : 2)
    : d.backgroundBoosts;
  const selectedClass = CLASSES.find((item) => item.id === classId)!;
  const availableClassSkills =
    selectedClass.skillOptions === "any"
      ? SKILLS.map((skill) => skill.id)
      : selectedClass.skillOptions;
  const classSkills = Array.isArray(r.classSkills)
    ? [
        ...new Set(
          r.classSkills.filter(
            (skill): skill is string =>
              typeof skill === "string" && availableClassSkills.includes(skill),
          ),
        ),
      ].slice(0, selectedClass.skillChoices)
    : availableClassSkills
        .filter((skill) => !background.skills.includes(skill))
        .slice(0, selectedClass.skillChoices);
  const skills = validLevels(r.skills, d.skills) as Record<string, ProfLevel>;
  for (const skill of background.skills)
    skills[skill] = Math.max(skills[skill] ?? 0, 1) as ProfLevel;
  for (const skill of classSkills) skills[skill] = Math.max(skills[skill] ?? 0, 1) as ProfLevel;
  return {
    ...d,
    ...r,
    version: 1,
    name: typeof r.name === "string" ? r.name : d.name,
    alignment: typeof r.alignment === "string" ? r.alignment : d.alignment,
    notes: typeof r.notes === "string" ? r.notes : d.notes,
    classId,
    speciesId,
    backgroundId,
    level: clampLevel(Number(r.level ?? d.level)),
    abilityMethod,
    boostMode,
    backgroundBoosts: backgroundBoosts.length
      ? backgroundBoosts
      : background.abilities.slice(0, boostMode === "three" ? 3 : 2),
    classSkills,
    abilities,
    saves: validLevels(r.saves, d.saves) as Record<AbilityId, ProfLevel>,
    skills,
    acOverride:
      typeof r.acOverride === "number" && Number.isFinite(r.acOverride)
        ? Math.min(40, Math.max(1, Math.floor(r.acOverride)))
        : typeof (r as { ac?: unknown }).ac === "number" && (r as { ac: number }).ac !== 10
          ? Math.min(40, Math.max(1, Math.floor((r as { ac: number }).ac)))
          : null,
    speed: SPECIES.find((item) => item.id === speciesId)?.speed ?? d.speed,
    hp: {
      ...d.hp,
      current:
        typeof r.hp?.current === "number" ? Math.max(0, Math.floor(r.hp.current)) : d.hp.current,
      temp: typeof r.hp?.temp === "number" ? Math.max(0, Math.floor(r.hp.temp)) : d.hp.temp,
    },
    attacks: Array.isArray(r.attacks) ? r.attacks : d.attacks,
  };
}
