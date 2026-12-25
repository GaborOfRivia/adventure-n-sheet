import { describe, it, expect } from "vitest";
import { sceneWalkability, sceneCell } from "./ambientWalkability";
import { findAmbientPath } from "./ambientAdventurerPath";

describe("ambient scene terrain", () => {
  it("allows ground and bridge only", () => {
    expect(sceneWalkability([["ground","bridge","water","wall","tree","void"]])).toEqual([[true,true,false,false,false,false]]);
  });
  it("routes through a bridge rather than water", () => {
    const grid = sceneWalkability([["ground","water","ground"],["ground","bridge","ground"],["tree","water","wall"]]);
    expect(findAmbientPath(grid,{x:0,y:0},{x:2,y:0})).toEqual([{x:0,y:0},{x:0,y:1},{x:1,y:1},{x:2,y:1},{x:2,y:0}]);
  });
  it("maps normalized coordinates", () => {
    expect(sceneCell(.5,.75,20,12)).toEqual({x:10,y:9});
  });
  it("rejects invalid coordinates and dimensions", () => {
    expect(sceneCell(1,.5,20,12)).toBeNull();
    expect(sceneCell(NaN,.5,20,12)).toBeNull();
    expect(sceneCell(.5,.5,0,12)).toBeNull();
  });
});
