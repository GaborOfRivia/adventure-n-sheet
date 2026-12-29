import type { Character } from "./character";
import type { SpellRule } from "@/types/rules";
import { eldritchKnightCantripLimit, eldritchKnightPreparationLimit, eldritchKnightCanPrepareSpell, isWizardSpell } from "./eldritch-knight-spellbook";

export function trickLevel(c: Character) {
  const n = c.classLevels.find(row => row.classId === "rogue")?.level ?? 0;
  return n >= 3 && c.subclasses?.rogue === "arcane-trickster" ? n : 0;
}

export function selection(c: Character, spells: SpellRule[], cantrip: boolean) {
  const n = trickLevel(c);
  const limit = cantrip ? eldritchKnightCantripLimit(n) : eldritchKnightPreparationLimit(n);
  const options = spells.filter(s => cantrip
    ? n && s.level === 0 && s.id !== "mage-hand" && isWizardSpell(s)
    : eldritchKnightCanPrepareSpell(s,n));
  const ids = new Set(options.map(s => s.id));
  const saved = cantrip ? c.trickCantrips : c.trickPrepared;
  const chosen = [...new Set(saved)].filter(id => ids.has(id)).slice(0,limit);
  const changed = cantrip ? c.trickCantripLevel : c.trickPreparedLevel;
  return {limit, options, chosen, replace: n > 3 && (changed ?? 0) < n};
}

export function choose(c: Character, spells: SpellRule[], cantrip: boolean, id: string, old = "") {
  const {limit,options,chosen,replace} = selection(c,spells,cantrip);
  if (!options.some(s => s.id === id) || chosen.includes(id)) return c;
  if (old ? !replace || !chosen.includes(old) : chosen.length >= limit) return c;
  const next = old ? chosen.map(x => x === old ? id : x) : [...chosen,id];
  return cantrip
    ? {...c,trickCantrips:next,trickCantripLevel:old ? trickLevel(c) : c.trickCantripLevel}
    : {...c,trickPrepared:next,trickPreparedLevel:old ? trickLevel(c) : c.trickPreparedLevel};
}

export function trickIds(c: Character, spells: SpellRule[], maxSlot: number) {
  const n = trickLevel(c);
  const ids = new Set<string>();
  if (!n) return ids;
  ids.add("mage-hand");
  for (const kind of [true,false]) for (const id of selection(c,spells,kind).chosen) ids.add(id);
  const stolen = spells.find(s => s.id === c.trickStolen);
  if (n >= 17 && stolen && stolen.level >= 1 && stolen.level <= maxSlot) ids.add(stolen.id);
  return ids;
}

export function steal(c: Character, spell: SpellRule, maxSlot: number, failed: boolean): Character {
  if (trickLevel(c) < 17 || c.trickSpent || c.turnActionUsage?.reaction) return c;
  const taken = failed && spell.level >= 1 && spell.level <= maxSlot;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true},
    trickSpent:taken,trickStolen:taken ? spell.id : undefined};
}
