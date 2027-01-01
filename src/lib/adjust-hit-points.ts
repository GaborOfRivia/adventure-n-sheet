import {absorbWard} from "./abjurer";
import type { Character } from "./character";
import { shouldEndDruidFormsOnZeroHitPoints } from "./wild-shape";

export function adjustHitPoints(current: Character, maxHp: number, type: "damage" | "healing", amount: number): Character {
  if (!Number.isSafeInteger(amount) || amount <= 0) return current;
  if (type === "healing") {
    const healed = Math.min(maxHp, current.hp.current + amount);
    return {
      ...current,
      hp: { ...current.hp, current: healed },
      resources: {
        ...current.resources,
        ...(healed > 0 ? { deathSaves: { successes: 0, failures: 0 } } : {}),
      },
    };
  }
  const ward=absorbWard(current,amount);
  current=ward.next;
  amount=ward.remaining;
  if(!amount)return current;
  const absorbedByTempHp = Math.min(current.hp.temp, amount);
  const remainingDamage = amount - absorbedByTempHp;
  const self=current.mutation?.self;
  if(self?.temp&&absorbedByTempHp){
    const temp=self.temp===current.hp.temp?self.temp-absorbedByTempHp:0;
    current={...current,mutation:{...current.mutation,self:{...self,temp:temp||undefined}}};
  }
  const instantDeath =
    current.hp.current > 0 &&
    remainingDamage >= current.hp.current + maxHp;
  const nextCurrentHp = Math.max(0, current.hp.current - remainingDamage);
  if (current.sentinelArmed && !current.sentinelSpent && current.hp.current > 0 &&
      nextCurrentHp === 0 && !instantDeath && current.subclasses?.paladin === "oath-of-the-ancients") {
    const level = current.classLevels.find(row => row.classId === "paladin")?.level ?? 0;
    if (level >= 15) {
      return adjustHitPoints({
        ...current, sentinelArmed: false, sentinelSpent: true,
        hp: { ...current.hp, current: 1, temp: current.hp.temp - absorbedByTempHp },
      }, maxHp, "healing", 3 * level);
    }
  }
  const endsDruidForms = shouldEndDruidFormsOnZeroHitPoints(nextCurrentHp) || instantDeath;
  return {
    ...current,
    hp: {
      ...current.hp,
      temp: current.hp.temp - absorbedByTempHp,
      current: nextCurrentHp,
    },
    ...(endsDruidForms ? {
      activeWildShapeFormId: undefined,
      wildShapeRemainingSeconds: undefined,
      druidNatureSanctuaryActive: false,
      druidNatureSanctuaryRemainingSeconds: 0,
      druidNatureSanctuaryLocation: undefined,
      druidWrathOfSeaActive: false,
      druidWrathOfSeaRemainingSeconds: 0,
      druidStarryFormActive: false,
      druidStarryFormRemainingSeconds: 0,
    } : {}),
    resources: {
      ...current.resources,
      deathSaves: {
        ...(current.resources.deathSaves ?? { successes: 0, failures: 0 }),
        ...(instantDeath ? { instantDeath: true, failures: 3 } : {}),
      },
    },
  };
}
