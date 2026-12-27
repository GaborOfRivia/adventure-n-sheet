import { useEffect,useMemo,useRef,useState } from "react";
import { getLiveTokenArtClient,tokenArtMime,type ArtReference } from "@/lib/liveTokenArtClient";
import type { LiveToken,LiveTokenArt } from "@/lib/liveTokenProjection";
import type { MapToken,TokenMedia } from "./battlemapTokens";

type CachedArt={media:TokenMedia;ref:ArtReference;mapPath:string};
function selectedMedia(t:MapToken){return t.top??t.standee;}
/** Upload only selected visible assets. Position changes never invalidate a file. */
export function useTokenArtPublisher(campaign:string,path:string|null,candidates:readonly MapToken[]){
  const api=useMemo(()=>getLiveTokenArtClient(),[]);
  const latest=useRef(candidates);latest.current=candidates;
  const [entries,setEntries]=useState<Map<string,CachedArt>>(new Map()),[notice,setNotice]=useState("");
  useEffect(()=>{
    let alive=true,running=false;
    const cache=new Map<string,CachedArt>(),failures=new Map<string,{blob:Blob;attempts:number;after:number}>();
    setEntries(new Map());setNotice("");
    if(!path)return;
    async function flush(){
      if(!alive||running)return;
      running=true;
      try{
        const wanted=new Map(latest.current.flatMap(t=>{const m=selectedMedia(t);return m?[[t.id,m] as const]:[];}));
        let changed=false;
        for(const [id,entry] of cache){
          if(wanted.get(id)?.blob!==entry.media.blob){cache.delete(id);changed=true;void api.cleanup(entry.ref.path);}
        }
        for(const [id,f] of failures)if(wanted.get(id)?.blob!==f.blob)failures.delete(id);
        if(changed)setEntries(new Map(cache));
        for(const [id,media] of wanted){
          if(cache.has(id))continue;
          const previous=failures.get(id);
          if(previous&&(previous.attempts>=2||previous.after>Date.now()))continue;
          if(!tokenArtMime(media)){failures.set(id,{blob:media.blob,attempts:2,after:0});setNotice("Egy vagy több tokengrafika nem támogatott (max. 20 MB).");continue;}
          const result=await api.upload(campaign,path!,media);
          if(!alive||selectedMedia(latest.current.find(t=>t.id===id)??({} as MapToken))?.blob!==media.blob){if(result.ok)void api.cleanup(result.data.path);break;}
          if(result.ok){cache.set(id,{media,ref:result.data,mapPath:path!});failures.delete(id);setEntries(new Map(cache));if(!failures.size)setNotice("");}
          else{failures.set(id,{blob:media.blob,attempts:(previous?.attempts??0)+1,after:Date.now()+5000});setNotice(result.message);}
          // At most one network upload per interval; geometry is synchronized independently.
          break;
        }
      }finally{running=false;}
    }
    const timer=window.setInterval(()=>void flush(),400);void flush();
    return ()=>{alive=false;window.clearInterval(timer);for(const entry of cache.values())void api.cleanup(entry.ref.path);};
  },[api,campaign,path]);
  const artFor=(token:MapToken):LiveTokenArt|undefined=>{
    const current=entries.get(token.id),media=selectedMedia(token);
    if(!path||current?.mapPath!==path||current.media.blob!==media?.blob)return;
    return {...current.ref,style:token.style,rotation:Number.isFinite(token.rotation)?token.rotation%360:0};
  };
  return {artFor,notice,cleanup:api.cleanup};
}

export function SharedTokenGraphic({token}:{token:LiveToken}){
  const api=useMemo(()=>getLiveTokenArtClient(),[]);
  const path=token.art?.path,kind=token.art?.kind;
  const [loaded,setLoaded]=useState<{path:string;url:string}|null>(null),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
  useEffect(()=>{
    let alive=true,url:string|null=null,timer:number|undefined,attempt=0;
    setLoaded(null);setReady(false);setFailed(false);
    if(!path||!kind)return;
    async function fetchArt(){
      const result=await api.download({path:path!,kind:kind!});
      if(!alive)return;
      if(result.ok){url=URL.createObjectURL(result.data);setLoaded({path:path!,url});}
      else if(++attempt<2)timer=window.setTimeout(()=>void fetchArt(),2000);
      else setFailed(true);
    }
    void fetchArt();
    return ()=>{alive=false;if(timer!==undefined)window.clearTimeout(timer);if(url)URL.revokeObjectURL(url);};
  },[api,path,kind]);
  const current=loaded?.path===path?loaded:null;
  const show=!!current&&!failed;
  return <span className="ans-shared-token-graphic" data-ready={show&&ready} data-style={token.art?.style??"marker"}>
    {(!show||!ready)&&<span className="ans-shared-token-initials">{token.label.slice(0,2).toUpperCase()}</span>}
    {show&&(kind==="image"?<img src={current.url} alt="" draggable={false} style={{transform:"rotate("+(token.art?.rotation??0)+"deg)"}} onLoad={()=>setReady(true)} onError={()=>setFailed(true)}/>:<video src={current.url} muted autoPlay loop playsInline aria-hidden="true" style={{transform:"rotate("+(token.art?.rotation??0)+"deg)"}} onLoadedData={()=>setReady(true)} onError={()=>setFailed(true)}/>)}
  </span>;
}
