import * as THREE from "three";
import { createDMRoomWorld, setRoomPreviewVisibility } from "./dmRoomWorld";
export { loadRoomSurfaceAssets } from "./dmRoomMaterials";
import type { RoomAppearance } from "./roomAppearanceModel";
import type { RoomTheme } from "./roomThemes";
import {configureTableCamera,type RoomMapView} from "./dmRoomTableCamera";
import {FIREPLACE_FPS} from "./fireplaceAnimation";

export function createDMRoomRenderer(host:HTMLElement,appearance:RoomAppearance,preview:boolean,onLost:()=>void,light?:RoomTheme["light"],mapView?:RoomMapView){
  const mobile=window.matchMedia("(pointer: coarse)").matches;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,mobile?1.5:1.8));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const world=createDMRoomWorld(appearance,mobile,light,()=>{if(!disposed&&!lost)schedule();});
  renderer.shadowMap.enabled=light?.shadows??true;
  const camera=new THREE.PerspectiveCamera(43,1,.08,70);
  const tableCamera=new THREE.PerspectiveCamera();tableCamera.layers.set(1);
  let play=mapView, tableKind=appearance.table;
  function prepareTableLayer(){
    world.scene.getObjectByName("dm-room-table")?.traverse(object=>object.layers.enable(1));
    world.scene.traverse(object=>{if(object instanceof THREE.Light)object.layers.enable(1);});
  }
  prepareTableLayer();
  const frameRoom=()=>setRoomPreviewVisibility(world.scene,preview);
  frameRoom();
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed=false,lost=false,frame=0,animationFrame=0,lastAnimationTime=0;
  let previousWidth=0,previousHeight=0,inView=true;
  const render=()=>{
    if(disposed||lost)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(w<1||h<1)return;
    // Reallocating the drawing buffer on every flame frame is especially expensive on phones.
    if(w!==previousWidth||h!==previousHeight){renderer.setSize(w,h,false);previousWidth=w;previousHeight=h;}
    camera.aspect=w/h;
    // Fit narrow screens without cropping the table; decorative camera never drives the VTT.
    const distance=Math.max(1,1.38/camera.aspect);
    if(preview){
      // Interior viewpoint: the foreground is the table, not a floating diorama.
      // Keep the eye inside the side walls even on portrait devices.
      camera.position.set(2.15,4.35+Math.max(0,distance-1)*.65,7.1*distance);
      camera.lookAt(0,1.95,-.75);
    }else{
      // In play, frame the tabletop closely enough for its border to remain visible
      // around a fitted battlemap. The battlemap itself keeps its independent projection.
      const playDistance=Math.max(1,1.12/camera.aspect);
      camera.position.set(0,6.4*playDistance,3.1*playDistance);
      camera.lookAt(0,1.32,0);
    }
    camera.updateProjectionMatrix();
    const table=world.scene.getObjectByName("dm-room-table");
    if(preview||!play||!table){renderer.render(world.scene,camera);return;}
    // Scenic walls remain a decorative background. Draw the actual physical
    // table with the same camera as the map, over that independent backdrop.
    table.visible=false;
    try{renderer.render(world.scene,camera);}finally{table.visible=true;}
    configureTableCamera(tableCamera,play,{width:w,height:h},tableKind);
    const background=world.scene.background;world.scene.background=null;renderer.autoClear=false;
    try{renderer.clearDepth();renderer.render(world.scene,tableCamera);}
    finally{renderer.autoClear=true;world.scene.background=background;}

  };
  const schedule=()=>{if(disposed||lost)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{try{render();}catch{lost=true;onLost();}});};
  const stopAnimation=()=>{cancelAnimationFrame(animationFrame);animationFrame=0;};
  const canAnimate=()=>!disposed&&!lost&&inView&&!document.hidden&&!reducedMotion.matches&&host.isConnected&&world.hasFire();
  const animate=(now:number)=>{
    animationFrame=0;if(!canAnimate())return;
    if(now-lastAnimationTime>=1000/FIREPLACE_FPS[mobile?"mobile":"desktop"]){
      lastAnimationTime=now;world.animateFire(now/1000);
      try{render();}catch{lost=true;onLost();return;}
    }
    animationFrame=requestAnimationFrame(animate);
  };
  const startAnimation=()=>{if(animationFrame===0&&canAnimate()){lastAnimationTime=0;animationFrame=requestAnimationFrame(animate);}};
  const onVisibilityChange=()=>{if(document.hidden)stopAnimation();else{startAnimation();schedule();}};
  const onReducedMotion=()=>{if(reducedMotion.matches)stopAnimation();else startAnimation();};
  const contextLost=(event:Event)=>{event.preventDefault();lost=true;cancelAnimationFrame(frame);stopAnimation();onLost();};
  renderer.domElement.addEventListener("webglcontextlost",contextLost);
  host.appendChild(renderer.domElement);
  const observer=new ResizeObserver(schedule);observer.observe(host);
  const viewObserver=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>{
    inView=entries[0]?.isIntersecting??true;
    if(inView)startAnimation();else stopAnimation();
  }):null;
  viewObserver?.observe(host);
  document.addEventListener("visibilitychange",onVisibilityChange);
  reducedMotion.addEventListener("change",onReducedMotion);
  // Only decorative fire redraws continuously; all other room variants stay on-demand.
  try {render();startAnimation();}
  catch(error){observer.disconnect();viewObserver?.disconnect();document.removeEventListener("visibilitychange",onVisibilityChange);reducedMotion.removeEventListener("change",onReducedMotion);stopAnimation();renderer.domElement.removeEventListener("webglcontextlost",contextLost);world.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();throw error;}
  return {
    setMapView(next:RoomMapView|undefined){play=next;schedule();},
    update(next:RoomAppearance,nextLight?:RoomTheme["light"]){if(disposed||lost)return;try{renderer.shadowMap.enabled=nextLight?.shadows??true;world.update(next,nextLight);tableKind=next.table;prepareTableLayer();frameRoom();schedule();if(world.hasFire())startAnimation();else stopAnimation();}catch{lost=true;onLost();}},
    dispose(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);stopAnimation();observer.disconnect();viewObserver?.disconnect();document.removeEventListener("visibilitychange",onVisibilityChange);reducedMotion.removeEventListener("change",onReducedMotion);
      renderer.domElement.removeEventListener("webglcontextlost",contextLost);
      world.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    },
  };
}
