export type Point = readonly [number, number];
export type RoomAction = "map" | "dm" | "player";
export type RoomTarget = { id: string; label: string; action: RoomAction; shape: readonly Point[] };
// The miniature is part of the actual photo. These points trace its visible
// edge directly on the full room image; no separate image or projection.
export const miniatureShapeInRoom:readonly Point[]=[
  [27.7,57.8],[28.2,49.8],[29,46.6],[30.4,44.6],[31.8,45.1],[32.5,47.4],[32.9,42.4],[33.5,40.5],[34.1,44.3],[35.3,47.7],[36.8,46.8],[37.9,44.6],[38.7,43],[39.9,41.1],[41.4,41],[43.1,42.1],[44.2,45.4],[46.3,46.2],[47.4,41.9],[48.3,40.4],[49,45.3],[50.8,44.3],[51.2,37.1],[52.7,37.4],[53.5,38.7],[54.5,39.4],[54.7,44.1],[56.9,44],[58.2,45.2],[59.7,46.3],[60.4,43.7],[61.1,44.5],[62,47.2],[63.2,50.2],[64.2,49.9],[65.1,45.6],[66.4,44.5],[68.2,45.4],[69.1,48],[69.9,47.3],[70.7,52.1],[71.4,58.7],[71.2,63],[65.9,65.8],[59.7,68.9],[54.1,71.8],[48.1,74.3],[42,76.8],[38.4,75.2],[34.7,72],[31.3,67.1],[27.7,63.8],
];
export const roomTargets: readonly RoomTarget[] = [
  {id:"chair-back-left",label:"Bal hátsó szék – karakterlap",action:"player",shape:[[19.9,48],[20.7,47.5],[21,49],[22.5,47.5],[24.8,46.6],[26.6,47.5],[27.5,48.5],[27.8,59],[20.8,60.3]]},
  {id:"chair-left",label:"Bal első szék – karakterlap",action:"player",shape:[[1.6,56.8],[3.3,55.8],[5.3,57.4],[6.4,65],[8.2,74],[12,78.5],[14,82],[14,90.5],[11.3,92],[10.5,100],[5.3,100],[4.4,90],[3.1,79]]},
  {id:"chair-near-left",label:"Bal közeli szék – karakterlap",action:"player",shape:[[10.8,64.5],[12.9,63.8],[15.2,66],[16.4,69.2],[18,78],[20,88],[21.5,100],[15,100],[13.2,91],[12,80]]},
  {id:"chair-right",label:"Jobb első szék – karakterlap",action:"player",shape:[[74.9,69.5],[76.1,65.6],[77.4,66.1],[79,64.5],[80.6,65.2],[82.1,63.4],[83.5,64.3],[85,68],[84.1,78],[83.2,89],[82.3,100],[68.5,100],[67.9,92.4],[71.4,90.2],[74,91.1]]},
  {id:"chair-far-right",label:"Jobb hátsó szék – karakterlap",action:"player",shape:[[94,57],[95.4,55.5],[97,54.8],[98.6,55.5],[98.7,62],[96.8,75],[95.7,88],[95,100],[86.6,100],[86.7,88],[89.2,81],[91,77],[92.5,65]]},
  {id:"dm-screen",label:"Játékmesteri paraván – DM eszközök",action:"dm",shape:[[60,39.8],[63.2,39.9],[69.8,40.5],[77.2,41],[84,41.1],[83.8,58.4],[79.5,57.6],[73.1,58.7],[70,60],[64.1,57.6],[60,56.8]]},
  {id:"miniature",label:"Élő makett – VTT megnyitása",action:"map",shape:miniatureShapeInRoom},
];
const cssPoint=([x,y]:Point)=>`${x}% ${y}%`;
export function shapeClip(shape:readonly Point[]){return `polygon(${shape.map(cssPoint).join(",")})`;}
export function shapeOutline(shape:readonly Point[]){
  const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,cy=shape.reduce((s,p)=>s+p[1],0)/shape.length;
  const inner=shape.map(([x,y])=>[cx+(x-cx)*.967,cy+(y-cy)*.967] as const).reverse();
  return `polygon(evenodd,${[...shape,shape[0]!,...inner,inner[0]!,shape[0]!].map(cssPoint).join(",")})`;
}

export type RoomSecret={id:string;label:string;message:string;shape:readonly Point[]};
export const roomSecrets:readonly RoomSecret[]=[
  {id:"lucky-die",label:"Gyanúsan szerencsés kockák",message:"Természetes húszas! A mesélő úgy tesz, mintha pontosan erre számított volna.",shape:[[49.2,76.2],[54.8,75.2],[54.6,81.7],[49.1,82]]},
  {id:"dragon-tapestry",label:"Sárkányos falikárpit",message:"Egy régi kalandozóklub jelképe. A legenda szerint a sárkány soha nem alszik.",shape:[[9.6,22],[17.7,21.8],[18.1,43],[10.1,43.3]]},
  {id:"map-margin",label:"Térkép az asztalon",message:"Egy eldugott megjegyzés a térkép szélén: a rövidebb út nem mindig a biztonságosabb.",shape:[[58.6,70.2],[64.2,68.3],[68,72.1],[62.7,75.4],[58.5,73.2]]},
  {id:"ruin-rune",label:"Apró rúna a romon",message:"Sikeres észleléspróba: egy régi rúnát fedeztél fel. Vajon kulcs vagy figyelmeztetés?",shape:[[51.5,38],[54.1,38],[54.3,42.4],[51.8,42.4]]},
  {id:"bridge-stone",label:"Szokatlan kő a folyóparton",message:"A kő alatt apró rovás: „A híd őre szabadságon.”",shape:[[45.5,64.7],[47.6,64.2],[48.4,65.9],[46.3,66.9]]},
];
