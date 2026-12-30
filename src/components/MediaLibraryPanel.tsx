import {useEffect,useRef,useState} from "react";
import {FolderOpen,Image,Upload,RefreshCw,Search,ChevronLeft,ChevronRight,FolderInput} from "lucide-react";
import {connectMediaLibrary,MEDIA_CATEGORIES,MEDIA_PAGE_SIZE,mediaAccept,type MediaAsset,type MediaCategory,type MediaLibraryClient} from "@/lib/mediaLibraryClient";
import type {StoredMap} from "./battlemapStorage";

const labels:Record<MediaCategory,string>={map:"Térképek",token:"Tokenek",model:"3D modellek",audio:"Hangok",effect:"Effektek"};
const sizeLabel=(bytes:number)=>bytes===0?"0 KB":bytes<1024*1024?Math.max(1,Math.round(bytes/1024))+" KB":(bytes/1024/1024).toLocaleString("hu-HU",{maximumFractionDigits:1})+" MB";
function message(error:unknown){return error instanceof Error?error.message:"A médiatár nem érhető el. Próbáld újra.";}
type Props={canUse:boolean;activeMap:StoredMap|null;onMap:(file:File,id:string)=>void};
export function MediaLibraryPanel({canUse,activeMap,onMap}:Props){
  const [api,setApi]=useState<MediaLibraryClient|null>(null),[connected,setConnected]=useState(false);
  const [category,setCategory]=useState<MediaCategory>("map"),[query,setQuery]=useState(""),[page,setPage]=useState(0);
  const [folder,setFolder]=useState(""),[assets,setAssets]=useState<MediaAsset[]>([]),[usage,setUsage]=useState<number|null>(null);
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  const [version,setVersion]=useState(0),[connectionVersion,setConnectionVersion]=useState(0);
  const alive=useRef(false),fileInput=useRef<HTMLInputElement>(null),lock=useRef(false);
  const current=useRef({canUse,onMap});current.current={canUse,onMap};
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
  useEffect(()=>{
    let valid=true;setConnected(false);setError("");setLoading(true);
    void connectMediaLibrary().then(next=>{if(valid){setApi(next);setConnected(true);if(!next)setLoading(false);}})
      .catch(()=>{if(valid){setError("A fiók nem érhető el. Próbáld újra.");setLoading(false);setConnected(true);}});
    return()=>{valid=false;};
  },[connectionVersion]);
  useEffect(()=>{
    if(!api)return;
    let valid=true;setLoading(true);setError("");setAssets([]);
    const timeout=window.setTimeout(()=>{void Promise.all([api.list(category,query,page),api.usage()]).then(([rows,bytes])=>{
      if(valid){setAssets(rows);setUsage(bytes);setLoading(false);}
    }).catch(()=>{if(valid){setError("A médiatár nem tölthető be. Próbáld újra.");setLoading(false);}});},query?180:0);
    return()=>{valid=false;window.clearTimeout(timeout);};
  },[api,category,query,page,version]);
  async function run(action:()=>Promise<void>){
    if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");
    try{await action();}catch(e){if(alive.current)setError(message(e));}
    finally{lock.current=false;if(alive.current)setBusy(false);}
  }
  function refresh(){setVersion(v=>v+1);}
  function upload(file?:File,chosen=category){
    if(!file||!api)return;
    void run(async()=>{
      await api.upload(file,chosen,folder);
      if(alive.current){setCategory(chosen);setQuery("");setPage(0);setNotice("Fájl elmentve a médiatárba.");refresh();}
    });
  }
  function useMap(asset:MediaAsset){
    if(!api||!canUse)return;
    void run(async()=>{
      const file=await api.download(asset);
      if(alive.current&&current.current.canUse)current.current.onMap(file,asset.id);
    });
  }
  function move(asset:MediaAsset){
    if(!api)return;
    void run(async()=>{
      await api.move(asset.id,folder);
      if(alive.current){setNotice("Mappa módosítva.");refresh();}
    });
  }
  return <section className="ans-media-library" aria-label="Médiatár">
    <div className="ans-media-heading"><h2><FolderOpen size={18} aria-hidden="true"/> Saját médiatár</h2>
      <button type="button" className="ans-map-button" aria-label="Médiatár frissítése" disabled={busy} onClick={()=>api?refresh():setConnectionVersion(v=>v+1)}><RefreshCw size={17}/></button>
    </div>
    {!connected?<p role="status">Kapcsolódás…</p>:!api?<p>{error||"A felhős médiatár használatához jelentkezz be."}</p>:<>
      {usage!==null&&<p className="ans-media-usage">Mentett fájlok: {sizeLabel(usage)}</p>}
      <label className="ans-media-field">Kategória<select value={category} disabled={busy} onChange={e=>{setCategory(e.target.value as MediaCategory);setPage(0);}}>
        {MEDIA_CATEGORIES.map(c=><option key={c} value={c}>{labels[c]}</option>)}
      </select></label>
      <label className="ans-media-search"><Search size={16} aria-hidden="true"/><input aria-label="Keresés a médiatárban" placeholder="Fájlnév vagy mappa" value={query} disabled={busy} onChange={e=>{setQuery(e.target.value);setPage(0);}} maxLength={100}/></label>
      <label className="ans-media-field">Mappa<input aria-label="Célmappa" value={folder} disabled={busy} placeholder="Pl. Erdei helyszínek" maxLength={100} onChange={e=>setFolder(e.target.value)}/></label>
      <div className="ans-media-actions">
        <button type="button" className="ans-map-button" disabled={busy} onClick={()=>fileInput.current?.click()}><Upload size={16}/> Feltöltés</button>
        {category==="map"&&activeMap&&!activeMap.mediaId&&<button type="button" className="ans-map-button" disabled={busy} onClick={()=>upload(new File([activeMap.blob],activeMap.name,{type:activeMap.blob.type}),"map")}>Aktuális térkép mentése</button>}
        <input ref={fileInput} type="file" aria-label="Médiatár fájl feltöltése" accept={mediaAccept(category)} hidden onChange={e=>{upload(e.target.files?.[0]);e.target.value="";}}/>
      </div>
      {busy&&<p role="status">Fájl kezelése…</p>}
      {notice&&<p role="status">{notice}</p>}
      {loading?<p role="status">Médiatár betöltése…</p>:!assets.length?<p>Nincs találat.</p>:<ul className="ans-media-list">{assets.map(asset=><li key={asset.id}>
        <Image size={18} aria-hidden="true"/>
        <div className="ans-media-detail"><strong title={asset.name}>{asset.name}</strong><small>{asset.folder||"Mappán kívül"} · {sizeLabel(asset.bytes)}</small></div>
        <button type="button" className="ans-map-button" title="Áthelyezés a célmappába" aria-label={asset.name+" áthelyezése a célmappába"} disabled={busy||folder.trim()===asset.folder} onClick={()=>move(asset)}><FolderInput size={16}/></button>
        {asset.category==="map"&&<button type="button" className="ans-map-button" aria-label={asset.name+" használata"} disabled={busy||!canUse} onClick={()=>useMap(asset)}>Használat</button>}
      </li>)}</ul>}
      {(page>0||assets.length===MEDIA_PAGE_SIZE)&&<div className="ans-media-pagination">
        <button type="button" className="ans-map-button" aria-label="Előző oldal" disabled={page===0||loading||busy} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={18}/></button><span>{page+1}. oldal</span>
        <button type="button" className="ans-map-button" aria-label="Következő oldal" disabled={assets.length<MEDIA_PAGE_SIZE||loading||busy} onClick={()=>setPage(p=>p+1)}><ChevronRight size={18}/></button>
      </div>}
      {error&&<p role="alert" className="ans-map-error">{error}</p>}
    </>}
  </section>;
}
