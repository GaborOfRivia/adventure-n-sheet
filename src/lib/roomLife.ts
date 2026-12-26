import { terrainPoint, type RoomPoint } from "./integratedRoomParty";

// Interior water only. Shoreline, rocks, trees, and bridge remain untouched.
const waterShapes:readonly (readonly RoomPoint[])[]=[
  [[250,418],[274,405],[306,403],[337,397],[350,398],[348,415],[329,424],[304,439],[273,445]],
  [[423,401],[450,398],[478,389],[502,387],[510,396],[496,412],[480,423],[447,425],[430,419]],
  [[533,388],[561,376],[586,372],[614,375],[630,384],[634,397],[623,408],[598,422],[573,434],[542,444],[519,447],[529,430],[536,416]],
  [[714,320],[734,314],[750,307],[767,300],[790,294],[799,302],[784,315],[768,324],[748,332],[730,334]],
  [[741,289],[757,280],[776,268],[791,260],[800,273],[789,288],[773,295],[755,303]],
];
export const ROOM_WATER_MASKS=waterShapes.map(shape=>shape.map(terrainPoint));
export const GOBLIN_SITES=[
  {id:"pine",hidden:[252,352],visible:[294,352],cover:[[231,300],[252,300],[271,309],[278,326],[273,351],[269,367],[239,368],[225,356],[226,327]]},
  {id:"forest",hidden:[346,248],visible:[382,255],cover:[[321,203],[348,201],[364,215],[367,236],[363,251],[350,262],[330,260],[319,247]]},
  {id:"ruin",hidden:[497,282],visible:[460,290],cover:[[478,252],[510,242],[531,239],[533,259],[513,281],[496,294],[477,292]]},
  {id:"right-tree",hidden:[862,327],visible:[831,337],cover:[[843,281],[868,277],[893,287],[901,311],[891,338],[870,344],[850,340],[843,316]]},
] as const;
export type GoblinState={site:number;last:number;visited:readonly number[];phase:"hidden"|"emerging"|"watching"|"retreating";elapsed:number;duration:number};
export function initialGoblin(random:()=>number=Math.random):GoblinState{
  return {site:-1,last:-1,visited:[],phase:"hidden",elapsed:0,duration:5+random()*5};
}
function randomIndex(random:()=>number,n:number){return Math.min(n-1,Math.max(0,Math.floor(random()*n)));}
export function stepGoblin(state:GoblinState,seconds:number,random:()=>number=Math.random):GoblinState{
  if(!Number.isFinite(seconds)||seconds<=0)return state;
  const elapsed=state.elapsed+Math.min(.25,seconds);
  if(elapsed<state.duration)return {...state,elapsed};
  const remainder=elapsed-state.duration;
  switch(state.phase){
    case "hidden":{
      const remaining=GOBLIN_SITES.map((_,i)=>i).filter(i=>!state.visited.includes(i));
      const options=remaining.length?remaining:GOBLIN_SITES.map((_,i)=>i).filter(i=>i!==state.last);
      const site=options[randomIndex(random,options.length)]!;
      return {...state,site,last:site,visited:remaining.length?[...state.visited,site]:[site],phase:"emerging",elapsed:remainder,duration:1.6};
    }
    case "emerging":return {...state,phase:"watching",elapsed:remainder,duration:3+random()*3};
    case "watching":return {...state,phase:"retreating",elapsed:remainder,duration:1.4};
    case "retreating":return {...state,site:-1,phase:"hidden",elapsed:remainder,duration:12+random()*14};
  }
}
export function goblinPose(state:GoblinState){
  const site=GOBLIN_SITES[state.site];if(!site||state.phase==="hidden")return null;
  const p=state.phase==="watching"?1:state.phase==="emerging"?Math.min(1,state.elapsed/state.duration):Math.max(0,1-state.elapsed/state.duration);
  const smooth=p*p*(3-2*p);
  const [hx,hy]=terrainPoint(site.hidden),[vx,vy]=terrainPoint(site.visible);
  return {x:hx+(vx-hx)*smooth,y:hy+(vy-hy)*smooth,facing:vx<hx?-1:1,cover:site.cover.map(terrainPoint),visibility:Math.min(1,p*4),progress:p};
}
