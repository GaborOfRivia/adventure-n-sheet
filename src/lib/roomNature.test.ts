import { describe,it,expect } from "vitest";
import { initialNature,stepNature,WIND_TREES,WATER_REACHES,bendAt,flowOffset,positiveMod } from "./roomNature";

describe("room miniature nature physics",()=>{
  it("uses downstream velocity and traveling wavefronts",()=>{
    for(const [i,r] of WATER_REACHES.entries()){
      const [vx,vy]=r.velocity;expect(vx).toBeLessThan(0);expect(vy).toBeGreaterThan(0);
      const a=flowOffset(2,600,560,r.velocity,i);
      // Advection preserves the downstream wave phase; cross-current eddy may vary.
      const b=flowOffset(2.5,600+vx*.5,560+vy*.5,r.velocity,i);
      const along=(x:readonly number[])=>x[0]!*vx+x[1]!*vy;
      expect(along(a)).toBeCloseTo(along(b),8);
    }
    expect(positiveMod(-2,20)).toBe(18);
  });
  it("anchors the base and increases bending progressively toward the crown",()=>{
    expect(bendAt(4,0)).toBe(0);expect(bendAt(4,.5)).toBe(1);expect(bendAt(4,1)).toBe(4);
  });
  it("uses bounded damped springs with staggered responses",()=>{
    let s=initialNature();expect(s.trees).toHaveLength(WIND_TREES.length);
    let largest=0;
    for(let i=0;i<7200;i++){
      s=stepNature(s,1/30);
      for(const tree of s.trees){expect(Number.isFinite(tree.offset)).toBe(true);largest=Math.max(largest,Math.abs(tree.offset));}
    }
    expect(largest).toBeGreaterThan(1);expect(largest).toBeLessThan(8);
    expect(new Set(s.trees.map(t=>t.offset.toFixed(3))).size).toBeGreaterThan(4);
  });
  it("ignores invalid time and does not jump after tab inactivity",()=>{
    const s=initialNature();expect(stepNature(s,NaN)).toBe(s);expect(stepNature(s,-1)).toBe(s);
    expect(stepNature(s,100).time).toBeCloseTo(.2);
  });
});
