import {describe,expect,it} from "vitest";
import {fireFrame,sparkPosition,FIREPLACE_SPARK_COUNT,FIREPLACE_FPS} from "./fireplaceAnimation";
describe("deterministic fireplace effects",()=>{
  it("generates bounded, repeatable flicker and safe brightness",()=>{
    for(const seconds of [0,.01,1,16,600,Number.NaN]){
      for(let index=0;index<5;index++){
        const a=fireFrame(seconds,index);
        expect(a).toEqual(fireFrame(seconds,index));
        expect(a.flameHeight).toBeGreaterThan(.80);
        expect(a.flameHeight).toBeLessThan(1.20);
        expect(a.coreHeight).toBeGreaterThan(.80);
        expect(a.light).toBeGreaterThanOrEqual(.65);
        expect(a.light).toBeLessThanOrEqual(1.25);
        expect(a.ember).toBeGreaterThanOrEqual(.6);
        expect(a.ember).toBeLessThanOrEqual(1);
      }
    }
  });
  it("keeps sparks inside the fireplace and caps mobile work",()=>{
    expect(FIREPLACE_SPARK_COUNT.mobile).toBeLessThan(FIREPLACE_SPARK_COUNT.desktop);
    expect(FIREPLACE_FPS.mobile).toBeLessThan(FIREPLACE_FPS.desktop);
    for(let i=0;i<14;i++)for(const t of [0,1.3,25.9]){
      const [x,y,z]=sparkPosition(t,i);
      expect(x).toBeGreaterThan(1.25);expect(x).toBeLessThan(1.85);
      expect(y).toBeGreaterThanOrEqual(.3);expect(y).toBeLessThan(1.81);
      expect(z).toBeGreaterThan(-3.58);expect(z).toBeLessThan(-3.40);
    }
  });
});
