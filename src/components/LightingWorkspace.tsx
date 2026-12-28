
import {useEffect,useMemo,useRef,useState} from "react";
import {ambientColor,createLight,lightBlockers,LIGHT_PRESETS,MAX_LIGHTS,normalizeLights,resolveLight,visibilityPolygon,type LightKind,type MapLight} from "./battlemapLighting";
import {projectMapPoint,type Dimensions,type MapCamera,type Point,type View} from "./battlemapMath";
import type {MapToken} from "./battlemapTokens";
import type {TerrainObject} from "./battlemapTerrain";

export function useMapLighting(key:string|null,gridSize:number,revision=0,onSave?:(key:string)=>void){
  const [record,setRecord]=useState<{key:string|null;loaded?:boolean;lights:MapLight[]}>({key:null,lights:[]});
  const ref=useRef(record);ref.current=record;
  const [kind,setKind]=useState<LightKind>("torch"),[selection,select]=useState(""),[action,setAction]=useState<"add"|"move"|null>(null),[message,setMessage]=useState("");
  useEffect(()=>{
    let loaded=true,lights:MapLight[]=[];
    try{if(key)lights=normalizeLights(JSON.parse(localStorage.getItem("ans.vtt.lights."+key)||"[]"));}catch{loaded=false;setMessage("A fényforrások helyi mentése nem elérhető.");}
    const next={key,lights,loaded};ref.current=next;setRecord(next);select("");setAction(null);
  },[key,revision]);
  function change(fn:(lights:MapLight[])=>MapLight[]){
    if(!key||ref.current.key!==key)return;
    const next={key,lights:fn(ref.current.lights),loaded:ref.current.loaded};ref.current=next;setRecord(next);
    try{localStorage.setItem("ans.vtt.lights."+key,JSON.stringify(next.lights));onSave?.(key);}catch{setMessage("A fényforrások helyi mentése nem sikerült.");}
  }
  function patch(id:string,patch:Partial<MapLight>){change(prev=>prev.map(l=>l.id===id?{...l,...patch}:l));}
  function place(point:Point){
    if(!action||!key)return;
    if(action==="move"){patch(selection,{...point,tokenId:undefined});setAction(null);return;}
    if(ref.current.lights.length>=MAX_LIGHTS){setMessage("Egy térképen legfeljebb 24 fényforrás lehet.");setAction(null);return;}
    const light=createLight(kind,point,gridSize,crypto.randomUUID());change(prev=>[...prev,light]);select(light.id);setAction(null);
  }
  const lights=record.key===key?record.lights:[];
  return {lights,ready:record.key===key&&record.loaded===true,kind,setKind,selection,select,selected:lights.find(l=>l.id===selection),action,arm:setAction,cancel:()=>setAction(null),place,patch,change,message};
}
type Control=ReturnType<typeof useMapLighting>;
export function LocalLightPanel({control:c,tokens,gridSize}:{control:Control;tokens:MapToken[];gridSize:number}){
  const l=c.selected;
  return <section className="ans-light-panel" aria-label="Helyi fényforrások">
    <div className="ans-light-controls">
      <label>Fényforrás <select value={c.kind} onChange={e=>{c.setKind(e.target.value as LightKind);c.cancel();}}>{Object.entries(LIGHT_PRESETS).map(([k,p])=><option key={k} value={k}>{p.name}</option>)}</select></label>
      <button type="button" className="ans-map-button" onClick={()=>c.action?c.cancel():c.arm("add")}>{c.action?"Mégse":"Fényforrás elhelyezése"}</button>
      <select aria-label="Fényforrás kiválasztása" value={c.selection} onChange={e=>{c.select(e.target.value);c.cancel();}}><option value="">Fényforrás kiválasztása</option>{c.lights.map((light,i)=><option key={light.id} value={light.id}>{light.name} {i+1}</option>)}</select>
    </div>
    {l&&<div className="ans-light-controls">
      <label>Szín <input type="color" value={l.color} onChange={e=>c.patch(l.id,{color:e.target.value})}/></label>
      <label>Hatótáv {(l.radius/gridSize).toFixed(1)} mező <input type="range" min={.5} max={12} step={.5} value={Math.min(12,l.radius/gridSize)} onChange={e=>c.patch(l.id,{radius:Number(e.target.value)*gridSize})}/></label>
      <label>Fényerő {Math.round(l.intensity*100)}% <input type="range" min={0} max={1} step={.05} value={l.intensity} onChange={e=>c.patch(l.id,{intensity:Number(e.target.value)})}/></label>
      <label><input type="checkbox" checked={l.flicker} onChange={e=>c.patch(l.id,{flicker:e.target.checked})}/> Vibráló fény</label>
      <label><input type="checkbox" checked={l.enabled} onChange={e=>c.patch(l.id,{enabled:e.target.checked})}/> Bekapcsolva</label>
      <label>Tokenhez rögzítés <select value={l.tokenId??""} onChange={e=>{const token=tokens.find(t=>t.id===e.target.value);const p=token??resolveLight(l,tokens);c.patch(l.id,{x:p.x,y:p.y,tokenId:token?.id});}}>
        <option value="">Szabad fényforrás</option>{l.tokenId&&!tokens.some(t=>t.id===l.tokenId)&&<option value={l.tokenId}>Hiányzó token</option>}{tokens.map(t=><option key={t.id} value={t.id}>{t.name||"Névtelen token"}</option>)}
      </select></label>
      <button type="button" className="ans-map-button" onClick={()=>c.arm("move")}>Fényforrás mozgatása</button>
      <button type="button" className="ans-map-button" onClick={()=>{c.change(prev=>prev.filter(light=>light.id!==l.id));c.select("");c.cancel();}}>Fényforrás törlése</button>
    </div>}
    <div role="status">{c.action?"Jelöld ki a helyet a térképen.":"A fények és az árnyékok a falakhoz és ajtókhoz igazodnak."}</div>
    {c.message&&<div role="alert">{c.message}</div>}
  </section>;
}
export function LightingLayer({control:c,tokens,terrain,size,camera,view,mode,strength,editing,sight}:{control:Control;tokens:MapToken[];terrain:TerrainObject[];size:Dimensions;camera:MapCamera;view:View;mode:"day"|"dusk"|"night";strength:number;editing:boolean;sight?:Point[][]}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const lights=useMemo(()=>c.lights.map(l=>resolveLight(l,tokens)),[c.lights,tokens]);
  const blockers=useMemo(()=>lightBlockers(terrain,size),[terrain,size]);
  const polygons=useMemo(()=>lights.filter(l=>l.enabled&&l.intensity>0).map(light=>({light,points:visibilityPolygon(light,light.radius,blockers)})),[lights,blockers]);
  useEffect(()=>{
    const el=canvas.current;if(!el||(!polygons.length&&mode==="day"))return;
    let ctx:CanvasRenderingContext2D|null;try{ctx=el.getContext("2d");}catch{return;}if(!ctx)return;
    const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    const project=(point:Point)=>{const p=projectMapPoint(point,size,camera);return {x:view.x+p.x*view.scale,y:view.y+p.y*view.scale};};
    const render=()=>{
      if(!ctx)return;
      const ratio=Math.min(1.5,window.devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight;
      if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);}
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
      if(mode!=="day"){ctx.globalAlpha=strength/100;ctx.fillStyle=ambientColor(mode);ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;}
      if(mode==="night"&&sight?.length){ctx.save();ctx.globalCompositeOperation="destination-out";ctx.fillStyle="rgba(0,0,0,.8)";for(const poly of sight){const pts=poly.map(project);if(!pts.length)continue;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();ctx.fill();}ctx.restore();}
      // Use projected world polygons as clips: an opaque wall cannot leak a radial gradient through its far side.
      function paint(light:MapLight,points:Point[],cut:boolean){
        if(!ctx||points.length<3)return;
        const center=project(light);
        const yaw=camera.yaw*Math.PI/180,tilt=camera.tilt*Math.PI/180,dist=Math.max(size.width,size.height)*2;
        const ry=(light.x-size.width/2)*Math.sin(yaw)+(light.y-size.height/2)*Math.cos(yaw);
        const depth=camera.mode==="tilted"?dist/(dist-ry*Math.sin(tilt)):1;
        const radius=Math.max(1,light.radius*view.scale*depth);
        const flatten=camera.mode==="tilted"?Math.cos(tilt):1;
        const flicker=light.flicker&&!reduced ? .96+.025*Math.sin(performance.now()/210+light.x)+.015*Math.sin(performance.now()/93+light.y):1;
        const intensity=light.intensity*flicker;
        const pts=points.map(project);
        ctx.save();ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();ctx.clip();
        ctx.translate(center.x,center.y);ctx.scale(1,flatten);
        const gradient=ctx.createRadialGradient(0,0,0,0,0,radius);
        if(cut){
          ctx.globalCompositeOperation="destination-out";gradient.addColorStop(0,`rgba(0,0,0,${intensity})`);gradient.addColorStop(.55,`rgba(0,0,0,${intensity*.65})`);
        }else{
          ctx.globalCompositeOperation="source-over";const alpha=(n:number)=>Math.round(n*255).toString(16).padStart(2,"0");
          gradient.addColorStop(0,light.color+alpha(intensity*.56));
          gradient.addColorStop(.12,light.color+alpha(intensity*.39));
          gradient.addColorStop(.42,light.color+alpha(intensity*.19));
          gradient.addColorStop(.78,light.color+alpha(intensity*.045));
        }
        gradient.addColorStop(1,cut?"transparent":light.color+"00");ctx.fillStyle=gradient;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
      }
      if(mode!=="day")for(const {light,points} of polygons)paint(light,points,true);
      for(const {light,points} of polygons)paint(light,points,false);
    };
    render();const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(render):null;observer?.observe(el);
    const timer=!reduced&&polygons.some(p=>p.light.flicker)?window.setInterval(render,100):undefined;
    return()=>{observer?.disconnect();if(timer!==undefined)clearInterval(timer);ctx?.clearRect(0,0,el.width,el.height);};
  },[polygons,size,camera,view,mode,strength,sight]);
  return <div className="ans-light-layer"><canvas ref={canvas} aria-hidden="true"/>
    {editing&&!c.action&&lights.map(l=>{const p=projectMapPoint(l,size,camera);return <button type="button" key={l.id} className="ans-light-marker" aria-label={l.name} aria-pressed={c.selection===l.id} style={{left:view.x+p.x*view.scale,top:view.y+p.y*view.scale,borderColor:l.color,opacity:l.enabled?1:.5}} onPointerDown={e=>e.stopPropagation()} onClick={()=>c.select(l.id)}>✦</button>;})}
  </div>;
}
