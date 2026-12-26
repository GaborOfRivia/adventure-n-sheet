import { terrainPoint, type RoomPoint } from "./integratedRoomParty";
import { ROOM_WATER_MASKS } from "./roomLife";

// Screen-space flow vectors follow the actual descending stream, from the
// stone arch towards the foreground and left. Farther water moves less in pixels.
export const WATER_REACHES = ROOM_WATER_MASKS.map((shape, i) => ({
  shape,
  velocity: ([[-23,9],[-27,7],[-25,12],[-15,10],[-10,16]] as const)[i]!,
  foam: i >= 3 ? 1.15 : .86,
}));

const canopyShapes: readonly (readonly RoomPoint[])[] = [
  [[83,135],[103,126],[124,139],[138,156],[132,177],[146,190],[128,210],[96,215],[83,202],[69,207],[64,184],[78,166]],
  [[181,91],[188,114],[200,137],[194,151],[211,175],[202,189],[218,214],[206,226],[221,259],[213,278],[195,286],[161,282],[149,268],[163,247],[153,234],[169,210],[158,198],[171,171],[161,161],[178,139],[173,127]],
  [[241,169],[260,152],[279,166],[294,184],[306,202],[301,220],[314,238],[302,255],[274,262],[249,247],[223,243],[211,225],[220,204],[225,191]],
  [[306,121],[321,105],[342,92],[362,84],[374,95],[390,106],[408,110],[418,128],[408,147],[391,157],[409,178],[389,191],[367,173],[348,185],[322,176],[303,156],[285,153],[279,137]],
  [[452,142],[471,130],[487,141],[498,160],[514,177],[509,190],[516,207],[501,219],[478,222],[454,213],[444,197],[449,183],[434,175],[439,157]],
  [[355,305],[369,286],[387,281],[411,300],[424,318],[433,338],[419,355],[435,371],[413,389],[376,386],[351,372],[341,350],[347,330]],
  [[841,213],[857,198],[875,195],[890,211],[903,229],[901,247],[915,263],[906,282],[878,292],[850,287],[831,271],[824,254],[836,238]],
  [[905,146],[923,130],[945,131],[964,143],[980,159],[981,179],[999,193],[982,214],[989,232],[967,247],[933,244],[908,230],[898,211],[906,189],[888,174]],
];
// Feathered canopy interiors only: trunk, roots and the surrounding photograph
// stay still. Larger foreground foliage responds more visibly.
export const WIND_TREES = canopyShapes.map((shape,i)=>({
  shape:shape.map(terrainPoint), mass: .85 + (i%3)*.17, stiffness: 4.8 + (i%4)*.65,
  damping: 2.4 + (i%3)*.22, amplitude: i===5?4.8:i===1?4.2:3.3, phase:i*.73,
}));
export type TreeSpring = { offset:number; velocity:number };
export type NatureState = { time:number; trees:TreeSpring[] };
export function initialNature():NatureState {
  return {time:0,trees:WIND_TREES.map(()=>({offset:0,velocity:0}))};
}
export function windAt(time:number,phase=0){
  // Correlated low-frequency gust + less coherent flutter, as opposed to all
  // trees oscillating in lockstep. Smooth and continuous across gust boundaries.
  return .54*Math.sin(time*.66)+.24*Math.sin(time*1.41+.6)+.22*Math.sin(time*2.7+phase);
}
export function stepNature(state:NatureState,seconds:number):NatureState{
  if(!Number.isFinite(seconds)||seconds<=0)return state;
  const dt=Math.min(.2,seconds), steps=Math.ceil(dt/(1/60)), h=dt/steps;
  let time=state.time,trees=state.trees;
  for(let n=0;n<steps;n++){
    time+=h; trees=trees.map((tree,i)=>{
      const p=WIND_TREES[i]!;
      const target=windAt(time,p.phase)*p.amplitude;
      const acceleration=(p.stiffness*(target-tree.offset)-p.damping*tree.velocity)/p.mass;
      const velocity=tree.velocity+acceleration*h;
      return {offset:tree.offset+velocity*h,velocity};
    });
  }
  return {time,trees};
}
export function bendAt(offset:number,heightFraction:number){
  const t=Math.max(0,Math.min(1,heightFraction));
  return offset*t*t;
}
export function positiveMod(n:number,m:number){return ((n%m)+m)%m;}
export function flowOffset(time:number,x:number,y:number,velocity:RoomPoint,index:number):RoomPoint{
  const speed=Math.hypot(...velocity),ux=velocity[0]/speed,uy=velocity[1]/speed;
  const downstream=x*ux+y*uy;
  // Wavefronts advect downriver with celerity; cross-current eddies have their own phase.
  const wave=Math.sin((downstream-speed*time)*.28+index*.8);
  const eddy=Math.sin((-uy*x+ux*y)*.25-time*2.4+index);
  return [ux*wave*1.7-uy*eddy*.8,uy*wave*1.7+ux*eddy*.8];
}
