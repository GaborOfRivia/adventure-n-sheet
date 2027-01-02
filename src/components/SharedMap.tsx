import {trackLiveBoard} from "@/lib/liveMastery";
import {PortraitStudio} from "./PortraitStudio";
import { useEffect,useMemo,useRef,useState,type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft,CloudUpload,EyeOff,X,RefreshCw,Map,Pause,RotateCcw } from "lucide-react";
import { getLiveMapClient,type LiveMapAsset,type LiveMap } from "@/lib/liveMapClient";
import { canShareToken,MAX_LIVE_TOKENS,projectLiveTokens,type LiveToken } from "@/lib/liveTokenProjection";
import type { MapToken } from "./battlemapTokens";
import type { Dimensions } from "./battlemapMath";
import "./BattlemapWorkspace.css";
import "./SharedMap.css";
import { useRoomTheme, roomAccentStyle } from "@/lib/useRoomTheme";
import { DMRoomScenery } from "./DMRoomAppearance";
import { defaultRoomAppearance } from "./roomAppearanceModel";
import { TokenAssignmentControls,useDMTokenMoves,usePlayerTokenControls } from "./SharedTokenControls";
import { SharedTokenGraphic,useTokenArtPublisher } from "./SharedTokenArt";
import {getFogViewClient} from "@/lib/fogViewClient";
import {getCampaignClient,type CampaignMember} from "@/lib/campaignClient";
import {nextFogUpdate,replaceFollow,sameFogStream,fogFrameDigest,type FogFollow,type FogPlan} from "./fogFollow";
import {createFogMemoryStore,fogMemoryKey} from "./fogMemory";

type Session={path:string;floor:string};
export function LiveMapControls({campaign,asset,floor,size,gridSize,tokens,ready,onRemoteMove,previewObserver,prepareFog}:{campaign:string;asset:LiveMapAsset|null;floor:string|null;size:Dimensions|null;gridSize:number;tokens:readonly MapToken[];ready:boolean;onRemoteMove?:(id:string,x:number,y:number)=>void;previewObserver?:string;prepareFog?:(observer:string)=>FogPlan|null}){
  const api=useMemo(()=>getLiveMapClient(),[]),fog=useMemo(()=>getFogViewClient(),[]),campaignApi=useMemo(()=>getCampaignClient(),[]);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [session,setSession]=useState<Session|null>(null),[chosen,setChosen]=useState<Set<string>>(new Set());
  const lock=useRef(false);
  const memory=useMemo(()=>createFogMemoryStore(),[]);
  const [roster,setRoster]=useState<CampaignMember[]>([]),[player,setPlayer]=useState("");
  const [observer,setObserver]=useState<string|null>(null),[automatic,setAutomatic]=useState(true);
  const [following,setFollowing]=useState<FogFollow[]>([]);
  const selectedObserver=observer??previewObserver??"";
  const latestFog=useRef({floor,prepareFog,following});latestFog.current={floor,prepareFog,following};
  const turn=useRef("");
  // One serial job per interval; don't re-encode unchanged vision or publish from another floor.
  useEffect(()=>{
    let alive=true;
    async function tick(){
      if(!alive||lock.current)return;
      const current=latestFog.current;
      if(!current.prepareFog)return;
      let job:ReturnType<typeof nextFogUpdate>;
      try{job=nextFogUpdate(current.following,current.floor,Date.now(),turn.current,current.prepareFog);}catch{return;}
      if(!job)return;
      const {binding,plan}=job;turn.current=binding.player;
      lock.current=true;setBusy(true);
      try{
        const memoryKey=fogMemoryKey(campaign,binding.player,binding.floor);
        const snapshot=await plan.capture(memory.read(memoryKey));
        const digest=await fogFrameDigest(snapshot.frame);
        if(!alive||latestFog.current.floor!==binding.floor||!latestFog.current.following.some(b=>b.player===binding.player&&b.path===binding.path))return;
        // A change behind the fog that produces an identical PNG must not trigger a cloud event.
        if(digest&&digest===binding.digest){setFollowing(list=>list.map(b=>b.path===binding.path?{...b,revision:plan.revision,retryAt:0,failures:0}:b));return;}
        const result=await fog.publish(campaign,binding.session,binding.player,snapshot.frame,binding.path);
        if(!alive)return;
        if(result.ok){
          const durable=await memory.commit(memoryKey,snapshot.memory);
          if(!alive)return;
          setFollowing(list=>list.map(b=>b.path===binding.path?{...b,path:result.data.path,revision:plan.revision,digest,retryAt:0,failures:0}:b));
          setNotice(durable?"Látótér frissítve.":"Látótér frissítve; az emlékezet csak ebben a munkamenetben menthető.");
        }else if(result.superseded||binding.failures>=2){
          setFollowing(list=>list.filter(b=>b.path!==binding.path));setNotice(result.message+" Követés szünetel.");
        }else{
          setFollowing(list=>list.map(b=>b.path===binding.path?{...b,retryAt:Date.now()+5000,failures:b.failures+1}:b));setNotice(result.message);
        }
      }catch{
        if(alive){setFollowing(list=>list.map(b=>b.path===binding.path?{...b,retryAt:Date.now()+5000}:b));setNotice("A látótérkép frissítése nem sikerült.");}
      }finally{lock.current=false;if(alive)setBusy(false);}
    }
    const timer=window.setInterval(()=>void tick(),1250);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[campaign,fog,memory]);
  useEffect(()=>{setObserver(null);},[floor]);
  useEffect(()=>{
    if(!open)return;
    let alive=true;void campaignApi.members(campaign).then(r=>{if(alive&&r.ok){const players=r.data.filter(m=>m.role==="player");setRoster(players);setPlayer(p=>players.some(m=>m.userId===p)?p:"");}});
    return ()=>{alive=false;};
  },[open,campaign,campaignApi]);
  async function shareFog(resetMemory=false){
    if(lock.current||!prepareFog||!player||!selectedObserver||!floor)return;
    if(!window.confirm(resetMemory?"Törlöd ennek a játékosnak az adott térképen gyűjtött emlékezetét, és újra megosztod az aktuális látóterét?":"A teljes közös térkép elrejtésre kerül. Csak a kiválasztott játékos kapja ezt a nézetet. Korábbi letöltések nem vonhatók vissza. Folytatod?"))return;
    lock.current=true;setBusy(true);setNotice("");
    try{
      const plan=prepareFog(selectedObserver);
      if(!plan){setNotice("A térkép vagy a nézőpont még nem elérhető.");return;}
      const memoryKey=fogMemoryKey(campaign,player,floor);
      const snapshot=await plan.capture(resetMemory?Promise.resolve(undefined):memory.read(memoryKey));
      const digest=await fogFrameDigest(snapshot.frame);
      if(latestFog.current.floor!==floor){setNotice("A térkép megváltozott.");return;}
      const fogSession=await fog.begin(campaign);
      if(!fogSession.ok){setNotice(fogSession.message);return;}
      trackLiveBoard(campaign);setSession(null);setChosen(new Set());setPublished([]);
      setFollowing(list=>list.filter(b=>b.session===fogSession.data&&b.player!==player));
      const saved=await fog.publish(campaign,fogSession.data,player,snapshot.frame);
      if(saved.ok){
        const durable=await memory.commit(memoryKey,snapshot.memory);
        if(automatic)setFollowing(list=>replaceFollow(list,player,{player,observer:selectedObserver,floor,session:fogSession.data,path:saved.data.path,revision:plan.revision,digest,retryAt:0,failures:0}));
        setNotice(!durable?"Megosztva; az emlékezet csak ebben a munkamenetben menthető.":resetMemory?"Emlékezet törölve, aktuális látótér megosztva.":automatic?"Automatikus látótér aktív.":"Védett látótér megosztva.");
      }else setNotice(saved.message);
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
        if(result.ok){trackLiveBoard(campaign,session!.floor,session!.path,snapshot);last=serialized;setPublished(snapshot);setNotice("Tokenek szinkronizálva.");const nextArt=new Set(snapshot.flatMap(t=>t.art?[t.art.path]:[]));for(const old of previousArt)if(!nextArt.has(old))void art.cleanup(old);previousArt=nextArt;}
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
        if(result.ok){trackLiveBoard(campaign);setFollowing([]);setChosen(new Set());setPublished([]);setSession({path:result.data.path,floor});setNotice("A térkép megosztva.");}
        else setNotice(result.message);
      }else{
        const result=await api.hide(campaign);
        if(result.ok){trackLiveBoard(campaign);setFollowing([]);setSession(null);setChosen(new Set());setPublished([]);setNotice("A térkép elrejtve.");}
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
        <label><span>Token</span><select aria-label="Látótér megfigyelő tokenje" value={selectedObserver} disabled={busy} onChange={e=>setObserver(e.target.value)}><option value="">Válassz…</option>{tokens.map(t=><option key={t.id} value={t.id}>{t.name||"Névtelen token"}</option>)}</select></label>
        <label><input type="checkbox" checked={automatic} disabled={busy} onChange={e=>setAutomatic(e.target.checked)}/> Automatikus követés</label>
        <div className="ans-fog-follow-row"><button type="button" className="ans-map-button" disabled={busy||!ready||!size||!floor||!prepareFog||!player||!tokens.some(t=>t.id===selectedObserver)} onClick={()=>void shareFog()}><EyeOff size={17}/> Látótér megosztása</button><button type="button" className="ans-map-button" title="Felfedezési emlékezet törlése és látótér megosztása" aria-label="Felfedezési emlékezet törlése" disabled={busy||!ready||!size||!floor||!prepareFog||!player||!tokens.some(t=>t.id===selectedObserver)} onClick={()=>void shareFog(true)}><RotateCcw size={17}/></button></div>
        {following.map(b=><div key={b.player} className="ans-fog-follow-row"><span>{roster.find(p=>p.userId===b.player)?.displayName||"Játékos"} · {b.floor===floor?(tokens.find(t=>t.id===b.observer)?.name||"Várakozás tokenre"):"Másik térkép"}</span><button type="button" className="ans-map-button" title="Követés szüneteltetése (az utolsó kép marad)" aria-label="Követés szüneteltetése" disabled={busy} onClick={()=>setFollowing(list=>replaceFollow(list,b.player))}><Pause size={15}/></button></div>)}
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
  const room=useRoomTheme(campaign.id,"player");
  const [personal,setPersonal]=useState<{path:string;id:string;url:string}|null>(null);
  useEffect(()=>()=>{if(personal)URL.revokeObjectURL(personal.url);},[personal]);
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
    let alive=true,running=false,queued=false,checkMembership=false,path:string|null=null,url:string|null=null,currentProtected=false;
    function clear(){if(url)URL.revokeObjectURL(url);url=null;path=null;currentProtected=false;setMedia(null);setNatural(null);}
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
          // Keep the previous authorized frame while a newer one downloads, but never across sessions.
          if(!(protectedView&&currentProtected&&sameFogStream(path,shared.path)))clear();
          setStatus("Térkép betöltése…");
          const downloaded=await (protectedView?fog.download(shared.path):api.download(shared));
          if(!alive)return;
          if(!downloaded.ok){clear();setStatus(downloaded.message);continue;}
          // Movement events need not restart a large map download. Recheck its path before rendering.
          if(queued){if(protectedView){const latest=await fog.read(campaign.id);if(!alive)return;if(!latest.ok||latest.data?.path!==shared.path){queued=true;continue;}}else{const latest=await api.readSnapshot(campaign.id);if(!alive)return;if(!latest.ok||latest.data?.path!==shared.path){queued=true;continue;}shared=latest.data;}}
          const oldUrl=url;url=URL.createObjectURL(downloaded.data);path=shared.path;currentProtected=protectedView;if(oldUrl)URL.revokeObjectURL(oldUrl);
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
  return <section className="ans-battlemap ans-shared-map" data-room-theme={room.theme.id} style={roomAccentStyle(room.theme.accent)} aria-label="Közös játékasztal">
    <header className="ans-map-top">
      <button className="ans-map-button" type="button" aria-label="Vissza" onClick={onBack}><ArrowLeft size={20}/></button>
      <h1>{campaign.name}</h1>
      <PortraitStudio owned={media?.tokens.filter(t=>controls.owned.has(t.id))}
        apply={(id,art)=>{if(media&&controls.owned.has(id))setPersonal({id,path:media.path,url:URL.createObjectURL(art.blob)});}}/>
      {personal&&<button type="button" className="ans-map-button" onClick={()=>setPersonal(null)}>Eredeti</button>}
      <button className="ans-map-button" type="button" aria-label="Közös térkép frissítése" onClick={()=>refreshRef.current()}><RefreshCw size={18}/></button>
    </header>
    <div ref={stage} className="ans-shared-map-stage">
      <DMRoomScenery appearance={defaultRoomAppearance} theme={room.theme}/>
      {media?<div ref={plane} className="ans-shared-map-plane" style={scale&&natural?{width:natural.width*scale,height:natural.height*scale}:{width:"100%",height:"100%"}}>
        {media.kind==="image"?<img src={media.url} alt={media.name} onLoad={e=>setNatural({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}/>:<video src={media.url} autoPlay loop muted playsInline aria-label={media.name} onLoadedMetadata={e=>setNatural({width:e.currentTarget.videoWidth,height:e.currentTarget.videoHeight})}/>}
        {scale>0&&<div className="ans-shared-token-layer" aria-label="Megosztott tokenek">{media.tokens.map(t=>{
          const owned=controls.owned.has(t.id),pending=controls.pending.has(t.id),style={left:(t.x*100)+"%",top:(t.y*100)+"%",width:(t.diameter*100)+"%"};
          return owned?<button type="button" key={t.id} aria-label={t.label+" mozgatása"} title={t.label} className="ans-shared-token ans-shared-token-owned" data-art-style={t.art?.style} aria-disabled={pending} style={style} onPointerDown={e=>down(e,t)} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)} onKeyDown={e=>{const step=t.diameter,vertical=natural?step*natural.width/natural.height:step;const delta:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-vertical],ArrowDown:[0,vertical]};if(delta[e.key]){e.preventDefault();if(!pending)void controls.request(t.id,clamp(t.x+delta[e.key][0]),clamp(t.y+delta[e.key][1]));}}}>{personal&&personal.id===t.id&&personal.path===media.path?
            <img draggable={false} src={personal.url} alt="" style={{width:"100%",height:"100%",pointerEvents:"none",objectFit:"contain",transform:"rotate("+(t.art?.rotation??0)+"deg)"}}/>:
            <SharedTokenGraphic token={t}/>}</button>:<div key={t.id} role="img" aria-label={t.label} title={t.label} className="ans-shared-token" data-art-style={t.art?.style} style={style}><SharedTokenGraphic token={t}/></div>;
        })}
        {media.tokens.map(t=>{
          const mark=t.label.split(" ⟡ ")[1];
          return mark?<span key={"effect-"+t.id} style={{position:"absolute",left:t.x*100+"%",top:t.y*100+"%",transform:"translate(-50%, 10px)",pointerEvents:"none",background:"#211823ed",color:"#ffdc91",padding:"2px 5px",borderRadius:5,fontSize:11,whiteSpace:"nowrap",zIndex:2}}>{mark}</span>:null;
        })}{ghost&&<div aria-hidden="true" className="ans-shared-token ans-shared-token-ghost" style={{left:ghost.x*100+"%",top:ghost.y*100+"%",width:(media.tokens.find(t=>t.id===ghost.id)?.diameter??.05)*100+"%"}}/>}</div>}
      </div>:<div className="ans-map-empty"><Map size={40} aria-hidden="true"/><p role="status">{status}</p></div>}
    </div>
    {room.notice&&<span className="ans-map-theme-notice" role="status">{room.notice}</span>}
    {media&&<footer className="ans-map-footer"><span role="status">{controls.notice||status}</span>{controls.canCancel&&<button type="button" className="ans-map-button" aria-label="Függő mozgatás visszavonása" onClick={()=>void controls.cancel()}><X size={15}/></button>}</footer>}
  </section>;
}
