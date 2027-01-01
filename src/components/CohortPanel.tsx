import {tower} from "@/lib/towerBanner";
import {daggerTier,evade,flank} from "@/lib/daggermark";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {RollMode} from "@/lib/roller";
import {cohortStats,cohortMoves,cohorts,useMove,adjustCohort,type Companion,type Move} from "@/lib/cohort";

export type CohortRoll=(formula:string,label:string,kind:"attack"|"damage"|"heal",mode:RollMode,critical:boolean)=>Promise<{total:number;natural?:number}|null>;
type Props={c:Character;ally:Companion;n:number;cha:number;pb:number;change:Dispatch<SetStateAction<Character>>;busy:boolean;roll:CohortRoll};
export function CohortPanel({c,ally,n,cha,pb,change,busy,roll}:Props){
 const [defense,setDefense]=useState(""),[mark,setMark]=useState("");
 const [amount,setAmount]=useState(""),[mode,setMode]=useState<RollMode|"auto">("auto");
 const [last,report]=useState(""),[pending,lock]=useState(false);
 const k=ally.kind,row=cohorts[k],max=row[2]*(n+1),hp=max-ally.damage;
 const stats=cohortStats(n,k,cha,pb),moves=cohortMoves(n,k,cha,pb);
 const innate=k===0&&hp<=max/2||k===8&&n>=17;
 const targeted=daggerTier(c)>=6&&!!mark&&c.flanking?.some(m=>m.name===mark);
 const surrounded=!!mark&&c.pirateFlanks?.some(m=>m.name===mark);
 const actual=mode==="auto"?innate||targeted?"advantage":"normal":mode;
 const blocked=busy||pending||hp<=0;
 function adjust(sign:number){
  const value=Number(amount);
  if(!Number.isSafeInteger(value)||value<=0)return;
  const delta=sign>0&&(daggerTier(c)>=10||tower(c)>=10)?evade(value,defense,!hp):sign*value;
  change(prev=>prev.cohort?.kind===k?{...prev,cohort:adjustCohort(prev.cohort,n,delta)}:prev);
  setDefense("");
  setAmount("");
 }
 async function run(m:Move,attack=false,crit=false){
  if(blocked)return;
  const formula=attack?m.attack:m.dice;
  if(!formula||m.limit&&useMove(c,k,m.name)===c)return;
  lock(true);
  try{
   const kind=attack?"attack":m.heal?"heal":"damage";
   const label=(ally.name||row[0])+" · "+m.name+" · "+(attack?"támadás":m.heal?"gyógyítás":crit?"kritikus sebzés":"sebzés");
   const flanked=attack&&surrounded&&m.note.startsWith("5 ")&&window.confirm(mark+" ellen közelharcban támadsz, és a Kapitány 5 lábon belül áll?");
   const resolved=flanked?(actual==="disadvantage"?"normal":"advantage"):actual;
   const result=await roll(formula,label,kind,attack?resolved:"normal",crit);
   if(!result)return;
   if(flanked){
    change(p=>({...p,pirateFlanks:p.pirateFlanks?.filter(x=>x.name!==mark)}));
    setMark("");
   }
   if(attack&&targeted){change(prev=>flank(prev,mark,true));setMark("")}
   if(m.limit)change(prev=>useMove(prev,k,m.name));
   report(label+" · "+(attack?result.total:Math.max(0,result.total))+(attack&&result.natural===20?" · Kritikus találat!":""));
  }finally{lock(false)}
 }
 return <>
  <p>AC {row[1]+(k===0?cha:0)} · Mentő NF {stats.dc} · {n}d8 ÉP-kocka · 30 láb{k===3?" · mászás 30 láb":""}{c.subclasses?.captain==="jolly-roger"&&n>=3?" · úszás 30 láb":""}</p>
  {[2,4,6].includes(k)&&<small>Varázstámadás {stats.spell>=0?"+":""}{stats.spell}</small>}
  <small>Közvetlenül előtted vagy utánad cselekszik. Az alapadatlap jártasságot használó mentőihez és próbáihoz adj +{pb-2} módosítót.</small>
  {(daggerTier(c)>=10||tower(c)>=10)&&hp>0&&<label>{tower(c)>=10?"Szívósság":"Elkerülés"} · teljes sebzés
   <select value={defense} onChange={e=>setDefense(e.target.value)}>
    <option value="">Normál vagy cselekvőképtelen</option>
    <option value="success">Felező {tower(c)>=10?"Állóképesség":"Ügyesség"}-mentő · siker (0)</option>
    <option value="fail">Felező {tower(c)>=10?"Állóképesség":"Ügyesség"}-mentő · kudarc (fél)</option>
   </select>
  </label>}
  <div className="flex flex-wrap items-center gap-2">
   <strong>{hp}/{max} ÉP · {ally.temp??0} ideiglenes</strong>
   <input type="number" min={1} className="w-20 rounded border bg-background p-2" aria-label="Hadsegéd ÉP-változása" placeholder="ÉP" value={amount} onChange={e=>setAmount(e.target.value)}/>
   <button type="button" onClick={()=>adjust(1)}>− Sebzés</button>
   <button type="button" onClick={()=>adjust(-1)}>+ Gyógyítás</button>
  </div>
  {daggerTier(c)>=6&&!!c.flanking?.length&&<label>Oldalba támadás
   <select value={targeted?mark:""} onChange={e=>{setMark(e.target.value);setMode("auto")}}>
    <option value="">Más célpont</option>
    {c.flanking.map(m=><option key={m.name} value={m.name}>{m.name} · előny</option>)}
   </select>
  </label>}
  {n>=3&&c.subclasses?.captain==="eagle-banner"&&<small>Közeli lövés · távolsági fegyvernél az 5 lábon belüli ellenség nem okoz hátrányt.</small>}
  {!!c.pirateFlanks?.length&&<label>Közrefogás <select value={surrounded?mark:""} onChange={e=>setMark(e.target.value)}>
   <option value="">Más célpont</option>{c.pirateFlanks.map(m=><option key={m.name}>{m.name}</option>)}
  </select></label>}
  <label>Támadódobás <select value={mode} onChange={e=>setMode(e.target.value as RollMode|"auto")}>
   <option value="auto">Automatikus · {innate||targeted?"előny":"normál"}</option>
   <option value="normal">Normál</option><option value="advantage">Előny</option><option value="disadvantage">Hátrány</option>
  </select></label>
  {last&&<p role="status">{last}</p>}
  {moves.map(m=>{
   const left=m.limit-(ally.used?.[m.name]??0),disabled=blocked||!!m.limit&&left<=0;
   return <details key={m.name} className="border-t border-amber-700/30 py-1">
    <summary className="cursor-pointer">{m.name}{m.limit>0&&" · "+left+"/"+m.limit+" naponta"}{m.attack&&" · "+m.attack}</summary>
    <p>{m.note}</p>
    <div className="flex flex-wrap gap-2">
     {m.attack&&<button type="button" disabled={disabled} onClick={()=>void run(m,true)}>Támadás</button>}
     {m.dice&&<button type="button" disabled={disabled} onClick={()=>void run(m)}>{m.heal?"Gyógyítás":"Sebzés"} · {m.dice}</button>}
     {m.crit&&<button type="button" disabled={disabled} onClick={()=>void run(m,false,true)}>Kritikus</button>}
     {!m.dice&&(m.limit>0||m.name==="Adrenalinlöket")&&<button type="button" disabled={disabled||useMove(c,k,m.name)===c} onClick={()=>change(prev=>useMove(prev,k,m.name))}>Használat</button>}
    </div>
   </details>;
  })}
 </>;
}
