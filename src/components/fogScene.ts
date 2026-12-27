import type {Dimensions,Point} from "./battlemapMath";
import type {MapToken} from "./battlemapTokens";
import type {TerrainObject} from "./battlemapTerrain";
import {lightBlockers,resolveLight,visibilityPolygon,type MapLight} from "./battlemapLighting";
import {inRegion,type Vision,type Detection} from "./battlemapVision";
import {opticalRegions} from "./fogRaster";

export type FogMarker=Point&{kind:Detection;radius:number};
export type FogLight=Point&{radius:number;intensity:number;color:string;points:Point[]};
export type FogLighting={mode:"day"|"dusk"|"night";strength:number;lights:FogLight[]};
export type FogPresentation={lighting:FogLighting;markers:FogMarker[]};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));

export function fogMarkers(observer:MapToken,tokens:readonly MapToken[],vision:Vision,size:Dimensions,grid:number):FogMarker[]{
  const regions=opticalRegions(vision.regions),blind=vision.regions.filter(r=>r.sense==="blindsight");
  const result:FogMarker[]=[];
  for(const t of tokens){
    if(t.id===observer.id||!Number.isFinite(t.x)||!Number.isFinite(t.y)||t.x<0||t.y<0||t.x>size.width||t.y>size.height)continue;
    const detected=vision.detections.get(t.id);
    // Never reveal hidden or illusory artwork; special senses only supply anonymous locations.
    if(!detected||t.illusion&&detected!=="truesight"||t.invisible&&detected==="normal")continue;
    let kind=detected;
    if(kind==="normal"&&!regions.some(r=>inRegion(t,r))){
      if(!blind.some(r=>inRegion(t,r)))continue;
      kind="blindsight";
    }
    const radius=kind==="normal"?clamp(Number.isFinite(t.scale)?grid*t.scale*.24:8,5,40):8;
    // No names, identifiers, graphics, or secret token properties in the publication projection.
    result.push({x:t.x,y:t.y,radius,kind});
  }
  return result.sort((a,b)=>a.x-b.x||a.y-b.y||a.kind.localeCompare(b.kind)||a.radius-b.radius);
}
export function fogLighting(tokens:readonly MapToken[],terrain:readonly TerrainObject[],lights:readonly MapLight[],size:Dimensions,mode:FogLighting["mode"],strength:number):FogLighting{
  const walls=lightBlockers(terrain,size);
  const projected:FogLight[]=[];
  for(const light of lights){
    if(!light.enabled||!Number.isFinite(light.intensity)||light.intensity<=0||!Number.isFinite(light.radius)||light.radius<=0||!/^#[0-9a-f]{6}$/i.test(light.color))continue;
    const l=resolveLight(light,tokens);
    if(!Number.isFinite(l.x)||!Number.isFinite(l.y))continue;
    projected.push({x:l.x,y:l.y,radius:l.radius,intensity:clamp(l.intensity,0,1),color:l.color,points:visibilityPolygon(l,l.radius,walls)});
  }
  return {mode,strength:Number.isFinite(strength)?clamp(strength,0,100):65,lights:projected};
}
