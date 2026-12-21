export function championCriticalThreshold(
  fighterLevel: number,
  subclass: string | undefined,
  isEligibleAttack: boolean,
): number | undefined {
  if (!isEligibleAttack || subclass !== "champion" || fighterLevel < 3) return undefined;
  return fighterLevel >= 15 ? 18 : 19;
}

export function isChampionCriticalEligibleAttack(attack: {
  weaponId?: string;
  weaponType?: string;
  attackType?: "melee" | "ranged";
  name: string;
}): boolean {
  // A melee/ranged attack type alone is not enough: spell attacks can also
  // be melee or ranged. Require weapon metadata or an Unarmed Strike name.
  return Boolean(
    attack.weaponId ||
    attack.weaponType ||
    /^(unarmed strike|fegyvertelen csapás)(?:\s|$)/i.test(attack.name.trim()),
  );
}


/** Champion Remarkable Athlete: after scoring a Critical Hit, move up to half Speed without provoking Opportunity Attacks. */
export function championRemarkableAthleteMovementDistance(
  fighterLevel: number,
  subclass: string | undefined,
  scoredCriticalHit: boolean,
  speed: number,
): number | undefined {
  if (
    subclass !== "champion" ||
    fighterLevel < 3 ||
    !scoredCriticalHit ||
    !Number.isFinite(speed) ||
    speed <= 0
  ) {
    return undefined;
  }
  return speed / 2;
}
