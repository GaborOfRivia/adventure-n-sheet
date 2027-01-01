import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {remaining} from "@/lib/captain";
import {armorBlocks,daggerTier,daggerAction,ready,flank} from "@/lib/daggermark";

type Weapon=Character["attacks"][number];
type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;weapons:Weapon[];names:string[];
 roll:(weapon?:Weapon)=>Promise<{total:number}|null>};
export function DaggerPanel({c,d,change,busy,weapons,names,roll}:Props){
 const n=daggerTier(c);
 const [selected,pick]=useState(""),[name,target]=useState(""),[pending,lock]=useState(false),[last,report]=useState("");
 const weapon=weapons.find(w=>w.id===selected)??weapons[0];
 async function run(id:"hide"|"preempt"){
  if(pending||busy||daggerAction(c,id)===c)return;
  if(id==="preempt"&&(!weapon||!window.confirm("Látod a 30 lábon belüli támadódat, és eléred a fegyverrel? A te támadásodat kell előbb feloldani.")))return;
  lock(true);
  try{
   const result=await roll(id==="hide"?undefined:weapon);
   if(!result)return;
   change(prev=>daggerAction(prev,id));
   report((id==="hide"?"Rejtőzés":weapon.name+" · megelőző támadás")+" · "+result.total);
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer">Tőrjel · {remaining(c)} harci kocka</summary>
  <fieldset disabled={busy||pending} className="mt-2 grid gap-2 min-w-0 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40">
   <small>Rejtett taktika · Lopakodás és Kézügyesség · +{Math.max(1,d.abilities.cha.modifier)} kezdeményezés</small>
   <button type="button" disabled={daggerAction(c,"hide")===c} onClick={()=>void run("hide")}>Rejtőzés · bónuszakció</button>
   <small>Könnyed kitérés · 1 harci kocka és bónuszakció{armorBlocks(c)&&" · a páncélod akadályoz"}</small>
   <div className="flex flex-wrap gap-2">{(["dodge","leave"] as const).map(id=><button type="button" key={id} disabled={daggerAction(c,id)===c} onClick={()=>change(prev=>daggerAction(prev,id))}>{id==="dodge"?"Kitérés":"Visszavonulás"}</button>)}</div>
   {c.daggerDodge&&<small>Kitérés a következő köröd kezdetéig. A látható támadók hátránnyal támadnak. Cselekvőképtelenül vagy 0 sebességnél a hatás megszűnik.</small>}
   {c.daggerDisengage&&<small>A köröd végéig a mozgásod nem vált ki alkalmi támadást.</small>}
   {n>=6&&<>
    <label>Oldalba támadás · fegyveres találat
     <input className="block w-full rounded border bg-background p-2" placeholder="Célpont" list="dagger-targets" maxLength={80} value={name} onChange={e=>target(e.target.value)}/>
    </label>
    <datalist id="dagger-targets">{names.map((x,i)=><option key={i} value={x}/>)}</datalist>
    <button type="button" disabled={!name.trim()} onClick={()=>{change(prev=>flank(prev,name));target("")}}>Találat rögzítése</button>
    {c.flanking?.map(m=><button type="button" key={m.name} onClick={()=>change(prev=>flank(prev,m.name,true))}>{m.name} · szövetséges előnye felhasználva ✓</button>)}
    <small>A célpont elleni következő szövetséges támadás előnyt kap a következő köröd végéig. Másik játékos dobása után itt töröld a jelölést.</small>
   </>}
   {n>=10&&<small>Elkerülés · az ÉP-kezelőben és a hadsegéd lapján</small>}
   {n>=14&&(ready(c)?<>
    <select aria-label="Megelőző csapás fegyvere" className="min-w-0 rounded border bg-background p-2" value={weapon?.id??""} onChange={e=>pick(e.target.value)}>
     {!weapon&&<option value="">Nincs aktív fegyver</option>}
     {weapons.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}
    </select>
    <button type="button" disabled={!weapon||daggerAction(c,"preempt")===c} onClick={()=>void run("preempt")}>Megelőző csapás · reakció</button>
   </>:<button type="button" disabled={daggerAction(c,"restore")===c} onClick={()=>change(prev=>daggerAction(prev,"restore"))}>Megelőző csapás visszatöltése · 1 harci kocka</button>)}
   <output>{last}</output>
  </fieldset>
 </details>;
}
