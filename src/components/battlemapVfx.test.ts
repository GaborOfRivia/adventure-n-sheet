
import {describe,it,expect} from "vitest";
import {createVfx,effectProgress,isVfxActive,projectVfxPoint,VFX_PRESETS,VFX_BY_ID,randomVfx} from "./battlemapVfx";
import {DEFAULT_CAMERA,projectMapPoint} from "./battlemapMath";
describe("VTT visual effects",()=>{
  it("defines unique spell presets with multiple animation behaviors",()=>{
    expect(VFX_PRESETS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(VFX_PRESETS.map(p=>p.id)).size).toBe(VFX_PRESETS.length);
    expect(new Set(VFX_PRESETS.map(p=>p.shape)).size).toBeGreaterThanOrEqual(10);
    for(const p of VFX_PRESETS){expect(p.radius).toBeGreaterThan(0);expect(p.duration).toBeGreaterThan(0);}
  });
  it("keeps effect coordinates and visual duration independent of camera or spell mechanics",()=>{
    const source={x:120,y:200},target={x:600,y:450};
    const effect=createVfx(VFX_BY_ID.fireball,source,target,70,2,false,100,"one",3);
    expect(effect.source).toEqual(source);expect(effect.target).toEqual(target);expect(effect.radius).toBe(420);
    expect(isVfxActive(effect,100)).toBe(true);expect(isVfxActive(effect,2500)).toBe(false);
    expect(effectProgress(effect,1300)).toBeCloseTo(.5);
    expect(isVfxActive({...effect,persistent:true},100000)).toBe(true);
    expect(randomVfx(3,5)).toBe(randomVfx(3,5));
  });
  it("matches the floor projection and raises particles in tilted view",()=>{
    const size={width:1600,height:1000},p={x:800,y:500},camera={...DEFAULT_CAMERA,mode:"tilted" as const,yaw:30};
    expect(projectVfxPoint(p,0,size,camera)).toEqual(projectMapPoint(p,size,camera));
    expect(projectVfxPoint(p,100,size,camera).y).toBeLessThan(projectVfxPoint(p,0,size,camera).y);
    expect(projectVfxPoint(p,100,size,DEFAULT_CAMERA)).toEqual(p);
  });
});
