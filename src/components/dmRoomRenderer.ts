import * as THREE from "three";
import { createDMRoomWorld, setRoomPreviewVisibility } from "./dmRoomWorld";
export { loadRoomSurfaceAssets } from "./dmRoomMaterials";
import type { RoomAppearance } from "./roomAppearanceModel";

export function createDMRoomRenderer(host:HTMLElement,appearance:RoomAppearance,preview:boolean,onLost:()=>void){
  const mobile=window.matchMedia("(pointer: coarse)").matches;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,mobile?1.5:1.8));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const world=createDMRoomWorld(appearance,mobile);
  const camera=new THREE.PerspectiveCamera(43,1,.08,70);
  const frameRoom=()=>setRoomPreviewVisibility(world.scene,preview);
  frameRoom();
  let disposed=false,lost=false,frame=0;
  const render=()=>{
    if(disposed||lost)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(w<1||h<1)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    // Fit narrow screens without cropping the table; decorative camera never drives the VTT.
    const distance=Math.max(1,1.38/camera.aspect);
    if(preview){
      // Interior viewpoint: the foreground is the table, not a floating diorama.
      // Keep the eye inside the side walls even on portrait devices.
      camera.position.set(2.15,3.55+Math.max(0,distance-1)*.65,7.1*distance);
      camera.lookAt(0,1.95,-.75);
    }else{
      // In play, frame the tabletop closely enough for its border to remain visible
      // around a fitted battlemap. The battlemap itself keeps its independent projection.
      const playDistance=Math.max(1,1.12/camera.aspect);
      camera.position.set(0,6.4*playDistance,3.1*playDistance);
      camera.lookAt(0,1.32,0);
    }
    camera.updateProjectionMatrix();renderer.render(world.scene,camera);
  };
  const schedule=()=>{if(disposed||lost)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{try{render();}catch{lost=true;onLost();}});};
  const contextLost=(event:Event)=>{event.preventDefault();lost=true;cancelAnimationFrame(frame);onLost();};
  renderer.domElement.addEventListener("webglcontextlost",contextLost);
  host.appendChild(renderer.domElement);
  const observer=new ResizeObserver(schedule);observer.observe(host);
  // Static scenery renders only when the viewport or a cosmetic selection changes.
  try {render();}
  catch(error){observer.disconnect();renderer.domElement.removeEventListener("webglcontextlost",contextLost);world.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();throw error;}
  return {
    update(next:RoomAppearance){if(disposed||lost)return;try{world.update(next);frameRoom();schedule();}catch{lost=true;onLost();}},
    dispose(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost",contextLost);
      world.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    },
  };
}
