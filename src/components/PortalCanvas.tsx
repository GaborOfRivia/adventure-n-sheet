import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createPortalRenderQuality } from "@/lib/portalRenderQuality";
import { placeWizardSpeech } from "@/lib/wizardSpeechPlacement";
import { createPortalFireflies } from "./portalFireflies";
import { createPortalSceneWorld, type PortalAssetStatus } from "./portalSceneWorld";

export function PortalCanvas({ active, onArrived, dialogue }: { active: boolean; onArrived: () => void; dialogue: string }) {
  const host=useRef<HTMLDivElement>(null);
  const speech=useRef<HTMLDivElement>(null);
  const [assetStatus,setAssetStatus]=useState<PortalAssetStatus>("loading");
  const state=useRef({active,onArrived});
  state.current={active,onArrived};
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    let renderer:THREE.WebGLRenderer;
    try { renderer=new THREE.WebGLRenderer({antialias:true}); }
    catch { setAssetStatus("fallback"); return; }
    const mobile=window.matchMedia("(pointer: coarse)").matches;
    const quality=createPortalRenderQuality(window.devicePixelRatio,mobile);
    renderer.setPixelRatio(quality.ratio);
    node.dataset.renderScale=String(quality.ratio);
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.22;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x1d2b3c);
    scene.fog=new THREE.FogExp2(0x1d2b3c,.054);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFShadowMap;
    // Static forest shadows need not be recalculated on every phone frame.
    renderer.shadowMap.autoUpdate=!mobile;
    renderer.shadowMap.needsUpdate=true;
    const camera=new THREE.PerspectiveCamera(48,1,.05,60);
    let modelsReady=false;
    const world=createPortalSceneWorld(status=>{
      modelsReady=status!=="loading";
      quality.reset();
      renderer.shadowMap.needsUpdate=true;
      setAssetStatus(status);
    });scene.add(world.group);
    node.appendChild(renderer.domElement);
    const composer=new EffectComposer(renderer);
    const renderPass=new RenderPass(scene,camera);
    const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.65,.5,.8);
    const output=new OutputPass();
    composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(output);
    composer.setPixelRatio(quality.ratio);
    const fireflies=createPortalFireflies(mobile?35:160);scene.add(fireflies.points);
    const count=mobile?100:350;
    const positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*12;positions[i*3+1]=Math.random()*6;positions[i*3+2]=(Math.random()-.5)*8;}
    const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
    const dustMaterial=new THREE.PointsMaterial({color:0xc2cfff,size:.035,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending});
    const dust=new THREE.Points(dustGeometry,dustMaterial);scene.add(dust);
    const resize=()=>{const w=Math.max(1,node.clientWidth),h=Math.max(1,node.clientHeight);renderer.setSize(w,h);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();quality.reset();};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    const bubble=speech.current;
    let bubbleWidth=0,bubbleHeight=0,lastPosition="";
    const measureSpeech=()=>{
      if(bubble){bubbleWidth=bubble.offsetWidth;bubbleHeight=bubble.offsetHeight;}
    };
    const speechObserver=new ResizeObserver(measureSpeech);
    if(bubble)speechObserver.observe(bubble);
    measureSpeech();
    const projectedHead=new THREE.Vector3();
    function positionSpeech(){
      if(!bubble)return;
      camera.updateMatrixWorld();
      world.getSpeechPosition(projectedHead).project(camera);
      const screenX=(projectedHead.x+1)*.5*node.clientWidth;
      const screenY=(1-projectedHead.y)*.5*node.clientHeight;
      const placement=projectedHead.z>=-1&&projectedHead.z<=1?
        placeWizardSpeech(screenX,screenY,node.clientWidth,node.clientHeight,bubbleWidth,bubbleHeight):undefined;
      if(!placement){
        if(lastPosition!=="hidden"){bubble.style.visibility="hidden";lastPosition="hidden";}
        return;
      }
      const signature=JSON.stringify(placement);
      if(signature!==lastPosition){
        bubble.style.visibility="visible";
        bubble.style.transform=`translate3d(${placement.left}px,${placement.top}px,0)`;
        bubble.style.setProperty("--speech-tail",`${placement.tailX}px`);
        lastPosition=signature;
      }
    }
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resetQuality=()=>quality.reset();
    document.addEventListener("visibilitychange",resetQuality);
    let start:number|null=null,sceneStart:number|null=null,frame=0,arrived=false,lastShadowUpdate=-Infinity;
    const tick=(ms:number)=>{
      if(sceneStart===null)sceneStart=ms;
      const sceneSeconds=(ms-sceneStart)/1000;
      // Do not resize mid-transition or mistake initial downloads for slow rendering.
      if(modelsReady&&!state.current.active&&!document.hidden){
        const ratio=quality.observe(ms);
        if(ratio!==undefined){renderer.setPixelRatio(ratio);composer.setPixelRatio(ratio);node.dataset.renderScale=String(ratio);}
      }else quality.reset();
      if(mobile&&ms-lastShadowUpdate>=160){renderer.shadowMap.needsUpdate=true;lastShadowUpdate=ms;}
      if(state.current.active&&start===null)start=ms;
      if(!state.current.active){start=null;arrived=false;}
      const elapsed=start===null?0:(ms-start)/1000;
      const progress=start===null?0:reduced?1:Math.min(1,elapsed/1.5);
      const travel=reduced?0:Math.max(0,Math.min(1,(elapsed-1.5)/1.5));
      const distance=Math.max(7.5, 6.4/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect));
      camera.position.set(-.65*(1-travel),2.1,distance*(1-travel)+.2*travel);camera.lookAt(-.65*(1-travel),2.1,-1);
      world.update(sceneSeconds,progress,reduced);positionSpeech();fireflies.update(ms/1000,progress,reduced);dust.rotation.y=reduced?0:ms*.000025;dustMaterial.color.setHex(progress>0?0xa78bff:0xc2cfff);bloom.strength=.23+progress*.72;composer.render();
      if(start!==null&&(reduced||elapsed>=3)&&!arrived){arrived=true;state.current.onArrived();}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",resetQuality);observer.disconnect();speechObserver.disconnect();world.dispose();fireflies.dispose();dustGeometry.dispose();dustMaterial.dispose();bloom.dispose();output.dispose();composer.dispose();renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="portal-scene">
    <div ref={host} className="portal-scene-canvas" aria-hidden="true" />
    <div ref={speech} className="portal-wizard-speech" role="status" aria-live="polite" aria-atomic="true">{dialogue}</div>
    {assetStatus!=="ready" && <p className="portal-scene-status" role="status">
      {assetStatus==="loading"?"A részletes 3D jelenet betöltése…":"Egyszerűsített 3D nézet – a teljes jelenet nem érhető el."}
    </p>}
  </div>;
}
