import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createPortalSceneWorld } from "./portalSceneWorld";

export function PortalCanvas({ active, onArrived }: { active: boolean; onArrived: () => void }) {
  const host=useRef<HTMLDivElement>(null);
  const state=useRef({active,onArrived});
  state.current={active,onArrived};
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    let renderer:THREE.WebGLRenderer;
    try { renderer=new THREE.WebGLRenderer({antialias:true}); }
    catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x151321);
    const camera=new THREE.PerspectiveCamera(48,1,.05,60);
    const world=createPortalSceneWorld();scene.add(world.group);
    node.appendChild(renderer.domElement);
    const resize=()=>{const w=Math.max(1,node.clientWidth),h=Math.max(1,node.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start:number|null=null,frame=0,arrived=false;
    const tick=(ms:number)=>{
      if(state.current.active&&start===null)start=ms;
      if(!state.current.active){start=null;arrived=false;}
      const elapsed=start===null?0:(ms-start)/1000;
      const progress=start===null?0:reduced?1:Math.min(1,elapsed/1.5);
      const travel=reduced?0:Math.max(0,Math.min(1,(elapsed-1.5)/1.5));
      const distance=Math.max(7.5, 6.4/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect));
      camera.position.set(-.65*(1-travel),2.1,distance*(1-travel)+.2*travel);camera.lookAt(-.65*(1-travel),2.1,-1);
      world.update(ms/1000,progress,reduced);renderer.render(scene,camera);
      if(start!==null&&(reduced||elapsed>=3)&&!arrived){arrived=true;state.current.onArrived();}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();world.dispose();renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div ref={host} aria-hidden="true" style={{position:"absolute",inset:0,overflow:"hidden",background:"#151321"}}/>;
}
