// D&D 2024 Monk progression (PHB, Monk Features).
export function monkProgression(level: number) {
  const l = Number.isFinite(level) ? Math.max(0, Math.min(20, Math.floor(level))) : 0;
  return {
    focusPoints: l >= 2 ? l : 0,
    martialArtsDie: l === 0 ? 0 : l >= 17 ? 12 : l >= 11 ? 10 : l >= 5 ? 8 : 6,
    unarmoredMovement: l < 2 ? 0 : l >= 18 ? 30 : l >= 14 ? 25 : l >= 10 ? 20 : l >= 6 ? 15 : 10,
  };
}
export function monkFocusSaveDC(wisdomModifier: number, proficiencyBonus: number): number {
  return 8 + wisdomModifier + proficiencyBonus;
}
export function monkUnarmoredAC(dexterityModifier: number, wisdomModifier: number): number {
  return 10 + dexterityModifier + wisdomModifier;
}
