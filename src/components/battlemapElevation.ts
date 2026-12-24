import type {Point} from "./battlemapMath";
export type ElevationMode="ground"|"flying"|"hovering";
type Elevated={elevation?:number;movementMode?:ElevationMode;grounded?:boolean};
export const MAX_ELEVATION=600;
export function normalizeElevation(value:number){return Number.isFinite(value)?Math.min(MAX_ELEVATION,Math.max(0,value)):0;}
export function tokenElevation(t:Elevated){return normalizeElevation(t.elevation??0);}
export function tokenMovementMode(t:Elevated):ElevationMode{
  if(t.movementMode==="hovering")return "hovering";
  if(t.movementMode==="flying"||tokenElevation(t)>0||t.grounded===false)return "flying";
  return "ground";
}
export function tokenGrounded(t:Elevated){return tokenMovementMode(t)==="ground";}
export function elevationPatch(feet:number,mode:ElevationMode){
  const elevation=mode==="ground"?0:normalizeElevation(feet);
  const movementMode=elevation===0?"ground":mode;
  return {elevation,movementMode,grounded:movementMode==="ground"} as const;
}
export function elevationPixels(t:Elevated,grid:number){return tokenElevation(t)/5*grid;}
export function tokenDistance(a:Point&Elevated,b:Point&Elevated,grid:number){
  const horizontal=Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,grid)*5;
  const vertical=Math.abs(tokenElevation(a)-tokenElevation(b));
  return {horizontal,vertical,spatial:Math.hypot(horizontal,vertical)};
}
