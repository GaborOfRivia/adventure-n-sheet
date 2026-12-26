import { describe,it,expect } from "vitest";
import { initialGoblin,stepGoblin,goblinPose,GOBLIN_SITES,ROOM_WATER_MASKS } from "./roomLife";
describe("ambient room life",()=>{
  it("keeps the water animation inside authored patches",()=>{
    expect(ROOM_WATER_MASKS).toHaveLength(5);
    for(const shape of ROOM_WATER_MASKS)for(const [x,y] of shape){expect(x).toBeGreaterThan(550);expect(x).toBeLessThan(940);expect(y).toBeGreaterThan(470);expect(y).toBeLessThan(610);}
  });
  it("cycles through hiding, emergence, watching and retreat without consecutive repeat sites",()=>{
    let state=initialGoblin(()=>0),seen:number[]=[],phases=new Set<string>();
    for(let i=0;i<1800;i++){
      const before=state;state=stepGoblin(state,.25,()=>0);phases.add(state.phase);
      if(before.phase==="hidden"&&state.phase==="emerging")seen.push(state.site);
      if(state.phase==="hidden")expect(goblinPose(state)).toBeNull();
      else{const pose=goblinPose(state)!;expect(pose.visibility).toBeGreaterThanOrEqual(0);expect(pose.visibility).toBeLessThanOrEqual(1);}
    }
    expect(seen.length).toBeGreaterThan(4);
    expect(new Set(seen.slice(0,GOBLIN_SITES.length)).size).toBe(GOBLIN_SITES.length);
    expect(phases.size).toBe(4);
    for(let i=1;i<seen.length;i++)expect(seen[i]).not.toBe(seen[i-1]);
    expect(seen.every(x=>x>=0&&x<GOBLIN_SITES.length)).toBe(true);
  });
});
