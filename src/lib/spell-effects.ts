import { advanceSpellDuration } from "./spell-duration";
import { DAMAGE_TYPES, type ActiveDefense, type DamageType } from "./character";

export interface ActiveSpellEffect {
  realityReady?:boolean;
  sharedWithBeast?: boolean;
  arrowsLeft?: number;
  spellId: string;
  name: string;
  duration?: string;
  remainingSeconds: number;
  targetIsSelf?: boolean;
  targetName?: string;
  damageType?: DamageType;
  slotLevel?: number;
  hpBonus?: number;
  curseOption?: "ability" | "attacks" | "dodge" | "extraDamage";
  curseAbility?: "str" | "dex" | "con" | "int" | "wis" | "cha";
}

/** Keep one tracked instance per spell; recasting refreshes its duration instead of stacking it. */
export function addActiveSpellEffect(
  effects: ActiveSpellEffect[] = [],
  effect: ActiveSpellEffect,
): ActiveSpellEffect[] {
  const previous = effects.find((active) => active.spellId === effect.spellId);
  const refreshed: ActiveSpellEffect = {
    ...effect,
    ...(effect.targetIsSelf === undefined && previous?.targetIsSelf === true ? { targetIsSelf: true } : {}),
    ...(effect.targetName === undefined && previous?.targetName ? { targetName: previous.targetName } : {}),
    ...(effect.damageType === undefined && previous?.damageType ? { damageType: previous.damageType } : {}),
  };
  return [...effects.filter((active) => active.spellId !== effect.spellId), refreshed].slice(-30);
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

/** Build spell-granted defenses for effects explicitly applied to this character. */
export function syncSpellDefenses(
  defenses: ActiveDefense[] = [],
  effect: ActiveSpellEffect,
): ActiveDefense[] {
  const withoutThisSpell = defenses.filter(
    (defense) => !(defense.source === "spell" && defense.sourceId === effect.spellId),
  );
  if (!effect.targetIsSelf && effect.spellId !== "aura-of-life" && effect.spellId !== "aura-of-purity") return withoutThisSpell;

  let damageTypes: DamageType[] = [];
  if (effect.spellId === "protection-from-poison") damageTypes = ["poison"];
  if (effect.spellId === "stoneskin") damageTypes = ["bludgeoning", "piercing", "slashing"];
  if (effect.spellId === "fire-shield" && (effect.damageType === "cold" || effect.damageType === "fire")) damageTypes = [effect.damageType];
  if (effect.spellId === "aura-of-life") damageTypes = ["necrotic"];
  if (effect.spellId === "aura-of-purity") damageTypes = ["poison"];
  if (effect.spellId === "protection-from-energy" && effect.damageType) damageTypes = [effect.damageType];
  if (effect.spellId === "warding-bond") damageTypes = [...DAMAGE_TYPES];
  if (effect.spellId === "feign-death") damageTypes = DAMAGE_TYPES.filter((damageType) => damageType !== "psychic");

  const additions: ActiveDefense[] = damageTypes.map((damageType) => ({
    id: `spell:${effect.spellId}:${damageType}`,
    kind: "resistance",
    damageType,
    active: true,
    source: "spell",
    sourceId: effect.spellId,
    remainingSeconds: effect.remainingSeconds,
  }));
  return [...withoutThisSpell, ...additions].slice(-40);
}

/** Remove defenses created by a spell when its effect ends. */
export function removeSpellDefenses(defenses: ActiveDefense[] = [], spellId: string): ActiveDefense[] {
  return defenses.filter((defense) => !(defense.source === "spell" && defense.sourceId === spellId));
}


/** Aid grants +5 current and maximum HP per slot level above 2, for the spell's duration. */
export function aidHitPointBonus(slotLevel: number): number {
  return 5 * Math.max(1, Math.floor(slotLevel) - 1);
}

export interface HitPointValues {
  current: number;
  max: number;
  temp: number;
}

/** Apply or adjust Aid's HP increase without stacking a recast. */
export function adjustAidHitPoints(hp: HitPointValues, delta: number): HitPointValues {
  if (!Number.isFinite(delta) || delta === 0) return hp;
  return {
    ...hp,
    current: Math.max(0, hp.current + delta),
    max: Math.max(1, hp.max + delta),
  };
}

export function triggerCordon(effects:ActiveSpellEffect[]){
  return effects.flatMap(e=>{
    if(e.spellId!=="cordon-of-arrows"||!e.arrowsLeft)return [e];
    return e.arrowsLeft===1?[]:[{...e,arrowsLeft:e.arrowsLeft-1}];
  });
}
export const messengerHours=(slot:number)=>24+48*(slot-2);
