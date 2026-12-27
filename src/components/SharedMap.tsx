import { useEffect,useMemo,useRef,useState } from "react";
import { ArrowLeft,CloudUpload,EyeOff,X,RefreshCw,Map } from "lucide-react";
import { getLiveMapClient,type LiveMapAsset } from "@/lib/liveMapClient";
import { canShareToken,MAX_LIVE_TOKENS,projectLiveTokens,type LiveToken } from "@/lib/liveTokenProjection";
import type { MapToken } from "./battlemapTokens";
import type { Dimensions } from "./battlemapMath";
import "./BattlemapWorkspace.css";
import "./SharedMap.css";

type Session={path:string;floor:string};
export function LiveMapControls({campaign,asset,floor,size,gridSize,tokens,ready}:{campaign:string;asset:LiveMapAsset|null;floor:string|null;size:Dimensions|null;gridSize:number;tokens:readonly MapToken[];ready:boolean}){
  const api=useMemo(()=>getLiveMapClient(),[]);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [session,setSession]=useState<Session|null>(null),[chosen,setChosen]=useState<Set<string>>(new Set());
  const lock=useRef(false);
  const currentFloor=session?.floor===floor;
  const desired=useRef<LiveToken[]>([]);
  desired.current=currentFloor&&ready&&size?projectLiveTokens(tokens,chosen,size,gridSize):[];
  // A single serial, throttled writer follows only this explicitly shared path.
  useEffect(()=>{
    if(!session)return;
    let alive=true,running=false,last="[]",retryAt=0;
    async function flush(){
      if(!alive||running||Date.now()<retryAt)return;
      const snapshot=desired.current,serialized=JSON.stringify(snapshot);
      if(serialized===last)return;
      running=true;
      try{
        const result=await api.syncTokens(campaign,session!.path,snapshot);
        if(!alive)return;
        if(result.ok){last=serialized;setNotice("Tokenek szinkronizálva.");}
        else{retryAt=Date.now()+2000;setNotice(result.message);}
      }finally{running=false;}
    }
    const timer=window.setInterval(()=>void flush(),250);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[api,campaign,session]);
  async function action(publish:boolean){
    if(lock.current||publish&&(!asset||!floor))return;
    lock.current=true;setBusy(true);setNotice("");
    try{
      if(publish&&asset&&floor){
        const result=await api.publish(campaign,asset);
        if(result.ok){setChosen(new Set());setSession({path:result.data.path,floor});setNotice("A térkép megosztva.");}
        else setNotice(result.message);
      }else{
        const result=await api.hide(campaign);
        if(result.ok){setSession(null);setChosen(new Set());setNotice("A térkép elrejtve.");}
        else setNotice(result.message);
      }
    }finally{lock.current=false;setBusy(false);}
  }
  function toggle(id:string){setChosen(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else if(next.size<MAX_LIVE_TOKENS)next.add(id);return next;});}
  return <div className="ans-live-map-control">
    <button type="button" className="ans-map-button" aria-label="Közös térkép" title="Közös térkép" aria-expanded={open} onClick={()=>setOpen(!open)}><CloudUpload size={19} aria-hidden="true"/></button>
    {open&&<aside className="ans-live-map-popover" aria-label="Térkép megosztása">
      <div className="ans-live-map-head"><strong>Megosztás</strong><button className="ans-map-button" type="button" aria-label="Megosztás bezárása" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <p>A teljes térképfájl látható lesz a kampány tagjainak. Csak a kiválasztott tokenjelölők kerülnek ki.</p>
      <button type="button" className="ans-map-button" disabled={!asset||!floor||busy} onClick={()=>void action(true)}><CloudUpload size={17}/> Aktív térkép megosztása</button>
      {session&&currentFloor&&ready&&<fieldset className="ans-live-token-picker"><legend>Megosztott tokenek</legend>
        {tokens.length===0&&<p>Nincs token ezen a térképen.</p>}
        {tokens.map(t=><label key={t.id}><input type="checkbox" checked={chosen.has(t.id)&&canShareToken(t)} disabled={busy||!canShareToken(t)||!chosen.has(t.id)&&chosen.size>=MAX_LIVE_TOKENS} onChange={()=>toggle(t.id)}/><span>{t.name}{!canShareToken(t)?" (rejtett)":""}</span></label>)}
      </fieldset>}
      {session&&!currentFloor&&<p>Másik emelet: oszd meg az aktív térképet az új tokenekhez.</p>}
      <button type="button" className="ans-map-button" disabled={busy} onClick={()=>void action(false)}><EyeOff size={17}/> Megosztás leállítása</button>
      {busy&&<p role="status">Folyamatban…</p>}{notice&&<p role="status">{notice}</p>}
    </aside>}
  </div>;
}

export function SharedMap({campaign,onBack}:{campaign:{id:string;name:string};onBack:()=>void}){
  const api=useMemo(()=>getLiveMapClient(),[]);
  const [media,setMedia]=useState<{url:string;kind:"image"|"video";name:string;tokens:LiveToken[]}|null>(null);
  const [status,setStatus]=useState("Kapcsolódás…");
  const refreshRef=useRef<()=>void>(()=>{});
  const stage=useRef<HTMLDivElement>(null);
  const [area,setArea]=useState<Dimensions|null>(null),[natural,setNatural]=useState<Dimensions|null>(null);
  useEffect(()=>{const el=stage.current;if(!el)return;const measure=()=>setArea({width:el.clientWidth,height:el.clientHeight});measure();const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):null;observer?.observe(el);window.addEventListener("resize",measure);return ()=>{observer?.disconnect();window.removeEventListener("resize",measure);};},[]);
  useEffect(()=>{
    let alive=true,running=false,queued=false,checkMembership=false,path:string|null=null,url:string|null=null;
    function clear(){if(url)URL.revokeObjectURL(url);url=null;path=null;setMedia(null);setNatural(null);}
    async function refresh(check=false){
      if(!alive)return;
      checkMembership||=check;
      if(running){queued=true;return;}
      running=true;
      try{
        do{
          queued=false;
          const full=checkMembership;checkMembership=false;
          const result=await (full?api.read(campaign.id):api.readSnapshot(campaign.id));
          if(!alive)return;
          if(!result.ok){clear();setStatus(result.message);continue;}
          if(!result.data){clear();setStatus("A játékmester még nem osztott meg térképet.");continue;}
          let shared=result.data;
          if(path===shared.path){setMedia(previous=>previous?{...previous,tokens:shared.tokens}:previous);continue;}
          clear();setStatus("Térkép betöltése…");
          const downloaded=await api.download(shared);
          if(!alive)return;
          if(!downloaded.ok){setStatus(downloaded.message);continue;}
          // Movement events need not restart a large map download. Recheck its path before rendering.
          if(queued){const latest=await api.readSnapshot(campaign.id);if(!alive)return;if(!latest.ok||latest.data?.path!==shared.path){queued=true;continue;}shared=latest.data;}
          url=URL.createObjectURL(downloaded.data);path=shared.path;
          setMedia({url,kind:shared.kind,name:shared.name,tokens:shared.tokens});setStatus("Közös térkép");
        }while(queued&&alive);
      }finally{running=false;if(queued&&alive)void refresh();}
    }
    refreshRef.current=()=>void refresh(true);
    const unsubscribe=api.subscribe(campaign.id,()=>void refresh());
    const timer=window.setInterval(()=>{if(!running)void refresh(true);},15000);
    void refresh(true);
    return ()=>{alive=false;unsubscribe();window.clearInterval(timer);if(url)URL.revokeObjectURL(url);refreshRef.current=()=>{};};
  },[api,campaign.id]);
  const scale=natural&&area&&natural.width>0&&natural.height>0?Math.min(area.width/natural.width,area.height/natural.height):0;
  return <section className="ans-battlemap ans-shared-map" aria-label="Közös játékasztal">
    <header className="ans-map-top">
      <button className="ans-map-button" type="button" aria-label="Vissza" onClick={onBack}><ArrowLeft size={20}/></button>
      <h1>{campaign.name}</h1>
      <button className="ans-map-button" type="button" aria-label="Közös térkép frissítése" onClick={()=>refreshRef.current()}><RefreshCw size={18}/></button>
    </header>
    <div ref={stage} className="ans-shared-map-stage">
      {media?<div className="ans-shared-map-plane" style={scale&&natural?{width:natural.width*scale,height:natural.height*scale}:{width:"100%",height:"100%"}}>
        {media.kind==="image"?<img src={media.url} alt={media.name} onLoad={e=>setNatural({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}/>:<video src={media.url} autoPlay loop muted playsInline aria-label={media.name} onLoadedMetadata={e=>setNatural({width:e.currentTarget.videoWidth,height:e.currentTarget.videoHeight})}/>}
        {scale>0&&<div className="ans-shared-token-layer" aria-label="Megosztott tokenek">{media.tokens.map(t=><div key={t.id} role="img" aria-label={t.label} title={t.label} className="ans-shared-token" style={{left:(t.x*100)+"%",top:(t.y*100)+"%",width:(t.diameter*100)+"%"}}>{t.label.slice(0,2).toUpperCase()}</div>)}</div>}
      </div>:<div className="ans-map-empty"><Map size={40} aria-hidden="true"/><p role="status">{status}</p></div>}
    </div>
    {media&&<footer className="ans-map-footer"><span role="status">{status}</span></footer>}
  </section>;
}
