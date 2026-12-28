import {HeroGallery} from "./HeroGallery";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {X,Plus,Trash2,Shield,ChevronRight,Sparkles,Swords,Feather} from "lucide-react";
import {activeHero,chooseHero,syncHero,type HeroRow} from "@/lib/accountHeroes";
import {getOnlineAuthClient} from "@/lib/onlineAuthClient";
import {defaultCharacter} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet} from "@/lib/engine";
import {readPortrait} from "@/lib/portrait";
import "./HeroHall.css";

export function HeroHall({close,open}:{close:()=>void;open:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [rows,setRows]=useState<HeroRow[]>([]);
  const [focusId,focus]=useState(activeHero()?.id);
  const preview=rows.find(row=>row.id===focusId)??rows[0];
  const [owner,setOwner]=useState("");
  const account=useRef("");
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const [creating,setCreating]=useState(false);
  const [remove,setRemove]=useState<HeroRow|null>(null);
  const [name,setName]=useState("");
  const [reload,retry]=useState(0);
  const alive=useRef(false);
  useEffect(()=>{
    const node=dialog.current!;
    if(node.showModal)node.showModal();else node.open=true;
    alive.current=true;
    return ()=>{alive.current=false;node.close?.();};
  },[]);
  useEffect(()=>{
    let valid=true;
    const db=getOnlineAuthClient();
    const sub=db?.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT"||event==="SIGNED_IN"&&account.current&&session?.user.id!==account.current)close();
    });
    async function fetchRows(){
      setBusy(true);setError("");
      await syncHero();
      if(!db||activeHero()?.dirty)throw Error();
      const user=(await db.auth.getSession()).data.session?.user.id;
      if(!user)throw Error();
      const {data,error}=await db.from("ans_characters").select("id,owner_id,revision,sheet").eq("owner_id",user).order("created_at",{ascending:false});
      if(error||!data)throw Error();
      if(valid){account.current=user;setRows(data);setOwner(user);}
    }
    void fetchRows().catch(()=>{if(valid)setError("Nem sikerült betölteni a karaktereket.");}).finally(()=>{if(valid)setBusy(false);});
    return ()=>{valid=false;sub?.data.subscription.unsubscribe();};
  },[reload]);
  function select(row:HeroRow,fresh=false){
    if(row.owner_id!==owner||!alive.current)return;
    chooseHero(row,fresh);open();
  }
  async function submit(){
    if(busy||!owner)return;
    setBusy(true);setError("");
    try{
      const db=getOnlineAuthClient();
      if(!db||(await db.auth.getSession()).data.session?.user.id!==owner)throw Error();
      if(remove){
        const {data,error}=await db.from("ans_characters").delete().eq("id",remove.id).eq("owner_id",owner).eq("revision",remove.revision).select("id").single();
        if(error||!data)throw Error();
        if(activeHero()?.id===remove.id)chooseHero(null);
        setRows(prev=>prev.filter(r=>r.id!==remove.id));setRemove(null);
      }else if(name.trim()){
        const sheet={...defaultCharacter(),name:name.trim()};
        sheet.hp.current=deriveSheet(sheet,[BUILTIN_CONTENT]).hitPoints.max;
        const {data,error}=await db.from("ans_characters").insert({sheet}).select("id,owner_id,revision,sheet").single();
        if(error||!data)throw Error();
        select(data,true);
      }
    }catch{setError("A művelet nem sikerült. Frissítsd a listát.");}
    finally{setBusy(false);}
  }
  return createPortal(<dialog data-gallery={!!preview&&!busy&&!error&&!creating&&!remove} className="ans-heroes" ref={dialog} aria-labelledby="hero-title" onCancel={e=>{e.preventDefault();if(!busy||!owner)close();}}>
    <header><div><small>✦ &nbsp; KALANDOROK TERME</small><h2 id="hero-title">{remove?"Karakter törlése":creating?"Új karakter":"Karaktereim"}</h2></div>
      <button type="button" aria-label="Bezárás" disabled={busy&&!!owner} onClick={close}><X/></button></header>
    {error?<p role="alert">{error} <button type="button" onClick={()=>{setCreating(false);setRemove(null);retry(n=>n+1);}}>Frissítés</button></p>:
    creating||remove?<form onSubmit={e=>{e.preventDefault();void submit();}}>
      {remove?<p>Végleg törlöd <strong>{remove.sheet.name}</strong> karakterlapját? Ezt nem lehet visszavonni.</p>:
      <label>Karakter neve<input autoFocus required maxLength={70} value={name} onChange={e=>setName(e.target.value)} placeholder="A kalandor neve"/></label>}
      <footer><button type="button" disabled={busy} onClick={()=>{setCreating(false);setRemove(null);}}>Mégse</button>
      <button className={remove?"danger":"gold"} disabled={busy||!remove&&!name.trim()}>{remove?"Végleges törlés":"Létrehozás és szerkesztés"}</button></footer>
    </form>:busy?<p role="status">Karakterek betöltése…</p>:<>
      {!rows.length&&<div className="empty"><Feather size={36}/><p>Még nincs karaktered.</p></div>}
      <div className="hero-layout"><div className="hero-list">
      {rows.map(row=>{
        const c=row.sheet,portrait=readPortrait(c.portraitId);
        const Icon=["wizard","sorcerer","warlock"].includes(c.classId)?Sparkles:["rogue","fighter","barbarian"].includes(c.classId)?Swords:Shield;
        const current=activeHero()?.id===row.id;
        return <article key={row.id} data-current={current}>
          <button type="button" className="pick" aria-pressed={preview?.id===row.id} onClick={()=>focus(row.id)}>
            <span className="crest">{portrait?<img alt="" src={portrait}/>:<Icon/>}</span>
            <span><strong>{c.name||"Névtelen"}</strong><span>{BUILTIN_CONTENT.classes.find(k=>k.id===c.classId)?.name??c.classId} · {c.level}. szint</span>
            {current&&<small>KIVÁLASZTVA</small>}</span><ChevronRight/>
          </button>
          <button type="button" className="trash" aria-label={c.name+" törlése"} onClick={()=>setRemove(row)}><Trash2 size={18}/></button>
        </article>;
      })}
      <button className="gold add" type="button" onClick={()=>setCreating(true)}><Plus size={19}/> Új karakter</button>
      </div>{preview&&<HeroGallery key={preview.id} sheet={preview.sheet} open={()=>select(preview)}/>}</div>
    </>}
  </dialog>,document.body);
}
