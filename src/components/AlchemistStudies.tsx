import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {hasIncapacitatingCondition} from "@/lib/engine";
import type {SpellRule} from "@/types/rules";
import {spellDisplayName} from "@/lib/rules";
import {activeDiscoveries} from "@/lib/discoveries";
import {alchemistLevel} from "@/lib/brewing";
import {canStudyCast,commandPet,createPet,elements,infusePet,learnStudy,rechargeStudy,studyOptions,tickPet} from "@/lib/alchemistStudies";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[];busy:boolean;
 cast:(spell:SpellRule,slot:boolean)=>void;roll:(formula:string,label:string,kind:"attack"|"damage",crit:boolean)=>Promise<{total:number}|null>};
export function AlchemistStudies({c,d,change,spells,busy,cast,roll}:Props){
 const [element,select]=useState(elements[0]),[swap,replace]=useState("");
 const [pending,lock]=useState(false),[notice,report]=useState("");
 const ids=activeDiscoveries(c),pet=c.homunculus,max=5*alchemistLevel(c);
 const bonus=d.proficiencyBonus+d.abilities.int.modifier;
 const blocked=busy||pending||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const list=ids.includes("arcane")?studyOptions(spells).sort((a,b)=>spellDisplayName(a).localeCompare(spellDisplayName(b),"hu")):[];
 const known=list.filter(s=>c.studyIds?.includes(s.id));
 const target=c.studySwap?known.find(s=>s.id===swap):undefined;
 async function attack(){
  if(blocked||commandPet(c)===c)return;
  lock(true);
  try{
   const hit=await roll("1d20"+(bonus>=0?"+":"")+bonus,"Homunkulusz · támadás","attack",false);
   if(hit){change(commandPet);report("Támadás · "+hit.total)}
  }finally{lock(false)}
 }
 return <div className="grid gap-2 text-sm [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2">
  {ids.includes("homunculus")&&<details className="rounded-lg border border-amber-700/40 p-3">
   <summary className="cursor-pointer font-semibold">Homunkulusz {pet&&"· "+pet.hp+"/"+max+" ÉP"}</summary>
   <div className="mt-2 flex flex-wrap items-center gap-2">
    <button type="button" disabled={blocked||createPet(c)===c} onClick={()=>{
     if(window.confirm("Eltelt egy óra és felhasználtál legalább 10 arany értékű anyagot?"+(pet?" Az új társ felváltja a régit.":"")))change(createPet);
    }}>{pet?"Új társ":"Létrehozás"} · 3 reagens</button>
    {pet&&<>
     <label>ÉP <input aria-label="Homunkulusz életereje" className="w-16 rounded border bg-background p-1" type="number" min={0} max={max} value={pet.hp} onChange={e=>{
      const hp=Math.min(max,Math.max(0,Math.floor(Number(e.target.value))));
      if(Number.isFinite(hp))change(prev=>prev.homunculus?{...prev,homunculus:{...prev.homunculus,hp}}:prev);
     }}/></label>
     <button type="button" disabled={blocked||commandPet(c)===c} onClick={()=>void attack()}>Támadás · bónuszakció + társ reakciója</button>
     <select aria-label="Elemi átitatás" value={element} onChange={e=>select(e.target.value)}>{elements.map(x=><option key={x}>{x}</option>)}</select>
     <button type="button" disabled={blocked||infusePet(c,element)===c} onClick={()=>change(prev=>infusePet(prev,element))}>Átitatás · 2 reagens</button>
     {pet.energy&&<>
      <p>{pet.energy} ellenállás · {Math.ceil(pet.seconds/60)} perc</p>
      {[false,true].map(crit=><button type="button" key={String(crit)} disabled={busy||pending||!pet.hp} onClick={()=>void roll("2d8","Homunkulusz · "+pet.energy,"damage",crit)}>{crit?"Kritikus +4d8":"+2d8"}</button>)}
      {[60,600,3600].map(t=><button type="button" key={t} onClick={()=>change(prev=>({...prev,homunculus:tickPet(prev,t)}))}>+{t/60} perc</button>)}
     </>}
     <output>{notice}</output>
    </>}
   </div>
  </details>}
  {ids.includes("arcane")&&<details className="rounded-lg border border-amber-700/40 p-3">
   <summary className="cursor-pointer font-semibold">Arkán tanulmányok · {known.length}/4 · NF {8+bonus}</summary>
   {[0,1,2].map(level=>{
    const rows=known.filter(s=>s.level===level);
    const replacing=target?.level===level?target:undefined;
    return <div key={level} className="mt-2 grid gap-2 border-t pt-2">
     <strong>{level?level+". szint":"Varázstrükkök"}</strong>
     {rows.map(s=><div key={s.id} className="flex flex-wrap items-center gap-2">
      <span>{spellDisplayName(s)}</span>
      <button type="button" disabled={blocked||!canStudyCast(c,s)} onClick={()=>cast(s,false)}>{level?"Ingyenes":"Elmondás"}</button>
      {level>0&&d.spellSlots.some(x=>x.level>=level&&x.current>0)&&<button type="button" disabled={blocked} onClick={()=>cast(s,true)}>Varázshelyből</button>}
      {c.studySpent?.includes(level)&&<button type="button" disabled={blocked||rechargeStudy(c,level)===c} onClick={()=>change(prev=>rechargeStudy(prev,level))}>Visszatöltés · {level} reagens</button>}
      {c.studySwap&&<button type="button" onClick={()=>replace(s.id===swap?"":s.id)}>{s.id===swap?"Mégse":"Csere"}</button>}
     </div>)}
     {(replacing||rows.length<(level?1:2))&&<select aria-label={"Arkán választás "+level} value="" onChange={e=>{
      const id=e.target.value;
      if(id){change(prev=>learnStudy(prev,spells,id,replacing?.id));replace("")}
     }}><option value="">{replacing?spellDisplayName(replacing)+" helyett…":"Válassz…"}</option>
      {list.filter(s=>s.level===level&&!known.includes(s)).map(s=><option key={s.id} value={s.id}>{spellDisplayName(s)}</option>)}
     </select>}
    </div>;
   })}
  </details>}
 </div>;
}
