export type Point = readonly [number, number];
export type RoomAction = "map" | "dm" | "player";
export type RoomTarget = { id: string; label: string; action: RoomAction; shape: readonly Point[] };
// Original miniature silhouette in its original image space: both clip and hit region.
export const MINIATURE_SHAPE: readonly Point[] = [[5,39],[6,27],[8,23],[11,22],[14,25],[16,30],[16,25],[18,17],[20,24],[21,29],[23,23],[25,24],[27,20],[28,17],[31,16],[34,18],[37,23],[38,28],[40,24],[43,26],[46,28],[48,25],[49,15],[50,20],[53,18],[54,8],[57,8],[59,10],[60,19],[63,19],[65,20],[67,24],[68,22],[70,21],[72,24],[73,29],[76,31],[78,39],[80,34],[81,29],[83,27],[85,24],[87,24],[89,28],[90,36],[92,39],[92,34],[94,43],[95,54],[94,65],[82,75],[67,84],[49,93],[33,100],[18,96],[12,79],[8,64]];
export const MINIATURE_PLACEMENT={x:27,y:39,width:46,height:36.5} as const;
export const PORTRAIT_PLACEMENT={x:10,y:36.5,width:82,height:29.5} as const;
// The footprint of the physical base, not the silhouette of the trees or ruins.
// Both the soft cast shadow and the tight contact shadow share these coordinates.
export const MINIATURE_FOOTPRINT:readonly Point[]=[[7,52],[29,43],[68,36],[95,54],[94,65],[82,75],[67,84],[49,93],[33,100],[18,96],[12,79]];

export type MiniaturePlacement={x:number;y:number;width:number;height:number};
export function miniatureShapeAt(placement:MiniaturePlacement){
  return MINIATURE_SHAPE.map(([x,y])=>[placement.x+x*placement.width/100,placement.y+y*placement.height/100] as const);
}
export const miniatureShapeInRoom=miniatureShapeAt(MINIATURE_PLACEMENT);
export const roomTargets: readonly RoomTarget[] = [
  {id:"chair-back-left",label:"Bal hátsó szék – karakterlap",action:"player",shape:[[19.9,48],[20.7,47.5],[21,49],[22.5,47.5],[24.8,46.6],[26.6,47.5],[27.5,48.5],[27.8,59],[20.8,60.3]]},
  {id:"chair-back-mid",label:"Középső hátsó szék – karakterlap",action:"player",shape:[[34.5,46],[35.5,45.3],[36,46.3],[38,44.8],[39.9,45.8],[40.6,46.5],[41.2,54.2],[35.4,56.2]]},
  {id:"chair-left",label:"Bal első szék – karakterlap",action:"player",shape:[[1.6,56.8],[3.3,55.8],[5.3,57.4],[6.4,65],[8.2,74],[12,78.5],[14,82],[14,90.5],[11.3,92],[10.5,100],[5.3,100],[4.4,90],[3.1,79]]},
  {id:"chair-near-left",label:"Bal közeli szék – karakterlap",action:"player",shape:[[10.8,64.5],[12.9,63.8],[15.2,66],[16.4,69.2],[18,78],[20,88],[21.5,100],[15,100],[13.2,91],[12,80]]},
  {id:"chair-right",label:"Jobb első szék – karakterlap",action:"player",shape:[[74.9,69.5],[76.1,65.6],[77.4,66.1],[79,64.5],[80.6,65.2],[82.1,63.4],[83.5,64.3],[85,68],[84.1,78],[83.2,89],[82.3,100],[68.5,100],[67.9,92.4],[71.4,90.2],[74,91.1]]},
  {id:"chair-far-right",label:"Jobb hátsó szék – karakterlap",action:"player",shape:[[94,57],[95.4,55.5],[97,54.8],[98.6,55.5],[98.7,62],[96.8,75],[95.7,88],[95,100],[86.6,100],[86.7,88],[89.2,81],[91,77],[92.5,65]]},
  {id:"dm-screen",label:"Játékmesteri paraván – DM eszközök",action:"dm",shape:[[60,39.8],[63.2,39.9],[69.8,40.5],[77.2,41],[84,41.1],[83.8,58.4],[79.5,57.6],[73.1,58.7],[70,60],[64.1,57.6],[60,56.8]]},
  {id:"miniature",label:"Élő makett – VTT megnyitása",action:"map",shape:miniatureShapeInRoom},
];
// Separate artwork and hit regions for tall mobile screens, not a crop of the desktop scene.
export const portraitTargets: readonly RoomTarget[]=[
  {id:"chair-back-left",label:"Bal hátsó szék – karakterlap",action:"player",shape:[[4,37.7],[7,36.3],[11,35.9],[16,36.8],[17.6,45],[8,47]]},
  {id:"chair-back-mid",label:"Középső hátsó szék – karakterlap",action:"player",shape:[[23.4,34.2],[28,33.2],[32.5,33.3],[34,41.8],[25,43]]},
  {id:"chair-back-third",label:"Hátsó szék – karakterlap",action:"player",shape:[[39.1,31.7],[42.7,30.7],[45.7,31.3],[46.9,37],[40.5,39]]},
  {id:"chair-left",label:"Bal első szék – karakterlap",action:"player",shape:[[0,66.1],[4,64.7],[8,65],[14.5,68.3],[20,68.9],[24.6,87.6],[36.3,83.5],[42,83.9],[43.5,85.5],[42.2,100],[3,100],[0,85]]},
  {id:"chair-right",label:"Jobb első szék – karakterlap",action:"player",shape:[[85,64.3],[90.8,61.1],[96.2,59.7],[100,60.9],[97,87.3],[95,100],[58,100],[59.8,86],[78,76]]},
  {id:"dm-screen",label:"Játékmesteri paraván – DM eszközök",action:"dm",shape:[[55.5,27.1],[63.2,27.5],[72,27.7],[82,28],[97,28.3],[96.6,39.9],[83,39.9],[73.3,39.1],[63,38.5],[55.6,36.8]]},
  {id:"miniature",label:"Élő makett – VTT megnyitása",action:"map",shape:miniatureShapeAt(PORTRAIT_PLACEMENT)},
];
const cssPoint=([x,y]:Point)=>`${x}% ${y}%`;
export function shapeClip(shape:readonly Point[]){return `polygon(${shape.map(cssPoint).join(",")})`;}
export function shapeOutline(shape:readonly Point[]){
  const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,cy=shape.reduce((s,p)=>s+p[1],0)/shape.length;
  const inner=shape.map(([x,y])=>[cx+(x-cx)*.967,cy+(y-cy)*.967] as const).reverse();
  return `polygon(evenodd,${[...shape,shape[0]!,...inner,inner[0]!,shape[0]!].map(cssPoint).join(",")})`;
}
