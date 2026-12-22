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
  const absorbedByTempHp = Math.min(current.hp.temp, amount);
  const remainingDamage = amount - absorbedByTempHp;
  const instantDeath =
    current.hp.current > 0 &&
    remainingDamage >= current.hp.current + maxHp;
  const nextCurrentHp = Math.max(0, current.hp.current - remainingDamage);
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
