import { describe, expect, it } from "vitest";
import { DIORAMA_TRACKS, dioramaMembers, initialDioramaState, stepDiorama } from "./liveDiorama";
describe("live tabletop party",()=>{
  it("has four unique figures, moves continuously, rests, and chooses branches without teleporting",()=>{
    let state=initialDioramaState();const tracks=new Set<number>(),activities=new Set<string>();let switchCount=0;let previous=dioramaMembers(state);
    for(let i=0;i<12000;i++){
      const before=state;state=stepDiorama(state,.1,()=>before.track===0?.95:.2);
      tracks.add(state.track);activities.add(state.behavior.activity);if(state.track!==before.track)switchCount++;
      const members=dioramaMembers(state);expect(new Set(members.map(m=>m.id)).size).toBe(4);
      members.forEach((m,j)=>{expect(Math.hypot(m.x-previous[j]!.x,m.y-previous[j]!.y)).toBeLessThan(3);expect(m.x).toBeGreaterThan(270);expect(m.x).toBeLessThan(665);expect(m.y).toBeGreaterThan(150);expect(m.y).toBeLessThan(350);});previous=members;
    }
    expect(activities.has("exploring")).toBe(true);expect(activities.has("walking")).toBe(true);expect(switchCount).toBeGreaterThan(0);expect(tracks.size).toBe(2);
  },15000); // 12,000 simulation steps under shared CI load.
  it("both tracks connect the bridge to paths and return to the same entry point",()=>{
    for(const track of DIORAMA_TRACKS){expect(track.points[0]).toEqual(track.points.at(-1));expect(track.length).toBeGreaterThan(400);expect(track.lookout).toBeLessThan(track.length);}
    const state=initialDioramaState();expect(stepDiorama(state,NaN)).toBe(state);expect(stepDiorama(state,-1)).toBe(state);
  });
});
