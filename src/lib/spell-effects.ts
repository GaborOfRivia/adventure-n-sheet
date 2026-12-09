import { advanceSpellDuration } from "./spell-duration";

export interface ActiveSpellEffect {
  spellId: string;
  name: string;
  duration?: string;
  remainingSeconds: number;
}

/** Keep one tracked instance per spell; recasting refreshes its duration instead of stacking it. */
export function addActiveSpellEffect(
  effects: ActiveSpellEffect[] = [],
  effect: ActiveSpellEffect,
): ActiveSpellEffect[] {
  return [...effects.filter((active) => active.spellId !== effect.spellId), effect].slice(-30);
}

export function advanceActiveSpellEffect(
  effects: ActiveSpellEffect[],
  spellId: string,
  elapsedSeconds: number,
): ActiveSpellEffect[] {
  return effects.flatMap((effect) => {
    if (effect.spellId !== spellId) return [effect];
    const remainingSeconds = advanceSpellDuration(effect.remainingSeconds, elapsedSeconds);
    return remainingSeconds > 0 ? [{ ...effect, remainingSeconds }] : [];
  });
}

export function removeActiveSpellEffect(
  effects: ActiveSpellEffect[],
  spellId: string,
): ActiveSpellEffect[] {
  return effects.filter((effect) => effect.spellId !== spellId);
}
