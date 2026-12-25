import { describe, expect, it } from "vitest";
import { findAmbientPath } from "./ambientAdventurerPath";

describe("ambient adventurer path", () => {
  it("crosses a river only at the bridge", () => {
    const grid = [[true,false,true],[true,true,true],[true,false,true]];
    const path = findAmbientPath(grid,{x:0,y:0},{x:2,y:0});
    expect(path).toEqual([{x:0,y:0},{x:0,y:1},{x:1,y:1},{x:2,y:1},{x:2,y:0}]);
  });
  it("rejects disconnected areas", () => {
    expect(findAmbientPath([[true,false,true]],{x:0,y:0},{x:2,y:0})).toBeNull();
  });
  it("does not cut corners", () => {
    expect(findAmbientPath([[true,false],[false,true]],{x:0,y:0},{x:1,y:1})).toBeNull();
  });
  it("rejects blocked and invalid endpoints", () => {
    expect(findAmbientPath([[true,false]],{x:0,y:0},{x:1,y:0})).toBeNull();
    expect(findAmbientPath([[true]],{x:-1,y:0},{x:0,y:0})).toBeNull();
  });
  it("returns a stationary route for the same cell", () => {
    expect(findAmbientPath([[true]],{x:0,y:0},{x:0,y:0})).toEqual([{x:0,y:0}]);
  });
});
