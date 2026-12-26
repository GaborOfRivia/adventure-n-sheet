import { PARTY_IDS } from "./ambientParty";
import { updateBehavior, type Behavior } from "./ambientBehavior";

// Coordinates are in the original 900 × 506 composition, not the viewport.
export type DioramaPoint = readonly [number, number];
type Track = { points: readonly DioramaPoint[]; cumulative: readonly number[]; length: number; lookout: number };
const bridgeOut: readonly DioramaPoint[] = [[642,338],[620,336],[599,333],[576,329],[548,320],[518,314],[489,307],[457,303],[431,289],[401,280],[367,270],[336,255],[320,237]];
// Authored walkable lanes trace the visible bridge, forest trails and stone stairs.
const ruins: readonly DioramaPoint[] = [[334,222],[365,214],[397,207],[424,193],[449,178],[477,169],[506,169],[521,179],[506,193],[484,209],[465,226],[446,245],[426,268],[420,281]];
const forest: readonly DioramaPoint[] = [[307,223],[285,232],[286,249],[305,266],[331,278],[362,292],[390,292],[420,281]];
const bridgeBack: readonly DioramaPoint[] = [[433,291],[458,306],[489,311],[519,318],[549,324],[576,333],[601,341],[625,345],[645,344],[657,335],[654,326],[642,338]];
function makeTrack(branch: readonly DioramaPoint[]): Track {
  const points=[...bridgeOut,...branch,...bridgeBack];const cumulative=[0];
  for(let i=1;i<points.length;i++){const a=points[i-1]!,b=points[i]!;cumulative.push(cumulative[i-1]!+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  return {points,cumulative,length:cumulative[cumulative.length-1]!,lookout:cumulative[bridgeOut.length+Math.floor(branch.length/2)]!};
}
export const DIORAMA_TRACKS=[makeTrack(ruins),makeTrack(forest)] as const;
export const DIORAMA_GAP=17;
export type DioramaState={track:0|1;previous:0|1;distance:number;passedLookout:boolean;behavior:Behavior;stride:number};
export const initialDioramaState=():DioramaState=>({track:0,previous:0,distance:3*DIORAMA_GAP,passedLookout:false,behavior:{activity:"walking",remaining:0},stride:0});
function at(track:Track,distance:number):DioramaPoint{
  const d=Math.min(track.length,Math.max(0,distance));let i=1;
  while(i<track.cumulative.length-1&&track.cumulative[i]!<d)i++;
  const a=track.points[i-1]!,b=track.points[i]!,start=track.cumulative[i-1]!,end=track.cumulative[i]!;
  const t=(d-start)/(end-start);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}
function sample(state:DioramaState,distance:number):DioramaPoint {
  if(distance<0){const previous=DIORAMA_TRACKS[state.previous];return at(previous,previous.length+distance);}
  return at(DIORAMA_TRACKS[state.track],distance);
}
export function dioramaMembers(state:DioramaState){
  return PARTY_IDS.map((id,i)=>{
    const distance=state.distance-i*DIORAMA_GAP;const [x,y]=sample(state,distance);
    const before=sample(state,distance-1),after=sample(state,distance+1);
    return {id,x,y,facing:after[0]<before[0]?-1:1,scale:.72+(y-160)*.00165};
  });
}
export function stepDiorama(state:DioramaState,seconds:number,random:()=>number=Math.random):DioramaState{
  if(!Number.isFinite(seconds)||seconds<=0)return state;
  const dt=Math.min(.25,seconds);const track=DIORAMA_TRACKS[state.track];
  if(state.behavior.activity==="choosing"){
    if(state.distance>=track.length){
      // The former tail remains on its original route while the leader chooses a branch.
      const next=random()<.66?0:1;
      return {...state,previous:state.track,track:next,distance:0,passedLookout:false,behavior:{activity:"walking",remaining:0}};
    }
    return {...state,passedLookout:true,behavior:{activity:"walking",remaining:0}};
  }
  if(state.behavior.activity!=="walking")return {...state,behavior:updateBehavior(state.behavior,dt,false,false,random())};
  const [,y]=sample(state,state.distance);const rate=12+(y-160)*.027;
  const stop=state.passedLookout?track.length:track.lookout;
  const distance=Math.min(stop,state.distance+rate*dt);
  return {...state,distance,stride:state.stride+distance-state.distance,behavior:updateBehavior(state.behavior,dt,distance>=stop,false,random())};
}
