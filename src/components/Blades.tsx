import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {bladeLevel,foes,kind,etch,disarm,type Foe} from "@/lib/blades";
import {bonus} from "@/lib/craftsman";

export function Blades({c,change,str,dex,prof,busy}:{c:Character;change:Dispatch<SetStateAction<Character>>;str:number;dex:number;prof:number;busy:boolean}){
 const n=bladeLevel(c),list=c.attacks.filter(a=>a.masterwork&&kind(a)),marked=list.filter(a=>a.bane);
 const [id,pick]=useState(""),[remove,drop]=useState(""),[foe,target]=useState<Foe>("dragon");
 const [ability,choose]=useState<"str"|"dex"|null>(null),[result,show]=useState("");
 const selected=ability??(str>=dex?"str":"dex"),dc=8+prof+(selected==="str"?str:dex);
 const item=list.find(a=>a.id===id)??list[0];
 function react(saved:boolean){
  if(!window.confirm("Egy látható, 5 lábon belüli lény fegyverrel támad téged? Felhasználod a reakciódat?"))return;
  change(disarm);
  show(saved?"A támadás folytatódik.":"Válassz egy kezében tartott tárgyat és egy helyet a támadó 10 lábas körzetében, ahová elejti. Másik fegyverrel vagy puszta kézzel támadhat helyette, különben elvétette.");
 }
 return <section className="rounded-lg border border-amber-700/40 p-3 text-sm grid gap-2 [&_select]:bg-background [&_button]:rounded [&_button]:border [&_button]:p-1">
  <details><summary>Pengekovács · Vesztőrúna {marked.length}/{bonus(n)}</summary>
   {!item?<small>Előbb készíts mestermunka fegyvert.</small>:<fieldset disabled={busy||c.etched} className="grid gap-1">
    <select aria-label="Rúnás fegyver" value={item.id} onChange={e=>{pick(e.target.value);drop("")}}>
     {list.map(x=><option key={x.id} value={x.id}>{x.name}{x.bane?" · "+foes[x.bane]:""}</option>)}
    </select>
    <select aria-label="Lénytípus" value={foe} onChange={e=>target(e.target.value as Foe)}>
     {Object.entries(foes).map(([k,v])=><option key={k} value={k}>{v}</option>)}
    </select>
    <select aria-label="Eltávolítandó rúna" value={remove} onChange={e=>drop(e.target.value)}>
     <option value="">Másik rúna megtartása</option>
     {marked.filter(x=>x.id!==item.id).map(x=><option key={x.id} value={x.id}>Törlés · {x.name}</option>)}
    </select>
    <button type="button" disabled={etch(c,item.id,foe,remove)===c} onClick={()=>{
     if(window.confirm("Hosszú pihenő végén jársz? Bevésed a kiválasztott rúnát?")){change(p=>etch(p,item.id,foe,remove));drop("")}
    }}>Bevésés · +1d6 erősebzés</button>
   </fieldset>}
   {c.etched&&<small>Újabb bevésés a következő hosszú pihenő végén.</small>}
  </details>
  {n>=10&&<details><summary>Védekező lefegyverzés · reakció · Erő NF {dc}</summary>
   <select aria-label="Lefegyverzés alapja" value={selected} onChange={e=>choose(e.target.value==="str"?"str":"dex")}>
    <option value="str">Erő ({str})</option><option value="dex">Ügyesség ({dex})</option>
   </select>
   <fieldset disabled={busy||c.hp.current<=0||c.turnActionUsage?.reaction}>
    <button type="button" onClick={()=>react(false)}>Sikertelen mentő</button>
    <button type="button" onClick={()=>react(true)}>Sikeres mentő</button>
   </fieldset>
   {c.turnActionUsage?.reaction&&<output>{result}</output>}
  </details>}
 </section>
}
