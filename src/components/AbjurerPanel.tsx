import {useState,type Dispatch,type SetStateAction} from "react";
import {abjurer,absorbWard,fuelWard,resolveBreaker,wardMax} from "@/lib/abjurer";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import type {Character} from "@/lib/character";
import {recentTargets} from "./monkTargets";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;check:()=>void};
export function AbjurerPanel({c,d,change,check}:Props){
 const n=abjurer(c),int=d.abilities.int.modifier,slots=d.spellSlots;
 const [target,select]=useState(""),[notice,note]=useState("");
 const rows=recentTargets(c.linkedMiniId);
 const selected=rows.find(row=>row.id===target);
 const blocked=hasIncapacitatingCondition(c.conditions)||c.hp.current<=0;
 function project(){
   const name=selected?.name??window.prompt("Kit védesz?")?.trim();
   if(!name||!window.confirm(name+" · Látod a lényt 30 lábon belül? Egy reakciót használsz fel."))return;
   const hit=Number(window.prompt("Sebzés az ellenállások és sebezhetőségek után"));
   const result=absorbWard(c,hit,selected?.distance??0);
   if(result.next===c)return;
   change(prev=>absorbWard(prev,hit,selected?.distance??0).next);
   note(name+" · A burok elnyelt "+(hit-result.remaining)+" sebzést. A célpont lapján rögzítendő sebzés: "+result.remaining+".");
 }
 return <details className="book-management" open={!!c.breakerSlot}>
   <summary>Védelmező · {c.arcaneWard===undefined?"Nincs védőburok":c.arcaneWard+"/"+wardMax(c,int)+" ÉP"}</summary>
   {c.arcaneWard===undefined?<p>Varázshellyel elmondott abjurációval hozhatsz létre védőburkot.</p>:<>
     <progress value={c.arcaneWard} max={Math.max(1,wardMax(c,int))}/>
     {c.arcaneWard<wardMax(c,int)&&<label>Feltöltés · bónuszakció
       <select disabled={blocked||c.turnActionUsage?.bonusAction} value="" onChange={e=>{
         const slot=slots.find(s=>s.id===e.target.value);
         if(slot)change(prev=>fuelWard(prev,slot,int));
       }}><option value="">Varázshely felhasználása</option>
       {slots.filter(s=>s.current>0).map(s=><option key={s.id} value={s.id}>{s.level}. szint {s.casterType==="pact"?"· paktum":""} · +{Math.min(s.level*2,wardMax(c,int)-(c.arcaneWard??0))} ÉP</option>)}</select>
     </label>}
     {n>=6&&<fieldset><legend>Kivetített védelem · 30 láb</legend>
       {!!rows.length&&<select aria-label="Védett lény" value={target} onChange={e=>select(e.target.value)}>
         <option value="">Kézi megadás</option>
         {rows.map(t=><option key={t.id} value={t.id} disabled={t.distance>30}>{t.name} · {Math.ceil(t.distance)} láb</option>)}
       </select>}
       <button type="button" disabled={blocked||!c.arcaneWard||c.turnActionUsage?.reaction||!!target&&(!selected||selected.distance>30)} onClick={project}>Sebzés elnyelése · reakció</button>
       {notice&&<p role="status">{notice}</p>}
     </fieldset>}
   </>}
   {n>=10&&<fieldset><legend>Varázstörő</legend>
     <button type="button" onClick={check}>Mágia eloszlatása · INT + jártasság</button>
     {c.breakerSlot&&<><p>Sikerült megszakítani a varázslatot?</p>
       <button type="button" onClick={()=>change(prev=>resolveBreaker(prev,slots,false))}>Igen</button>
       <button type="button" onClick={()=>change(prev=>resolveBreaker(prev,slots,true))}>Nem · varázshely visszaadása</button></>}
   </fieldset>}
   {n>=14&&<small>Varázsellenállás · Varázslat sebzését az ÉP ± menüben felezheted.</small>}
 </details>;
}
