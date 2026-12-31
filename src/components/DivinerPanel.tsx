import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {diviner,openEye,portent,portentCount,usePortent} from "@/lib/diviner";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {recentTargets} from "./monkTargets";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;log:(name:string,value:number)=>void;see:()=>void};
export function DivinerPanel({c,change,busy,log,see}:Props){
 const [id,select]=useState("");
 const rows=recentTargets(c.linkedMiniId);
 const selected=rows.find(row=>row.id===id);
 const values=(c.portents??[]).slice(0,portentCount(c));
 const blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 function other(i:number){
   const value=portent(c,i);
   if(!value||busy)return;
   const name=selected?.name??window.prompt("A látható lény neve")?.trim();
   if(!name||!window.confirm(name+" · Látod a lényt, és még nem dobott? A d20 értéke "+value+" lesz. A módosítókat a célpont lapján add hozzá."))return;
   change(prev=>usePortent(prev,i));
   log(name,value);
 }
 const eyes={dark:"Sötétlátás · 120 láb",read:"Minden nyelvet olvasol",invisible:"Láthatatlanság látása"};
 return <details className="book-management">
   <summary>Jós · {values.length?values.join(" · "):"Nincs jóslatkocka"}{c.portentUsed?" · Felhasználva ebben a körben":""}</summary>
   {!values.length?<p>Hosszú pihenő után {portentCount(c)} új jóslatkockát kapsz.</p>:<>
     {!!rows.length&&<select aria-label="A jóslat célpontja" value={id} onChange={e=>select(e.target.value)}>
       <option value="">Másik lény kézi megadása</option>
       {rows.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
     </select>}
     {values.map((value,i)=><div key={i}>
       <strong>{value} </strong>
       <button type="button" disabled={busy||c.portentUsed} aria-pressed={i===c.portentIndex}
         onClick={()=>change(prev=>({...prev,portentIndex:prev.portentIndex===i?undefined:i}))}>
         {i===c.portentIndex?"Kijelölés törlése":"Saját következő próba"}</button>
       <button type="button" disabled={busy||c.portentUsed||!!id&&!selected} onClick={()=>other(i)}>{selected?.name??"Másik lény"}</button>
     </div>)}
     {c.portentUsed&&!c.fighterChampionTurnStarted&&<button type="button" disabled={busy} onClick={()=>{
       if(window.confirm("Új lény köre kezdődött?"))change(prev=>({...prev,portentUsed:false}));
     }}>Másik lény köre kezdődött</button>}
   </>}
   {diviner(c)>=10&&<fieldset><legend>Harmadik szem · bónuszakció</legend>
     {c.thirdEye?<p>{eyes[c.thirdEye]} · Pihenésig</p>:(Object.keys(eyes) as (keyof typeof eyes)[]).map(key=>
       <button type="button" key={key} disabled={blocked||c.turnActionUsage?.bonusAction} onClick={()=>change(prev=>openEye(prev,key))}>{eyes[key]}</button>)}
     {c.thirdEye==="invisible"&&<button type="button" disabled={blocked} onClick={see}>Elmondás varázshely nélkül</button>}
   </fieldset>}
 </details>;
}
