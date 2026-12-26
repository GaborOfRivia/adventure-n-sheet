export type Point = readonly [number, number];
export type RoomAction = "map" | "dm" | "player";
export type RoomTarget = { id: string; label: string; action: RoomAction; shape: readonly Point[] };
// Original miniature silhouette in its original image space: both clip and hit region.
export const MINIATURE_SHAPE: readonly Point[] = [[5,39],[6,27],[8,23],[11,22],[14,25],[16,30],[16,25],[18,17],[20,24],[21,29],[23,23],[25,24],[27,20],[28,17],[31,16],[34,18],[37,23],[38,28],[40,24],[43,26],[46,28],[48,25],[49,15],[50,20],[53,18],[54,8],[57,8],[59,10],[60,19],[63,19],[65,20],[67,24],[68,22],[70,21],[72,24],[73,29],[76,31],[78,39],[80,34],[81,29],[83,27],[85,24],[87,24],[89,28],[90,36],[92,39],[92,34],[94,43],[95,54],[94,65],[82,75],[67,84],[49,93],[33,100],[18,96],[12,79],[8,64]];
// Keep the original miniature camera projection in both compositions.
// The room has been painted around this plane rather than stretching or tilting the trees.
export const MINIATURE_ASPECT=16/9;
export function nativeMiniaturePlacement(x:number,y:number,width:number,roomAspect:number){
  return {x,y,width,height:width*roomAspect/MINIATURE_ASPECT} as const;
}
export const MINIATURE_PLACEMENT=nativeMiniaturePlacement(27,32,44,16/9);
export const PORTRAIT_PLACEMENT=nativeMiniaturePlacement(9,37.5,82,2/3);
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
  {id:"chair-back-left",label:"Bal hátsó szék – karakterlap",action:"player",shape:[[3.6,40],[5.3,39.6],[6.8,40.5],[10.5,39.1],[14.5,38.8],[17.7,39.4],[19.1,38.8],[19.5,46],[5.7,47.1]]},
  {id:"chair-back-mid",label:"Középső hátsó szék – karakterlap",action:"player",shape:[[23.4,38.4],[25.5,37.7],[26.8,38.2],[30.4,37.5],[33.5,37.7],[35.8,37.4],[36.3,44.5],[24.6,45.2]]},
  {id:"chair-back-third",label:"Hátsó szék – karakterlap",action:"player",shape:[[41.1,37.2],[42.6,36.1],[45.4,36],[48.3,36.5],[50.8,36.2],[51.8,37.2],[52.4,42.6],[41.8,43.5]]},
  {id:"chair-left",label:"Bal első szék – karakterlap",action:"player",shape:[[0,67.1],[4,66.8],[9.2,68.3],[13.2,69.8],[17.3,68.9],[20.7,70.3],[23.8,86],[36.2,81],[43.5,79],[47,79.8],[46.9,82],[40.6,84.5],[38.8,100],[0,100]]},
  {id:"chair-right",label:"Jobb első szék – karakterlap",action:"player",shape:[[83.5,67],[86.6,66.3],[90.8,64.7],[96.7,62.9],[100,63],[100,100],[62.7,100],[59.7,86],[61.8,80.8],[78.4,76.8],[81.3,70.5]]},
  {id:"dm-screen",label:"Játékmesteri paraván – DM eszközök",action:"dm",shape:[[60.9,31.8],[69.5,32.2],[77.8,32.9],[87.2,33.2],[99.9,33.2],[99.9,44.6],[88,45.2],[77.9,44],[70,43.6],[60.9,42.6]]},
  {id:"miniature",label:"Élő makett – VTT megnyitása",action:"map",shape:miniatureShapeAt(PORTRAIT_PLACEMENT)},
];
const cssPoint=([x,y]:Point)=>`${x}% ${y}%`;
export function shapeClip(shape:readonly Point[]){return `polygon(${shape.map(cssPoint).join(",")})`;}
export function shapeOutline(shape:readonly Point[]){
  const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,cy=shape.reduce((s,p)=>s+p[1],0)/shape.length;
  const inner=shape.map(([x,y])=>[cx+(x-cx)*.967,cy+(y-cy)*.967] as const).reverse();
  return `polygon(evenodd,${[...shape,shape[0]!,...inner,inner[0]!,shape[0]!].map(cssPoint).join(",")})`;
}
