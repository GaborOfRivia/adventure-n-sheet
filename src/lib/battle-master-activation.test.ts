import { describe, expect, it } from "vitest";
import { BATTLE_MASTER_MANEUVER_IDS } from "./battle-master";
import { knownBattleMasterManeuvers, reserveBattleMasterRollManeuver, consumeBattleMasterRollManeuver } from "./battle-master-activation";
describe("known maneuvers", () => {
  it.each([[2,0],[3,3],[6,3],[7,5],[10,7],[15,9],[20,9]])("level %s allows %s", (level,count) => {
    expect(knownBattleMasterManeuvers(level,"battle-master",BATTLE_MASTER_MANEUVER_IDS)).toHaveLength(count);
  });
  it("filters invalid and duplicate selections", () => {
    expect(knownBattleMasterManeuvers(3,"battle-master",["ambush","invalid","ambush","riposte"])).toEqual(["ambush","riposte"]);
    expect(knownBattleMasterManeuvers(20,"champion",BATTLE_MASTER_MANEUVER_IDS)).toEqual([]);
  });
});
describe("roll activation", () => {
  const input = { known: ["riposte"] as const, maneuverId: "riposte" as const, rollId:"roll-1", existing:[] };
  it("reserves only known maneuvers", () => {
    expect(reserveBattleMasterRollManeuver({...input,maneuverId:"ambush"})).toBeNull();
    expect(reserveBattleMasterRollManeuver(input)?.consumed).toBe(false);
  });
  it("prevents a second maneuver on the same roll even after consumption", () => {
    const active = reserveBattleMasterRollManeuver(input)!;
    const consumed = consumeBattleMasterRollManeuver(active,"roll-1")!;
    expect(reserveBattleMasterRollManeuver({...input,existing:[consumed]})).toBeNull();
    expect(consumeBattleMasterRollManeuver(consumed,"roll-1")).toBeNull();
    expect(consumeBattleMasterRollManeuver(active,"roll-2")).toBeNull();
    expect(reserveBattleMasterRollManeuver({...input,rollId:"roll-2",existing:[consumed]})).not.toBeNull();
  });
});
