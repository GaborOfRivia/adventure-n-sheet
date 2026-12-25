import { advanceParty, type PartyMotion } from "./ambientParty";
import { continueParty } from "./ambientPartyContinuation";
import { initialBehavior, updateBehavior, type Behavior } from "./ambientBehavior";
import { findAmbientPath, type Cell, type Walkability } from "./ambientAdventurerPath";

export type Simulation = Readonly<{party: PartyMotion; behavior: Behavior}>;
export function startSimulation(party: PartyMotion): Simulation {
  return {party, behavior: {...initialBehavior, activity:"walking"}};
}
export function stepSimulation(state: Simulation, grid: Walkability, goals: readonly Cell[], seconds: number, speed: number, random: () => number): Simulation {
  if (!Number.isFinite(seconds) || seconds <= 0 || !Number.isFinite(speed) || speed <= 0) return state;
  const dt = Math.min(seconds, 0.25);
  let {party, behavior} = state;
  if (behavior.activity === "choosing") {
    const end = party.route.length - 1;
    const start = party.route[end];
    const blocked = new Set(party.route.slice(end-Math.ceil(3*party.spacing),end).map(c=>c.x+","+c.y));
    const mask = grid.map((row,y)=>row.map((v,x)=>v&&!blocked.has(x+","+y)));
    const candidates = goals.map(goal=>findAmbientPath(mask,start,goal)).filter((p):p is Cell[]=>p!==null).map(p=>continueParty(party,p)).filter((p):p is PartyMotion=>p!==null);
    if (!candidates.length) return {party,behavior:{activity:"resting",remaining:2}};
    const r = random();
    party = candidates[Number.isFinite(r)?Math.max(0,Math.min(candidates.length-1,Math.floor(r*candidates.length))):0];
    behavior = updateBehavior(behavior,dt,false,true,0);
  } else {
    if (behavior.activity === "walking") party = advanceParty(party,dt,speed);
    behavior = updateBehavior(behavior,dt,party.distance===party.route.length-1,false,random());
  }
  return {party,behavior};
}
