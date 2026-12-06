import { ABILITY_IDS, SKILLS, type AbilityId } from "./rules";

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
  classId: string;
  level: number;
  speciesId: string;
  backgroundId: string;
  abilities: Record<AbilityId, number>;
  saves: Record<AbilityId, ProfLevel>;
  skills: Record<string, ProfLevel>;
  ac: number;
  hp: { current: number; max: number; temp: number };
  speed: number;
  initiativeBonus: number;
  attacks: Attack[];
}

const abilityRecord = <T,>(v: T) =>
  Object.fromEntries(ABILITY_IDS.map((a) => [a, v])) as Record<AbilityId, T>;

export function defaultCharacter(): Character {
  return {
    version: 1,
    name: "Névtelen hős",
    classId: "fighter",
    level: 1,
    speciesId: "human",
    backgroundId: "soldier",
    abilities: abilityRecord(10),
    saves: { ...abilityRecord<ProfLevel>(0), str: 1, con: 1 },
    skills: Object.fromEntries(SKILLS.map((s) => [s.id, 0 as ProfLevel])),
    ac: 10,
    hp: { current: 10, max: 10, temp: 0 },
    speed: 30,
    initiativeBonus: 0,
    attacks: [
      { id: "a1", name: "Hosszúkard", ability: "str", proficient: true, bonus: 0, damage: "1d8", damageType: "vágó" },
    ],
  };
}

export const clampLevel = (l: number) => Math.min(20, Math.max(1, Math.floor(l || 1)));
export const abilityMod = (score: number) => Math.floor((score - 10) / 2);
export const proficiencyBonus = (level: number) => 2 + Math.floor((clampLevel(level) - 1) / 4);

export function saveBonus(c: Character, a: AbilityId) {
  return abilityMod(c.abilities[a]) + (c.saves[a] ?? 0) * proficiencyBonus(c.level);
}
export function skillBonus(c: Character, skillId: string) {
  const def = SKILLS.find((s) => s.id === skillId);
  if (!def) return 0;
  return abilityMod(c.abilities[def.ability]) + (c.skills[skillId] ?? 0) * proficiencyBonus(c.level);
}
export const initiative = (c: Character) => abilityMod(c.abilities.dex) + c.initiativeBonus;
export const passivePerception = (c: Character) => 10 + skillBonus(c, "perception");
export function attackBonus(c: Character, atk: Attack) {
  return abilityMod(c.abilities[atk.ability]) + (atk.proficient ? proficiencyBonus(c.level) : 0) + atk.bonus;
}
/** Damage formula with the ability modifier added (2024 rules). */
export function damageFormula(c: Character, atk: Attack) {
  const mod = abilityMod(c.abilities[atk.ability]);
  const base = atk.damage.trim() || "0";
  return mod === 0 ? base : `${base}${mod > 0 ? "+" : ""}${mod}`;
}
export const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

/** Merge unknown/partial data (imports, old saves) onto defaults. */
export function normalizeCharacter(raw: unknown): Character | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Character>;
  const d = defaultCharacter();
  return {
    ...d,
    ...r,
    version: 1,
    level: clampLevel(Number(r.level ?? d.level)),
    abilities: { ...d.abilities, ...(r.abilities ?? {}) },
    saves: { ...d.saves, ...(r.saves ?? {}) },
    skills: { ...d.skills, ...(r.skills ?? {}) },
    hp: { ...d.hp, ...(r.hp ?? {}) },
    attacks: Array.isArray(r.attacks) ? r.attacks : d.attacks,
  };
}
