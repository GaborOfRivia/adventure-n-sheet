import { describe, expect, it } from "vitest";
import {
  battleMasterBaitAndSwitchAcBonus,
  battleMasterAvailableManeuverReplacementLevel,
  battleMasterCanApplyManeuverToAttack,
  battleMasterCanBaitAndSwitch,
  battleMasterCanCommandersStrike,
  battleMasterCanChooseAllyForManeuver,
  battleMasterCanParry,
  battleMasterCanRiposte,
  battleMasterCanUseBonusActionManeuver,
  BATTLE_MASTER_MANEUVER_RULES,
  BATTLE_MASTER_MANEUVER_IDS,
  battleMasterCanPushOrTripTarget,
  battleMasterCanSweepTarget,
  battleMasterCanUseManeuver,
  battleMasterLungingAttackApplies,
  battleMasterManeuverPayment,
  battleMasterParryDamageReduction,
  battleMasterRallyTemporaryHitPoints,
} from "@/lib/battle-master";

const state = {
  fighterLevel: 3,
  subclass: "battle-master",
  knownManeuvers: ["ambush", "disarming-attack", "rally", "parry", "trip-attack"],
  superiorityDiceAvailable: 4,
  relentlessUsedThisTurn: false,
};

describe("Battle Master maneuver execution rules", () => {
  it("requires the Battle Master subclass, level 3, a known maneuver, and the correct trigger", () => {
    expect(battleMasterCanUseManeuver(state, { maneuverId: "ambush", activation: "ability-check" })).toBe(true);
    expect(battleMasterCanUseManeuver(state, { maneuverId: "ambush", activation: "initiative" })).toBe(true);
    expect(battleMasterCanUseManeuver(state, { maneuverId: "ambush", activation: "attack-hit" })).toBe(false);
    expect(battleMasterCanUseManeuver({ ...state, subclass: "champion" }, { maneuverId: "ambush", activation: "ability-check" })).toBe(false);
    expect(battleMasterCanUseManeuver({ ...state, fighterLevel: 2 }, { maneuverId: "ambush", activation: "ability-check" })).toBe(false);
    expect(battleMasterCanUseManeuver({ ...state, knownManeuvers: [] }, { maneuverId: "ambush", activation: "ability-check" })).toBe(false);
  });

  it("blocks maneuver use while incapacitated and prevents two maneuvers on one attack", () => {
    expect(battleMasterCanUseManeuver(state, { maneuverId: "disarming-attack", activation: "attack-hit", isIncapacitated: true })).toBe(false);
    expect(battleMasterCanUseManeuver(state, { maneuverId: "disarming-attack", activation: "attack-hit", attackAlreadyUsedManeuver: true })).toBe(false);
    expect(battleMasterCanUseManeuver({ ...state, usedAttackIdsThisTurn: ["attack-1"] }, { maneuverId: "disarming-attack", activation: "attack-hit", attackId: "attack-1" })).toBe(false);
    expect(battleMasterCanUseManeuver({ ...state, usedAttackIdsThisTurn: ["attack-1"] }, { maneuverId: "disarming-attack", activation: "attack-hit", attackId: "attack-2" })).toBe(true);
  });

  it("requires a weapon or Unarmed Strike for the maneuvers that specify one", () => {
    expect(battleMasterCanUseManeuver(state, { maneuverId: "trip-attack", activation: "attack-hit" })).toBe(false);
    expect(battleMasterCanUseManeuver(state, { maneuverId: "trip-attack", activation: "attack-hit", weaponOrUnarmedStrike: true })).toBe(true);
  });

  it("uses a Superiority Die or the once-per-turn Relentless d8", () => {
    expect(battleMasterManeuverPayment(14, "battle-master", 0, false, true)).toBeNull();
    expect(battleMasterManeuverPayment(15, "battle-master", 0, false, true)).toBe("relentless-d8");
    expect(battleMasterManeuverPayment(15, "battle-master", 0, true, true)).toBeNull();
    expect(battleMasterManeuverPayment(3, "battle-master", 2, false, false)).toBe("superiority-die");
    expect(battleMasterManeuverPayment(3, "battle-master", 0, false, false)).toBeNull();
  });

  it("calculates Rally temporary hit points and Parry damage reduction", () => {
    expect(battleMasterRallyTemporaryHitPoints(6, 7)).toBe(9);
    expect(battleMasterRallyTemporaryHitPoints(0, 7)).toBe(0);
    expect(battleMasterParryDamageReduction(5, 3)).toBe(8);
    expect(battleMasterParryDamageReduction(5, -2)).toBe(3);
  });

  it("uses the die result for Bait and Switch AC and respects target size", () => {
    expect(battleMasterBaitAndSwitchAcBonus(7)).toBe(7);
    expect(battleMasterCanPushOrTripTarget("large")).toBe(true);
    expect(battleMasterCanPushOrTripTarget("huge")).toBe(false);
  });

  it("requires the full Sweeping Attack geometry and a hit against the second target", () => {
    expect(battleMasterCanSweepTarget(true, true, true)).toBe(true);
    expect(battleMasterCanSweepTarget(false, true, true)).toBe(false);
    expect(battleMasterCanSweepTarget(true, false, true)).toBe(false);
    expect(battleMasterCanSweepTarget(true, true, false)).toBe(false);
  });

  it("requires at least 5 feet of straight movement immediately before the Lunging Attack", () => {
    expect(battleMasterLungingAttackApplies(5, true, true)).toBe(true);
    expect(battleMasterLungingAttackApplies(4, true, true)).toBe(false);
    expect(battleMasterLungingAttackApplies(5, false, true)).toBe(false);
    expect(battleMasterLungingAttackApplies(5, true, false)).toBe(false);
  });

  it("tracks whether an attack has already received a maneuver", () => {
    expect(battleMasterCanApplyManeuverToAttack([], "attack-1")).toBe(true);
    expect(battleMasterCanApplyManeuverToAttack(["attack-1"], "attack-1")).toBe(false);
    expect(battleMasterCanApplyManeuverToAttack([], "")).toBe(false);
  });
});

describe("Battle Master maneuver-specific triggers", () => {
  it("defines an execution rule for every PHB maneuver", () => {
    expect(BATTLE_MASTER_MANEUVER_RULES.map((rule) => rule.id).sort())
      .toEqual([...BATTLE_MASTER_MANEUVER_IDS].sort());
  });

  it("validates Bait and Switch positioning, willingness, and movement", () => {
    expect(battleMasterCanBaitAndSwitch(true, true, true, false, 5)).toBe(true);
    expect(battleMasterCanBaitAndSwitch(false, true, true, false, 5)).toBe(false);
    expect(battleMasterCanBaitAndSwitch(true, true, false, false, 5)).toBe(false);
    expect(battleMasterCanBaitAndSwitch(true, true, true, true, 5)).toBe(false);
    expect(battleMasterCanBaitAndSwitch(true, true, true, false, 4)).toBe(false);
  });

  it("validates Commander's Strike and ally reaction requirements", () => {
    expect(battleMasterCanCommandersStrike(true, true, true, true, true)).toBe(true);
    expect(battleMasterCanCommandersStrike(false, true, true, true, true)).toBe(false);
    expect(battleMasterCanCommandersStrike(true, false, true, true, true)).toBe(false);
    expect(battleMasterCanCommandersStrike(true, true, true, true, false)).toBe(false);
  });

  it("validates Bonus Action and Reaction maneuver timing", () => {
    expect(battleMasterCanUseBonusActionManeuver(true)).toBe(true);
    expect(battleMasterCanUseBonusActionManeuver(false)).toBe(false);
    expect(battleMasterCanParry(true, true, true, true)).toBe(true);
    expect(battleMasterCanParry(false, true, true, true)).toBe(false);
    expect(battleMasterCanRiposte(true, true)).toBe(true);
    expect(battleMasterCanRiposte(false, true)).toBe(false);
  });

  it("requires a willing ally who can see or hear the Battle Master", () => {
    expect(battleMasterCanChooseAllyForManeuver(true, true)).toBe(true);
    expect(battleMasterCanChooseAllyForManeuver(false, true)).toBe(false);
    expect(battleMasterCanChooseAllyForManeuver(true, false)).toBe(false);
  });
});

describe("Battle Master maneuver replacement progression", () => {
  it("allows one replacement at each new-maneuver milestone", () => {
    expect(battleMasterAvailableManeuverReplacementLevel(6, [])).toBeNull();
    expect(battleMasterAvailableManeuverReplacementLevel(7, [])).toBe(7);
    expect(battleMasterAvailableManeuverReplacementLevel(10, [7])).toBe(10);
    expect(battleMasterAvailableManeuverReplacementLevel(15, [7, 10])).toBe(15);
    expect(battleMasterAvailableManeuverReplacementLevel(20, [7, 10, 15])).toBeNull();
  });
});
