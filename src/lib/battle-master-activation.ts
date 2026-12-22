import { BATTLE_MASTER_MANEUVER_IDS, battleMasterManeuverCount, type BattleMasterManeuverId } from "./battle-master";

export function knownBattleMasterManeuvers(level: number, subclass: string | undefined, selected: readonly string[]): BattleMasterManeuverId[] {
  if (subclass !== "battle-master") return [];
  return [...new Set(selected.filter((id): id is BattleMasterManeuverId => BATTLE_MASTER_MANEUVER_IDS.includes(id as BattleMasterManeuverId)))].slice(0, battleMasterManeuverCount(level));
}

export interface BattleMasterRollActivation {
  maneuverId: BattleMasterManeuverId;
  rollId: string;
  consumed: boolean;
}

export function reserveBattleMasterRollManeuver(input: {
  known: readonly BattleMasterManeuverId[];
  maneuverId: BattleMasterManeuverId;
  rollId: string;
  existing: readonly BattleMasterRollActivation[];
}): BattleMasterRollActivation | null {
  if (!input.rollId.trim() || !input.known.includes(input.maneuverId)
    || input.existing.some(entry => entry.rollId === input.rollId)) return null;
  return { maneuverId: input.maneuverId, rollId: input.rollId, consumed: false };
}

export function consumeBattleMasterRollManeuver(activation: BattleMasterRollActivation, rollId: string): BattleMasterRollActivation | null {
  if (activation.consumed || activation.rollId !== rollId) return null;
  return { ...activation, consumed: true };
}
