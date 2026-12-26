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
// Solid objects occupy holes in the river surface. The extra clearance around
// each silhouette keeps foam and glints off the exposed rocks and reeds.
const waterOccluders:readonly (readonly RoomPoint[])[]=[
  [[241,389],[275,389],[290,402],[288,414],[260,416],[243,408]],
  [[290,385],[311,387],[324,398],[317,407],[298,409],[285,399]],
  [[321,395],[339,391],[355,397],[358,411],[345,418],[325,415],[317,407]],
  [[351,384],[412,381],[425,406],[414,437],[378,453],[344,433]],
  [[432,376],[450,375],[468,384],[469,394],[450,399],[432,392]],
  [[455,398],[479,396],[490,407],[485,418],[457,419],[444,409]],
  [[454,413],[490,412],[503,425],[493,437],[464,438],[450,428]],
  [[496,380],[509,380],[521,396],[525,413],[518,439],[504,443],[495,425]],
  [[520,362],[534,361],[542,378],[549,395],[541,409],[543,439],[527,448],[521,427],[522,400]],
  [[552,354],[581,354],[594,369],[585,381],[562,383],[549,371]],
  [[586,392],[608,392],[617,403],[609,416],[589,418],[579,406]],
  [[627,375],[644,371],[664,386],[665,410],[645,421],[624,412],[614,394]],
  [[684,288],[713,291],[728,308],[721,321],[702,319],[686,309]],
  [[736,297],[747,295],[756,316],[754,337],[740,342],[729,330],[732,311]],
  [[759,335],[784,327],[804,317],[819,323],[813,338],[781,348]],
];
export const ROOM_WATER_OCCLUDERS=waterOccluders.map(shape=>shape.map(terrainPoint));

export const GOBLIN_SITES=[
  {id:"pine",hidden:[252,352],visible:[294,352],cover:[[231,300],[252,300],[271,309],[278,326],[273,351],[269,367],[239,368],[225,356],[226,327]]},
  {id:"forest",hidden:[346,248],visible:[382,255],cover:[[321,203],[348,201],[364,215],[367,236],[363,251],[350,262],[330,260],[319,247]]},
  {id:"ruin",hidden:[497,282],visible:[460,290],cover:[[478,252],[510,242],[531,239],[533,259],[513,281],[496,294],[477,292]]},
  {id:"right-tree",hidden:[862,327],visible:[831,337],cover:[[843,281],[868,277],[893,287],[901,311],[891,338],[870,344],[850,340],[843,316]]},
  {id:"west-woods",hidden:[184,269],visible:[222,282],cover:[[161,237],[195,229],[211,250],[221,259],[213,278],[195,286],[161,282],[149,268]]},
  {id:"central-pine",hidden:[389,361],visible:[434,367],cover:[[355,305],[387,281],[411,300],[424,318],[433,338],[419,355],[435,371],[413,389],[376,386],[351,372],[341,350]]},
  {id:"east-woods",hidden:[950,233],visible:[910,250],cover:[[905,189],[981,179],[999,193],[982,214],[989,232],[967,247],[933,244],[908,230],[898,211]]},
  {id:"upper-grove",hidden:[476,210],visible:[436,229],cover:[[452,142],[471,130],[487,141],[498,160],[514,177],[509,190],[516,207],[501,219],[478,222],[454,213],[444,197],[449,183],[434,175],[439,157]]},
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
      return {...state,site,last:site,visited:remaining.length?[...state.visited,site]:[site],phase:"emerging",elapsed:remainder,duration:1.4+random()*1.2};
    }
    case "emerging":return {...state,phase:"watching",elapsed:remainder,duration:2.5+random()*5};
    case "watching":return {...state,phase:"retreating",elapsed:remainder,duration:1.2+random()*.9};
    case "retreating":return {...state,site:-1,phase:"hidden",elapsed:remainder,duration:12+random()*18+(random()<.18?12:0)};
  }
}
export function goblinPose(state:GoblinState){
  const site=GOBLIN_SITES[state.site];if(!site||state.phase==="hidden")return null;
  const p=state.phase==="watching"?1:state.phase==="emerging"?Math.min(1,state.elapsed/state.duration):Math.max(0,1-state.elapsed/state.duration);
  const smooth=p*p*(3-2*p);
  const [hx,hy]=terrainPoint(site.hidden),[vx,vy]=terrainPoint(site.visible);
  return {x:hx+(vx-hx)*smooth,y:hy+(vy-hy)*smooth,facing:vx<hx?-1:1,cover:site.cover.map(terrainPoint),visibility:Math.min(1,p*4),progress:p};
}
