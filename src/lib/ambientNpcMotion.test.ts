import { describe, it, expect } from "vitest";
import { chooseAmbientRoute, advanceAmbientMotion, ambientPosition } from "./ambientNpcMotion";

describe("ambient NPC motion", () => {
  it("chooses only reachable nonstationary destinations", () => {
    expect(chooseAmbientRoute([[true,true,false,true]], {x:0,y:0}, [{x:0,y:0},{x:3,y:0},{x:1,y:0}], () => .9))
      .toEqual([{x:0,y:0},{x:1,y:0}]);
  });
  it("returns null when no destination is reachable", () => {
    expect(chooseAmbientRoute([[true,false,true]], {x:0,y:0}, [{x:2,y:0}], () => 0)).toBeNull();
  });
  it("selects different reachable routes", () => {
    const grid = [[true,true,true]];
    const goals = [{x:0,y:0},{x:2,y:0}];
    expect(chooseAmbientRoute(grid,{x:1,y:0},goals,()=>0)?.at(-1)).toEqual(goals[0]);
    expect(chooseAmbientRoute(grid,{x:1,y:0},goals,()=>.9)?.at(-1)).toEqual(goals[1]);
  });
  it("interpolates motion without overshooting", () => {
    const start = {route:[{x:0,y:0},{x:1,y:0},{x:1,y:1}],distance:0};
    const next = advanceAmbientMotion(start,.75,2);
    expect(ambientPosition(next)).toEqual({x:1,y:.5});
    expect(ambientPosition(advanceAmbientMotion(next,10,2))).toEqual({x:1,y:1});
    expect(advanceAmbientMotion(next,-1,2)).toBe(next);
  });
});
