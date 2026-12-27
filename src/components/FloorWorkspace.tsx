
import {useEffect,useState,type CSSProperties} from "react";
import {floorLabel,MAX_FLOORS,MAX_PORTALS,type DepthSettings,type Floor,type FloorBook,type Portal} from "./battlemapFloors";
import {projectMapPoint,type Dimensions,type MapCamera,type View} from "./battlemapMath";
export type PortalDraft={from:string;to:string;name:string;entry?:Portal["entry"];bidirectional:boolean};
export function FloorPanel({book,active,load,choose,patch,depth,begin,draft,cancel,remove,busy}:{book:FloorBook;active:Floor;load:(direction:1|-1)=>void;choose:(id:string)=>void;patch:(patch:Partial<Floor>)=>void;depth:(patch:Partial<DepthSettings>)=>void;begin:(d:PortalDraft)=>void;draft:PortalDraft|null;cancel:()=>void;remove:(id:string)=>void;busy:boolean}){
  const [target,setTarget]=useState(""),[name,setName]=useState("Lépcső"),[bidirectional,setBidirectional]=useState(true);
  const targets=book.floors.filter(f=>f.id!==active.id),selected=targets.find(f=>f.id===target)??targets[0];
  const d=book.depth;
  return <section className="ans-floor-panel" aria-label="Emeletek kezelése">
    <div className="ans-floor-list">
      {[...book.floors].reverse().map(f=><button type="button" className="ans-map-button" key={f.id} disabled={busy||!!draft} aria-pressed={f.id===active.id} onClick={()=>choose(f.id)}>{f.level>0?"+":""}{f.level} · {f.label}</button>)}
      <button type="button" className="ans-map-button" disabled={busy||!!draft||book.floors.length>=MAX_FLOORS} onClick={()=>load(1)}>+ Új felső szint</button>
      <button type="button" className="ans-map-button" disabled={busy||!!draft||book.floors.length>=MAX_FLOORS} onClick={()=>load(-1)}>+ Új alsó szint</button>
    </div>
    <div className="ans-floor-fields">
      <label>Emelet neve <input aria-label="Emelet neve" value={active.label} maxLength={70} onChange={e=>patch({label:e.target.value})}/></label>
      <label>X igazítás <input type="number" value={active.offsetX} min={-100000} max={100000} onChange={e=>patch({offsetX:Number(e.target.value)})}/></label>
      <label>Y igazítás <input type="number" value={active.offsetY} min={-100000} max={100000} onChange={e=>patch({offsetY:Number(e.target.value)})}/></label>
      <label><input type="checkbox" checked={d.showBelow} onChange={e=>depth({showBelow:e.target.checked})}/> Alsó szintek megjelenítése</label>
      <label>Átmenet <select value={d.mode} onChange={e=>depth({mode:e.target.value as DepthSettings["mode"]})}><option value="ascend">Emelkedés / süllyedés</option><option value="fade">Áttűnés</option><option value="instant">Azonnali</option></select></label>
      {([["duration","Átmenet (mp)",.2,3,.1],["drop","Szinteltolás",0,100,1],["blur","Elmosás",0,12,1],["darkness","Sötétítés",0,100,1],["desaturation","Színtelenítés",0,100,1]] as const).map(([k,label,min,max,step])=><label key={k}>{label}: {d[k]} <input type="range" min={min} max={max} step={step} value={d[k]} onChange={e=>depth({[k]:Number(e.target.value)})}/></label>)}
    </div>
    <div className="ans-floor-fields">
      {draft?<><strong role="status">{draft.entry?"Jelöld ki az érkezési mezőt ezen a szinten.":"Jelöld ki az indulási mezőt."}</strong><button type="button" className="ans-map-button" onClick={cancel}>Átjáró: mégse</button></>:<>
        <label>Átjáró <select value={name} onChange={e=>setName(e.target.value)}>{["Lépcső","Létra","Felvonó","Portál","Átjáró"].map(n=><option key={n}>{n}</option>)}</select></label>
        <label>Célszint <select aria-label="Átjáró célszintje" value={selected?.id??""} onChange={e=>setTarget(e.target.value)}><option value="">Nincs másik szint</option>{targets.map(f=><option key={f.id} value={f.id}>{f.label||floorLabel(f.level)}</option>)}</select></label>
        <label><input type="checkbox" checked={bidirectional} onChange={e=>setBidirectional(e.target.checked)}/> Kétirányú</label>
        <button type="button" className="ans-map-button" disabled={busy||!selected||book.portals.length>=MAX_PORTALS} onClick={()=>selected&&begin({from:active.id,to:selected.id,name,bidirectional})}>Átjáró kijelölése</button>
      </>}
      {book.portals.filter(p=>p.from===active.id||p.to===active.id).map(p=><button type="button" key={p.id} className="ans-map-button" disabled={busy||!!draft} onClick={()=>remove(p.id)}>{p.name} → {book.floors.find(f=>f.id===(p.from===active.id?p.to:p.from))?.label} · törlés</button>)}
    </div>
    <div className="ans-floor-hint">Az egymáshoz igazított, átlátszó PNG felső szintek alatt látszanak az alsó térképek. A tokeneket a kijelölt mezőn elengedve átjárnak; a visszaúthoz előbb le kell lépni a mezőről.</div>
  </section>;
}
function FloorMedia({floor}:{floor:Floor}){
  const [url,setUrl]=useState("");
  useEffect(()=>{const u=URL.createObjectURL(floor.blob);setUrl(u);return()=>URL.revokeObjectURL(u);},[floor.blob]);
  if(!url)return null;
  return floor.kind==="video"?<video src={url} muted playsInline autoPlay loop/>:<img src={url} alt="" draggable={false}/>;
}
export function FloorBackdrop({book,active,displayRatio=1}:{book:FloorBook;active:Floor;displayRatio?:number}){
  if(!book.depth.showBelow)return null;
  const floors=book.floors.filter(f=>f.level<active.level&&f.width&&f.height).slice(-3),d=book.depth;
  return <>{floors.map(f=>{
    const distance=Math.max(1,active.level-f.level);
    return <div key={f.id} className="ans-floor-backdrop" aria-hidden="true" data-floor-level={f.level} style={{width:f.width*displayRatio,height:f.height*displayRatio,left:(f.offsetX-active.offsetX)*displayRatio,top:(f.offsetY-active.offsetY)*displayRatio,filter:"blur("+Math.min(16,d.blur*distance)*displayRatio+"px) brightness("+Math.max(.15,1-d.darkness/100*Math.min(1.5,distance)) +") grayscale("+d.desaturation/100+")",transform:"translateY("+Math.min(80,d.drop*.2*distance)*displayRatio+"px)"}}><FloorMedia floor={f}/></div>;
  })}</>;
}
export function PortalLayer({book,active,size,camera,view,canSee}:{book:FloorBook;active:Floor;size:Dimensions;camera:MapCamera;view:View;canSee?:(point:{x:number;y:number})=>boolean}){
  const project=(x:number,y:number)=>{const p=projectMapPoint({x,y},size,camera);return {x:view.x+p.x*view.scale,y:view.y+p.y*view.scale};};
  return <svg className="ans-portal-layer" aria-hidden="true">{book.portals.map(p=>{
    const direct=p.from===active.id;if(!direct&&p.to!==active.id)return null;
    const c=direct?p.entry:p.exit;if(canSee&&!canSee(c))return null;const other=book.floors.find(f=>f.id===(direct?p.to:p.from));
    const s=c.size/2,points=[[c.x-s,c.y-s],[c.x+s,c.y-s],[c.x+s,c.y+s],[c.x-s,c.y+s]].map(([x,y])=>project(x,y));
    const center=project(c.x,c.y),up=(other?.level??0)>active.level;
    return <g key={p.id} data-portal-id={p.id}><polygon points={points.map(q=>q.x+","+q.y).join(" ")} fill="#d9a95c44" stroke="#f4cf85" strokeWidth="2" strokeDasharray="5 3"/><text x={center.x} y={center.y} textAnchor="middle" dominantBaseline="central" fill="#ffe4a8" fontSize="18" fontWeight="bold">{!direct&&!p.bidirectional?"·":up?"↑":"↓"}</text></g>;
  })}</svg>;
}
export function transitionStyle(depth:DepthSettings,direction:"up"|"down"|"none"):CSSProperties{
  return {"--ans-floor-duration":depth.duration+"s","--ans-floor-distance":(direction==="up"?1:-1)*depth.drop+"px"} as CSSProperties;
}
