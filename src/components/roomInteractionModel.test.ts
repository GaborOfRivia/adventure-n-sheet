import { describe, expect, it } from "vitest";
import { MINIATURE_ASPECT, MINIATURE_PLACEMENT, PORTRAIT_PLACEMENT, miniatureShapeAt, roomTargets, portraitTargets, shapeClip, shapeOutline } from "./roomInteractionModel";
describe("interactive room geometry",()=>{
  it("preserves the original image projection on desktop and mobile, without stretching",()=>{
    expect((MINIATURE_PLACEMENT.width/ MINIATURE_PLACEMENT.height)*(16/9)).toBeCloseTo(MINIATURE_ASPECT,10);
    expect((PORTRAIT_PLACEMENT.width/PORTRAIT_PLACEMENT.height)*(2/3)).toBeCloseTo(MINIATURE_ASPECT,10);
  });
  for(const [layout,targets,placement] of [
    ["landscape",roomTargets,MINIATURE_PLACEMENT],
    ["portrait",portraitTargets,PORTRAIT_PLACEMENT],
  ] as const){
    it(`${layout}: interactive shapes remain aligned and within the artwork`,()=>{
      expect(new Set(targets.map(t=>t.id)).size).toBe(targets.length);
      expect(targets.filter(t=>t.action==="player").length).toBeGreaterThanOrEqual(4);
      expect(targets.filter(t=>t.action==="dm")).toHaveLength(1);
      expect(targets.find(t=>t.action==="map")?.shape).toEqual(miniatureShapeAt(placement));
      for(const {shape} of targets){
        expect(shape.length).toBeGreaterThan(3);
        for(const [x,y] of shape){expect(x).toBeGreaterThanOrEqual(0);expect(y).toBeGreaterThanOrEqual(0);expect(x).toBeLessThanOrEqual(100);expect(y).toBeLessThanOrEqual(100);}
        expect(shapeClip(shape)).toMatch(/^polygon\(/);
        expect(shapeOutline(shape)).toMatch(/^polygon\(evenodd,/);
      }
    });
  }
});
