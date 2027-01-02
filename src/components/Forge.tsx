import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,EquipmentEntry} from "@/lib/character";
import {level} from "@/lib/craftsman";
import {custom,runes,wards,fortify,suitAction,validKey,worn} from "@/lib/forge";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;hide:()=>Promise<unknown>;busy:boolean};
export function Forge({c,change,hide,busy}:Props){
 const n=level(c),{suit,mod,ward}=worn(c);
 const [kind,choose]=useState<"weapon"|"armor">("weapon"),[ids,mark]=useState<string[]>([]);
 const suits=c.equipment?.filter(e=>e.slot==="armor")??[],weapons=c.attacks.filter(a=>a.weaponId);
 const items=kind==="weapon"?weapons:suits;
 const integrated=c.equipment?.find(e=>e.id===suit?.integratedId);
 function update(id:string,patch:Partial<EquipmentEntry>){
  if(!c.combatActive&&window.confirm("Befejezted a hosszú pihenőt, és nálad vannak a szerszámaid?"))
   change(p=>({...p,equipment:p.equipment?.map(e=>e.id===id?{...e,...patch}:e)}));
 }
 const choices=(rows:Record<string,string>)=>Object.entries(rows).map(([id,name])=><option key={id} value={id}>{name}</option>);
 return <>
  <details><summary>Páncél testreszabása{n>=13&&" és bűvölése"}</summary>
   {!suits.some(e=>e.masterwork)&&<small>Először készíts mestermunka páncélt.</small>}
   {suits.filter(e=>e.masterwork).map(e=><div key={e.id} className="grid gap-2 py-2">
    <strong>{e.name}{e.equipped&&" · viselve"}</strong>
    <select disabled={!!c.combatActive} aria-label={e.name+" testreszabása"} value={e.customization??""} onChange={ev=>{
     const customization=validKey(custom,ev.target.value);
     if(customization)update(e.id,{customization,integratedId:undefined});
    }}><option value="">Testreszabás</option>{choices(custom)}</select>
    {e.customization==="integrated"&&<select disabled={!!c.combatActive} aria-label="Beépített tárgy" value={e.integratedId??""} onChange={ev=>update(e.id,{integratedId:ev.target.value})}>
     <option value="">Fegyver vagy pajzs</option>{c.equipment?.filter(x=>x.kind==="weapon"||x.slot==="shield").map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
    </select>}
    {n>=13&&<select disabled={!!c.combatActive} aria-label={e.name+" bűvölése"} value={e.ward??""} onChange={ev=>{
     const ward=validKey(wards,ev.target.value);
     if(ward)update(e.id,{ward});
    }}><option value="">Bűvölés</option>{choices(wards)}</select>}
   </div>)}
  </details>
  {mod==="dive"&&<small>Merülés · víz alatt is lélegezhetsz.</small>}
  {mod==="cast"&&<button type="button" disabled={suitAction(c,"cast")===c} onClick={()=>change(p=>suitAction(p,"cast"))}>Páncél levétele · Használat akció</button>}
  {mod==="integrated"&&integrated&&<>
   <small>{integrated.name} · Nem lehet lefegyverezni.</small>
   {integrated.kind==="weapon"&&!integrated.equipped&&<button type="button" disabled={suitAction(c,"integrated")===c} onClick={()=>change(p=>suitAction(p,"integrated"))}>Beépített fegyver előhúzása</button>}
   {integrated.slot==="shield"&&<button type="button" disabled={suitAction(c,"integrated")===c} onClick={()=>change(p=>suitAction(p,"integrated"))}>Pajzs {integrated.equipped?"levétele":"felvétele"} · ingyenes</button>}
  </>}
  {ward==="adamantine"&&<strong>Adamantin · Az ellened elért kritikus találat normál találatnak számít.</strong>}
  {ward==="wing"&&<button type="button" disabled={suitAction(c,"wing")===c} onClick={()=>change(p=>suitAction(p,"wing"))}>Repülés a kör végéig · bónuszakció</button>}
  {ward==="cloak"&&<button type="button" disabled={busy||suitAction(c,"cloak")===c} onClick={async()=>{if(await hide())change(p=>suitAction(p,"cloak"))}}>Rejtőzés · bónuszakció</button>}
  {n>=7&&<details><summary>Fegyvertár megerősítése · 10 perc</summary>
   <div className="grid gap-2">
    <select disabled={!!c.combatActive} aria-label="Megerősítés típusa" value={kind} onChange={e=>{choose(e.target.value==="armor"?"armor":"weapon");mark([])}}>
     <option value="weapon">Élezés</option><option value="armor">Páncél megerősítése</option>
    </select>
    {items.map(item=><label key={item.id}><input type="checkbox" checked={ids.includes(item.id)} disabled={ids.length>=5&&!ids.includes(item.id)}
     onChange={()=>mark(old=>old.includes(item.id)?old.filter(x=>x!==item.id):[...old,item.id])}/> {item.name} {("honed" in item&&item.honed||"reinforced" in item&&item.reinforced)?" · aktív":""}</label>)}
    <button type="button" disabled={fortify(c,kind,ids)===c} onClick={()=>{change(p=>fortify(p,kind,ids));mark([])}}>Munka befejezése · {ids.length}/5</button>
   </div>
  </details>}
  {n>=11&&<details><summary>Fegyverbűvölés</summary>
   {!weapons.some(w=>w.masterwork)&&<small>Először fejlessz egy fegyvert.</small>}
   {weapons.filter(w=>w.masterwork).map(w=><label key={w.id} className="grid gap-1">{w.name}
    <select disabled={!!c.combatActive} value={w.rune??""} onChange={e=>{
     const rune=validKey(runes,e.target.value);
     if(!c.combatActive&&rune&&window.confirm("Befejezted a hosszú pihenőt?"))change(p=>({...p,attacks:p.attacks.map(a=>a.id===w.id?{...a,rune}:a)}));
    }}><option value="">Bűvölés</option>{choices(runes)}</select>
   </label>)}
  </details>}
 </>;
}
