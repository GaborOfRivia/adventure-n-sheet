import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {adaptations,chooseBlood,mutagenist,mutate,physical,tickMutation,type Physical,type Adaptation} from "@/lib/mutagenist";
import {workshop} from "@/lib/brewing";

const names={str:"Erő",dex:"Ügyesség",con:"Állóképesség"};
const extras={elastic:"Rugalmasság",climb:"Tapadó bőr",arms:"Két további kar"};
const signed=(n:number)=>n<0?String(n):"+"+n;
type Props={c:Character;d:DerivedSheet;derive:(c:Character)=>DerivedSheet;
 change:Dispatch<SetStateAction<Character>>;busy:boolean;
 roll:(formula:string,label:string,kind:"attack"|"damage"|"skill",crit?:boolean,target?:string,advantage?:boolean)=>Promise<unknown>};
export function MutagenPanel({c,d,derive,change,busy,roll}:Props){
 const n=mutagenist(c),m=c.mutation,self=m?.self,shared=m?.shared;
 const [choice,select]=useState<Physical>("str"),[extra,setExtra]=useState<Adaptation|"">("");
 const [name,setName]=useState(""),[dex,useDex]=useState(false),[type,setType]=useState("vágó");
 const blocked=busy||!c.hp.current||hasIncapacitatingCondition(c.conditions);
 const unavailable=blocked||!!c.turnActionUsage?.bonusAction;
 const mod=d.abilities[dex?"dex":"str"].modifier;
 const physicalOptions=physical.map(id=><option key={id} value={id}>{names[id]}</option>);
 const training=[["athletics","Atlétika"],["acrobatics","Akrobatika"]] as const;
 function blood(id:Physical){
  change(prev=>{
   const next=chooseBlood(prev,id);
   if(next===prev)return prev;
   const max=derive(next).hitPoints.max,delta=max-derive(prev).hitPoints.max;
   return {...next,hp:{...next.hp,max,current:prev.hp.current?Math.min(max,Math.max(1,prev.hp.current+delta)):0}};
  });
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Mutagénmester {self&&"· "+names[self.ability]+" · "+self.rounds+" kör"} {shared&&"· "+shared.name+" · "+shared.rounds+" kör"}</summary>
  <fieldset disabled={busy} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40 [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2">
   <label>Testedzés <select disabled={!!m?.skill} value={m?.skill??""} onChange={e=>{
    const skill=e.target.value==="athletics"?"athletics":"acrobatics";
    change(prev=>({...prev,mutation:{...prev.mutation,skill}}));
   }}><option disabled value="">Válassz jártasságot</option>{training.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
   {n>=14&&<label>Mutáns vér · +2 <select disabled={!!self||!!m?.blood&&!m.reselect} value={m?.blood??""} onChange={e=>blood(e.target.value as Physical)}><option disabled value="">Tulajdonság</option>{physicalOptions}</select></label>}
   <div className="flex flex-wrap gap-2">
    <select aria-label="Mutagén" value={choice} onChange={e=>select(e.target.value as Physical)}>{physicalOptions}</select>
    {n>=10&&<select aria-label="Fejlett mutáció" value={extra} onChange={e=>setExtra(e.target.value as Adaptation|"")}><option value="">Fejlett mutáció nélkül</option>{adaptations.map(x=><option key={x} value={x}>{extras[x]}</option>)}</select>}
    <button type="button" disabled={unavailable} onClick={()=>change(prev=>mutate(prev,choice,derive(tickMutation(prev,10)).abilities.con.score,extra||undefined))}>{self?"Csere":"Aktiválás"} · bónuszakció</button>
   </div>
   {self&&<div className="grid gap-2 border-t pt-2">
    <strong>{names[self.ability]} · {d.abilities[self.ability].score} ({signed(d.abilities[self.ability].modifier)}) · {self.rounds*6} mp</strong>
    {self.ability==="dex"&&<span>Sebesség · {d.speed} láb</span>}
    {self.ability==="con"&&<span>Ideiglenes ÉP · {c.hp.temp}</span>}
    {self.ability==="str"&&<div className="flex flex-wrap gap-2">
     <select aria-label="Természetes fegyver tulajdonsága" value={dex?"dex":"str"} onChange={e=>useDex(e.target.value==="dex")}><option value="str">Erő</option><option value="dex">Ügyesség</option></select>
     <select aria-label="Sebzés típusa" value={type} onChange={e=>setType(e.target.value)}>{["vágó","szúró","zúzó"].map(x=><option key={x}>{x}</option>)}</select>
     <button type="button" disabled={blocked} onClick={()=>void roll("1d20"+signed(mod+d.proficiencyBonus),"Természetes fegyver","attack")}>Támadás</button>
     {[false,true].map(crit=><button type="button" key={String(crit)} disabled={blocked} onClick={()=>void roll("1d8"+signed(mod),"Természetes fegyver · "+type,"damage",crit)}>{crit?"Kritikus":"Sebzés"} {crit?"2":"1"}d8{signed(mod)}</button>)}
    </div>}
    {self.extra==="elastic"&&<div>Elérés +5 láb · szabadulás fogásból vagy nem mágikus kötelékből
     {training.map(([id,title])=><button type="button" key={id} disabled={blocked} onClick={()=>void roll("1d20"+signed(d.skills[id].bonus),"Szabadulás · "+title,"skill",false,"skill."+id,true)}>{title} előnnyel</button>)}
    </div>}
    {self.extra==="climb"&&<span>Falon és mennyezeten, szabad kézzel · {d.climbSpeed} láb</span>}
    {self.extra==="arms"&&<span>Két további karod van. Az akcióid száma változatlan.</span>}
   </div>}
   {n>=6&&<div className="flex flex-wrap items-center gap-2 border-t pt-2">
    {shared?<span>{shared.name} · {names[shared.ability]} · {shared.rounds} kör. A társ lapján kézzel alkalmazd.</span>:<>
     <input className="min-w-0 rounded border bg-background p-2" maxLength={60} placeholder="Társ 5 lábon belül" value={name} onChange={e=>setName(e.target.value)}/>
     <button type="button" disabled={unavailable||!name.trim()||workshop(c,0).stock<1} onClick={()=>{change(prev=>mutate(prev,choice,0,undefined,name));setName("")}}>Megosztás · {names[choice]} · 1 reagens és bónuszakció</button>
    </>}
   </div>}
   {(self||shared)&&<button type="button" onClick={()=>change(prev=>tickMutation(prev,10))}>1 perc eltelt · hatások lezárása</button>}
  </fieldset>
 </details>;
}
