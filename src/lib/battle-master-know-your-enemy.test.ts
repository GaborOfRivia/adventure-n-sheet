import { describe, expect, it } from "vitest";
import {
  battleMasterKnowYourEnemyAvailable,
  battleMasterKnowYourEnemyRequiresSuperiorityDie,
} from "./battle-master";

describe("Battle Master Know Your Enemy · PHB 2024", () => {
  it("is available from Fighter level 7 only to Battle Masters", () => {
    expect(battleMasterKnowYourEnemyAvailable(6, "battle-master", false, 4)).toBe(false);
    expect(battleMasterKnowYourEnemyAvailable(7, "champion", false, 4)).toBe(false);
    expect(battleMasterKnowYourEnemyAvailable(7, "battle-master", false, 0)).toBe(true);
  });

  it("allows the free use once per Long Rest", () => {
    expect(battleMasterKnowYourEnemyAvailable(7, "battle-master", false, 0)).toBe(true);
    expect(battleMasterKnowYourEnemyRequiresSuperiorityDie(false)).toBe(false);
  });

  it("allows further uses only when a Superiority Die is available", () => {
    expect(battleMasterKnowYourEnemyAvailable(7, "battle-master", true, 0)).toBe(false);
    expect(battleMasterKnowYourEnemyAvailable(7, "battle-master", true, 1)).toBe(true);
    expect(battleMasterKnowYourEnemyRequiresSuperiorityDie(true)).toBe(true);
  });
});

describe("Battle Master Know Your Enemy target requirements · PHB 2024", () => {
  it("requires a visible target within 30 feet and Battle Master level 7", async () => {
    const { battleMasterKnowYourEnemyTargetEligible } = await import("./battle-master");
    expect(battleMasterKnowYourEnemyTargetEligible(7, "battle-master", true, 30)).toBe(true);
    expect(battleMasterKnowYourEnemyTargetEligible(7, "battle-master", true, 30.1)).toBe(false);
    expect(battleMasterKnowYourEnemyTargetEligible(7, "battle-master", false, 10)).toBe(false);
    expect(battleMasterKnowYourEnemyTargetEligible(6, "battle-master", true, 10)).toBe(false);
    expect(battleMasterKnowYourEnemyTargetEligible(7, "champion", true, 10)).toBe(false);
    expect(battleMasterKnowYourEnemyTargetEligible(7, "battle-master", true, -1)).toBe(false);
  });
});
