export function championSurvivorDeathSaveAdvantage(
  fighterLevel: number,
  subclass: string | undefined,
): boolean {
  return subclass === "champion" && fighterLevel >= 18;
}

export function championSurvivorDeathSaveCountsAsTwenty(
  naturalRoll: number,
  fighterLevel: number,
  subclass: string | undefined,
): boolean {
  return championSurvivorDeathSaveAdvantage(fighterLevel, subclass) &&
    naturalRoll >= 18 && naturalRoll <= 20;
}

export function championHeroicRallyHealing(
  currentHitPoints: number,
  maximumHitPoints: number,
  constitutionModifier: number,
  fighterLevel: number,
  subclass: string | undefined,
): number {
  const isEligibleChampion = subclass === "champion" && fighterLevel >= 18;
  const isAlive = currentHitPoints >= 1;
  const isBloodied = maximumHitPoints > 0 && currentHitPoints * 2 <= maximumHitPoints;

  if (!isEligibleChampion || !isAlive || !isBloodied) return 0;
  return Math.max(0, 5 + constitutionModifier);
}
