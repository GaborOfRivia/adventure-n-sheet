import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {plate,tier,ready,usePlate,slamDamage} from "@/lib/armiger";
import {bonus} from "@/lib/craftsman";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;ac:number;str:number;dex:number;prof:number;busy:boolean;roll:()=>Promise<number|undefined>};
export function Armiger({c,change,ac,str,dex,prof,busy,roll}:Props){
 const n=tier(c),p=plate(c.plate),[ability,pick]=useState<"str"|"dex"|null>(null);
 const chosen=ability??(str>=dex?"str":"dex"),mod=chosen==="str"?str:dex,dc=8+prof+mod;
 const [result,show]=useState(""),[rolling,setRolling]=useState(false);
 const blocked=busy||rolling||!ready(c);
 async function slam(saved:boolean){
  if(blocked||usePlate(c)===c)return;
  setRolling(true);
  try{
   const force=n>=14?await roll():0;
   if(force===undefined)return;
   const hit=slamDamage(ac,force,saved);
   change(prev=>usePlate(prev));
   show("Utolsó roham · "+hit.blunt+" zúzó"+(force?" + "+force+" erősebzés":"")+(hit.prone?" · földre került":""));
  }finally{setRolling(false)}
 }
 return <section className="rounded-lg border border-amber-700/40 p-3 text-sm grid gap-2 [&_button]:rounded [&_button]:border [&_button]:p-1">
  <label>Páncélkovács · NF {dc} <select className="bg-background" value={chosen} onChange={e=>pick(e.target.value==="str"?"str":"dex")}>
   <option value="str">Erő ({str})</option><option value="dex">Ügyesség ({dex})</option>
  </select></label>
  {p.challenge&&n>=6&&<div>Ragyogó acél · 30 lábon belül válaszd ki azokat, akik látnak. Bölcsesség NF {dc}. Aki elvéti, következő köre végéig hátránnyal támad másokat.
   <button type="button" onClick={()=>change(prev=>({...prev,plate:{...plate(prev.plate),challenge:false}}))}>Lezárás</button>
  </div>}
  <details><summary>Páncélroham · {2-p.spent}/2 · {ac} zúzó{n>=14?" + 2d10 erő":""}</summary>
   <p>Saját körödben egy támadás helyett · 5 láb · Erő NF {dc}. Jelöld a célpont mentőjének eredményét.</p>
   {!ready(c)&&<small>Viselt páncél és pozitív HP szükséges.</small>}
   <fieldset disabled={blocked||p.slam||p.spent>=2||c.turnActionUsage?.action}>
    <button type="button" onClick={()=>void slam(false)}>Sikertelen mentő</button>
    <button type="button" onClick={()=>void slam(true)}>Sikeres mentő</button>
   </fieldset>
   <output>{result}</output>
   {p.slam&&n>=5&&<p>A másik támadást külön dobd.</p>}
  </details>
  {n>=10&&<button type="button" disabled={blocked||c.turnActionUsage?.bonusAction||p.blocks>=bonus(n)}
   onClick={()=>change(prev=>usePlate(prev,mod))}>{p.guard?"VÉ +"+p.guard+" · minden sebzésnek ellenállsz a köröd kezdetéig":"Páncél megerősítése · bónuszakció · VÉ +"+Math.max(1,mod)} · {bonus(n)-p.blocks}/{bonus(n)}</button>}
 </section>
}
