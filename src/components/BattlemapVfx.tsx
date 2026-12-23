
import {useEffect,useRef,useState} from "react";
import {createVfx,effectProgress,isVfxActive,MAX_ACTIVE_VFX,projectVfxPoint,randomVfx,VFX_BY_ID,VFX_PRESETS,type VfxInstance} from "./battlemapVfx";
import {CustomVfxLayer,useCustomVfxLibrary} from "./CustomVfxLayer";
import {customPreset,CUSTOM_VFX_ACCEPT,DEFAULT_CUSTOM_PLACEMENT,type CustomVfxPlacement} from "./battlemapCustomVfx";
import type {Dimensions,MapCamera,Point,View} from "./battlemapMath";

export function useBattlemapVfx(mapKey:string|null,gridSize:number){
  const [instances,setInstances]=useState<VfxInstance[]>([]);
  const [presetId,setPresetId]=useState("fireball");
  const [armed,setArmed]=useState(false);
  const [source,setSource]=useState<Point|null>(null);
  const [multiplier,setMultiplier]=useState(1);
  const [persistent,setPersistent]=useState(false);
  const [durationScale,setDurationScale]=useState(1);
  const [quality,setQuality]=useState<"low"|"high">("high");
  const library=useCustomVfxLibrary();
  const [customOptions,setCustomOptions]=useState<CustomVfxPlacement>(DEFAULT_CUSTOM_PLACEMENT);
  const selectedAsset=library.assets.find(a=>a.id===presetId);
  const preset=selectedAsset?customPreset(selectedAsset,customOptions):VFX_BY_ID[presetId]??VFX_PRESETS[0];
  function updateCustom(patch:Partial<CustomVfxPlacement>){setCustomOptions(prev=>({...prev,...patch}));cancel();}
  const cancel=()=>{setArmed(false);setSource(null);};
  useEffect(()=>{setInstances([]);setArmed(false);setSource(null);},[mapKey]);
  function choose(id:string){setPresetId(id);cancel();}
  function place(point:Point){
    if(!armed)return;
    if(preset.aim==="line"&&!source){setSource(point);return;}
    const now=performance.now();
    const item=createVfx(preset,source??point,point,gridSize,multiplier,persistent&&preset.aim==="point",now,crypto.randomUUID(),Math.random()*10000);
    setInstances(prev=>[...prev.filter(i=>isVfxActive(i,now)),{...item,duration:Math.round(item.duration*durationScale),...(selectedAsset?{custom:{asset:selectedAsset,options:{...customOptions}}}:{})}].slice(-MAX_ACTIVE_VFX));
    cancel();
  }
  function arm(){setSource(null);setArmed(true);}
  function clear(){setInstances([]);cancel();}
  return {instances,presetId,preset,choose,armed,source,place,arm,cancel,clear,multiplier,setMultiplier,persistent,setPersistent,durationScale,setDurationScale,quality,setQuality,library,selectedAsset,customOptions,updateCustom};
}
type VfxControl=ReturnType<typeof useBattlemapVfx>;
export function VfxPanel({control:c}:{control:VfxControl}){
  const groups=[...new Set(VFX_PRESETS.map(p=>p.group))];
  return <section className="ans-vfx-panel" aria-label="Varázslateffektek">
    <label>Varázslat <select value={c.presetId} onChange={e=>c.choose(e.target.value)}>{groups.map(g=><optgroup key={g} label={g}>{VFX_PRESETS.filter(p=>p.group===g).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}{c.library.assets.length>0&&<optgroup label="Saját effektek">{c.library.assets.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</optgroup>}</select></label>
    <label className="ans-vfx-upload">Saját effekt feltöltése <input type="file" aria-label="Saját effekt feltöltése" disabled={!c.library.ready} accept={CUSTOM_VFX_ACCEPT} onChange={e=>{const a=c.library.upload(e.target.files?.[0]);if(a)c.choose(a.id);e.target.value="";}}/></label>
    {c.selectedAsset&&<>
      <label>Megjelenítés <select value={c.customOptions.orientation} onChange={e=>c.updateCustom({orientation:e.target.value==="upright"?"upright":"ground"})}><option value="ground">Térképre fektetve</option><option value="upright">Kamera felé fordulva</option></select></label>
      <label>Animáció útvonala <select value={c.customOptions.aim} onChange={e=>c.updateCustom({aim:e.target.value==="line"?"line":"point"})}><option value="point">Helyben</option><option value="line">Kiindulóponttól célig</option></select></label>
      <label>Átlátszóság {Math.round(c.customOptions.opacity*100)}% <input type="range" min={.1} max={1} step={.1} value={c.customOptions.opacity} onChange={e=>c.updateCustom({opacity:Number(e.target.value)})}/></label>
      <label>Forgatás {c.customOptions.rotation}° <input type="range" min={-180} max={180} step={5} value={c.customOptions.rotation} onChange={e=>c.updateCustom({rotation:Number(e.target.value)})}/></label>
      <button className="ans-map-button" type="button" onClick={()=>{c.library.remove(c.selectedAsset!.id);c.choose("fireball");}}>Saját effekt eltávolítása</button>
    </>}
    {c.library.message&&<span role="alert">{c.library.message}</span>}
    <label>Méret: {c.multiplier.toFixed(1)}× <input type="range" min={.5} max={3} step={.25} value={c.multiplier} onChange={e=>c.setMultiplier(Number(e.target.value))}/></label>
    <label>Időtartam: {c.durationScale.toFixed(1)}× <input type="range" min={.5} max={3} step={.5} value={c.durationScale} onChange={e=>c.setDurationScale(Number(e.target.value))}/></label>
    <label>Részecskék <select value={c.quality} onChange={e=>c.setQuality(e.target.value==="low"?"low":"high")}><option value="high">Normál</option><option value="low">Takarékos</option></select></label>
    {c.preset.aim==="point"&&<label className="ans-vfx-persist"><input type="checkbox" checked={c.persistent} onChange={e=>c.setPersistent(e.target.checked)}/> Tartós effekt</label>}
    <button className="ans-map-button" type="button" onClick={c.armed?c.cancel:c.arm}>{c.armed?"Mégse":"Elhelyezés"}</button>
    <button className="ans-map-button" type="button" onClick={c.clear}>Effektek törlése</button>
    <div role="status" className="ans-vfx-status">{c.armed?(c.preset.aim==="line"&&!c.source?"Jelöld ki a kiindulópontot.":"Jelöld ki a célpontot a térképen."):"Csak vizuális effektus · nem módosítja a játékmechanikát."}</div>
  </section>;
}
type Scene={size:Dimensions;camera:MapCamera;view:View;quality:"low"|"high";source:Point|null};
function drawEffect(ctx:CanvasRenderingContext2D,e:VfxInstance,scene:Scene,now:number,reduced:boolean){
  const p=VFX_BY_ID[e.presetId];if(!p||e.custom)return;
  const {size,camera,view}=scene, t=effectProgress(e,now), r=e.radius, count=scene.quality==="low"?20:48;
  const screen=(q:Point,z=0)=>{const a=projectVfxPoint(q,z,size,camera);return {x:view.x+a.x*view.scale,y:view.y+a.y*view.scale};};
  const pos=(center:Point,a:number,d:number)=>({x:center.x+Math.cos(a)*d,y:center.y+Math.sin(a)*d});
  const mix=(a:Point,b:Point,k:number)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});
  const fade=e.persistent ? .8 : Math.min(1,(1-t)*4);
  const progress=reduced ? .6 : t;
  const center=e.target;
  const dot=(q:Point,z:number,rad:number,color:string,alpha:number,soft=false)=>{
    const a=screen(q,z),s=Math.max(1,Math.min(80,rad*view.scale));ctx.globalAlpha=Math.max(0,Math.min(1,alpha*fade));
    if(soft){const g=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,s);g.addColorStop(0,color);g.addColorStop(1,"transparent");ctx.fillStyle=g;}else ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(a.x,a.y,s,0,Math.PI*2);ctx.fill();
  };
  const path=(points:Point[],color:string,width:number,alpha:number)=>{
    if(!points.length)return;
    ctx.globalAlpha=Math.max(0,Math.min(1,alpha*fade));ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,Math.min(18,width*view.scale));ctx.lineCap="round";ctx.lineJoin="round";
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(const q of points.slice(1))ctx.lineTo(q.x,q.y);ctx.stroke();
  };
  const ring=(q:Point,rad:number,z:number,alpha:number,width=2)=>{const points=Array.from({length:41},(_,i)=>screen(pos(q,i*Math.PI/20,rad),z));path(points,p.color,width*3,alpha*.3);path(points,p.glow,width,alpha*.85);};
  ctx.save();
  if(reduced){ring(center,r,0,.7,2);if(p.aim==="line")path([screen(e.source),screen(center)],p.glow,3,.6);ctx.restore();return;}
  if(p.shape==="projectile"&&progress<.45){
    const k=progress/.45,head=mix(e.source,center,k);
    for(let i=0;i<18;i++){const f=i/18,q=mix(e.source,center,Math.max(0,k-f*.18));dot(q,Math.sin(k*Math.PI)*r*.35,r*(.2+.22*(1-f)),i%2?p.color:p.glow,(1-f)*.9,true);}
    dot(head,Math.sin(k*Math.PI)*r*.35,r*.26,p.glow,1);
  } else if(p.shape==="lightning" || p.shape==="beam"){
    const vector={x:center.x-e.source.x,y:center.y-e.source.y},len=Math.hypot(vector.x,vector.y)||1;
    const points=Array.from({length:17},(_,i)=>{const k=i/16,offset=p.shape==="lightning"&&i>0&&i<16?(randomVfx(e.seed+Math.floor(progress*9),i)-.5)*Math.min(r,len*.3):0;return screen({x:e.source.x+vector.x*k-vector.y/len*offset,y:e.source.y+vector.y*k+vector.x/len*offset},r*.15);});
    path(points,p.color,r*.12,.32);path(points,p.glow,r*.035,.95);
    for(let i=0;i<count/2;i++){const k=randomVfx(e.seed,i),q=mix(e.source,center,k);dot(pos(q,randomVfx(e.seed,i+90)*6.28,r*.15),r*.1,r*.025,p.glow,.7);}
    ring(center,r*.35*(.6+progress),0,.8);
  } else if(p.shape==="cone"){
    const a=Math.atan2(center.y-e.source.y,center.x-e.source.x);
    for(let i=0;i<count;i++){const f=(randomVfx(e.seed,i)+progress)%1,angle=a+(randomVfx(e.seed,i+90)-.5)*1.15;dot(pos(e.source,angle,r*f),r*.12*(1-f),r*(.035+.07*f),i%3?p.color:p.glow,(1-f)*.8,true);}
    path(Array.from({length:25},(_,i)=>screen(pos(e.source,a-.575+i*1.15/24,r*progress))),p.glow,3,.45);
  } else if(p.shape==="cloud"){
    for(let i=0;i<count/2;i++){const a=randomVfx(e.seed,i)*6.28+progress*2,dist=r*Math.sqrt(randomVfx(e.seed,i+80))*.82;dot(pos(center,a,dist),r*.13, r*.4,i%4?p.color:p.glow,.27,true);}
    ring(center,r,0,.25,1);
  } else if(p.shape==="shield"){
    ring(center,r,0,.8,2);
    for(let j=0;j<4;j++){const a=j*Math.PI/2+progress*3;path(Array.from({length:25},(_,i)=>{const k=i*Math.PI/24;return screen(pos(center,a,r*Math.cos(k)),r*Math.sin(k));}),p.glow,2,.55);}
    for(let i=0;i<count/2;i++){const a=randomVfx(e.seed,i)*6.28+progress*3;dot(pos(center,a,r*.9),r*randomVfx(e.seed,i+80),r*.04,p.glow,.6);}
  } else if(p.shape==="vines"){
    for(let i=0;i<Math.floor(count/4);i++){const angle=randomVfx(e.seed,i)*6.28;path(Array.from({length:12},(_,j)=>{const k=j/11;return screen(pos(center,angle+Math.sin(k*8+i)*.3,r*k*Math.min(1,progress*3)),r*.15*k);}),i%2?p.color:p.glow,4,.85);}
    ring(center,r,0,.25,1);
  } else if(p.shape==="ice"||p.shape==="rain"){
    for(let i=0;i<count;i++){const a=randomVfx(e.seed,i)*6.28,f=(randomVfx(e.seed,i+120)+progress*2)%1,q=pos(center,a,r*Math.sqrt(randomVfx(e.seed,i+61))),z=r*(1-f);
      if(camera.mode==="top"){const a=screen(q),b=screen({x:q.x-r*.12*(1-f),y:q.y-r*.18*(1-f)});path([a,b],p.glow,3,.5+f*.4);}
      else path([screen(q,z),screen(q,z+r*.16)],p.glow,3,.6);
      if(f>.8)dot(q,0,r*.08,p.color,.7,true);}
    ring(center,r,0,.3,1);
  } else if(p.shape==="portal"){
    for(const q of [e.source,center]){ring(q,r*(.65+.35*Math.sin(progress*Math.PI)),0,.9);for(let i=0;i<count/2;i++){const a=i/(count/2)*6.28+progress*6.28;dot(pos(q,a,r*.65),r*.25*(.5+.5*Math.sin(a*2)),r*.08,i%2?p.glow:p.color,.9,true);}}
  } else if(p.shape==="aura"){
    ring(center,r,0,.6);ring(center,r*.75,r*.15,.35);
    for(let i=0;i<count;i++){const f=(randomVfx(e.seed,i+55)+progress)%1,a=randomVfx(e.seed,i)*6.28+progress*2;dot(pos(center,a,r*(.45+.45*Math.sin(f*Math.PI))),r*f*.7,r*.045,i%2?p.glow:p.color,Math.sin(f*Math.PI),i%3===0);}
  } else {
    const k=p.shape==="projectile"?Math.max(0,(progress-.45)/.55):progress;
    ring(center,r*Math.max(.08,k),0,1-k*.7,3);
    if(p.shape==="wave")ring(center,r*Math.max(.05,k-.2),0,.6,2);
    for(let i=0;i<count;i++){const a=randomVfx(e.seed,i)*6.28,d=r*k*(.3+.7*randomVfx(e.seed,i+60));dot(pos(center,a,d),r*Math.sin(k*Math.PI)*randomVfx(e.seed,i+90)*.6,r*(.025+.055*(1-k)),i%3?p.color:p.glow,1-k*.85,i%3===0);}
    dot(center,0,r*.45*(1-k),p.color,.6,true);
  }
  ctx.restore();
}
export function BattlemapVfxLayer({control:c,size,camera,view}:{control:VfxControl;size:Dimensions;camera:MapCamera;view:View}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const scene=useRef<Scene>({size,camera,view,quality:c.quality,source:c.source});
  scene.current={size,camera,view,quality:c.quality,source:c.source};
  useEffect(()=>{
    const el=canvas.current;if(!el||(!c.instances.length&&!c.source))return;
    let ctx:CanvasRenderingContext2D|null;try{ctx=el.getContext("2d");}catch{return;}if(!ctx)return;
    const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf=0;
    function frame(now:number){
      if(!el||!ctx)return;
      const ratio=Math.min(1.5,window.devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight;
      if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);}
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      const active=c.instances.filter(i=>isVfxActive(i,now));
      for(const effect of active)drawEffect(ctx,effect,scene.current,now,reduced);
      const {source,size,camera,view}=scene.current;
      if(source){const q=projectVfxPoint(source,0,size,camera);ctx.globalAlpha=1;ctx.strokeStyle="#f5ce78";ctx.lineWidth=2;ctx.beginPath();ctx.arc(view.x+q.x*view.scale,view.y+q.y*view.scale,9,0,Math.PI*2);ctx.stroke();}
      if(active.length||source)raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);ctx?.clearRect(0,0,el.width,el.height);};
  },[c.instances,c.source]);
  return <><canvas ref={canvas} className="ans-vfx-canvas" aria-hidden="true"/><CustomVfxLayer instances={c.instances} size={size} camera={camera} view={view}/></>;
}
