import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,DamageType} from "@/lib/character";
import type {SpellRule} from "@/types/rules";
import {benefit,conscious,cures,holyMove,holyTier,ready,wards} from "@/lib/holyIcon";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;labels:Record<DamageType,string>;
 spells:SpellRule[];cha:number;pb:number;cast:(s:SpellRule)=>void;roll:(formula:string,label:string)=>Promise<{total:number}|null>};
export function HolyPanel({c,change,busy,labels,spells,cha,pb,cast,roll}:Props){
 const n=holyTier(c),ids=c.holyCantrips??[],active=!!c.auraRounds&&conscious(c);
 const [last,report]=useState(""),[pending,lock]=useState(false);
 const blocked=busy||pending||!conscious(c);
 async function dice(who:"ally"|"self"|"radiant",critical=false){
  if(blocked)return;
  lock(true);
  try{
   const label=who==="radiant"?"Vallási hév":who==="self"?"Enyhülés · saját ÉP":"Enyhülés · társ ÉP";
   const r=await roll(who==="radiant"?(critical?"2d6":"1d6"):"2d8",label);
   if(!r)return;
   if(who==="self")change(prev=>benefit(prev,r.total));
   if(who==="radiant")change(prev=>holyMove(prev,"radiant"));
   report(label+" · "+r.total+(who==="radiant"?" sugárzó sebzés":" ideiglenes ÉP"));
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Szent jelvény {active&&"· Aura "+c.auraRounds+" kör"} {c.holyWard&&"· Ellenállás · "+labels[c.holyWard]}</summary>
  <div className="mt-2 grid gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50 [&_select]:min-w-0 [&_select]:bg-background">
   <small>Hittudomány · Karizma · támadás {cha+pb>=0?"+":""}{cha+pb} · NF {8+cha+pb}</small>
   {[0,1].map(i=>{
    const spell=spells.find(s=>s.id===ids[i]);
    return <div key={i} className="flex gap-2">
     <select className="flex-1" aria-label={"Papi varázstrükk "+(i+1)} value={spell?.id??""} disabled={blocked||i>ids.length} onChange={e=>{
      const id=e.target.value;
      if(!id||spell&&!window.confirm("Javítod a megtanult varázstrükköt?"))return;
      change(prev=>{const list=[...(prev.holyCantrips??[])];if(list.includes(id))return prev;list[i]=id;return {...prev,holyCantrips:list}});
     }}><option value="">Papi varázstrükk {i+1}</option>{spells.map(s=><option key={s.id} value={s.id} disabled={ids[1-i]===s.id}>{s.name}</option>)}</select>
     <button type="button" disabled={!spell||blocked} onClick={()=>spell&&cast(spell)}>Elmondás</button>
    </div>;
   })}
   {n>=6&&c.captainBlitz&&!c.radiantUsed&&<>
    <small>Villámparancs · A társ új mentőt dobhat félelem vagy elbájolás ellen.</small>
    <button type="button" disabled={blocked} onClick={()=>void dice("radiant")}>Találat · +1d6 sugárzó</button>
    <button type="button" disabled={blocked} onClick={()=>void dice("radiant",true)}>Kritikus találat · +2d6</button>
   </>}
   {n>=10&&<>
    {!active&&ready(c,"aura")&&<button type="button" disabled={blocked||c.turnActionUsage?.action} onClick={()=>change(p=>holyMove(p,"activate"))}>Enyhülés aurája · mágikus akció · 15 láb</button>}
    {!ready(c,"aura")&&<button type="button" disabled={blocked||holyMove(c,"restore")===c} onClick={()=>change(p=>holyMove(p,"restore"))}>Aura újratöltése · 2 harci kocka</button>}
    {active&&<>
     {c.auraChoice&&<>
      <strong>Saját köröd kezdete · válassz egyet</strong>
      <button type="button" disabled={blocked} onClick={()=>void dice("self")}>2d8 ideiglenes ÉP</button>
      <select aria-label="Aura ellenállása" disabled={blocked} value="" onChange={e=>{const t=e.target.value as DamageType;change(p=>benefit(p,t))}}>
       <option value="">Ellenállás a következő körödig</option>{wards.map(t=><option key={t} value={t}>{labels[t]}</option>)}
      </select>
      {c.conditions.map(t=>Object.hasOwn(cures,t)&&<button type="button" key={t} disabled={blocked} onClick={()=>change(p=>benefit(p,t))}>{cures[t as keyof typeof cures]} megszüntetése</button>)}
     </>}
     <small>A 15 lábon belül kezdő társ a saját lapján választhat ideiglenes ÉP-t, ellenállást (zúzó, szúró és vágó kivételével) a következő köréig, vagy megszüntetheti vakságát, süketségét, bénultságát vagy mérgezettségét.</small>
     <button type="button" disabled={blocked} onClick={()=>void dice("ally")}>Társ dobása · 2d8 ideiglenes ÉP</button>
    </>}
   </>}
   {n>=14&&<details><summary>Halottak feltámasztása · {ready(c,"raise")?"1/1":"0/1"}</summary>
    <p>1 óra · varázshely nélkül. Korábbi hadsegéd anyagi komponens és új beavatás nélkül tér vissza. Más célpontnál a gyémántot kézzel vond le. A varázslat feltételeit és utóhatásait külön kezeld.</p>
    {(["cohort","raise"] as const).map(key=><button type="button" key={key} disabled={blocked||holyMove(c,key)===c} onClick={()=>{
     if(window.confirm("A varázslat feltételei teljesültek, és befejezted az egyórás varázslást?")){
      change(p=>holyMove(p,key));report(key==="cohort"?"Hadsegéd visszatért · 1 ÉP":"Feltámasztás felhasználva · a célpont lapját kézzel frissítsd.");
     }
    }}>{key==="cohort"?"Elhunyt hadsegéd visszaállítása · 1 ÉP":"Másik célpont · kézi kezelés"}</button>)}
   </details>}
   {last&&<p role="status">{last}</p>}
  </div>
 </details>;
}
