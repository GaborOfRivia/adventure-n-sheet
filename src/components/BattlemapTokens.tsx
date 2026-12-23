
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { displayedMedia, readTokens, saveTokens, tokenMedia, tokenProjection, unprojectMapPoint, TOKEN_ACCEPT, type MapToken, type TokenMedia } from "./battlemapTokens";
import {footprintRadius,moveWithCollision,type Barrier} from "./battlemapCollision";
import type { Dimensions, Grid, MapCamera, Point, View } from "./battlemapMath";

export function useMapTokens(key:string|null) {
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
  const tokens=state.key===key?state.tokens:[];
  return {tokens,ready:state.key===key&&state.ready,selected:tokens.find(t=>t.id===selection),selection,select,change,patch,persist,message,setMessage};
}
type Controller=ReturnType<typeof useMapTokens>;
export function TokenPanel({control,size}:{control:Controller;size:Dimensions}){
  const t=control.selected;
  function add(){
    const id=crypto.randomUUID();
    control.change(prev=>[...prev,{id,name:"Új token",style:"topdown",scale:1,rotation:0,x:size.width/2,y:size.height/2}]);
    control.select(id);
  }
  function upload(file:File|undefined,slot:"top"|"standee"){
    if(!file||!t)return;
    const media=tokenMedia(file);
    if(!media){control.setMessage("PNG, JPG, WebP, GIF, WebM vagy MP4, legfeljebb 20 MB/tokenkép.");return;}
    control.setMessage("");control.patch(t.id,{[slot]:media});
  }
  return <section className="ans-token-panel" aria-label="Tokenek beállításai">
    <div className="ans-token-tools">
      <button type="button" className="ans-map-button" disabled={!control.ready} onClick={add}>Új token</button>
      <select aria-label="Token kiválasztása" value={control.selection} onChange={e=>control.select(e.target.value)}>
        <option value="">Token kiválasztása</option>{control.tokens.map(token=><option key={token.id} value={token.id}>{token.name||"Névtelen token"}</option>)}
      </select>
    </div>
    {!control.ready&&<span role="status">Tokenek betöltése…</span>}
    {t&&<div className="ans-token-fields">
      <label>Név <input value={t.name} maxLength={70} onChange={e=>control.patch(t.id,{name:e.target.value})}/></label>
      <label>2D stílus <select value={t.style} onChange={e=>control.patch(t.id,{style:e.target.value as MapToken["style"]})}><option value="topdown">Felülnézetes figura</option><option value="portrait">Kör alakú portré</option></select></label>
      <label>2D tokenkép <input aria-label="2D tokenkép" type="file" accept={TOKEN_ACCEPT} onChange={e=>{upload(e.target.files?.[0],"top");e.target.value="";}}/><small>{t.top?.name??"Nincs kép"}</small></label>
      <label>Standee kép <input aria-label="Standee kép" type="file" accept={TOKEN_ACCEPT} onChange={e=>{upload(e.target.files?.[0],"standee");e.target.value="";}}/><small>{t.standee?.name??"A 2D képet használja"}</small></label>
      <label>Méret ({t.scale.toFixed(1)} mező) <input type="range" min={.5} max={4} step={.5} value={t.scale} onChange={e=>control.patch(t.id,{scale:Number(e.target.value)})}/></label>
      <label>2D forgatás ({t.rotation}°) <input type="range" min={-180} max={180} value={t.rotation} onChange={e=>control.patch(t.id,{rotation:Number(e.target.value)})}/></label>
      <label><input type="checkbox" checked={t.invisible===true} onChange={e=>control.patch(t.id,{invisible:e.target.checked})}/> Láthatatlan</label>
      <label><input type="checkbox" checked={t.illusion===true} onChange={e=>control.patch(t.id,{illusion:e.target.checked})}/> Illúzió</label>
      <label><input type="checkbox" checked={t.grounded!==false} onChange={e=>control.patch(t.id,{grounded:e.target.checked})}/> Talajjal érintkezik</label>
      <button type="button" className="ans-map-button" onClick={()=>{control.change(prev=>prev.filter(token=>token.id!==t.id));control.select("");}}>Token eltávolítása</button>
    </div>}
    {control.message&&<span role="alert">{control.message}</span>}
  </section>;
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
export function TokenLayer({control,size,grid,camera,view,viewport,onSelect,visible,barriers=[]}:{control:Controller;size:Dimensions;grid:Grid;camera:MapCamera;view:View;viewport:RefObject<HTMLDivElement|null>;onSelect:()=>void;visible?:(token:MapToken)=>boolean;barriers?:readonly Barrier[]}){
  const drag=useRef<{id:string;pointer:number;start:Point;anchor:Point;last:Point}|null>(null);
  const moved=useRef(false);
  function point(event:PointerEvent):Point|null{
    const rect=viewport.current?.getBoundingClientRect();if(!rect)return null;
    return unprojectMapPoint({x:(event.clientX-rect.left-view.x)/view.scale,y:(event.clientY-rect.top-view.y)/view.scale},size,camera);
  }
  function end(e:PointerEvent){e.stopPropagation();if(drag.current?.pointer!==e.pointerId)return;drag.current=null;control.persist();}
  const tilted=camera.mode==="tilted";
  const sorted=control.tokens.filter(t=>!visible||visible(t)).sort((a,b)=>tokenProjection(a,size,camera).anchor.y-tokenProjection(b,size,camera).anchor.y);
  return <div className="ans-token-layer" aria-label="Térképtokenek">
    {sorted.map(token=>{
      const {anchor,depth}=tokenProjection(token,size,camera);
      const width=grid.size*token.scale*depth*view.scale;
      return <button key={token.id} type="button" className="ans-token" data-style={tilted?"standee":token.style} aria-label={token.name||"Névtelen token"} aria-pressed={control.selection===token.id} data-token-id={token.id}
        style={{left:view.x+anchor.x*view.scale,top:view.y+anchor.y*view.scale,width,height:tilted?width*1.65:width,transform:tilted?"translate(-50%,-100%)":`translate(-50%,-50%) rotate(${token.rotation}deg)`}}
        onClick={()=>{if(!moved.current){control.select(token.id);onSelect();}moved.current=false;}}
        onPointerDown={e=>{e.stopPropagation();if(e.button!==0||drag.current)return;const start=point(e);if(!start)return;moved.current=false;control.select(token.id);drag.current={id:token.id,pointer:e.pointerId,start,anchor:{x:token.x,y:token.y},last:{x:token.x,y:token.y}};e.currentTarget.setPointerCapture?.(e.pointerId);}}
        onPointerMove={e=>{e.stopPropagation();const d=drag.current,p=point(e);if(!d||d.pointer!==e.pointerId||d.id!==token.id||!p)return;if(Math.hypot(p.x-d.start.x,p.y-d.start.y)*view.scale>4)moved.current=true;const next=moveWithCollision(d.last,{x:d.anchor.x+p.x-d.start.x,y:d.anchor.y+p.y-d.start.y},footprintRadius(grid.size,token.scale),barriers,size);d.last=next.point;control.patch(token.id,next.point,false);}}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onKeyDown={e=>{const delta:Record<string,Point>={ArrowLeft:{x:-grid.size,y:0},ArrowRight:{x:grid.size,y:0},ArrowUp:{x:0,y:-grid.size},ArrowDown:{x:0,y:grid.size}};if(delta[e.key]){e.preventDefault();e.stopPropagation();const p=delta[e.key];const next=moveWithCollision(token,{x:token.x+p.x,y:token.y+p.y},footprintRadius(grid.size,token.scale),barriers,size);control.patch(token.id,next.point);}}}>
        <TokenPicture media={displayedMedia(token,camera)} name={token.name}/>
      </button>;
    })}
  </div>;
}
