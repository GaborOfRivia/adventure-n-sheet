import { describe, expect, it } from "vitest";
import {
  BATTLE_MASTER_RALLY_RANGE_FEET,
  battleMasterManeuverCount,
  battleMasterSaveDc,
  battleMasterSuperiorityDiceCount,
  battleMasterSuperiorityDieSides,
} from "@/lib/battle-master";

describe("PHB 2024 Battle Master progression", () => {\n  it("uses the 30-foot Rally range from the user-provided PHB text", () => {\n    expect(BATTLE_MASTER_RALLY_RANGE_FEET).toBe(30);\n  });
  it("learns three maneuvers at level 3 and two more at levels 7, 10, and 15", () => {
    expect([2, 3, 6, 7, 9, 10, 14, 15, 20].map(battleMasterManeuverCount))
      .toEqual([0, 3, 3, 5, 5, 7, 7, 9, 9]);
  });

  it("gains four, five, then six Superiority Dice", () => {
    expect([2, 3, 6, 7, 14, 15, 20].map(battleMasterSuperiorityDiceCount))
      .toEqual([0, 4, 4, 5, 5, 6, 6]);
  });

  it("increases the Superiority Die from d8 to d10 at level 10 and d12 at level 18", () => {
    expect([2, 3, 9, 10, 17, 18, 20].map(battleMasterSuperiorityDieSides))
      .toEqual([0, 8, 8, 10, 10, 12, 12]);
  });

  it("calculates the maneuver save DC using the chosen Strength or Dexterity modifier", () => {
    expect(battleMasterSaveDc(3, 2, 4, 1, "str")).toBe(14);
    expect(battleMasterSaveDc(3, 2, 4, 1, "dex")).toBe(11);
    expect(battleMasterSaveDc(2, 2, 4, 1, "str")).toBeNull();
  });
});
