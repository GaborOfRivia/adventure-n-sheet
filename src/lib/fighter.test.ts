import { describe, expect, it } from "vitest";
import {
  fighterExtraAttackCount,
  fighterIndomitableMaximumUses,
  fighterSecondWindMaximumUses,
  fighterTacticalShiftDistance,
} from "./fighter";

describe("Fighter core progression", () => {
  it("scales Extra Attack to two, three, and four attacks", () => {
    expect([1, 4, 5, 10, 11, 19, 20].map(fighterExtraAttackCount)).toEqual([1, 1, 2, 2, 3, 3, 4]);
  });

  it("scales Second Wind and Indomitable uses at the PHB thresholds", () => {
    expect([0, 1, 3, 4, 9, 10, 16, 17, 20].map(fighterSecondWindMaximumUses)).toEqual([0, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect([1, 8, 9, 12, 13, 16, 17, 20].map(fighterIndomitableMaximumUses)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it("rounds Tactical Shift movement down to half the current Speed", () => {
    expect([30, 25, 5, 0].map(fighterTacticalShiftDistance)).toEqual([15, 12.5, 2.5, 0]);
  });
});
