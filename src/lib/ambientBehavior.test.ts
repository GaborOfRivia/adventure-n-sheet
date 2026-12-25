import { describe, it, expect } from "vitest";
import { initialBehavior, updateBehavior, partyIsMoving } from "./ambientBehavior";
describe("ambient behavior", () => {
  it("waits for a valid route", () => {
    expect(updateBehavior(initialBehavior,1,false,false,0)).toEqual(initialBehavior);
    expect(partyIsMoving(updateBehavior(initialBehavior,1,false,true,0))).toBe(true);
  });
  it("explores only after arrival and pauses movement", () => {
    const walk = updateBehavior(initialBehavior,1,false,true,0);
    expect(updateBehavior(walk,1,false,true,0)).toEqual(walk);
    const explore = updateBehavior(walk,1,true,true,0);
    expect(explore.activity).toBe("exploring");
    expect(partyIsMoving(explore)).toBe(false);
    expect(updateBehavior(explore,1,true,true,0).remaining).toBe(2);
  });
  it("rests or chooses a new destination after exploring", () => {
    const explore = {activity:"exploring",remaining:1} as const;
    const rest = updateBehavior(explore,1,true,false,0);
    expect(rest.activity).toBe("resting");
    expect(updateBehavior(rest,10,true,false,0)).toEqual(initialBehavior);
    expect(updateBehavior(explore,1,true,false,0.9)).toEqual(initialBehavior);
    expect(updateBehavior(rest,-1,true,false,0)).toEqual(rest);
  });
});
