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
  return Boolean(
    attack.weaponId ||
    attack.weaponType ||
    attack.attackType ||
    /^(unarmed strike|fegyvertelen csapás)(?:\\s|$)/i.test(attack.name.trim()),
  );
}
