import { useEffect,useMemo,useRef,useState,type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft,CloudUpload,EyeOff,X,RefreshCw,Map } from "lucide-react";
import { getLiveMapClient,type LiveMapAsset,type LiveMap } from "@/lib/liveMapClient";
import { canShareToken,MAX_LIVE_TOKENS,projectLiveTokens,type LiveToken } from "@/lib/liveTokenProjection";
import type { MapToken } from "./battlemapTokens";
import type { Dimensions } from "./battlemapMath";
import "./BattlemapWorkspace.css";
import "./SharedMap.css";
import { TokenAssignmentControls,useDMTokenMoves,usePlayerTokenControls } from "./SharedTokenControls";
import { SharedTokenGraphic,useTokenArtPublisher } from "./SharedTokenArt";
import {getFogViewClient} from "@/lib/fogViewClient";
import {getCampaignClient,type CampaignMember} from "@/lib/campaignClient";

type Session={path:string;floor:string};
export function LiveMapControls({campaign,asset,floor,size,gridSize,tokens,ready,onRemoteMove,fogObserver,captureFog}:{campaign:string;asset:LiveMapAsset|null;floor:string|null;size:Dimensions|null;gridSize:number;tokens:readonly MapToken[];ready:boolean;onRemoteMove?:(id:string,x:number,y:number)=>void;fogObserver?:string;captureFog?:()=>Promise<Blob>}){
  const api=useMemo(()=>getLiveMapClient(),[]),fog=useMemo(()=>getFogViewClient(),[]),campaignApi=useMemo(()=>getCampaignClient(),[]);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [session,setSession]=useState<Session|null>(null),[chosen,setChosen]=useState<Set<string>>(new Set());
  const lock=useRef(false);
  const [roster,setRoster]=useState<CampaignMember[]>([]),[player,setPlayer]=useState("");
  useEffect(()=>{
    if(!open)return;
    let alive=true;void campaignApi.members(campaign).then(r=>{if(alive&&r.ok){const players=r.data.filter(m=>m.role==="player");setRoster(players);setPlayer(p=>players.some(m=>m.userId===p)?p:"");}});
    return ()=>{alive=false;};
  },[open,campaign,campaignApi]);
  async function shareFog(){
    if(lock.current||!captureFog||!player||!fogObserver)return;
    if(!window.confirm("A teljes közös térkép elrejtésre kerül. Csak a kiválasztott játékos kapja ezt a nézetet. Korábbi letöltések nem vonhatók vissza. Folytatod?"))return;
    lock.current=true;setBusy(true);setNotice("");
    try{
      const blob=await captureFog();
      const session=await fog.begin(campaign);
      if(!session.ok){setNotice(session.message);return;}
      setSession(null);setChosen(new Set());setPublished([]);
      const saved=await fog.publish(campaign,session.data,player,blob);
      setNotice(saved.ok?"Védett látótér megosztva.":saved.message);
    }catch{setNotice("A látótérkép előállítása nem sikerült.");}
    finally{lock.current=false;setBusy(false);}
  }
  const [published,setPublished]=useState<LiveToken[]>([]);
  const currentFloor=session?.floor===floor;
  const base=currentFloor&&ready&&size?projectLiveTokens(tokens,chosen,size,gridSize):[];
  const visibleIds=new Set(base.map(t=>t.id));
  const art=useTokenArtPublisher(campaign,session?.path??null,tokens.filter(t=>visibleIds.has(t.id)));
  const desired=useRef<LiveToken[]>([]);
  desired.current=base.map(marker=>{const token=tokens.find(t=>t.id===marker.id),graphic=token?art.artFor(token):undefined;return graphic?{...marker,art:graphic}:marker;});
  useDMTokenMoves(campaign,session?.path??null,!!session&&currentFloor&&ready&&!!size&&!busy,desired.current,onRemoteMove);
  // A single serial, throttled writer follows only this explicitly shared path.
  useEffect(()=>{
    if(!session)return;
    let alive=true,running=false,last="[]",retryAt=0,previousArt=new Set<string>();
    async function flush(){
      if(!alive||running||Date.now()<retryAt)return;
      const snapshot=desired.current,serialized=JSON.stringify(snapshot);
      if(serialized===last)return;
      running=true;
      try{
        const result=await api.syncTokens(campaign,session!.path,snapshot);
        if(!alive)return;
        if(result.ok){last=serialized;setPublished(snapshot);setNotice("Tokenek szinkronizálva.");const nextArt=new Set(snapshot.flatMap(t=>t.art?[t.art.path]:[]));for(const old of previousArt)if(!nextArt.has(old))void art.cleanup(old);previousArt=nextArt;}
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
        if(result.ok){setChosen(new Set());setPublished([]);setSession({path:result.data.path,floor});setNotice("A térkép megosztva.");}
        else setNotice(result.message);
      }else{
        const result=await api.hide(campaign);
        if(result.ok){setSession(null);setChosen(new Set());setPublished([]);setNotice("A térkép elrejtve.");}
        else setNotice(result.message);
      }
    }finally{lock.current=false;setBusy(false);}
  }
  function toggle(id:string){setChosen(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else if(next.size<MAX_LIVE_TOKENS)next.add(id);return next;});}
  return <div className="ans-live-map-control">
    <button type="button" className="ans-map-button" aria-label="Közös térkép" title="Közös térkép" aria-expanded={open} onClick={()=>setOpen(!open)}><CloudUpload size={19} aria-hidden="true"/></button>
    {open&&<aside className="ans-live-map-popover" aria-label="Térkép megosztása">
      <div className="ans-live-map-head"><strong>Megosztás</strong><button className="ans-map-button" type="button" aria-label="Megosztás bezárása" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <p>A teljes térképfájl látható lesz a kampány tagjainak. Csak a kiválasztott tokenek és grafikáik kerülnek ki.</p>
      <button type="button" className="ans-map-button" disabled={!asset||!floor||busy} onClick={()=>void action(true)}><CloudUpload size={17}/> Aktív térkép megosztása</button>
      <fieldset className="ans-live-token-picker"><legend>Védett látótér</legend>
        <label><span>Játékos</span><select aria-label="Látótér címzettje" value={player} disabled={busy} onChange={e=>setPlayer(e.target.value)}><option value="">Válassz…</option>{roster.map((p,i)=><option key={p.userId} value={p.userId}>{p.displayName||"Játékos "+(i+1)}</option>)}</select></label>
        <p>{fogObserver?"Nézőpont: "+fogObserver:"Válassz nézőpontot a látótér eszköznél."}</p>
        <button type="button" className="ans-map-button" disabled={busy||!captureFog||!player||!fogObserver} onClick={()=>void shareFog()}><EyeOff size={17}/> Látótér megosztása</button>
        <p>Csak az aktuális térképkép, kézi frissítéssel.</p>
      </fieldset>
      {session&&currentFloor&&ready&&<fieldset className="ans-live-token-picker"><legend>Megosztott tokenek</legend>
        {tokens.length===0&&<p>Nincs token ezen a térképen.</p>}
        {tokens.map(t=><label key={t.id}><input type="checkbox" checked={chosen.has(t.id)&&canShareToken(t)} disabled={busy||!canShareToken(t)||!chosen.has(t.id)&&chosen.size>=MAX_LIVE_TOKENS} onChange={()=>toggle(t.id)}/><span>{t.name}{!canShareToken(t)?" (rejtett)":""}</span></label>)}
      </fieldset>}
      {session&&currentFloor&&<TokenAssignmentControls key={session.path} campaign={campaign} path={session.path} tokens={published.filter(t=>desired.current.some(d=>d.id===t.id))}/>}
      {session&&!currentFloor&&<p>Másik emelet: oszd meg az aktív térképet az új tokenekhez.</p>}
      <button type="button" className="ans-map-button" disabled={busy} onClick={()=>void action(false)}><EyeOff size={17}/> Megosztás leállítása</button>
      {busy&&<p role="status">Folyamatban…</p>}{notice&&<p role="status">{notice}</p>}{art.notice&&<p role="status">{art.notice}</p>}
    </aside>}
  </div>;
}

export function SharedMap({campaign,onBack}:{campaign:{id:string;name:string};onBack:()=>void}){
  const api=useMemo(()=>getLiveMapClient(),[]),fog=useMemo(()=>getFogViewClient(),[]);
  const [media,setMedia]=useState<{url:string;kind:"image"|"video";name:string;tokens:LiveToken[];path:string;protected?:boolean}|null>(null);
  const controls=usePlayerTokenControls(campaign.id,media?.protected?null:media?.path??null);
  const drag=useRef<{id:string;pointer:number;path:string;x:number;y:number;startX:number;startY:number;w:number;h:number}|null>(null);
  const [ghost,setGhost]=useState<{id:string;x:number;y:number}|null>(null);
  const plane=useRef<HTMLDivElement>(null);
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  function down(e:ReactPointerEvent<HTMLButtonElement>,t:LiveToken){if(!media||controls.pending.has(t.id)||!controls.owned.has(t.id)||e.button!==0)return;const bounds=plane.current?.getBoundingClientRect();if(!bounds?.width||!bounds.height)return;e.preventDefault();e.currentTarget.setPointerCapture?.(e.pointerId);drag.current={id:t.id,pointer:e.pointerId,path:media.path,x:t.x,y:t.y,startX:e.clientX,startY:e.clientY,w:bounds.width,h:bounds.height};}
  function move(e:ReactPointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.pointer!==e.pointerId)return;setGhost({id:d.id,x:clamp(d.x+(e.clientX-d.startX)/d.w),y:clamp(d.y+(e.clientY-d.startY)/d.h)});}
  function end(e:ReactPointerEvent<HTMLButtonElement>,send:boolean){const d=drag.current;if(!d||d.pointer!==e.pointerId)return;drag.current=null;setGhost(null);if(send&&media?.path===d.path&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>3)void controls.request(d.id,clamp(d.x+(e.clientX-d.startX)/d.w),clamp(d.y+(e.clientY-d.startY)/d.h));}
  useEffect(()=>{drag.current=null;setGhost(null);},[media?.path]);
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
          let shared:LiveMap|null=result.data,protectedView=false;
          if(!shared){
            const privateView=await fog.read(campaign.id);
            if(!alive)return;
            if(!privateView.ok){clear();setStatus(privateView.message);continue;}
            if(!privateView.data){clear();setStatus("A játékmester még nem osztott meg térképet.");continue;}
            shared={path:privateView.data.path,kind:"image",name:"Védett látótér",tokens:[]};protectedView=true;
          }
          if(path===shared.path){const currentTokens=shared.tokens;setMedia(previous=>previous?{...previous,tokens:currentTokens}:previous);continue;}
          clear();setStatus("Térkép betöltése…");
          const downloaded=await (protectedView?fog.download(shared.path):api.download(shared));
          if(!alive)return;
          if(!downloaded.ok){setStatus(downloaded.message);continue;}
          // Movement events need not restart a large map download. Recheck its path before rendering.
          if(queued){if(protectedView){const latest=await fog.read(campaign.id);if(!alive)return;if(!latest.ok||latest.data?.path!==shared.path){queued=true;continue;}}else{const latest=await api.readSnapshot(campaign.id);if(!alive)return;if(!latest.ok||latest.data?.path!==shared.path){queued=true;continue;}shared=latest.data;}}
          url=URL.createObjectURL(downloaded.data);path=shared.path;
          setMedia({url,kind:shared.kind,name:shared.name,tokens:shared.tokens,path:shared.path,protected:protectedView});setStatus(protectedView?"Védett látótér":"Közös térkép");
        }while(queued&&alive);
      }finally{running=false;if(queued&&alive)void refresh();}
    }
    refreshRef.current=()=>void refresh(true);
    const unsubscribe=api.subscribe(campaign.id,()=>void refresh()),unsubscribeFog=fog.subscribe(campaign.id,()=>void refresh());
    const timer=window.setInterval(()=>{if(!running)void refresh(true);},15000);
    void refresh(true);
    return ()=>{alive=false;unsubscribe();unsubscribeFog();window.clearInterval(timer);if(url)URL.revokeObjectURL(url);refreshRef.current=()=>{};};
  },[api,fog,campaign.id]);
  const scale=natural&&area&&natural.width>0&&natural.height>0?Math.min(area.width/natural.width,area.height/natural.height):0;
  return <section className="ans-battlemap ans-shared-map" aria-label="Közös játékasztal">
    <header className="ans-map-top">
      <button className="ans-map-button" type="button" aria-label="Vissza" onClick={onBack}><ArrowLeft size={20}/></button>
      <h1>{campaign.name}</h1>
      <button className="ans-map-button" type="button" aria-label="Közös térkép frissítése" onClick={()=>refreshRef.current()}><RefreshCw size={18}/></button>
    </header>
    <div ref={stage} className="ans-shared-map-stage">
      {media?<div ref={plane} className="ans-shared-map-plane" style={scale&&natural?{width:natural.width*scale,height:natural.height*scale}:{width:"100%",height:"100%"}}>
        {media.kind==="image"?<img src={media.url} alt={media.name} onLoad={e=>setNatural({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}/>:<video src={media.url} autoPlay loop muted playsInline aria-label={media.name} onLoadedMetadata={e=>setNatural({width:e.currentTarget.videoWidth,height:e.currentTarget.videoHeight})}/>}
        {scale>0&&<div className="ans-shared-token-layer" aria-label="Megosztott tokenek">{media.tokens.map(t=>{
          const owned=controls.owned.has(t.id),pending=controls.pending.has(t.id),style={left:(t.x*100)+"%",top:(t.y*100)+"%",width:(t.diameter*100)+"%"};
          return owned?<button type="button" key={t.id} aria-label={t.label+" mozgatása"} title={t.label} className="ans-shared-token ans-shared-token-owned" data-art-style={t.art?.style} aria-disabled={pending} style={style} onPointerDown={e=>down(e,t)} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)} onKeyDown={e=>{const step=t.diameter,vertical=natural?step*natural.width/natural.height:step;const delta:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-vertical],ArrowDown:[0,vertical]};if(delta[e.key]){e.preventDefault();if(!pending)void controls.request(t.id,clamp(t.x+delta[e.key][0]),clamp(t.y+delta[e.key][1]));}}}><SharedTokenGraphic token={t}/></button>:<div key={t.id} role="img" aria-label={t.label} title={t.label} className="ans-shared-token" data-art-style={t.art?.style} style={style}><SharedTokenGraphic token={t}/></div>;
        })}{ghost&&<div aria-hidden="true" className="ans-shared-token ans-shared-token-ghost" style={{left:ghost.x*100+"%",top:ghost.y*100+"%",width:(media.tokens.find(t=>t.id===ghost.id)?.diameter??.05)*100+"%"}}/>}</div>}
      </div>:<div className="ans-map-empty"><Map size={40} aria-hidden="true"/><p role="status">{status}</p></div>}
    </div>
    {media&&<footer className="ans-map-footer"><span role="status">{controls.notice||status}</span>{controls.canCancel&&<button type="button" className="ans-map-button" aria-label="Függő mozgatás visszavonása" onClick={()=>void controls.cancel()}><X size={15}/></button>}</footer>}
  </section>;
}
