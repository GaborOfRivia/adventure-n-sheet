import { describe, expect, it } from "vitest";
import { replaceRolledDie, type RollResult } from "./dice";

const base: RollResult = {
  id: "roll-1", rollerId: "player-1", who: "Hős", color: "#fff",
  label: "Ügyesség próba", kind: "check", mode: "adv", crit: false,
  dice: [{ qty: 2, sides: 20 }], values: [[4, 17]], modifier: 5,
  natural: 17, total: 22, formula: "2d20kh1+5", time: 1,
};

describe("Heroic Inspiration single-die replacement", () => {
  it("replaces only the selected die and keeps advantage's higher d20", () => {
    const result = replaceRolledDie(base, 0, 0, 19);
    expect(result?.values).toEqual([[19, 17]]);
    expect(result).toMatchObject({ natural: 19, total: 24 });
    expect(base.values).toEqual([[4, 17]]);
  });

  it("retains other dice terms in a check formula", () => {
    const mixed: RollResult = {
      ...base,
      dice: [{ qty: 2, sides: 20 }, { qty: 1, sides: 4 }],
      values: [[4, 17], [3]],
      total: 25,
      formula: "2d20kh1+1d4+5",
    };
    expect(replaceRolledDie(mixed, 0, 0, 19)).toMatchObject({
      values: [[19, 17], [3]],
      natural: 19,
      total: 27,
    });
  });

  it("recalculates disadvantage using the lower d20", () => {
    const result = replaceRolledDie({ ...base, mode: "dis", natural: 4, total: 9 }, 0, 1, 2);
    expect(result).toMatchObject({ natural: 2, total: 7 });
  });

  it("recalculates damage while leaving the modifier unchanged", () => {
    const damage: RollResult = {
      ...base, kind: "damage", mode: "normal", dice: [{ qty: 2, sides: 6 }],
      values: [[2, 5]], modifier: 3, natural: undefined, total: 10, formula: "2d6+3",
    };
    expect(replaceRolledDie(damage, 0, 1, 6)).toMatchObject({ values: [[2, 6]], total: 11 });
  });

  it("rejects invalid die selections and out-of-range values", () => {
    expect(replaceRolledDie(base, 2, 0, 10)).toBeNull();
    expect(replaceRolledDie(base, 0, 2, 10)).toBeNull();
    expect(replaceRolledDie(base, 0, 0, 21)).toBeNull();
  });
});
