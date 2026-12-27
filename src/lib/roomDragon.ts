import type { RoomPoint } from "./integratedRoomParty";
import { WIND_TREES } from "./roomNature";

// Full-image coordinates (1536 × 864), not the separate woodland scene.
export const ROOM_DRAGON_TOWER:readonly RoomPoint[]=[[787,323],[794,323],[794,330],[801,330],[801,326],[808,329],[808,337],[815,337],[815,343],[824,343],[824,337],[832,337],[836,349],[836,374],[849,374],[855,380],[865,376],[876,379],[886,386],[891,399],[891,416],[878,416],[878,396],[873,389],[866,390],[862,398],[862,415],[851,415],[851,397],[846,390],[840,391],[836,400],[836,418],[822,421],[810,413],[801,420],[789,416],[789,379],[787,369]];
export const ROOM_DRAGON_COVERS=[...WIND_TREES.map(tree=>tree.shape),ROOM_DRAGON_TOWER] as const;
type Corridor={name:string;points:readonly [RoomPoint,RoomPoint,RoomPoint,RoomPoint];covers:readonly number[]};
export const ROOM_DRAGON_ROUTES:readonly Corridor[]=[
  {name:"western ridge to eastern woods",points:[[624,389],[700,286],[924,286],[1025,417]],covers:[3,8,7]},
  {name:"eastern woods to pine",points:[[1025,417],[948,306],[620,295],[512,412]],covers:[7,8,3,1]},
  {name:"tower to eastern grove",points:[[808,358],[850,286],[920,310],[975,458]],covers:[8,7,6]},
  {name:"western woods to central grove",points:[[462,412],[505,337],[645,420],[710,420]],covers:[0,1,3,4]},
  {name:"eastern woods to tower",points:[[1025,417],[990,360],[865,285],[808,358]],covers:[7,8]},
  {name:"pine through low forest",points:[[512,412],[660,455],[870,475],[1025,417]],covers:[1,2,4,6,7]},
  {name:"foreground valley",points:[[975,458],[910,516],[720,530],[563,444]],covers:[6,5,2]},
  {name:"central grove to tower",points:[[710,420],[715,325],[762,293],[808,358]],covers:[4,8]},
];
type Flight={start:number;duration:number;route:number;visited:readonly number[];drift:number;size:number;lengths:readonly number[]};
const smooth=(t:number)=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
function point(route:number,t:number,drift:number):RoomPoint{
  const [a,b,c,d]=ROOM_DRAGON_ROUTES[route]!.points,u=1-t;
  return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],
    u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]+Math.sin(t*Math.PI)**2*drift];
}
const SAMPLES=80;
function arcLengths(route:number,drift:number){
  const values=[0];let prev=point(route,0,drift);
  for(let i=1;i<=SAMPLES;i++){const p=point(route,i/SAMPLES,drift);values.push(values[i-1]!+Math.hypot(p[0]-prev[0],p[1]-prev[1]));prev=p;}
  return values;
}
export function nextRoomDragon(now:number,previous?:Flight,random:()=>number=Math.random):Flight{
  const remaining=ROOM_DRAGON_ROUTES.map((_,i)=>i).filter(i=>!previous?.visited.includes(i));
  const options=remaining.length?remaining:ROOM_DRAGON_ROUTES.map((_,i)=>i).filter(i=>i!==previous?.route);
  const route=options[Math.min(options.length-1,Math.floor(random()*options.length))]!;
  const drift=(random()-.5)*24, size=.88+random()*.22, lengths=arcLengths(route,drift);
  const duration=lengths[SAMPLES]!/(43+random()*15);
  return {route,visited:remaining.length?[...(previous?.visited??[]),route]:[route],start:now+(previous?16+random()*20:3+random()*4),duration,drift,size,lengths};
}
export function roomDragonPose(flight:Flight,elapsed:number){
  const progress=(elapsed-flight.start)/flight.duration;
  if(progress<0||progress>1)return null;
  const target=progress*flight.lengths[SAMPLES]!;
  let i=1;while(i<SAMPLES&&flight.lengths[i]!<target)i++;
  const lo=flight.lengths[i-1]!,hi=flight.lengths[i]!;
  const t=(i-1+(target-lo)/Math.max(.0001,hi-lo))/SAMPLES;
  const [x,y]=point(flight.route,t,flight.drift);
  const before=point(flight.route,Math.max(0,t-.004),flight.drift),after=point(flight.route,Math.min(1,t+.004),flight.drift);
  const dx=after[0]-before[0],dy=after[1]-before[1];
  // Small while under cover, then grows into view; endpoints never drift.
  const openness=smooth(Math.min(progress,1-progress)/.23);
  return {x,y,facing:dx>=0?1:-1,bank:Math.max(-.27,Math.min(.27,Math.atan2(dy,Math.max(.001,Math.abs(dx)))*.32)),
    size:flight.size*(.46+.54*openness)*54,alpha:smooth(Math.min(progress,1-progress)/.055),
    covers:ROOM_DRAGON_ROUTES[flight.route]!.covers,frame:Math.floor((elapsed-flight.start)*10)%8};
}
export type RoomDragonFlight=Flight;
