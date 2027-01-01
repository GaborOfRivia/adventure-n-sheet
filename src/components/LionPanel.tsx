import {useState,type Dispatch,type SetStateAction} from "react";
import type {Attack,Character} from "@/lib/character";
import {die} from "@/lib/captain";
import {challenge,gambit,lion} from "@/lib/lionBanner";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;weapons:Attack[];targets:string[];
 damage:(formula:string,label:string,critical:boolean)=>Promise<{total:number}|null>;
 attack:(a:Attack,label:string)=>Promise<{total:number}|null>};
export function LionPanel({c,change,busy,weapons,targets,damage,attack}:Props){
 const [name,pick]=useState(""),[id,choose]=useState(""),[pending,lock]=useState(false),[last,report]=useState("");
 const n=lion(c),target=c.lionTarget,weapon=weapons.find(a=>a.id===id)??weapons[0];
 async function issue(){
  if(challenge(c,name)===c||pending)return;
  lock(true);
  try{
   const r=await damage("1d"+die(n),"Kihívás · "+name.trim(),c.lionHit==="critical");
   if(!r)return;
   change(p=>challenge(p,name));
   report(name.trim()+" · +"+r.total+" sebzés");
  }finally{lock(false)}
 }
 async function retaliate(){
  if(!weapon||!target||pending||gambit(c,target,weapon)===c)return;
  lock(true);
  try{
   const r=await attack(weapon,"Bosszúálló csel · "+target+" · "+weapon.name);
   if(!r)return;
   change(p=>gambit(p,target,weapon));
   report(weapon.name+" · támadás "+r.total+" · Találat esetén a fegyvernél dobj sebzést.");
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm" open={!!c.lionHit||!!target}>
  <summary className="cursor-pointer font-semibold">Oroszlánlobogó {target?"· "+target:"· Kihívás"}</summary>
  <fieldset disabled={busy||pending} className="mt-2 grid gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50">
   {!target&&!c.lionHit&&<small>Találj el egy lényt közelharci fegyverrel vagy pusztakezes csapással.</small>}
   {c.lionHit&&!target&&<>
    <input list="lion-enemies" maxLength={80} aria-label="Kihívott ellenfél" placeholder="Eltalált ellenfél neve" value={name} onChange={e=>pick(e.target.value)}/>
    <datalist id="lion-enemies">{[...new Set(targets)].map(t=><option key={t} value={t}/>)}</datalist>
    <button type="button" disabled={challenge(c,name)===c} onClick={()=>void issue()}>Talált · Kihívás · bónuszakció · +{c.lionHit==="critical"?2:1}d{die(n)}</button>
    <button type="button" onClick={()=>change(p=>({...p,lionHit:undefined}))}>Kihagyás</button>
   </>}
   {target&&<>
    <p>{target} a következő köröd kezdetéig hátránnyal támad másokat, amíg 5 lábon belül vagy.</p>
    {n>=10&&!c.turnActionUsage?.reaction&&<>
     <select aria-label="Visszatámadás" value={weapon?.id??""} onChange={e=>choose(e.target.value)}>
      {weapons.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}
     </select>
     <button type="button" disabled={!weapon||gambit(c,target,weapon)===c} onClick={()=>void retaliate()}>{target} eltalált · Bosszúálló csel · reakció</button>
    </>}
   </>}
   {c.lionGuard&&<button type="button" onClick={()=>change(p=>({...p,lionGuard:undefined}))}>Ellenállás erre a találatra · az ÉP-panelen alkalmazd, vagy itt zárd le</button>}
   {last&&<p role="status">{last}</p>}
  </fieldset>
 </details>;
}
