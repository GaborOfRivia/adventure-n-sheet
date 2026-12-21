export type EldritchKnightFeatureState = {
  fighterLevel: number;
  subclass: string | undefined;
};

function isEldritchKnight(state: EldritchKnightFeatureState, minimumLevel: number): boolean {
  return state.subclass === "eldritch-knight" && state.fighterLevel >= minimumLevel;
}

/** War Bond: an Eldritch Knight can maintain no more than two bonded weapons. */
export function eldritchKnightCanBondWeapon(
  state: EldritchKnightFeatureState,
  currentlyBondedWeapons: number,
): boolean {
  return isEldritchKnight(state, 3) &&
    Number.isInteger(currentlyBondedWeapons) &&
    currentlyBondedWeapons >= 0 &&
    currentlyBondedWeapons < 2;
}

/** A bonded weapon can be summoned only while the Knight and weapon are on the same plane. */
export function eldritchKnightCanSummonBondedWeapon(
  state: EldritchKnightFeatureState,
  weaponIsBonded: boolean,
  samePlane: boolean,
): boolean {
  return isEldritchKnight(state, 3) && weaponIsBonded && samePlane;
}

/** War Magic replaces one attack in the Attack action with an eligible Wizard cantrip. */
export function eldritchKnightCanUseWarMagic(
  state: EldritchKnightFeatureState,
  isAttackAction: boolean,
  cantripCastingTimeIsAction: boolean,
): boolean {
  return isEldritchKnight(state, 7) && isAttackAction && cantripCastingTimeIsAction;
}

/** Eldritch Strike applies only after a weapon attack hits. */
export function eldritchKnightEldritchStrikeApplies(
  state: EldritchKnightFeatureState,
  weaponAttackHit: boolean,
): boolean {
  return isEldritchKnight(state, 10) && weaponAttackHit;
}

/** Arcane Charge grants a teleport of up to 30 feet when Action Surge is used. */
export function eldritchKnightArcaneChargeDistance(
  state: EldritchKnightFeatureState,
  actionSurgeUsed: boolean,
): number {
  return isEldritchKnight(state, 15) && actionSurgeUsed ? 30 : 0;
}

/** Improved War Magic replaces two attacks with an eligible level 1 or 2 Wizard spell. */
export function eldritchKnightImprovedWarMagicAttackReplacementCount(
  state: EldritchKnightFeatureState,
  isAttackAction: boolean,
  spellLevel: number,
  spellCastingTimeIsAction: boolean,
): number {
  return isEldritchKnight(state, 18) &&
    isAttackAction &&
    (spellLevel === 1 || spellLevel === 2) &&
    spellCastingTimeIsAction
    ? 2
    : 0;
}
