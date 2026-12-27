import { useEffect,useMemo,useRef,useState } from "react";
import {getLiveTokenControlClient,type TokenMove,type TokenOwner} from "@/lib/liveTokenControlClient";
import {getCampaignClient,type CampaignMember} from "@/lib/campaignClient";
import type {LiveToken} from "@/lib/liveTokenProjection";

export function TokenAssignmentControls({campaign,path,tokens}:{campaign:string;path:string;tokens:LiveToken[]}){
  const api=useMemo(()=>getLiveTokenControlClient(),[]),campaignApi=useMemo(()=>getCampaignClient(),[]);
  const [roster,setRoster]=useState<CampaignMember[]>([]),[owners,setOwners]=useState<TokenOwner[]>([]);
  const [busy,setBusy]=useState(""),[notice,setNotice]=useState("");
  const tokenIds=JSON.stringify(tokens.map(t=>t.id).sort());
  useEffect(()=>{
    let alive=true;
    void campaignApi.members(campaign).then(r=>{if(alive&&r.ok)setRoster(r.data.filter(m=>m.role==="player"));});
    void api.owners(campaign,path).then(r=>{if(alive&&r.ok)setOwners(r.data);});
    return ()=>{alive=false;};
  },[api,campaignApi,campaign,path,tokenIds]);
  async function assign(id:string,player:string){
    if(busy)return;setBusy(id);setNotice("");
    try{const r=await api.assign(campaign,path,id,player||null);const refreshed=await api.owners(campaign,path);if(refreshed.ok)setOwners(refreshed.data);setNotice(r.ok?"Irányító mentve.":r.message);}
    finally{setBusy("");}
  }
  if(!tokens.length)return null;
  return <fieldset className="ans-live-token-picker"><legend>Token irányítója</legend>
    {tokens.map(t=><label key={t.id} className="ans-token-owner-row"><span>{t.label}</span><select aria-label={t.label+" irányítója"} value={owners.find(o=>o.tokenId===t.id)?.playerId??""} disabled={!!busy} onChange={e=>void assign(t.id,e.target.value)}><option value="">Játékmester</option>{roster.map((p,i)=><option key={p.userId} value={p.userId}>{p.displayName||"Játékos "+(i+1)}</option>)}</select></label>)}
    {notice&&<p role="status">{notice}</p>}
  </fieldset>;
}

export function useDMTokenMoves(campaign:string,path:string|null,enabled:boolean,visible:readonly LiveToken[],apply:((id:string,x:number,y:number)=>void)|undefined){
  const api=useMemo(()=>getLiveTokenControlClient(),[]);
  const latest=useRef({enabled,visible,apply});latest.current={enabled,visible,apply};
  useEffect(()=>{
    if(!path)return;
    let alive=true,running=false,queued=false;
    async function process(){
      if(!alive||!latest.current.enabled||!latest.current.apply)return;
      if(running){queued=true;return;}running=true;
      try{
        const r=await api.moves(campaign,path!);
        if(!alive||!r.ok)return;
        for(const m of r.data){
          if(!alive||!latest.current.enabled)break;
          // Atomically consume the command before applying. Deleted/reassigned
          // owners cascade their queued commands, so a stale read cannot move a token.
          const claimed=await api.consume(campaign,path!,m.id);
          if(!alive||!claimed.ok||!claimed.data)continue;
          if(latest.current.enabled&&latest.current.visible.some(t=>t.id===m.tokenId)&&Date.now()-Date.parse(m.createdAt)<60000)latest.current.apply?.(m.tokenId,m.x,m.y);
        }
      }finally{running=false;if(queued&&alive){queued=false;void process();}}
    }
    const stop=api.subscribe(campaign,()=>void process());
    const timer=window.setInterval(()=>void process(),2000);void process();
    return ()=>{alive=false;stop();window.clearInterval(timer);};
  },[api,campaign,path]);
}

export function usePlayerTokenControls(campaign:string,path:string|null){
  const api=useMemo(()=>getLiveTokenControlClient(),[]);
  const [owners,setOwners]=useState<TokenOwner[]>([]),[moves,setMoves]=useState<TokenMove[]>([]),[busy,setBusy]=useState<Set<string>>(new Set()),[notice,setNotice]=useState("");
  const active=useRef(path);active.current=path;
  const inflight=useRef(new Set<string>());
  const pendingRef=useRef<TokenMove[]>([]);pendingRef.current=moves;
  useEffect(()=>{
    let alive=true,running=false;
    setOwners([]);setMoves([]);setBusy(new Set());setNotice("");inflight.current.clear();
    if(!path)return;
    async function refresh(){
      if(running||!alive)return;running=true;
      try{const [a,m]=await Promise.all([api.owners(campaign,path!),api.moves(campaign,path!)]);
        if(!alive)return;
        setOwners(a.ok?a.data:[]);
        if(m.ok){if(pendingRef.current.length&&!m.data.length)setNotice("Mozgatás feldolgozva.");setMoves(m.data);}
        else setMoves([]);
      }finally{running=false;}
    }
    const timer=window.setInterval(()=>void refresh(),1500);void refresh();
    return ()=>{alive=false;window.clearInterval(timer);};
  },[api,campaign,path]);
  async function request(id:string,x:number,y:number){
    const current=path;if(!current||!owners.some(o=>o.tokenId===id)||inflight.current.has(id)||moves.some(m=>m.tokenId===id))return;
    inflight.current.add(id);setBusy(new Set(inflight.current));setNotice("Mozgatás küldése…");
    try{const r=await api.request(campaign,current,id,x,y);if(active.current!==current)return;
      setNotice(r.ok?"A mozgatás feldolgozásra vár.":r.message);
      if(r.ok){const queue=await api.moves(campaign,current);if(active.current===current&&queue.ok)setMoves(queue.data);}
    }finally{if(active.current===current){inflight.current.delete(id);setBusy(new Set(inflight.current));}}
  }
  async function cancel(){if(!path)return;const current=path;await Promise.all(moves.map(m=>api.consume(campaign,current,m.id)));if(active.current===current){setMoves([]);setNotice("Függő mozgatások visszavonva.");}}
  return {owned:new Set(owners.map(o=>o.tokenId)),pending:new Set([...moves.map(m=>m.tokenId),...busy]),canCancel:moves.length>0,notice,request,cancel};
}
