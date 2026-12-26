import { describe, expect, it } from "vitest";
import { miniatureShapeInRoom, roomTargets, shapeClip, shapeOutline } from "./roomInteractionModel";
describe("integrated room geometry",()=>{
  it("uses the same in-image geometry for every viewport",()=>{
    expect(new Set(roomTargets.map(t=>t.id)).size).toBe(roomTargets.length);
    expect(roomTargets.filter(t=>t.action==="player").length).toBeGreaterThanOrEqual(4);
    expect(roomTargets.filter(t=>t.action==="dm")).toHaveLength(1);
    expect(roomTargets.find(t=>t.action==="map")?.shape).toEqual(miniatureShapeInRoom);
    for(const {shape} of roomTargets){
      expect(shape.length).toBeGreaterThan(3);
      for(const [x,y] of shape){expect(x).toBeGreaterThanOrEqual(0);expect(y).toBeGreaterThanOrEqual(0);expect(x).toBeLessThanOrEqual(100);expect(y).toBeLessThanOrEqual(100);}
      expect(shapeClip(shape)).toMatch(/^polygon\(/);
      expect(shapeOutline(shape)).toMatch(/^polygon\(evenodd,/);
    }
  });
});
