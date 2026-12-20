export function fighterExtraAttackCount(level: number): number {
  return level >= 20 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1;
}

export function fighterSecondWindMaximumUses(level: number): number {
  return level >= 17 ? 5 : level >= 10 ? 4 : level >= 4 ? 3 : level >= 1 ? 2 : 0;
}

export function fighterIndomitableMaximumUses(level: number): number {
  return level >= 17 ? 3 : level >= 13 ? 2 : level >= 9 ? 1 : 0;
}

export function fighterTacticalShiftDistance(speed: number): number {
  return Math.max(0, Math.floor(speed / 2));
}
