import { describe, expect, it } from "vitest";
import {
  battleMasterRelentlessAvailable,
  battleMasterRelentlessDieSides,
} from "./battle-master";

describe("Battle Master Relentless · PHB 2024", () => {
  it("is available once per turn from Fighter level 15", () => {
    expect(battleMasterRelentlessAvailable(14, "battle-master", false)).toBe(false);
    expect(battleMasterRelentlessAvailable(15, "battle-master", false)).toBe(true);
    expect(battleMasterRelentlessAvailable(20, "battle-master", false)).toBe(true);
  });

  it("is unavailable to other subclasses and after use in the current turn", () => {
    expect(battleMasterRelentlessAvailable(20, "champion", false)).toBe(false);
    expect(battleMasterRelentlessAvailable(20, "battle-master", true)).toBe(false);
  });

  it("uses a d8 as the replacement die without changing the Superiority Die progression", () => {
    expect(battleMasterRelentlessDieSides(15, "battle-master", false)).toBe(8);
    expect(battleMasterRelentlessDieSides(18, "battle-master", false)).toBe(8);
    expect(battleMasterRelentlessDieSides(15, "battle-master", true)).toBeNull();
    expect(battleMasterRelentlessDieSides(14, "battle-master", false)).toBeNull();
  });
});


describe("Battle Master maneuver resource selection · PHB 2024", () => {
  it("uses the once-per-turn d8 without expending a Superiority Die", async () => {
    const { resolveBattleMasterManeuverResource } = await import("./battle-master");
    expect(resolveBattleMasterManeuverResource({
      fighterLevel: 15,
      subclass: "battle-master",
      superiorityDiceAvailable: 0,
      relentlessUsedThisTurn: false,
      useRelentless: true,
      superiorityDieSides: 10,
    })).toEqual({ dieSides: 8, expendsSuperiorityDie: false, expendsRelentless: true });
  });

  it("falls back to the class Superiority Die when Relentless is not selected", async () => {
    const { resolveBattleMasterManeuverResource } = await import("./battle-master");
    expect(resolveBattleMasterManeuverResource({
      fighterLevel: 18,
      subclass: "battle-master",
      superiorityDiceAvailable: 2,
      relentlessUsedThisTurn: false,
      useRelentless: false,
      superiorityDieSides: 12,
    })).toEqual({ dieSides: 12, expendsSuperiorityDie: true, expendsRelentless: false });
  });

  it("rejects Relentless before level 15, after use, and for other subclasses", async () => {
    const { resolveBattleMasterManeuverResource } = await import("./battle-master");
    const base = {
      superiorityDiceAvailable: 3,
      relentlessUsedThisTurn: false,
      useRelentless: true,
      superiorityDieSides: 8,
    };
    expect(resolveBattleMasterManeuverResource({ ...base, fighterLevel: 14, subclass: "battle-master" })).toBeNull();
    expect(resolveBattleMasterManeuverResource({ ...base, fighterLevel: 15, subclass: "champion" })).toBeNull();
    expect(resolveBattleMasterManeuverResource({ ...base, fighterLevel: 15, subclass: "battle-master", relentlessUsedThisTurn: true })).toBeNull();
  });

  it("requires a Superiority Die when Relentless is not used", async () => {
    const { resolveBattleMasterManeuverResource } = await import("./battle-master");
    expect(resolveBattleMasterManeuverResource({
      fighterLevel: 15,
      subclass: "battle-master",
      superiorityDiceAvailable: 0,
      relentlessUsedThisTurn: false,
      useRelentless: false,
      superiorityDieSides: 8,
    })).toBeNull();
  });
});
