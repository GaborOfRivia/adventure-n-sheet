import {gaze,editPage} from "@/lib/pactLinks";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {skySpells} from "@/lib/celestial";
import {forms,type Familiar} from "@/lib/bonds";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {prayer,prayers,pactCantrips,learnPrayer,reconcilePrayers} from "@/lib/invocations";
import {pactLimits,warlockLevel} from "@/lib/warlock";

type Item={id:string;name:string};
type Spell=Item&{level:number;ritual?:boolean};
type Props={cha:number;invoke:(id:string,spell:string,familiar?:Familiar)=>void;c:Character;change:Dispatch<SetStateAction<Character>>;spells:Spell[];feats:Item[];known:ReadonlySet<string>};
export function PrayerPanel({cha,c,change,spells,feats,known,invoke}:Props){
 const [form,setForm]=useState(forms[0]),[movement,move]=useState<Familiar["movement"]>("fly");
 const [old,swap]=useState(""),[key,choose]=useState("");
 const list=c.prayers??[],limit=pactLimits(c),level=warlockLevel(c);
 const label=(k:string)=>{
   const [,id]=k.split(":");
   return prayer(k)?.name+(id?" · "+((prayer(k)?.target==="feat"?feats:spells).find(x=>x.id===id)?.name??id):"");
 };
 const tricks=[...skySpells(c).filter(id=>id==="light"||id==="sacred-flame"),...(c.pactTricks??[]),...(c.tomeTricks??[])];
 const options=prayers.flatMap(p=>p.target?(p.target==="feat"?feats.map(f=>f.id):tricks).map(id=>p.id+":"+id):[p.id])
   .filter(k=>learnPrayer(c,k,old)!==c);
 function picker(field:"pactTricks"|"tomeTricks"|"tomeRituals",title:string,max:number,pool:Spell[]){
   const ids=c[field]??[];
   return <div><strong>{title} · {ids.length}/{max}</strong>
    {ids.map(id=><div key={id}>{spells.find(s=>s.id===id)?.name??id}</div>)}
    {ids.length<max&&<select aria-label={title} value="" onChange={e=>{
      const id=e.target.value;
      if(id)change(prev=>reconcilePrayers({...prev,[field]:[...(prev[field]??[]),id]}));
    }}><option value="">Válassz…</option>{pool.filter(s=>!known.has(s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>}
   </div>;
 }
 const reset=reconcilePrayers({...c,pageNames:[],tomeTricks:[],tomeRituals:[]});
 return <details className="book-management">
   <summary>Tiltott fohász · {list.length}/{limit.invocations}</summary>
   {picker("pactTricks","Boszorkánymester varázstrükkjei",limit.cantrips,spells.filter(s=>!s.level&&pactCantrips.includes(s.id)))}
   {list.map(k=><details key={k}><summary>{label(k)}</summary><p>{prayer(k)?.rule}</p>
     {(k==="guard"||k==="gaze")&&<LinkControls mode={k} c={c} change={change} cha={cha}/>}
     {k==="chain"&&<>
       <input aria-label="Familiáris alakja" list="chain-forms" maxLength={60} value={form} onChange={e=>setForm(e.target.value)}/>
       <datalist id="chain-forms">{forms.map(name=><option key={name} value={name}/>)}</datalist>
       {list.includes("invest")&&<select aria-label="Familiáris mozgása" value={movement} onChange={e=>move(e.target.value==="fly"?"fly":"swim")}><option value="fly">Repülés · 40 láb</option><option value="swim">Úszás · 40 láb</option></select>}
     </>}
     {prayer(k)?.spell&&spells.some(s=>s.id===prayer(k)?.spell)&&<button type="button" disabled={k==="depths"&&c.depthsSpent||k==="chain"&&!form.trim()} onClick={()=>invoke(k,prayer(k)!.spell!,k==="chain"?{form:form.trim(),movement,reaction:false}:undefined)}>{k==="depths"&&c.depthsSpent?"Hosszú pihenő szükséges":"Varázslás hely nélkül"}</button>}</details>)}
   {list.includes("tome")&&<fieldset><legend>Árnyak könyve</legend>
     {picker("tomeTricks","Varázstrükkök",3,spells.filter(s=>s.level===0))}
     {picker("tomeRituals","Rituálék",2,spells.filter(s=>s.level===1&&s.ritual))}
     <button type="button" disabled={reset.prayers?.length!==list.length} onClick={()=>{if(window.confirm("Véget ért a pihenő? Az új könyv felváltja a régit és törli a beírt neveket."))change(reset)}}>Új könyv pihenő után</button>
   </fieldset>}
   {level>1&&(c.prayerSwap??0)<level&&list.length>0&&<select aria-label="Lecserélendő fohász" value={old} onChange={e=>{swap(e.target.value);choose("")}}>
    <option value="">Szintlépéskori csere…</option>
    {list.map(k=><option key={k} value={k} disabled={list.some(x=>prayer(x)?.requires===k)}>{label(k)}</option>)}
   </select>}
   {(old||list.length<limit.invocations)&&<>
     <select aria-label="Tiltott fohász" value={key} onChange={e=>choose(e.target.value)}>
       <option value="">Válassz fohászt…</option>
       {options.map(k=><option value={k} key={k}>{label(k)}</option>)}
     </select>
     <p>{prayer(key)?.rule}</p>
     <button type="button" disabled={!options.includes(key)} onClick={()=>{
       change(prev=>learnPrayer(prev,key,old));choose("");swap("");
     }}>{old?"Csere":"Megtanulás"}</button>
   </>}
 </details>;
}

function LinkControls({mode,c,change,cha}:Pick<Props,"c"|"change"|"cha">&{mode:"guard"|"gaze"}){
 const [name,setName]=useState("");
 const blocked=hasIncapacitatingCondition(c.conditions)||c.hp.current<=0;
 const input=<input aria-label="Lény neve" placeholder="Lény neve" maxLength={80} value={name} onChange={e=>setName(e.target.value)}/>;
 if(mode==="gaze"){
   const active=c.gazeTurns?c.gazeTarget:undefined;
   return <div>
     {active&&<p role="status">{active} · {c.gazeTurns===2?"A következő köröd végéig":"A köröd végéig"} · Különleges érzékek is elérhetők.</p>}
     {input}
     <button type="button" disabled={blocked||!name.trim()||c.turnActionUsage?.bonusAction} onClick={()=>{
       if(window.confirm("Megérintetted a beleegyező lényt?")){change(prev=>gaze(prev,name));setName("");}
     }}>Kapcsolódás · bónuszakció</button>
     {active&&<button type="button" disabled={blocked||c.turnActionUsage?.bonusAction} onClick={()=>{
       if(window.confirm("Még ugyanazon a síkon vagytok?"))change(prev=>gaze(prev,active));
     }}>Fenntartás · bónuszakció</button>}
   </div>;
 }
 const names=c.pageNames??[];
 return <div>
   <p role="status">{names.length}/{Math.max(1,cha)} név · {c.pageSpent?"Hosszú pihenő szükséges":"Védelem elérhető"}</p>
   {input}
   <button type="button" disabled={editPage(c,name,cha,"add")===c} onClick={()=>{
     if(window.confirm("A lény az engedélyeddel egy akciót fordított a beírásra?")){change(prev=>editPage(prev,name,cha,"add"));setName("");}
   }}>Név felvétele</button>
   {names.map(n=><div key={n}>{n}
     <button type="button" disabled={c.pageSpent} onClick={()=>{
       if(window.confirm(n+" 0 ÉP-re esne, de nem halna meg azonnal? A lapján állíts be 1 ÉP-t."))change(prev=>editPage(prev,n,cha,"protect"));
     }}>Védelem · 1 ÉP</button>
     <button type="button" disabled={blocked||c.turnActionUsage?.action} onClick={()=>{
       if(window.confirm("Megérinted és törlöd ezt a nevet? "+n))change(prev=>editPage(prev,n,cha,"erase"));
     }}>Törlés · mágikus akció</button>
   </div>)}
 </div>;
}
