import { PARTY_IDS } from "./ambientParty";
import type { Activity } from "./ambientBehavior";

export const ROOM_IMAGE_WIDTH=1536;
export const ROOM_IMAGE_HEIGHT=864;
export type RoomPoint=readonly [number,number];
// Authored landmarks on the supplied picture (terrain crop at 390,300,
// shown at 1100px width). Convert once to the exact full-image coordinates.
export const terrainPoint=([x,y]:RoomPoint):RoomPoint=>[390+x*740/1100,300+y*740/1100];
const bridge:readonly RoomPoint[]=[
  [785,366],[757,360],[729,353],[708,348],[681,345],[651,341],[621,337],[593,334],[566,329],[543,322],[518,316],[492,310],[466,303],[439,296],[416,285],[397,270],[397,257],[412,249],[429,244],
];
// A connected spur follows the exposed path towards the foot of the stone stairs.
const stairs:readonly RoomPoint[]=[
  ...bridge.slice(0,12),[509,293],[525,278],[546,260],[563,244],[580,230],[594,216],[608,211],
];
function track(points:readonly RoomPoint[]){
  const full=points.map(terrainPoint);
  // Return along the same physical trail. No teleportation and no off-path shortcut.
  const path=[...full,...full.slice(0,-1).reverse()];
  const cumulative=[0];
  for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!;cumulative.push(cumulative[i-1]!+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  return {path,cumulative,length:cumulative[cumulative.length-1]!,lookout:cumulative[full.length-1]!};
}
export const ROOM_PARTY_TRACKS=[track(bridge),track(stairs)] as const;
export const ROOM_PARTY_GAP=12;
export type RoomPartyState={route:0|1;previous:0|1;distance:number;stride:number;activity:Activity;wait:number;stopped:boolean};
export function initialRoomParty():RoomPartyState{return {route:0,previous:0,distance:3*ROOM_PARTY_GAP,stride:0,activity:"walking",wait:0,stopped:false};}
function sampleTrack(route:0|1,distance:number):RoomPoint{
  const {path,cumulative,length}=ROOM_PARTY_TRACKS[route];const d=Math.min(length,Math.max(0,distance));let i=1;
  while(i<cumulative.length-1&&cumulative[i]!<d)i++;
  const a=path[i-1]!,b=path[i]!,start=cumulative[i-1]!,end=cumulative[i]!;
  const t=(d-start)/(end-start);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}
function sample(s:RoomPartyState,distance:number):RoomPoint{
  return distance<0?sampleTrack(s.previous,ROOM_PARTY_TRACKS[s.previous].length+distance):sampleTrack(s.route,distance);
}
export function roomPartyMembers(s:RoomPartyState){
  return PARTY_IDS.map((id,i)=>{
    const d=s.distance-i*ROOM_PARTY_GAP,[x,y]=sample(s,d);
    const before=sample(s,d-1),after=sample(s,d+1);
    return {id,x,y,facing:after[0]<before[0]?-1:1,scale:.82+(y-440)*.0022};
  });
}
export function stepRoomParty(s:RoomPartyState,seconds:number,random:()=>number=Math.random):RoomPartyState{
  if(!Number.isFinite(seconds)||seconds<=0)return s;
  const dt=Math.min(.25,seconds),r=ROOM_PARTY_TRACKS[s.route];
  if(s.activity!=="walking"){
    if(s.wait>dt)return {...s,wait:s.wait-dt};
    if(s.distance>=r.length){const next=random()<.6?0:1;return {...s,route:next,previous:s.route,distance:0,activity:"walking",wait:0,stopped:false};}
    return {...s,activity:"walking",wait:0,stopped:true};
  }
  const stop=s.stopped?r.length:r.lookout;
  const distance=Math.min(stop,s.distance+9.5*dt);
  return {...s,distance,stride:s.stride+distance-s.distance,activity:distance>=stop?"exploring":"walking",wait:distance>=stop?3.5+random()*3:0};
}
