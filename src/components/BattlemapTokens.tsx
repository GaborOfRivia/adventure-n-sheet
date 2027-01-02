import {labels as markLabels} from "./masteryMarks";
import {moveMini} from "./miniGrid";
import {RotateCcw,RotateCw,Settings2,X} from "lucide-react";
import type {Finish} from "./carvedMini";
import {original,type Source} from "./builtInMinis";
import {MiniShelf,type Place} from "./MiniShelf";
import {MiniBar,MiniVitals,useMiniSheet} from "./MiniVitals";
import {heroMesh,type Hero} from "./tabletopHeroes";
import {paint} from "./miniProjection";
import {PortraitStudio,type PortraitPair} from "./PortraitStudio";
import {miniKeys,minis,miniUrl,miniPair,type Mini} from "./miniaturePack";

import { Fragment, useMemo, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { displayedMedia, readTokens, saveTokens, transferStoredToken, tokenMedia, tokenProjection, unprojectMapPoint, TOKEN_ACCEPT, type MapToken, type TokenMedia } from "./battlemapTokens";
import {barriersAtElevation,footprintRadius,overlapsBarrier,type Barrier} from "./battlemapCollision";
import {elevationPatch,elevationPixels,tokenDistance,tokenElevation,tokenMovementMode,MAX_ELEVATION,type ElevationMode} from "./battlemapElevation";
import type { Dimensions, Grid, MapCamera, Point, View } from "./battlemapMath";

export function useMapTokens(key:string|null) {
  const binding=useMiniSheet();
  const [state,setState]=useState<{key:string|null;tokens:MapToken[];ready:boolean}>({key:null,tokens:[],ready:false});
  const [selection,select]=useState("");
  const [message,setMessage]=useState("");
  const current=useRef(state);current.current=state;
  const queue=useRef(Promise.resolve());
  useEffect(()=>{
    let alive=true;
    const empty={key,tokens:[],ready:false};current.current=empty;setState(empty);select("");setMessage("");
    if(key) void queue.current.then(()=>readTokens(key)).then(tokens=>{
      if(alive){const next={key,tokens,ready:true};current.current=next;setState(next);}
    }).catch(()=>{if(alive){const next={key,tokens:[],ready:true};current.current=next;setState(next);setMessage("A helyi tokentár nem elérhető. A módosítások nem biztos, hogy menthetők.");}});
    return ()=>{alive=false;};
  },[key]);
  function persist(){
    const snapshot=current.current;
    if(!snapshot.key||snapshot.key!==key||!snapshot.ready)return;
    const mapKey=snapshot.key;
    queue.current=queue.current.catch(()=>{}).then(()=>saveTokens(mapKey,snapshot.tokens)).catch(()=>{
      if(current.current.key===mapKey)setMessage("A tokenek helyi mentése nem sikerült.");
    });
  }
  function change(fn:(prev:MapToken[])=>MapToken[],save=true){
    if(current.current.key!==key||!current.current.ready)return;
    const next={...current.current,tokens:fn(current.current.tokens)};current.current=next;setState(next);
    if(save)persist();
  }
  function patch(id:string,patch:Partial<MapToken>,save=true){change(prev=>prev.map(t=>t.id===id?{...t,...patch}:t),save);}
  async function transfer(id:string,destination:string,point:Point){
    const snapshot=current.current;
    const token=snapshot.tokens.find(t=>t.id===id);
    if(!snapshot.key||snapshot.key!==key||!snapshot.ready||!token)throw new Error("A token nem érhető el.");
    await queue.current;
    await transferStoredToken(snapshot.key,destination,snapshot.tokens,{...token,...point});
    if(current.current.key===snapshot.key){const next={...current.current,tokens:current.current.tokens.filter(t=>t.id!==id)};current.current=next;setState(next);select("");}
  }
  const tokens=state.key===key?state.tokens:[];
  return {binding,tokens,transfer,ready:state.key===key&&state.ready,selected:tokens.find(t=>t.id===selection),selection,select,change,patch,persist,message,setMessage};
}
type Controller=ReturnType<typeof useMapTokens>;
export function TokenPanel({campaign,control,size,grid,barriers=[],beginPlacement}:{campaign?:string;beginPlacement?:Place;control:Controller;size:Dimensions;grid:Grid;barriers?:readonly Barrier[]}){
  const t=control.selected;
  const [gallery,openGallery]=useState(!t);
  useEffect(()=>{openGallery(!t?.id);},[t?.id]);
  const [targetId,setTargetId]=useState("");
  const target=control.tokens.find(other=>other.id===targetId&&other.id!==t?.id);
  const distance=t&&target?tokenDistance(t,target,grid.size):null;
  function setHeight(feet:number,mode:ElevationMode){
    if(!t)return;
    const patch=elevationPatch(feet,mode);
    if(patch.elevation<tokenElevation(t)&&barriersAtElevation(barriers,elevationPixels(patch,grid.size)).some(b=>overlapsBarrier(t,footprintRadius(grid.size,t.scale),b))){control.setMessage("Itt akadály van: előbb mozgasd a tokent szabad mezőre.");return;}
    control.setMessage("");control.patch(t.id,patch);
  }
  const [creating,setCreating]=useState(false);
  async function addMini(kind:Mini,custom?:PortraitPair,label=""){
    if(creating||!control.ready)return false;
    setCreating(true);
    try{
      const media=custom??await miniPair(kind);
      const id=crypto.randomUUID();
      if(beginPlacement){
        const used=new Set(control.tokens.map(t=>t.name));
        const prefix=label||minis[kind];let name=prefix,n=2;
        while(used.has(name))name=prefix.slice(0,63)+" "+n++;
        control.setMessage("");
        beginPlacement({id,name,style:"topdown",scale:1,x:0,y:0,...media,rotation:custom?.model?((custom.rotation??0)+180)%360-180:0});
        return true;
      }
      let placed=false;
      control.change(prev=>{
        const used=new Set(prev.map(o=>o.name));
        const prefix=label||minis[kind];let name=prefix,n=2;
        while(used.has(name))name=prefix.slice(0,63)+" "+n++;
        const radius=footprintRadius(grid.size,1);
        const point={x:size.width/2,y:size.height/2};
        for(let r=0;r<=6;r++){
          let found=false;
          for(let i=0;i<Math.max(1,8*r);i++){
            const angle=r?Math.PI*i/(4*r):0;
            const p={x:size.width/2+Math.round(r*Math.cos(angle))*grid.size,y:size.height/2+Math.round(r*Math.sin(angle))*grid.size};
            if(p.x<radius||p.y<radius||p.x>size.width-radius||p.y>size.height-radius)continue;
            if(barriers.some(b=>overlapsBarrier(p,radius,b))||prev.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<grid.size*(1+t.scale)*.49))continue;
            Object.assign(point,p);found=true;break;
          }
          if(found){placed=true;break;}
        }
        if(!placed)return prev;
        return [...prev,{id,name,style:"topdown",scale:1,...point,...media,rotation:custom?.model?((custom.rotation??0)+180)%360-180:0}];
      });
      if(!placed){control.setMessage("Nincs elég szabad hely a térkép közepén.");return false;}
      control.select(id);control.setMessage("");return true;
    }catch{control.setMessage("A mini képeit nem sikerült elkészíteni.");return false;}
    finally{setCreating(false);}
  }
  function add(){
    const id=crypto.randomUUID();
    control.change(prev=>[...prev,{id,name:"Új token",style:"topdown",scale:1,rotation:0,x:size.width/2,y:size.height/2}]);
    control.select(id);
  }
  function upload(file:File|undefined,slot:"top"|"standee"){
    if(!file||!t)return;
    const media=tokenMedia(file);
    if(!media){control.setMessage("PNG, JPG, WebP, GIF, WebM vagy MP4, legfeljebb 20 MB/tokenkép.");return;}
    control.setMessage("");control.patch(t.id,{[slot]:media,...(slot==="standee"?{hero:undefined,model:undefined,glb:undefined}:{})});
  }
  return <section className="ans-token-panel" aria-label="Tokenek beállításai">
    <div className="mini-nav">
      <button type="button" aria-pressed={gallery} onClick={()=>openGallery(true)}>Figuratár</button>
      <button type="button" aria-pressed={!gallery} onClick={()=>openGallery(false)}>Asztalon · {control.tokens.length}</button>
    </div>
    <div className="ans-token-tools" hidden={gallery} style={gallery?{display:"none"}:undefined}>
      <button type="button" className="ans-map-button" disabled={!control.ready} onClick={add}>Új token</button>
      <select aria-label="Token kiválasztása" value={control.selection} onChange={e=>control.select(e.target.value)}>
        <option value="">Token kiválasztása</option>{control.tokens.map(token=><option key={token.id} value={token.id}>{token.name||"Névtelen token"}</option>)}
      </select>
    </div>
    {!gallery&&t&&control.binding&&<MiniVitals key={t.id} binding={control.binding} id={t.id} display={{campaign,model:typeof t.glb==="string"?t.glb:undefined}}/>}
    {gallery&&control.ready&&<div className="mini-studio"><PortraitStudio place={addMini}/></div>}
    {control.ready&&beginPlacement&&<MiniShelf gallery={gallery} creating={creating} addMini={kind=>void addMini(kind)} selected={t} place={beginPlacement} patch={p=>{if(t)control.patch(t.id,p);}}/>}
    {gallery&&!beginPlacement&&<details>
      <summary style={{cursor:"pointer",padding:"5px 0"}}>Minik</summary>
      <div className="ans-token-tools">
        {miniKeys.map(kind=><button type="button" className="ans-map-button" key={kind}
          disabled={!control.ready||creating} onClick={()=>void addMini(kind)}
          aria-label={minis[kind]+" hozzáadása"} style={{height:"auto",display:"inline-flex",flexDirection:"column",gap:3,padding:6}}>
          <img alt="" src={miniUrl(kind,false)} width={40} height={60} draggable={false}/>
          <span>{minis[kind]}</span>
        </button>)}
      </div>
    </details>}
    {!control.ready&&<span role="status">Tokenek betöltése…</span>}
    {!gallery&&t&&<div className="ans-token-fields">
      {t.masteryMarks?.map(id=><button type="button" className="ans-map-button" key={id} onClick={()=>control.patch(t.id,{masteryMarks:t.masteryMarks?.filter(x=>x!==id),masteryTimers:t.masteryTimers?.filter(m=>m.id!==id)})}>{markLabels[id]} ×</button>)}
      <label>Név <input value={t.name} maxLength={70} onChange={e=>control.patch(t.id,{name:e.target.value})}/></label>
      <details>
        <summary>Ellenfél · HP és védelmek</summary>
        <small>Csak ezen az eszközön. A Vadász ezeket az adatokat használja. Az ismeretlen értékeket hagyd üresen.</small>
        {(["current","max"] as const).map(key=><label key={key}>{key==="current"?"Aktuális HP":"Maximális HP"}
          <input type="number" min={key==="max"?1:0} step={1} value={t.encounter?.[key]??""} onChange={e=>{
            const value=e.target.valueAsNumber;
            if(e.target.value&&(!Number.isSafeInteger(value)||value<(key==="max"?1:0)))return;
            control.patch(t.id,{encounter:{...t.encounter,[key]:e.target.value?value:undefined}});
          }}/>
        </label>)}
        {(t.encounter?.current??0)>(t.encounter?.max??Infinity)&&<small>Az aktuális HP meghaladja a maximumot. Ellenőrizd a két értéket.</small>}
        {(["immune","resist","weak"] as const).map((key,i)=><label key={key}>{["Immunitások","Ellenállások","Sebezhetőségek"][i]}
          <input maxLength={180} placeholder="Ismeretlen" value={t.encounter?.[key]??""}
            onChange={e=>control.patch(t.id,{encounter:{...t.encounter,[key]:e.target.value}})}/>
        </label>)}
      </details>
      <label>2D stílus <select value={t.style} onChange={e=>control.patch(t.id,{style:e.target.value as MapToken["style"]})}><option value="topdown">Felülnézetes figura</option><option value="portrait">Kör alakú portré</option></select></label>
      <label>2D tokenkép <input aria-label="2D tokenkép" type="file" accept={TOKEN_ACCEPT} onChange={e=>{upload(e.target.files?.[0],"top");e.target.value="";}}/><small>{t.top?.name??"Nincs kép"}</small></label>
      <label>Standee kép <input aria-label="Standee kép" type="file" accept={TOKEN_ACCEPT} onChange={e=>{upload(e.target.files?.[0],"standee");e.target.value="";}}/><small>{t.standee?.name??"A 2D képet használja"}</small></label>
      <label>Méret ({t.scale.toFixed(1)} mező) <input type="range" min={.5} max={4} step={.5} value={t.scale} onChange={e=>control.patch(t.id,{scale:Number(e.target.value)})}/></label>
      <label>{t.hero||t.model?"Figura forgatása":"2D forgatás"} ({t.rotation}°) <input type="range" min={-180} max={180} value={t.rotation} onChange={e=>control.patch(t.id,{rotation:Number(e.target.value)})}/></label>
      <label><input type="checkbox" checked={t.invisible===true} onChange={e=>control.patch(t.id,{invisible:e.target.checked})}/> Láthatatlan</label>
      <label><input type="checkbox" checked={t.illusion===true} onChange={e=>control.patch(t.id,{illusion:e.target.checked})}/> Illúzió</label>
      <label>Mozgásmód <select value={tokenMovementMode(t)} onChange={e=>{const mode=e.target.value as ElevationMode;setHeight(mode==="ground"?0:tokenElevation(t)||5,mode);}}><option value="ground">Talajon</option><option value="flying">Repül</option><option value="hovering">Lebeg</option></select></label>
      <label>Magasság (láb) <input aria-label="Magasság (láb)" type="number" min={0} max={MAX_ELEVATION} step={1} value={tokenElevation(t)} onChange={e=>setHeight(Number(e.target.value),tokenMovementMode(t)==="hovering"?"hovering":"flying")}/></label>
      <div className="ans-altitude-controls"><button type="button" className="ans-map-button" onClick={()=>setHeight(tokenElevation(t)+5,tokenMovementMode(t)==="hovering"?"hovering":"flying")}>+5 láb</button><button type="button" className="ans-map-button" onClick={()=>setHeight(tokenElevation(t)-5,tokenMovementMode(t)==="hovering"?"hovering":"flying")}>−5 láb</button><button type="button" className="ans-map-button" onClick={()=>setHeight(0,"ground")}>Leszállás</button></div>
      <label>Távolság mérése <select value={target?.id??""} onChange={e=>setTargetId(e.target.value)}><option value="">Célpont kiválasztása</option>{control.tokens.filter(other=>other.id!==t.id).map(other=><option key={other.id} value={other.id}>{other.name}</option>)}</select></label>
      {distance&&<output className="ans-distance">Vízszintes: {distance.horizontal.toFixed(1)} láb · Függőleges: {distance.vertical.toFixed(1)} láb · Térbeli: {distance.spatial.toFixed(1)} láb <small>(5 láb/mező, geometriai távolság)</small></output>}
      <button type="button" className="ans-map-button" onClick={()=>{if(!window.confirm("Eltávolítod a térképről? "+t.name))return;if(control.binding?.sheet?.c.linkedMiniId===t.id&&!control.binding.update(c=>({...c,linkedMiniId:undefined,miniDisplay:undefined})))return;control.change(prev=>prev.filter(token=>token.id!==t.id));control.select("");}}>Token eltávolítása</button>
    </div>}
    {control.message&&<span role="alert">{control.message}</span>}
  </section>;
}
// Share geometry across matching copies. Keep only a small number of palettes in memory.
const meshes=new Map<string,ReturnType<typeof heroMesh>>();
function TableFigure({finish,hero,model,source,camera,rotation,width,fallback,name}:{finish?:Finish;source?:Source;fallback?:TokenMedia;name:string;hero?:Hero;model?:MapToken["model"];camera:MapCamera;rotation:number;width:number}){
  const density=typeof window==="undefined"?1:window.devicePixelRatio||1;
  const pixels=Math.ceil(width*1.36*Math.max(1.5,density)/64)*64;
  const hd=finish?.low?Math.max(128,Math.min(512,pixels)):Math.max(256,Math.min(2048,pixels));
  const style=finish?(finish.low?"low":"carved"):"normal";
  const resolution=source?256:Math.max(128,Math.min(1024,pixels));
  const [frame,setFrame]=useState<{source:Source;url:string;style:string}>();
  useEffect(()=>{
    if(!source)return;
    let active=true;
    const id=requestAnimationFrame(()=>{
      const yaw=(Number.isFinite(camera.yaw)?camera.yaw:0)+(Number.isFinite(rotation)?rotation:0);
      const tilt=Number.isFinite(camera.tilt)?camera.tilt:50;
      void import("./originalMini").then(api=>active?api.renderOriginal(source,hd,-yaw*Math.PI/180,(90-tilt)*Math.PI/180,finish):"")
        .then(url=>{if(active)setFrame({source,url,style});})
        .catch(()=>{if(active)setFrame(undefined);});
    });
    return ()=>{active=false;cancelAnimationFrame(id);};
  },[source,hd,style,finish?.light,camera.yaw,camera.tilt,rotation]);
  const {type,cloth,rim}=hero??{type:'raven' as const,cloth:0,rim:0};
  const full=frame&&frame.source===source?frame.url:"";
  const image=useMemo(()=>{
    if(full)return full;
    if(typeof document==="undefined")return "";
    try{
      const key=[type,cloth,rim].join("/");
      let mesh=model??meshes.get(key);
      if(!mesh){
        mesh=heroMesh({type,cloth,rim});
        if(meshes.size>=6)meshes.delete(meshes.keys().next().value!);
        meshes.set(key,mesh);
      }
      const canvas=document.createElement("canvas");
      canvas.width=resolution;
      canvas.height=Math.round(resolution*1.92);
      const yaw=(Number.isFinite(camera.yaw)?camera.yaw:0)+(Number.isFinite(rotation)?rotation:0);
      const tilt=Number.isFinite(camera.tilt)?camera.tilt:50;
      if(!paint(canvas,mesh,-yaw*Math.PI/180,false,(90-tilt)*Math.PI/180,finish))return "";
      return canvas.toDataURL("image/png");
    }catch{return "";}
  },[full,style,finish?.light,model,type,cloth,rim,camera.yaw,camera.tilt,rotation,resolution]);
  const [failed,setFailed]=useState("");
  if(!image||failed===image)return <TokenPicture media={fallback} name={name}/>;
  return <img aria-hidden="true" alt="" draggable={false} data-finish={full?frame?.style:style} data-original={!!full} data-hero={model?"model":type} src={image}
    onError={()=>setFailed(image)}
    style={{position:"absolute",width:width*1.36,height:width*1.36*1.92,maxWidth:"none",maxHeight:"none",
      left:-width*.18,top:width*(1.65-1.36*1.92*.71),pointerEvents:"none",objectFit:"fill"}}/>;
}

function TokenPicture({media,name}:{media:TokenMedia|undefined;name:string}){
  const [url,setUrl]=useState("");const [failed,setFailed]=useState(false);
  useEffect(()=>{
    setFailed(false);
    if(!media){setUrl("");return;}
    const source=URL.createObjectURL(media.blob);setUrl(source);
    return ()=>URL.revokeObjectURL(source);
  },[media]);
  if(!url||failed)return <span className="ans-token-placeholder">{name.trim().slice(0,1).toUpperCase()||"?"}</span>;
  return media?.kind==="video"?<video src={url} autoPlay loop muted playsInline onError={()=>setFailed(true)} />:<img src={url} draggable={false} alt="" onError={()=>setFailed(true)} />;
}
export function TokenLayer({quick=true,finish,control,size,grid,camera,view,viewport,onSelect,visible,barriers=[],onMoveEnd,locked=false}:{quick?:boolean;finish?:Finish;control:Controller;size:Dimensions;grid:Grid;camera:MapCamera;view:View;viewport:RefObject<HTMLDivElement|null>;onSelect:()=>void;visible?:(token:MapToken)=>boolean;barriers?:readonly Barrier[];onMoveEnd?:(id:string,from:Point,to:Point)=>void;locked?:boolean}){
  const drag=useRef<{id:string;pointer:number;start:Point;anchor:Point;last:Point;z:number}|null>(null);
  const moved=useRef(false);
  const [menu,showMenu]=useState("");
  useEffect(()=>{
    if(!quick||locked||menu!==control.selection){showMenu("");return;}
    if(!menu)return;
    function outside(e:Event){
      if(!(e.target instanceof Element)||!e.target.closest(".ans-mini-quick"))showMenu("");
    }
    function escape(e:KeyboardEvent){if(e.key==="Escape")showMenu("");}
    document.addEventListener("pointerdown",outside,true);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside,true);document.removeEventListener("keydown",escape);};
  },[menu,quick,locked,control.selection]);
  function point(event:PointerEvent,z=0):Point|null{
    const rect=viewport.current?.getBoundingClientRect();if(!rect)return null;
    return unprojectMapPoint({x:(event.clientX-rect.left-view.x)/view.scale,y:(event.clientY-rect.top-view.y)/view.scale},size,camera,z);
  }
  function end(e:PointerEvent){e.stopPropagation();const d=drag.current;if(!d||d.pointer!==e.pointerId)return;drag.current=null;control.persist();if(e.type==="pointerup"&&moved.current)onMoveEnd?.(d.id,d.anchor,d.last); }
  const tilted=camera.mode==="tilted";
  const sorted=control.tokens.filter(t=>!visible||visible(t)).sort((a,b)=>tokenProjection(a,size,camera,grid.size).groundAnchor.y-tokenProjection(b,size,camera,grid.size).groundAnchor.y);
  return <div className="ans-token-layer" aria-label="Térképtokenek">
    {sorted.map(token=>{
      const {anchor,depth,groundAnchor,groundDepth,z}=tokenProjection(token,size,camera,grid.size);
      const altitude=tokenElevation(token),elevated=altitude>0;
      const left=view.x+anchor.x*view.scale,top=view.y+anchor.y*view.scale;
      const groundLeft=view.x+groundAnchor.x*view.scale,groundTop=view.y+groundAnchor.y*view.scale;
      const shadowWidth=grid.size*token.scale*groundDepth*view.scale;
      const width=grid.size*token.scale*depth*view.scale;
      return <Fragment key={token.id}>
        {elevated&&tilted&&<><span data-token-shadow={token.id} className="ans-flight-shadow" style={{left:groundLeft,top:groundTop,width:shadowWidth,height:shadowWidth*.32}}/><span className="ans-flight-line" style={{left:groundLeft,top:groundTop,width:Math.hypot(left-groundLeft,top-groundTop),transform:`rotate(${Math.atan2(top-groundTop,left-groundLeft)}rad)`}}/></>}
        {token.ring&&<span aria-hidden="true" style={{position:"absolute",pointerEvents:"none",left,top,width:width*1.07,height:width*(tilted?.43:1.07),transform:"translate(-50%,-50%)",borderRadius:"50%",border:"3px solid "+token.ring,boxShadow:"0 1px 3px #100a07,inset 0 0 4px #100a07"}}/>}
        <button type="button" className="ans-token" data-wood={tilted&&finish&&(token.model||token.hero)?(finish.low?"low":"carved"):undefined} data-elevated={elevated} data-style={tilted?"standee":token.style} aria-label={token.name||"Névtelen token"} aria-pressed={control.selection===token.id} data-token-id={token.id}
        style={{left:view.x+anchor.x*view.scale,top:view.y+anchor.y*view.scale,width,height:tilted?width*1.65:width,transform:tilted?"translate(-50%,-100%)":`translate(-50%,-50%) rotate(${token.rotation}deg)`}}
        onClick={()=>{if(!locked&&!moved.current){control.select(token.id);if(quick)showMenu(token.id);else onSelect();}moved.current=false;}}
        onPointerDown={e=>{e.stopPropagation();if(locked||e.button!==0||drag.current)return;const start=point(e,z);if(!start)return;moved.current=false;control.select(token.id);drag.current={id:token.id,pointer:e.pointerId,start,anchor:{x:token.x,y:token.y},last:{x:token.x,y:token.y},z};e.currentTarget.setPointerCapture?.(e.pointerId);}}
        onPointerMove={e=>{e.stopPropagation();const d=drag.current,p=point(e,d?.z);if(locked||!d||d.pointer!==e.pointerId||d.id!==token.id||!p)return;if(!moved.current&&Math.hypot(p.x-d.start.x,p.y-d.start.y)*view.scale<=4)return;
          moved.current=true;
          const next=moveMini(d.last,{x:d.anchor.x+p.x-d.start.x,y:d.anchor.y+p.y-d.start.y},
            grid,token.scale,!!token.snapToGrid,barriers,size,elevationPixels(token,grid.size));
          if(next.x===d.last.x&&next.y===d.last.y)return;
          d.last=next;control.patch(token.id,next,false);}}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onKeyDown={e=>{const delta:Record<string,Point>={ArrowLeft:{x:-grid.size,y:0},ArrowRight:{x:grid.size,y:0},ArrowUp:{x:0,y:-grid.size},ArrowDown:{x:0,y:grid.size}};if(locked)return;if(delta[e.key]){e.preventDefault();e.stopPropagation();const p=delta[e.key];const next=moveMini(token,{x:token.x+p.x,y:token.y+p.y},grid,token.scale,!!token.snapToGrid,barriers,size,elevationPixels(token,grid.size));
          if(next.x===token.x&&next.y===token.y)return;
          control.patch(token.id,next);onMoveEnd?.(token.id,token,next);}}}>
        {tilted&&(token.hero||token.model)?<TableFigure finish={finish} source={original(token)} fallback={displayedMedia(token,camera)} name={token.name} model={token.model} hero={token.hero} camera={camera} rotation={token.rotation} width={width}/>:
          <TokenPicture media={displayedMedia(token,camera)} name={token.name}/>} 
      </button>
      {!!token.masteryMarks?.length&&<span style={{position:"absolute",left,top:top+width*(tilted?.15:.52),transform:"translateX(-50%)",background:"#211823ed",color:"#ffdc91",padding:"2px 5px",borderRadius:5,fontSize:11,pointerEvents:"none",whiteSpace:"nowrap"}}>{token.masteryMarks.map(id=>markLabels[id]).join(" · ")}</span>}
      {quick&&!locked&&menu===token.id&&control.selection===token.id&&
        <div className="ans-mini-quick" role="group" aria-label={token.name+" gyorsmenü"}
          style={{left:"clamp(min(50%,128px),"+left+"px,max(50%,100% - 128px))",
            top:"clamp(4px,"+(top-width*(tilted?1.65:.5)>85?top-width*(tilted?1.65:.5)-82:top+(tilted?8:width*.5+8))+"px,100% - 76px)"}}
          onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape")showMenu("");}}>
          <strong>{token.name||"Mini"}</strong>
          <button type="button" aria-label="Rácshoz igazítás" aria-pressed={!!token.snapToGrid}
            title={grid.kind==="none"?"A térképen nincs aktív rács":"Rácshoz igazítás"}
            onClick={()=>{
              const snapToGrid=!token.snapToGrid;
              const pos=snapToGrid?moveMini(token,token,grid,token.scale,true,barriers,size,elevationPixels(token,grid.size)):{};
              control.patch(token.id,{...pos,snapToGrid});
            }}>Rács {token.snapToGrid?"✓":"–"}</button>
          {([-1,1] as const).map(dir=><button type="button" key={dir} aria-label={dir<0?"Balra 45°":"Jobbra 45°"}
            onClick={()=>control.patch(token.id,{rotation:((token.rotation+dir*45+540)%360)-180})}>
            {dir<0?<RotateCcw size={17}/>:<RotateCw size={17}/>}</button>)}
          <button type="button" aria-label="Mini szerkesztése" onClick={()=>{showMenu("");onSelect();}}><Settings2 size={18}/></button>
          <button type="button" aria-label="Gyorsmenü bezárása" onClick={()=>showMenu("")}><X size={17}/></button>
        </div>}
      {control.binding?.sheet?.c.linkedMiniId===token.id&&<MiniBar sheet={control.binding.sheet} left={left} top={top-width*(tilted?1.65:.5)-5} width={width}/>}
      {elevated&&<span className="ans-altitude-badge" data-token-altitude={token.id} style={{left,top:top+(tilted?0:width*.55)}}>{altitude} láb · {tokenMovementMode(token)==="hovering"?"lebeg":"repül"}</span>}</Fragment>;
    })}
  </div>;
}
