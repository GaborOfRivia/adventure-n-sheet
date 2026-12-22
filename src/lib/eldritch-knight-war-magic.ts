import type { Character, EldritchKnightAttackAction, EldritchKnightAttackSource } from "./character";
import type { SpellRule } from "@/types/rules";
import { hasIncapacitatingCondition } from "./engine";
import { eldritchKnightLevel, isWizardSpell } from "./eldritch-knight-spellbook";

export function eldritchKnightAttackCount(fighterLevel: number): number {
  return fighterLevel >= 20 ? 4 : fighterLevel >= 11 ? 3 : fighterLevel >= 5 ? 2 : 1;
}

export function hasEldritchKnightWarMagic(character: Character): boolean {
  return character.subclasses?.fighter === "eldritch-knight" && eldritchKnightLevel(character) >= 7;
}

/** Exact one-action casting times only; not bonus actions, reactions or rituals. */
export function isOneActionCastingTime(castingTime: string): boolean {
  return /^(?:1\s+)?(?:akció|action)(?:\s*\(1\s+(?:akció|action)\))?$/i.test(castingTime.trim());
}

export function isEldritchKnightWarMagicCantrip(character: Character, spell: SpellRule): boolean {
  return hasEldritchKnightWarMagic(character) && spell.level === 0 && isWizardSpell(spell) &&
    isOneActionCastingTime(spell.castingTime) && (character.fighterEldritchKnightCantripIds ?? []).includes(spell.id);
}

export function eldritchKnightAttackActionState(character: Character, source: EldritchKnightAttackSource): EldritchKnightAttackAction | undefined {
  return character.fighterEldritchKnightAttackActions?.[source];
}

export function eldritchKnightAttackActionRemaining(character: Character, source: EldritchKnightAttackSource): number {
  const count = eldritchKnightAttackCount(eldritchKnightLevel(character));
  const used = eldritchKnightAttackActionState(character, source)?.used ?? 0;
  return Math.max(0, count - used);
}

export function canUseEldritchKnightAttackAction(character: Character, source: EldritchKnightAttackSource): boolean {
  if (!hasEldritchKnightWarMagic(character) || character.fighterChampionTurnStarted !== true ||
      character.hp.current <= 0 || hasIncapacitatingCondition(character.conditions)) return false;
  if (source !== "normal" && source !== "surge") return false;
  if (source === "surge" && character.fighterActionSurgeUsedThisTurn !== true) return false;
  if (source === "normal" && character.turnActionUsage?.action === true && !eldritchKnightAttackActionState(character, source)) return false;
  return eldritchKnightAttackActionRemaining(character, source) > 0;
}

export function canUseEldritchKnightWarMagic(character: Character, spell: SpellRule, source: EldritchKnightAttackSource): boolean {
  return canUseEldritchKnightAttackAction(character, source) &&
    !eldritchKnightAttackActionState(character, source)?.warMagicUsed &&
    !character.barbarianRageActive && !character.activeWildShapeFormId &&
    isEldritchKnightWarMagicCantrip(character, spell);
}

/** Applies exactly one attack to the chosen Attack action, without using a bonus action or reaction.
 * The cantrip replaces the attack, and can be used once per Attack action (not once per turn).
 */
export function consumeEldritchKnightAttack(character: Character, source: EldritchKnightAttackSource, cantrip?: SpellRule): Character {
  if (cantrip ? !canUseEldritchKnightWarMagic(character, cantrip, source) : !canUseEldritchKnightAttackAction(character, source)) return character;
  const previous = eldritchKnightAttackActionState(character, source) ?? { used: 0, warMagicUsed: false };
  return {
    ...character,
    fighterEldritchKnightAttackActions: {
      ...character.fighterEldritchKnightAttackActions,
      [source]: { used: previous.used + 1, warMagicUsed: previous.warMagicUsed || !!cantrip },
    },
    turnActionUsage: {
      action: source === "normal" || character.turnActionUsage?.action === true,
      bonusAction: character.turnActionUsage?.bonusAction === true,
      reaction: character.turnActionUsage?.reaction === true,
    },
  };
}

export function resetEldritchKnightAttackActions(): Pick<Character, "fighterEldritchKnightAttackActions"> {
  return { fighterEldritchKnightAttackActions: {} };
}
