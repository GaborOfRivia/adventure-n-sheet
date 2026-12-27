import { useEffect,useMemo,useRef,useState } from "react";
import { ArrowLeft,CloudUpload,EyeOff,X,RefreshCw,Map } from "lucide-react";
import { getLiveMapClient,type LiveMapAsset } from "@/lib/liveMapClient";
import "./BattlemapWorkspace.css";
import "./SharedMap.css";

export function LiveMapControls({campaign,asset}:{campaign:string;asset:LiveMapAsset|null}){
  const api=useMemo(()=>getLiveMapClient(),[]);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const lock=useRef(false);
  async function action(publish:boolean){
    if(lock.current||publish&&!asset)return;
    lock.current=true;setBusy(true);setNotice("");
    try{
      const result=publish&&asset?await api.publish(campaign,asset):await api.hide(campaign);
      setNotice(result.ok?(publish?"A térkép megosztva.":"A térkép elrejtve."):result.message);
    }finally{lock.current=false;setBusy(false);}
  }
  return <div className="ans-live-map-control">
    <button type="button" className="ans-map-button" aria-label="Közös térkép" title="Közös térkép" aria-expanded={open} onClick={()=>setOpen(!open)}><CloudUpload size={19} aria-hidden="true"/></button>
    {open&&<aside className="ans-live-map-popover" aria-label="Térkép megosztása">
      <div className="ans-live-map-head"><strong>Megosztás</strong><button className="ans-map-button" type="button" aria-label="Megosztás bezárása" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <p>A teljes térképfájl látható lesz a kampány tagjainak. A tokenek és a DM-jegyzetek nem kerülnek ki.</p>
      <button type="button" className="ans-map-button" disabled={!asset||busy} onClick={()=>void action(true)}><CloudUpload size={17}/> Aktív térkép megosztása</button>
      <button type="button" className="ans-map-button" disabled={busy} onClick={()=>void action(false)}><EyeOff size={17}/> Megosztás leállítása</button>
      {busy&&<p role="status">Folyamatban…</p>}{notice&&<p role="status">{notice}</p>}
    </aside>}
  </div>;
}

export function SharedMap({campaign,onBack}:{campaign:{id:string;name:string};onBack:()=>void}){
  const api=useMemo(()=>getLiveMapClient(),[]);
  const [media,setMedia]=useState<{url:string;kind:"image"|"video";name:string}|null>(null);
  const [status,setStatus]=useState("Kapcsolódás…");
  const refreshRef=useRef<()=>void>(()=>{});
  useEffect(()=>{
    let alive=true,running=false,queued=false,path:string|null=null,url:string|null=null;
    function clear(){if(url)URL.revokeObjectURL(url);url=null;path=null;setMedia(null);}
    async function refresh(){
      if(!alive)return;
      if(running){queued=true;return;}
      running=true;
      try{
        do{
          queued=false;
          const result=await api.read(campaign.id);
          if(!alive)return;
          if(!result.ok){clear();setStatus(result.message);continue;}
          if(!result.data){clear();setStatus("A játékmester még nem osztott meg térképet.");continue;}
          const shared=result.data;
          if(path===shared.path)continue;
          clear();setStatus("Térkép betöltése…");
          const downloaded=await api.download(shared);
          if(!alive)return;
          if(!downloaded.ok){setStatus(downloaded.message);continue;}
          // If a newer event arrived during downloading, re-read before rendering.
          if(queued)continue;
          url=URL.createObjectURL(downloaded.data);path=shared.path;
          setMedia({url,kind:shared.kind,name:shared.name});setStatus("Közös térkép");
        }while(queued&&alive);
      }finally{running=false;if(queued&&alive)void refresh();}
    }
    refreshRef.current=()=>void refresh();
    const unsubscribe=api.subscribe(campaign.id,refreshRef.current);
    const timer=window.setInterval(()=>{if(!running)void refresh();},15000);
    void refresh();
    return ()=>{alive=false;unsubscribe();window.clearInterval(timer);if(url)URL.revokeObjectURL(url);refreshRef.current=()=>{};};
  },[api,campaign.id]);
  return <section className="ans-battlemap ans-shared-map" aria-label="Közös játékasztal">
    <header className="ans-map-top">
      <button className="ans-map-button" type="button" aria-label="Vissza" onClick={onBack}><ArrowLeft size={20}/></button>
      <h1>{campaign.name}</h1>
      <button className="ans-map-button" type="button" aria-label="Közös térkép frissítése" onClick={()=>refreshRef.current()}><RefreshCw size={18}/></button>
    </header>
    <div className="ans-shared-map-stage">
      {media?media.kind==="image"?<img src={media.url} alt={media.name}/>:<video src={media.url} autoPlay loop muted playsInline aria-label={media.name}/>:<div className="ans-map-empty"><Map size={40} aria-hidden="true"/><p role="status">{status}</p></div>}
    </div>
    {media&&<footer className="ans-map-footer"><span role="status">{status}</span></footer>}
  </section>;
}
