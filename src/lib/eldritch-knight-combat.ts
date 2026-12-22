import type { Character, EquipmentEntry } from "./character";
import { hasIncapacitatingCondition } from "./engine";
import { eldritchKnightLevel } from "./eldritch-knight-spellbook";

function hasFeature(character: Character, level: number): boolean {
  return character.subclasses?.fighter === "eldritch-knight" && eldritchKnightLevel(character) >= level;
}

export function eldritchKnightBondedWeapons(character: Character): EquipmentEntry[] {
  if (!hasFeature(character, 3)) return [];
  const ids = [...new Set(character.fighterEldritchKnightBondedWeaponIds ?? [])];
  return ids.flatMap(id => (character.equipment ?? []).filter(item =>
    item.id === id && item.kind === "weapon" && item.quantity > 0)).slice(0, 2);
}

/** The player confirms the one-hour ritual, touch, and other-character restrictions. */
export function bindEldritchKnightWeapon(character: Character, weaponId: string, ritualConfirmed: boolean, replaceId?: string): Character {
  if (!hasFeature(character, 3) || !ritualConfirmed || character.hp.current <= 0 || hasIncapacitatingCondition(character.conditions)) return character;
  const weapon = character.equipment?.find(item => item.id === weaponId && item.kind === "weapon" && item.quantity === 1);
  if (!weapon) return character;
  const ids = eldritchKnightBondedWeapons(character).map(item => item.id);
  if (ids.includes(weaponId)) return character;
  if (ids.length >= 2 && (!replaceId || !ids.includes(replaceId))) return character;
  return { ...character, fighterEldritchKnightBondedWeaponIds: [...ids.filter(id => ids.length < 2 || id !== replaceId), weaponId] };
}

export function summonEldritchKnightWeapon(character: Character, weaponId: string, samePlaneConfirmed: boolean): Character {
  if (!samePlaneConfirmed || character.turnActionUsage?.bonusAction || character.hp.current <= 0 ||
      hasIncapacitatingCondition(character.conditions) || !eldritchKnightBondedWeapons(character).some(item => item.id === weaponId)) return character;
  return {
    ...character,
    equipment: (character.equipment ?? []).map(item => item.id === weaponId ? { ...item, equipped: true } : item),
    turnActionUsage: { action: character.turnActionUsage?.action ?? false, reaction: character.turnActionUsage?.reaction ?? false, bonusAction: true },
  };
}

export function eldritchKnightDisarmProtected(character: Character, weaponId: string): boolean {
  return character.hp.current > 0 && !hasIncapacitatingCondition(character.conditions) &&
    eldritchKnightBondedWeapons(character).some(item => item.id === weaponId);
}

export function eldritchKnightArcaneChargeAvailable(character: Character): boolean {
  return hasFeature(character, 15) && character.fighterActionSurgeUsedThisTurn === true &&
    character.fighterEldritchKnightArcaneChargeUsedThisTurn !== true &&
    character.hp.current > 0 && !hasIncapacitatingCondition(character.conditions);
}

export function useEldritchKnightArcaneCharge(character: Character, distance: number, destinationConfirmed: boolean): Character {
  if (!eldritchKnightArcaneChargeAvailable(character) || !destinationConfirmed ||
      !Number.isFinite(distance) || distance < 0 || distance > 30) return character;
  return { ...character, fighterEldritchKnightArcaneChargeUsedThisTurn: true };
}
