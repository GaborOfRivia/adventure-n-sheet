import {PerspectiveCamera, Vector3} from "three";
import type {Dimensions, MapCamera, View} from "./battlemapMath";
import type {RoomAppearance} from "./roomAppearanceModel";

export type RoomMapView={size:Dimensions;camera:MapCamera;view:View};
export const TABLE_SURFACE_Y=1.46;

/** Dimension a map to the physical tabletop, preserving its original aspect ratio. */
export function tableMapUnit(size:Dimensions,kind:RoomAppearance["table"]){
  return kind==="stone"?4.8/Math.hypot(size.width,size.height):Math.min(5.4/size.width,3/size.height);
}

/**
 * The complete physical room and game projection use the same eye, focal length,
 * yaw, tilt and principal point. The room renderer handles foreground cutaways.
 */
export function configureTableCamera(eye:PerspectiveCamera,state:RoomMapView,viewport:Dimensions,kind:RoomAppearance["table"]){
  const {size,camera,view}=state,unit=tableMapUnit(size,kind);
  const distance=2*Math.max(size.width,size.height)*unit;
  const yaw=camera.mode==="tilted"?camera.yaw*Math.PI/180:0;
  const tilt=camera.mode==="tilted"?camera.tilt*Math.PI/180:0;
  const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(tilt),h=Math.cos(tilt);
  eye.position.set(distance*t*s,TABLE_SURFACE_Y+distance*h,distance*t*c);
  eye.up.set(-s*h,t,-c*h); // Defined even at the exact overhead angle.
  eye.lookAt(0,TABLE_SURFACE_Y,0);
  const focal=2*Math.max(size.width,size.height)*view.scale;
  eye.aspect=viewport.width/viewport.height;
  eye.fov=2*Math.atan(viewport.height/(2*focal))*180/Math.PI;
  eye.near=Math.max(.005,distance/2000);eye.far=Math.max(70,distance*6);
  eye.updateProjectionMatrix();
  const centerX=view.x+size.width*view.scale/2,centerY=view.y+size.height*view.scale/2;
  eye.projectionMatrix.elements[8]=1-2*centerX/viewport.width;
  eye.projectionMatrix.elements[9]=2*centerY/viewport.height-1;
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  eye.updateMatrixWorld(true);
  return unit;
}

/** World point on the tabletop before projection; exported for alignment tests. */
export function tabletopPoint(point:{x:number;y:number},size:Dimensions,unit:number){
  return new Vector3((point.x-size.width/2)*unit,TABLE_SURFACE_Y,(point.y-size.height/2)*unit);
}
