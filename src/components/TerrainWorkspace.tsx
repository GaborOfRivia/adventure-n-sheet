import {outdoorStroke,outdoorTools,type Outdoor} from "./outdoorBrush";
import {brushStroke,enclosedFloor,type Paint} from "./roomOutline";
import {buildStroke} from "./freehandWalls";
import {furnish,roomTypes,type RoomType} from "./roomFurnishing";
import {floorObject,materials,type Material} from "./roomMaterials";
import { cutOpening } from "./battlemapOpening";
import { planRoom, roomCorner } from "./battlemapRoom";

import {useEffect,useMemo,useRef,useState,type PointerEvent,type RefObject} from "react";
import {createTerrain,MAX_TERRAIN,sanitizeTerrain,snapTerrain,terrainBounds,terrainDepth,terrainFaces,TERRAIN_BY_KIND,TERRAIN_PRESETS,type TerrainKind,type TerrainObject} from "./battlemapTerrain";
import {projectVfxPoint} from "./battlemapVfx";
import {unprojectMapPoint} from "./battlemapTokens";
import {projectMapPoint,type Dimensions,type Grid,type MapCamera,type Point,type View} from "./battlemapMath";

export function useTerrain(mapKey:string|null,grid:Grid,revision=0,onSave?:(key:string)=>void){
  const [polygon,setPolygon]=useState(false);
  const [vertices,setVertices]=useState<Point[]>([]);
  const [outdoor,setOutdoor]=useState<Outdoor|null>(null);
  const [brushWidth,setBrushWidth]=useState(2);
  const [brush,setBrush]=useState<Material|"erase"|null>(null);
  const [history,setHistory]=useState<Paint[]>([]);
  const [sketch,setSketch]=useState(false);
  const [wallSnap,setWallSnap]=useState(false);
  const [strokes,setStrokes]=useState<string[][]>([]);
  useEffect(()=>{setStrokes([]);},[mapKey,revision]);
  const [opening,setOpening]=useState<"door"|"window"|null>(null);
  const [purpose,setPurpose]=useState<RoomType|"">("");
  const [seed,setSeed]=useState(0);
  const [material,setMaterial]=useState<Material|"">("stone");
  const [room,setRoom]=useState(false);
  const [preview,setPreview]=useState<ReturnType<typeof planRoom>|null>(null);
  const [lastRoom,setLastRoom]=useState<string[]>([]);
  useEffect(()=>{setOutdoor(null);setPolygon(false);setVertices([]);setBrush(null);setHistory([]);setSketch(false);setOpening(null);setRoom(false);setPreview(null);setStart(null);setArmed(false);setMessage("");},[grid.kind,grid.size,grid.x,grid.y,mapKey,revision]);
  useEffect(()=>{setLastRoom([]);},[mapKey,revision]);
  const [record,setRecord]=useState<{key:string|null;loaded?:boolean;objects:TerrainObject[]}>({key:null,objects:[]});
  const current=useRef(record);current.current=record;
  const [kind,setKind]=useState<TerrainKind>("tree"),[armed,setArmed]=useState(false),[start,setStart]=useState<Point|null>(null);
  const [snap,setSnap]=useState(true),[selection,select]=useState(""),[message,setMessage]=useState("");
  useEffect(()=>{
    let loaded=true,objects:TerrainObject[]=[];
    try{if(mapKey)objects=sanitizeTerrain(JSON.parse(localStorage.getItem("ans.vtt.terrain."+mapKey)||"[]"));}catch{loaded=false;setMessage("A tereptárgyak helyi mentése nem elérhető.");}
    const next={key:mapKey,objects,loaded};current.current=next;setRecord(next);setArmed(false);setStart(null);select("");
  },[mapKey,revision]);
  function save(){const r=current.current;if(r.key!==mapKey||!mapKey)return;try{localStorage.setItem("ans.vtt.terrain."+mapKey,JSON.stringify(r.objects));onSave?.(mapKey);}catch{setMessage("A tereptárgyak helyi mentése nem sikerült.");}}
  function change(fn:(items:TerrainObject[])=>TerrainObject[],persist=true){
    if(current.current.key!==mapKey||!mapKey)return;
    const next={key:mapKey,objects:fn(current.current.objects),loaded:current.current.loaded};current.current=next;setRecord(next);if(persist)save();
  }
  function patch(id:string,patch:Partial<TerrainObject>,persist=true){change(items=>items.map(o=>o.id===id?{...o,...patch,furnishedBy:undefined}:o),persist);}
  function cancel(){setOutdoor(null);setPolygon(false);setVertices([]);setBrush(null);setHistory([]);setSketch(false);setOpening(null);setArmed(false);setStart(null);setRoom(false);setPreview(null);setMessage("");}
  function beginOpening(value:"door"|"window"){
    cancel();select("");setOpening(value);setArmed(true);
  }
  function beginSketch(lines=false){cancel();select("");setArmed(true);setSketch(true);setPolygon(lines);}
  function beginBrush(fill:Material|"erase"){cancel();setBrush(fill);setArmed(true);setSketch(true);}
  function undoPaint(){
    if(!history.length)return;
    patch(selection,{paint:history[history.length-1]});setHistory(prev=>prev.slice(0,-1));setMessage("");
  }
  function beginOutdoor(){cancel();select("");setOutdoor("forest");setSketch(true);setArmed(true);}
  function acceptSketch(path:Point[],size?:Dimensions){
    if(outdoor){
      if(!size||!mapKey||current.current.key!==mapKey)return;
      try{
        const added=outdoorStroke(outdoor,path,grid.size,brushWidth,size,current.current.objects);
        if(!added.length)return;
        change(items=>[...items,...added]);select(added[0].id);
        setStrokes(prev=>[...prev,added.map(o=>o.id)].slice(-30));setMessage("");
      }catch(error){setMessage(error instanceof Error?error.message:"A terep nem festhető ide.");}
      return;
    }
    if(brush){
      const floor=current.current.objects.find(o=>o.id===selection&&o.kind==="floor");
      if(!floor||current.current.key!==mapKey)return;
      try{
        const paint=brushStroke(floor,path,brush);
        if(JSON.stringify(paint)===JSON.stringify(floor.paint??{}))return;
        setHistory(prev=>[...prev,floor.paint??{}].slice(-20));patch(selection,{paint});setMessage("");
      }catch{setMessage("Egy padlón legfeljebb 2048 mezőt festhetsz át.");}
      return;
    }
    if(!polygon){finishStroke(path);return;}
    if(!path.length)return;
    const p=path[0],last=vertices[vertices.length-1];
    if(vertices.length>=3&&Math.hypot(vertices[0].x-p.x,vertices[0].y-p.y)<grid.size*.35){
      finishStroke([...vertices,vertices[0]]);return;
    }
    if(last&&Math.hypot(last.x-p.x,last.y-p.y)<grid.size*.15)return;
    if(vertices.length>=MAX_TERRAIN){setMessage("Túl sok sarok.");return;}
    setVertices(prev=>[...prev,p]);setMessage("");
  }
  function finishStroke(path:Point[]){
    if(!sketch||!mapKey||current.current.key!==mapKey)return;
    try{
      const walls=buildStroke(path,grid.size,current.current.objects.length);
      const floor=material?enclosedFloor(path,grid.size,material):undefined;
      if(floor){
        if(current.current.objects.length+walls.length>=MAX_TERRAIN)throw Error("A padló már nem fér el a 200 tereptárgyas keretben.");
        walls.push(floor);
        if(purpose){
          const props=furnish(floor,Math.floor(floor.length/grid.size),Math.floor(floor.depth!/grid.size),grid.size,purpose,seed,[...current.current.objects,...walls]);
          walls.push(...props.map(o=>({...o,furnishedBy:floor.id})));
        }
        select(floor.id);
      }
      setVertices([]);setMessage("");change(items=>[...items,...walls]);
      setStrokes(prev=>[...prev,walls.map(w=>w.id)].slice(-30));
    }catch(error){setMessage(error instanceof Error?error.message:"A fal nem helyezhető el.");}
  }
  function undoStroke(){
    const items=current.current.objects;
    const index=strokes.map(ids=>ids.some(id=>items.some(item=>item.id===id))).lastIndexOf(true);
    if(index<0)return;
    change(prev=>prev.filter(item=>!strokes[index].includes(item.id)));
    setStrokes(prev=>prev.slice(0,index));setMessage("");
  }
  function beginRoom(){
    cancel();select("");setArmed(true);setRoom(true);
  }
  const furniture=useMemo(()=>{
    if(!preview||!purpose)return [];
    const free=MAX_TERRAIN-record.objects.length-preview.walls.length-(material?1:0);
    return furnish(preview.corners[0],preview.columns,preview.rows,grid.size,purpose,seed,record.objects).slice(0,Math.max(0,free));
  },[preview,purpose,grid.size,seed,record.objects,material]);
  function regenerate(){
    if(room){setSeed(n=>n+1);return;}
    const items=current.current.objects;
    const floor=items.find(o=>o.id===selection&&o.kind==="floor");
    if(!floor?.depth||!purpose||current.current.key!==mapKey)return;
    const kept=items.filter(o=>o.furnishedBy!==floor.id);
    const fresh=furnish(floor,Math.floor(floor.length/floor.unit),Math.floor(floor.depth/floor.unit),floor.unit,purpose,seed+1,kept);
    if(!fresh.length){setMessage("Nincs elég szabad hely a berendezéshez.");return;}
    setSeed(n=>n+1);setMessage("");
    setStrokes(prev=>prev.map(ids=>ids.includes(floor.id)?[...ids.filter(id=>kept.some(o=>o.id===id)),...fresh.map(o=>o.id)]:ids));
    change(()=>[...kept,...fresh.map(o=>({...o,furnishedBy:floor.id}))]);
    setLastRoom(ids=>ids.includes(floor.id)?[...ids.filter(id=>kept.some(o=>o.id===id)),...fresh.map(o=>o.id)]:ids);
  }
  function buildRoom(){
    if(!preview||!room||current.current.key!==mapKey)return;
    const walls=[...preview.walls];
    if(material){
      const [a,,b]=preview.corners;
      walls.push(floorObject(a.x,a.y,b.x-a.x,b.y-a.y,grid.size,material));
    }
    if(current.current.objects.length+walls.length>MAX_TERRAIN){
      setMessage("A padlóval együtt túl sok tereptárgy lenne. Válassz burkolat nélküli szobát.");return;
    }
    const selected=material?walls[walls.length-1]:walls[0];
    walls.push(...furniture.map(o=>({...o,furnishedBy:material?selected.id:undefined})));
    change(items=>[...items,...walls]);
    setLastRoom(walls.map(w=>w.id));select(selected.id);cancel();
  }
  function undoRoom(){
    change(items=>items.filter(o=>!lastRoom.includes(o.id)));
    select("");setLastRoom([]);cancel();
  }
  function choose(value:TerrainKind){setKind(value);cancel();}
  function place(p:Point,size:Dimensions){
    if(!armed||current.current.key!==mapKey)return;
    if(opening){
      try{
        const cut=cutOpening(current.current.objects,p,opening,grid.size);
        change(()=>cut.objects);
        setStrokes(prev=>prev.filter(ids=>!ids.includes(cut.wall.id)));
        setLastRoom(ids=>ids.flatMap(id=>id===cut.wall.id?cut.parts.map(part=>part.id):[id]));
        select(cut.opening.id);cancel();
      }catch(error){setMessage(error instanceof Error?error.message:"A nyílás nem alakítható ki.");}
      return;
    }
    if(room){
      setPreview(null);setMessage("");
      try {
        const corner=roomCorner(p,grid,size);
        if(!start)setStart(corner);
        else setPreview(planRoom(start,corner,grid.size,current.current.objects));
      } catch(error){setMessage(error instanceof Error?error.message:"Sikertelen kijelölés.");}
      return;
    }
    if(current.current.objects.length>=MAX_TERRAIN){setMessage("Elérted a 200 tereptárgyas térképlimitet.");cancel();return;}
    const target=snapTerrain(p,grid,size,snap);
    if(TERRAIN_BY_KIND[kind].line&&!start){setStart(target);return;}
    const object=createTerrain(kind,start??target,start?target:null,grid.size,crypto.randomUUID());
    if(!object){setMessage("Válassz távolabbi végpontot.");return;}
    setMessage("");change(items=>[...items,object]);select(object.id);setStart(null);
  }
  const objects=record.key===mapKey?record.objects:[];
  return {outdoor,beginOutdoor,setOutdoor,brushWidth,setBrushWidth,polygon,vertices,setVertices,brush,setBrush,beginBrush,undoPaint,canUndoPaint:history.length>0,acceptSketch,sketch,wallSnap,setWallSnap,beginSketch,finishStroke,undoStroke,canUndoStroke:strokes.some(ids=>objects.some(o=>ids.includes(o.id))),purpose,setPurpose,regenerate,furniture,material,setMaterial,opening,beginOpening,room,preview,beginRoom,buildRoom,undoRoom,canUndo:objects.some(o=>lastRoom.includes(o.id)),square:grid.kind==="square",objects,ready:record.key===mapKey&&record.loaded===true,kind,choose,armed,start,arm:()=>{setArmed(true);setStart(null);},cancel,place,snap,setSnap,selection,select,selected:objects.find(o=>o.id===selection),change,patch,save,message};
}
type Control=ReturnType<typeof useTerrain>;
export function TerrainPanel({control:c,toggleDoor}:{control:Control;toggleDoor?:(o:TerrainObject)=>void}){
  const groups=[...new Set(TERRAIN_PRESETS.map(p=>p.group))],o=c.selected;
  if(c.outdoor)return <section className="ans-terrain-panel" aria-label="Kültéri terep">
    <div className="ans-terrain-controls">
      <label>Ecset <select value={c.outdoor} onChange={e=>c.setOutdoor(e.target.value as Outdoor)}>
        {Object.entries(outdoorTools).map(([k,name])=><option key={k} value={k}>{name}</option>)}
      </select></label>
      {c.outdoor!=="lake"&&<label>Szélesség · {c.brushWidth} mező <input type="range" min={1} max={4} step={1} value={c.brushWidth} onChange={e=>c.setBrushWidth(Number(e.target.value))}/></label>}
      <button type="button" className="ans-map-button" disabled={!c.canUndoStroke} onClick={c.undoStroke}>Vonás visszavonása</button>
      <button type="button" className="ans-map-button" onClick={c.cancel}>Kész</button>
    </div>
    {c.message?<div role="alert">{c.message}</div>:<div role="status">{c.outdoor==="lake"?"Rajzold körbe a tavat.":c.outdoor==="bridge"||c.outdoor==="ford"?"Húzz vonalat a két part között.":"Húzd végig az ecsetet a térképen."}</div>}
  </section>;
  if(c.brush)return <section className="ans-terrain-panel" aria-label="Padlófestés">
    <div className="ans-terrain-controls">
      <label>Ecset <select value={c.brush} onChange={e=>c.setBrush(e.target.value as Material|"erase")}>
        {Object.entries(materials).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        <option value="erase">Radír</option>
      </select></label>
      <button type="button" className="ans-map-button" disabled={!c.canUndoPaint} onClick={c.undoPaint}>Visszavonás</button>
      <button type="button" className="ans-map-button" onClick={c.cancel}>Kész</button>
    </div>
    {c.message&&<div role="alert">{c.message}</div>}
  </section>;
  if(c.sketch)return <section className="ans-terrain-panel" aria-label="Szabadkézi fal">
    <div className="ans-terrain-controls">
      <label>Padló <select value={c.material} onChange={e=>c.setMaterial(e.target.value as Material|"")}>
        <option value="">Csak fal</option>
        {Object.entries(materials).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select></label>
      {c.material&&<label>Berendezés <select value={c.purpose} onChange={e=>c.setPurpose(e.target.value as RoomType|"")}>
        <option value="">Üres</option>
        {Object.entries(roomTypes).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select></label>}
      {c.polygon&&c.vertices.length>0&&<>
        <button type="button" className="ans-map-button" onClick={()=>c.setVertices(prev=>prev.slice(0,-1))}>Sarok vissza</button>
        <button type="button" className="ans-map-button" disabled={c.vertices.length<3} onClick={()=>c.finishStroke([...c.vertices,c.vertices[0]])}>Bezárás</button>
        <button type="button" className="ans-map-button" disabled={c.vertices.length<2} onClick={()=>c.finishStroke(c.vertices)}>Nyitott fal</button>
      </>}
      {c.square&&<label><input type="checkbox" checked={c.wallSnap} onChange={e=>c.setWallSnap(e.target.checked)}/> Rácshoz igazítás</label>}
      <button type="button" className="ans-map-button" disabled={!c.canUndoStroke} onClick={c.undoStroke}>Vonal visszavonása</button>
      <button type="button" className="ans-map-button" onClick={c.cancel}>{c.vertices.length?"Elvetés":"Kész"}</button>
    </div>
    {c.message?<div role="alert">{c.message}</div>:<div role="status">{c.polygon?"Jelöld ki sorban a sarkokat.":"Húzz falat. A kezdőpontnál bezárhatod a körvonalat."}</div>}
  </section>;
  return <section className="ans-terrain-panel" aria-label="DM tereptár eszköztár">
    {!c.room&&!c.opening&&<div className="ans-terrain-presets" aria-label="Tereptárgyak">{groups.map(group=><div key={group} className="ans-terrain-group"><span>{group}</span><div>{TERRAIN_PRESETS.filter(p=>p.group===group).map(p=><button type="button" className="ans-map-button" key={p.kind} aria-pressed={c.kind===p.kind} onClick={()=>c.choose(p.kind)}>{p.name}</button>)}</div></div>)}</div>}
    <div className="ans-terrain-controls">
      {c.opening?<button type="button" className="ans-map-button" onClick={c.cancel}>Mégse</button>:<>
      {!c.armed&&<button type="button" className="ans-map-button" disabled={!c.ready} onClick={()=>c.beginSketch()}>Szabadkézi fal</button>}
      {!c.armed&&<button type="button" className="ans-map-button" disabled={!c.ready} onClick={()=>c.beginSketch(true)}>Sokszög</button>}
      {!c.armed&&<button type="button" className="ans-map-button" disabled={!c.ready} onClick={c.beginOutdoor}>Kültéri terep</button>}
      {!c.armed&&c.objects.some(item=>item.kind==="wall")&&<>
        <button type="button" className="ans-map-button" onClick={()=>c.beginOpening("door")}>Ajtó a falba</button>
        <button type="button" className="ans-map-button" onClick={()=>c.beginOpening("window")}>Ablak a falba</button>
      </>}
      <button type="button" className="ans-map-button" disabled={!c.square||!c.ready} aria-pressed={c.room} onClick={c.room?c.cancel:c.beginRoom}>{c.room?"Mégse":"Szoba rajzolása"}</button>
      {!c.square&&<span>Négyzetrács szükséges.</span>}
      </>}
      {(c.room||(!c.armed&&o?.kind==="floor"))&&<>
        <label>Berendezés <select value={c.purpose} onChange={e=>c.setPurpose(e.target.value as RoomType|"")}>
          <option value="">Nincs kiválasztva</option>
          {Object.entries(roomTypes).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></label>
        {c.purpose&&(!c.room||c.preview)&&<button type="button" className="ans-map-button" onClick={c.regenerate}>Újragenerálás</button>}
        {c.purpose&&c.preview&&<span>{c.furniture.length?c.furniture.length+" tárgy":"Nincs elég hely"}</span>}
      </>}
      {c.room&&<label>Padló <select value={c.material} onChange={e=>c.setMaterial(e.target.value as Material|"")}>
        <option value="">Nincs burkolat</option>
        {Object.entries(materials).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select></label>}
      {c.preview&&<button type="button" className="ans-map-button" onClick={c.buildRoom}>Építés · {c.preview.columns} × {c.preview.rows} mező</button>}
      {c.canUndo&&!c.armed&&<button type="button" className="ans-map-button" onClick={c.undoRoom}>Utolsó szoba visszavonása</button>}
      {!c.room&&!c.opening&&<>
      <button type="button" className="ans-map-button" onClick={c.armed?c.cancel:c.arm}>{c.armed?"Elhelyezés befejezése":"Tereptárgy elhelyezése"}</button>
      <label><input type="checkbox" checked={c.snap} onChange={e=>c.setSnap(e.target.checked)}/> Rácshoz igazítás (négyzet)</label>
      <select aria-label="Elhelyezett tereptárgy kiválasztása" value={c.selection} onChange={e=>c.select(e.target.value)}><option value="">Tereptárgy kiválasztása</option>{c.objects.map((item,i)=><option key={item.id} value={item.id}>{item.feature&&item.kind==="landscape"?outdoorTools[item.feature]:TERRAIN_BY_KIND[item.kind].name} {i+1}</option>)}</select>
      {o?.kind==="floor"&&<>
        <button type="button" className="ans-map-button" onClick={()=>c.beginBrush(o.material==="stone"?"wood":"stone")}>Padlófestés</button>
        <button type="button" className="ans-map-button" onClick={()=>c.beginBrush("erase")}>Radír</button>
        <label>Burkolat <select value={o.material} onChange={e=>c.patch(o.id,{material:e.target.value as Material})}>
          {Object.entries(materials).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></label>
        <button type="button" className="ans-map-button" onClick={()=>{c.change(items=>items.filter(item=>item.id!==o.id));c.select("");}}>Padló eltávolítása</button>
      </>}
      {o?.kind==="landscape"&&<button type="button" className="ans-map-button" onClick={()=>{c.change(items=>items.filter(item=>item.id!==o.id));c.select("");}}>Terepvonás törlése</button>}
      {o&&o.kind!=="landscape"&&o.kind!=="floor"&&<>
        <label>Méret {o.scale.toFixed(2)}× <input type="range" min={.25} max={4} step={.25} value={o.scale} onChange={e=>c.patch(o.id,{scale:Number(e.target.value)})}/></label>
        <label>Magasság {o.height.toFixed(1)} mező <input type="range" min={.15} max={6} step={.15} value={o.height} onChange={e=>c.patch(o.id,{height:Number(e.target.value)})}/></label>
        <label>Forgatás {Math.round(o.rotation)}° <input type="range" min={-180} max={180} step={5} value={o.rotation} onChange={e=>c.patch(o.id,{rotation:Number(e.target.value)})}/></label>
        {o.kind==="door"&&<button type="button" className="ans-map-button" onClick={()=>toggleDoor?toggleDoor(o):c.patch(o.id,{open:!o.open})}>{o.open?"Ajtó becsukása":"Ajtó kinyitása"}</button>}
        <button type="button" className="ans-map-button" onClick={()=>{c.change(items=>items.filter(item=>item.id!==o.id));c.select("");}}>Tereptárgy törlése</button>
      </>}
      </>}
    </div>
    <div role="status">{c.opening?(c.opening==="door"?"Érintsd meg a fal tövét az ajtó helyén.":"Érintsd meg a fal tövét az ablak helyén."):c.room?(c.preview?"A második sarkot újabb érintéssel módosíthatod.":c.start?"Jelöld ki a szemközti sarkot.":"Jelöld ki az első sarkot."):c.armed?(TERRAIN_BY_KIND[c.kind].line?(c.start?"Jelöld ki a végpontot.":"Jelöld ki a kezdőpontot."):"Érints a térképre. Több tárgyat is letehetsz."):"Válassz egy tárgyat, majd helyezd el vagy mozgasd a térképen."}</div>
    {c.message&&<div role="alert">{c.message}</div>}
  </section>;
}
export function TerrainLayer({control:c,size,camera,view,grid,viewport,editing,shadowAngle=135,shadowLength=0,shadowOpacity=0}:{control:Control;size:Dimensions;camera:MapCamera;view:View;grid:Grid;viewport:RefObject<HTMLDivElement|null>;editing:boolean;shadowAngle?:number;shadowLength?:number;shadowOpacity?:number}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const drag=useRef<{id:string;pointer:number;start:Point;anchor:Point;moved:boolean}|null>(null);
  const geometry=useMemo(()=>[...c.objects,...c.furniture].flatMap(terrainFaces),[c.objects,c.furniture]);
  const faces=useMemo(()=>geometry.map(f=>({...f,depth:f.vertices.reduce((sum,v)=>sum+terrainDepth(v,size,camera),0)/f.vertices.length})).sort((a,b)=>a.depth-b.depth),[geometry,size,camera]);
  useEffect(()=>{
    const el=canvas.current;if(!el||(!c.objects.length&&!c.start))return;
    let ctx:CanvasRenderingContext2D|null;try{ctx=el.getContext("2d");}catch{return;}if(!ctx)return;
    const windy=faces.length<2400&&faces.some(f=>f.wind!==undefined)&&!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const render=()=>{
      if(!ctx||document.hidden)return;
      const time=performance.now()/1100;
      const ratio=Math.min(1.5,window.devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight;
      el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
      const screen=(p:Point,z:number)=>{const a=projectVfxPoint(p,z,size,camera);return {x:view.x+a.x*view.scale,y:view.y+a.y*view.scale};};

      if(shadowOpacity>0&&shadowLength>0){
        const angle=shadowAngle*Math.PI/180;
        ctx.beginPath();
        for(const f of faces){
          const pts=f.vertices.map(v=>screen({x:v.x+Math.cos(angle)*v.z*shadowLength,y:v.y+Math.sin(angle)*v.z*shadowLength},0));
          const area=pts.reduce((sum,p,i)=>{const q=pts[(i+1)%pts.length];return sum+p.x*q.y-q.x*p.y;},0);
          if(Math.abs(area)<.001)continue;
          if(area<0)pts.reverse();
          ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();
        }
        // Blur a single silhouette so adjacent faces do not darken each other.
        ctx.save();
        ctx.shadowColor="rgba(14,11,19,.65)";
        ctx.shadowBlur=Math.min(10,Math.max(1.5,grid.size*view.scale*.085))*ratio;
        ctx.fillStyle="rgba(22,17,27,"+shadowOpacity*.78+")";ctx.fill();ctx.restore();
      }
      for(const f of faces){
        const sway=windy&&f.wind!==undefined?.013*Math.sin(time+f.wind):0;
        const pts=f.vertices.map(v=>screen(sway?{x:v.x+v.z*sway,y:v.y}:v,v.z));
        if(pts.every(p=>p.x < -2)||pts.every(p=>p.y < -2)||pts.every(p=>p.x>w+2)||pts.every(p=>p.y>h+2))continue;
        if(camera.mode==="top"&&f.vertices.some(v=>v.z!==f.vertices[0].z)&&
          (pts.every(p=>p.x===pts[0].x)||pts.every(p=>p.y===pts[0].y)))continue;
        ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();
        ctx.fillStyle=f.color;ctx.fill();if(f.edge){ctx.strokeStyle=f.edge;ctx.lineWidth=Math.max(.4,Math.min(1.2,view.scale));ctx.stroke();}
      }
      if(c.preview){
        const points=c.preview.corners.map(p=>screen(p,0));
        ctx.save();ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
        for(const p of points.slice(1))ctx.lineTo(p.x,p.y);
        ctx.closePath();ctx.fillStyle="rgba(245,206,120,.2)";ctx.fill();
        ctx.strokeStyle="#f5ce78";ctx.lineWidth=2;ctx.setLineDash([7,4]);ctx.stroke();ctx.restore();
      }
      if(c.start){const q=screen(c.start,0);ctx.beginPath();ctx.arc(q.x,q.y,8,0,2*Math.PI);ctx.strokeStyle="#f5ce78";ctx.lineWidth=2;ctx.stroke();}
    };
    render();const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(render):null;observer?.observe(el);
    const windTimer=windy?window.setInterval(render,140):undefined;
    return()=>{window.clearInterval(windTimer);observer?.disconnect();ctx?.clearRect(0,0,el.width,el.height);};
  },[faces,c.objects.length,c.start,c.preview,size,camera,view,grid.size,shadowAngle,shadowLength,shadowOpacity]);
  const point=(e:PointerEvent)=>{const bounds=viewport.current?.getBoundingClientRect();return bounds?unprojectMapPoint({x:(e.clientX-bounds.left-view.x)/view.scale,y:(e.clientY-bounds.top-view.y)/view.scale},size,camera):null;};
  function end(e:PointerEvent){e.stopPropagation();if(drag.current?.pointer===e.pointerId){const {id,moved}=drag.current;drag.current=null;if(!moved)return;const o=c.objects.find(o=>o.id===id);if(o)c.patch(id,snapTerrain(o,grid,size,c.snap));else c.save();}}
  return <div className="ans-terrain-layer"><canvas ref={canvas} aria-hidden="true"/>
    {editing&&!c.armed&&c.objects.filter(o=>o.kind!=="floor"&&o.kind!=="landscape").map(o=>{const b=terrainBounds(o,size,camera);return <button key={o.id} type="button" aria-label={TERRAIN_BY_KIND[o.kind].name} aria-pressed={c.selection===o.id} className="ans-terrain-hit" data-terrain-id={o.id} style={{left:view.x+b.left*view.scale,top:view.y+b.top*view.scale,width:Math.max(22,b.width*view.scale),height:Math.max(22,b.height*view.scale)}}
      onClick={()=>c.select(o.id)} onPointerDown={e=>{e.stopPropagation();if(e.button!==0||drag.current)return;const p=point(e);if(!p)return;c.select(o.id);drag.current={id:o.id,pointer:e.pointerId,start:p,anchor:{x:o.x,y:o.y},moved:false};e.currentTarget.setPointerCapture?.(e.pointerId);}}
      onPointerMove={e=>{e.stopPropagation();const d=drag.current,p=point(e);if(!p||!d||d.id!==o.id||d.pointer!==e.pointerId)return;d.moved=true;c.patch(o.id,snapTerrain({x:d.anchor.x+p.x-d.start.x,y:d.anchor.y+p.y-d.start.y},grid,size,false),false);}}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onKeyDown={e=>{const delta:Record<string,Point>={ArrowLeft:{x:-grid.size,y:0},ArrowRight:{x:grid.size,y:0},ArrowUp:{x:0,y:-grid.size},ArrowDown:{x:0,y:grid.size}};if(delta[e.key]){e.preventDefault();e.stopPropagation();const p=delta[e.key];c.patch(o.id,snapTerrain({x:o.x+p.x,y:o.y+p.y},grid,size,c.snap));}}}/>;})}
  </div>;
}

export function DoorControls({doors,size,camera,view,toggle}:{doors:TerrainObject[];size:Dimensions;camera:MapCamera;view:View;toggle:(door:TerrainObject)=>void}){
  return <div className="ans-door-controls" aria-label="Interaktív ajtók">{doors.map(o=>{
    const p=projectMapPoint(o,size,camera),label=o.open?"Ajtó becsukása":"Ajtó kinyitása";
    return <button key={o.id} type="button" className="ans-door-button" data-door-id={o.id} aria-label={label} aria-pressed={o.open} title={label} style={{left:view.x+p.x*view.scale,top:view.y+p.y*view.scale}} onPointerDown={e=>e.stopPropagation()} onClick={()=>toggle(o)}><span aria-hidden="true">{o.open?"↗":"▯"}</span></button>;
  })}</div>;
}