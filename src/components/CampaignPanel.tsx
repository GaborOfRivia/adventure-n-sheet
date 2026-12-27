import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Copy, Plus, RefreshCw, Ticket, Users } from "lucide-react";
import { getCampaignClient,normalizeCampaignName,normalizeInviteCode,type Campaign,type CampaignInvite,type CampaignMember } from "@/lib/campaignClient";
import "./CampaignPanel.css";

export function CampaignPanel({onBack,onOpenTable}:{onBack:()=>void;onOpenTable?:(campaign:Campaign)=>void}){
  const api=useMemo(()=>getCampaignClient(),[]);
  const [campaigns,setCampaigns]=useState<Campaign[]>([]),[selectedId,setSelectedId]=useState<string|null>(null);
  const [name,setName]=useState(""),[code,setCode]=useState(""),[hours,setHours]=useState(24);
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
  const [roster,setRoster]=useState<CampaignMember[]>([]),[rosterBusy,setRosterBusy]=useState(false),[rosterError,setRosterError]=useState("");
  const [invites,setInvites]=useState<Record<string,CampaignInvite>>({});
  const [confirm,setConfirm]=useState<{kind:"leave"|"remove";userId?:string;label:string}|null>(null);
  const mounted=useRef(false),lock=useRef(false),listGeneration=useRef(0),rosterGeneration=useRef(0);
  const selected=campaigns.find(c=>c.id===selectedId),invite=selected?invites[selected.id]:undefined;
  async function refresh(next?:string){
    const seq=++listGeneration.current;setLoading(true);
    const result=await api.list();
    if(!mounted.current||seq!==listGeneration.current)return;
    setLoading(false);
    if(!result.ok){setCampaigns([]);setSelectedId(null);setError(result.message);return;}
    setCampaigns(result.data);
    setSelectedId(current=>result.data.some(c=>c.id===(next??current))?(next??current):null);
  }
  async function refreshRoster(campaign:string){
    const seq=++rosterGeneration.current;setRosterBusy(true);setRosterError("");setRoster([]);
    const result=await api.members(campaign);
    if(!mounted.current||seq!==rosterGeneration.current)return;
    setRosterBusy(false);if(result.ok)setRoster(result.data);else setRosterError(result.message);
  }
  useEffect(()=>{mounted.current=true;void refresh();return()=>{mounted.current=false;listGeneration.current++;rosterGeneration.current++;};},[api]);
  useEffect(()=>{
    rosterGeneration.current++;setRoster([]);setRosterBusy(false);setRosterError("");setConfirm(null);
    if(selected?.role==="dm")void refreshRoster(selected.id);
    return()=>{rosterGeneration.current++;};
  },[selected?.id,selected?.role,api]);
  async function action(run:()=>Promise<void>){
    if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");
    try{await run();}catch{if(mounted.current)setError("A művelet nem sikerült. Próbáld újra.");}
    finally{lock.current=false;if(mounted.current)setBusy(false);}
  }
  function select(id:string|null){setSelectedId(id);setConfirm(null);setError("");setNotice("");}
  async function create(){await action(async()=>{const r=await api.create(name);if(!mounted.current)return;if(!r.ok){setError(r.message);return;}setName("");setNotice("A kampány létrejött.");await refresh(r.data);});}
  async function join(){await action(async()=>{const r=await api.join(code);if(!mounted.current)return;if(!r.ok){setError(r.message);return;}setCode("");setNotice("Csatlakoztál a kampányhoz.");await refresh(r.data);});}
  async function issue(){if(!selected||selected.role!=="dm"||invite)return;const id=selected.id;await action(async()=>{const r=await api.invite(id,hours);if(!mounted.current)return;if(!r.ok){setError(r.message);return;}setInvites(v=>({...v,[id]:r.data}));setNotice("A meghívó elkészült.");});}
  async function revoke(){if(!selected||!invite)return;const id=selected.id;await action(async()=>{const r=await api.revoke(invite.id);if(!mounted.current)return;if(!r.ok){setError(r.message);return;}setInvites(v=>{const n={...v};delete n[id];return n;});setNotice(r.data?"A meghívót visszavontad.":"A meghívó már nem vonható vissza.");});}
  async function copy(){if(!invite)return;try{await navigator.clipboard.writeText(invite.token);if(mounted.current)setNotice("A meghívókód a vágólapra került.");}catch{if(mounted.current)setError("A másolás nem sikerült. Jelöld ki és másold ki kézzel a kódot.");}}
  async function confirmAction(){
    if(!selected||!confirm)return;const c=selected,q=confirm;
    await action(async()=>{
      const r=q.kind==="leave"?await api.leave(c.id):await api.remove(c.id,q.userId!);
      if(!mounted.current)return;if(!r.ok){setError(r.message);return;}
      setConfirm(null);setNotice(r.data?(q.kind==="leave"?"Kiléptél a kampányból.":"A játékost eltávolítottad."):"A tagság már nem volt aktív.");
      if(q.kind==="leave"){setSelectedId(null);await refresh();}else await refreshRoster(c.id);
    });
  }
  return <section className="ans-campaign-panel" aria-label="Kampánykezelés" aria-busy={loading||busy}>
    <div className="ans-campaign-toolbar">
      <button type="button" onClick={()=>selected?select(null):onBack()} disabled={busy}><ArrowLeft size={16}/> {selected?"Kampányok":"Eszközök"}</button>
      <button type="button" onClick={()=>{setError("");setNotice("");void refresh();if(selected?.role==="dm")void refreshRoster(selected.id);}} disabled={loading||busy} aria-label="Kampánylista frissítése"><RefreshCw size={17}/></button>
    </div>
    {error&&<p role="alert" className="ans-campaign-error">{error}</p>}
    {notice&&<p role="status" className="ans-campaign-notice">{notice}</p>}
    {loading&&<p role="status">Kampányok betöltése…</p>}
    {!selected&&!loading&&<>
      {campaigns.length>0?<ul className="ans-campaign-list">{campaigns.map(c=><li key={c.id}><button type="button" disabled={busy} onClick={()=>select(c.id)}><strong>{c.name}</strong><span>{c.role==="dm"?"Játékmester":"Játékos"}</span></button></li>)}</ul>:!error&&<p>Még nincs kampányod.</p>}
      <form onSubmit={e=>{e.preventDefault();void create();}}>
        <label htmlFor="ans-campaign-name">Új kampány</label>
        <input id="ans-campaign-name" value={name} onChange={e=>setName(e.target.value)} maxLength={120} placeholder="Kampány neve" disabled={busy}/>
        <button type="submit" className="ans-campaign-primary" disabled={busy||!normalizeCampaignName(name)}><Plus size={17}/> Létrehozás</button>
      </form>
      <form onSubmit={e=>{e.preventDefault();void join();}}>
        <label htmlFor="ans-campaign-code">Csatlakozás meghívóval</label>
        <input id="ans-campaign-code" value={code} onChange={e=>setCode(e.target.value)} maxLength={80} autoComplete="off" spellCheck={false} placeholder="Meghívókód" disabled={busy}/>
        <button type="submit" disabled={busy||!normalizeInviteCode(code)}><Ticket size={17}/> Csatlakozás</button>
      </form>
    </>}
    {selected&&<>
      <div className="ans-campaign-title"><h3>{selected.name}</h3><span>{selected.role==="dm"?"Játékmester":"Játékos"}</span></div>
      {onOpenTable&&<button type="button" className="ans-campaign-primary" disabled={busy||loading} onClick={()=>onOpenTable(selected)}>{selected.role==="dm"?"Játékasztal megnyitása":"Közös játékasztal"}</button>}
      {selected.role==="dm"?<>
        <div className="ans-campaign-card">
          <h4><Ticket size={17}/> Játékos meghívása</h4>
          {invite?<><label htmlFor="ans-issued-invite">Egyszer használható meghívókód</label><textarea id="ans-issued-invite" readOnly value={invite.token} rows={2} onFocus={e=>e.target.select()}/><p>A kód csak itt látható; másold ki, mielőtt bezárod a panelt.</p><div className="ans-campaign-toolbar"><button type="button" onClick={()=>void copy()} disabled={busy}><Copy size={16}/> Másolás</button><button type="button" onClick={()=>void revoke()} disabled={busy}>Visszavonás</button></div></>:<><label htmlFor="ans-invite-hours">Lejárat</label><select id="ans-invite-hours" value={hours} onChange={e=>setHours(Number(e.target.value))} disabled={busy}><option value={1}>1 óra</option><option value={24}>24 óra</option><option value={72}>3 nap</option><option value={168}>7 nap</option></select><button type="button" className="ans-campaign-primary" onClick={()=>void issue()} disabled={busy}>Meghívó létrehozása</button></>}
        </div>
        <div className="ans-campaign-card"><h4><Users size={17}/> Tagok</h4>
          {rosterBusy&&<p role="status">Tagok betöltése…</p>}
          {rosterError&&<p role="alert">{rosterError}</p>}
          {!rosterBusy&&!rosterError&&<ul className="ans-campaign-members">{roster.map((m,i)=><li key={m.userId}><span><strong>{m.displayName|| (m.role==="dm"?"Játékmester":`Névtelen játékos ${i+1}`)}</strong><small>{m.role==="dm"?"Játékmester":"Játékos"}</small></span>{m.role==="player"&&<button type="button" disabled={busy} onClick={()=>setConfirm({kind:"remove",userId:m.userId,label:m.displayName||"a játékos"})}>Eltávolítás</button>}</li>)}</ul>}
        </div>
      </>:<button type="button" disabled={busy} onClick={()=>setConfirm({kind:"leave",label:selected.name})}>Kilépés a kampányból</button>}
      {confirm&&<div className="ans-campaign-confirm" role="group" aria-label="Művelet megerősítése"><p>{confirm.kind==="leave"?`Biztosan kilépsz ebből a kampányból: ${confirm.label}?`:`Biztosan eltávolítod a kampányból: ${confirm.label}?`}</p><div className="ans-campaign-toolbar"><button type="button" disabled={busy} onClick={()=>setConfirm(null)}>Mégse</button><button type="button" disabled={busy} onClick={()=>void confirmAction()}>Megerősítés</button></div></div>}
    </>}
  </section>;
}
