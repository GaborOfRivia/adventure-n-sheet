
import {useEffect,useId,useMemo,useState} from "react";
import {pactObserver,computeVision,explore,MEMORY_GRID,normalizeMemory,normalizeSenses,SENSES,type Vision} from "./battlemapVision";
import {projectMapPoint,type Dimensions,type MapCamera,type Point,type View} from "./battlemapMath";
import type {MapToken} from "./battlemapTokens";
import type {MapLight} from "./battlemapLighting";
import type {TerrainObject} from "./battlemapTerrain";
type Args={hero?:Parameters<typeof pactObserver>[1];key:string|null;tokens:MapToken[];terrain:TerrainObject[];lights:MapLight[];size:Dimensions|null;grid:number;mode:"day"|"dusk"|"night"};
export function useVision({hero,key,tokens,terrain,lights,size,grid,mode}:Args){
  const [viewer,setViewer]=useState(""),[remember,setRemember]=useState(true);
  const [memory,setMemory]=useState<{key:string;cells:number[]}>({key:"",cells:[]});
  const observer=tokens.find(t=>t.id===viewer);
  const storageKey=key&&observer?"ans.vtt.vision."+JSON.stringify([key,observer.id]):"";
  const vision=useMemo(()=>observer&&size?computeVision(pactObserver(observer,hero),tokens,terrain,lights,size,grid,mode):null,[hero,observer,tokens,terrain,lights,size,grid,mode]);
  const cells=memory.key===storageKey?memory.cells:[];
  useEffect(()=>{setViewer("");},[key]);
  useEffect(()=>{
    let cells:number[]=[];
    try{if(storageKey)cells=normalizeMemory(JSON.parse(localStorage.getItem(storageKey)||"[]"));}catch{/* memory remains session-local */}
    setMemory({key:storageKey,cells});
  },[storageKey]);
  useEffect(()=>{
    if(!storageKey||memory.key!==storageKey||!remember||!vision||!size)return;
    const next=explore(memory.cells,vision.regions,size);
    if(next===memory.cells)return;
    setMemory({key:storageKey,cells:next});
    try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{/* session memory remains */}
  },[storageKey,remember,vision,size,memory]);
  function clear(){if(!storageKey)return;setMemory({key:storageKey,cells:[]});try{localStorage.removeItem(storageKey);}catch{/* session only */}}
  return {viewer,setViewer,observer,vision,remember,setRemember,cells,clear};
}
type Control=ReturnType<typeof useVision>;
export function VisionPanel({control:c,tokens,patch}:{control:Control;tokens:MapToken[];patch:(id:string,patch:Partial<MapToken>)=>void}){
  const t=c.observer,senses=normalizeSenses(t?.senses);
  return <section className="ans-light-panel" aria-label="Látótér és háborús köd">
    <div className="ans-light-controls">
      <label>Nézőpont <select aria-label="Nézőpont" value={c.viewer} onChange={e=>c.setViewer(e.target.value)}><option value="">DM – teljes térkép</option>{tokens.map(t=><option key={t.id} value={t.id}>{t.name||"Névtelen token"}</option>)}</select></label>
      <label><input type="checkbox" checked={c.remember} onChange={e=>c.setRemember(e.target.checked)}/> Bejárt területek megjegyzése</label>
      <button type="button" className="ans-map-button" disabled={!t} onClick={c.clear}>Felfedezés törlése</button>
    </div>
    {t&&<div className="ans-light-controls">{SENSES.map(([sense,label])=><label key={sense}>{label} (láb) <input aria-label={label} type="number" min={0} max={600} step={5} value={senses[sense]} onChange={e=>patch(t.id,{senses:normalizeSenses({...senses,[sense]:Number(e.target.value)})})}/></label>)}</div>}
    <div role="status">Helyi játékosnézet-előnézet. A hatótáv 5 láb/mező alapján számolódik. A 0 kikapcsolja az érzéket.</div>
  </section>;
}
export function VisionLayer({vision,cells,tokens,size,camera,view}:{vision:Vision;cells:number[];tokens:MapToken[];size:Dimensions;camera:MapCamera;view:View}){
  const id=useId().replace(/:/g,"");
  const project=(p:Point)=>{const q=projectMapPoint(p,size,camera);return {x:view.x+q.x*view.scale,y:view.y+q.y*view.scale};};
  const points=(p:Point[])=>p.map(project).map(q=>q.x+","+q.y).join(" ");
  const explored=new Set(cells);
  const tiles:Point[][]=[];
  for(let y=0;y<MEMORY_GRID;y++)for(let x=0;x<MEMORY_GRID;){
    if(!explored.has(y*MEMORY_GRID+x)){x++;continue;}
    const a=x;while(x<MEMORY_GRID&&explored.has(y*MEMORY_GRID+x))x++;
    const l=a*size.width/MEMORY_GRID,r=x*size.width/MEMORY_GRID,t=y*size.height/MEMORY_GRID,b=(y+1)*size.height/MEMORY_GRID;
    tiles.push([{x:l,y:t},{x:r,y:t},{x:r,y:b},{x:l,y:b}]);
  }
  return <svg className="ans-vision-layer" aria-hidden="true">
    <defs>
      {vision.regions.map((r,i)=>r.clip&&<clipPath key={i} id={id+"clip"+i}><polygon points={points(r.clip)}/></clipPath>)}
      <mask id={id+"fog"} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
        <rect width="100%" height="100%" fill="white"/>
        {tiles.map((p,i)=><polygon key={i} points={points(p)} fill="#a0a0a0"/>)}
        {vision.regions.map((r,i)=><polygon key={i} points={points(r.points)} clipPath={r.clip?"url(#"+id+"clip"+i+")":undefined} fill="black"/>)}
      </mask>
    </defs>
    <rect width="100%" height="100%" fill="#080b10" mask={"url(#"+id+"fog)"}/>
    {tokens.map(t=>{const kind=vision.detections.get(t.id);if(!kind||kind==="normal")return null;const p=project(t),r=Math.max(9,Math.min(25,view.scale*12));return <g key={t.id} className="ans-sense-marker" data-sense={kind}><circle cx={p.x} cy={p.y} r={r} fill="none" stroke={kind==="truesight"?"#ffe09a":kind==="blindsight"?"#9fe7fb":"#d6b3ff"} strokeWidth={2}/><circle cx={p.x} cy={p.y} r={3} fill="#e1d9ff"/></g>;})}
  </svg>;
}
