import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,Attack} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {tier,die,remaining} from "@/lib/captain";
import {trigger,available,dragonMove,threshold} from "@/lib/dragonBanner";

type Props={c:Character;d:DerivedSheet;weapons:Attack[];busy:boolean;change:Dispatch<SetStateAction<Character>>;
 attack:(w:Attack)=>Promise<{total:number;natural?:number}|null>;
 damage:(dice:string,label:string,critical:boolean)=>Promise<{total:number}|null>};
export function DragonBannerPanel({c,d,weapons,busy,change,attack,damage}:Props){
 const [id,pick]=useState(""),[pending,lock]=useState(false),[note,report]=useState("");
 const n=tier(c),s=c.dragonBanner,weapon=weapons.find(w=>w.id===id)??weapons[0];
 const dc=8+d.proficiencyBonus+Math.max(d.abilities.str.modifier,d.abilities.dex.modifier);
 async function rampage(){
  if(!weapon||pending||dragonMove(c,"rampage")===c||!window.confirm("A saját körödben vagy, és most értél el közelharci kritikust vagy leterítést?"))return;
  lock(true);
  try{
   const hit=await attack(weapon);
   if(!hit)return;
   const crit=(hit.natural??0)>=threshold(c,weapon);
   change(prev=>{
    const next=dragonMove(prev,"rampage",crit);
    return hit.natural===1?dragonMove(next,"resolve"):crit?trigger(next,true):next;
   });
   report(weapon.name+" · "+hit.total+(crit?" · kritikus találat":"")+" · a fegyver sebzését a támadásoknál dobd.");
  }finally{lock(false)}
 }
 async function bonus(finish:boolean,crit:boolean){
  if(pending)return;
  lock(true);
  try{
   const label=finish?"Kegyelemdöfés":"Tombolás";
   const hit=await damage((finish?"2d":"1d")+die(n),label,crit);
   if(!hit)return;
   change(prev=>dragonMove(prev,finish?"finish":"resolve"));
   report(label+" · +"+hit.total+" sebzés");
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer">Sárkánylobogó · kritikus {19-(s?.chain??0)}–20 {s?.rounds?"· "+s.rounds+" kör":""}</summary>
  <fieldset disabled={busy||pending||c.hp.current<=0||hasIncapacitatingCondition(c.conditions)} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40">
   <small>{remaining(c)} harci kocka · A támadáslistán dobott fegyveres és pusztakezes kritikusokat a lap számolja. Ugyanazt a találatot csak egyszer rögzítsd.</small>
   <div className="flex flex-wrap gap-2">{[true,false].map(melee=><button type="button" key={String(melee)} onClick={()=>change(prev=>trigger(prev,melee))}>{melee?"Közelharci":"Egyéb"} leterítés vagy külső kritikus</button>)}</div>
   {!!s?.rounds&&<button type="button" onClick={()=>change(prev=>({...prev,dragonBanner:undefined}))}>Eltelt egy perc · visszaállítás</button>}
   {s?.melee&&!s.rampage&&<>
    <select className="min-w-0 rounded border bg-background p-2" aria-label="Tombolás fegyvere" value={weapon?.id??""} onChange={e=>pick(e.target.value)}>
     {weapons.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}
    </select>
    <button type="button" disabled={!weapon||dragonMove(c,"rampage")===c} onClick={()=>void rampage()}>Tombolás · mozgás {d.speed} lábig és támadás · 1 kocka</button>
   </>}
   {!!s?.extra&&<>
    <button type="button" onClick={()=>void bonus(false,s.extra===2)}>Találat · +{s.extra}d{die(n)}</button>
    <button type="button" onClick={()=>change(prev=>dragonMove(prev,"resolve"))}>Elvétettem</button>
   </>}
   {n>=6&&<button type="button" disabled={dragonMove(c,"recover")===c} onClick={()=>change(prev=>dragonMove(prev,"recover"))}>Harci felépülés · bónuszakció · {available(c,"recover")?"összes kocka vissza":"elhasználva"}</button>}
   {n>=10&&(available(c,"spectacle")?<button type="button" disabled={!s?.trigger} onClick={()=>{
    change(prev=>dragonMove(prev,"spectacle"));report("30 lábon belül a választott lények Bölcsesség-mentője NF "+dc+". Kudarcra egy percig rémültek. A körük végén újramenthetnek.");
   }}>Véres látvány · Bölcsesség NF {dc}</button>:<button type="button" disabled={!remaining(c)} onClick={()=>change(prev=>dragonMove(prev,"restore"))}>Véres látvány visszatöltése · 1 kocka</button>)}
   {n>=14&&(s?.refund?<div>0 ÉP-re került a célpont?
    <button type="button" onClick={()=>change(prev=>dragonMove(prev,"refund"))}>Igen · 2 kocka vissza</button>
    <button type="button" onClick={()=>change(prev=>dragonMove(prev,"clear"))}>Nem</button>
   </div>:<details><summary>Kegyelemdöfés · bónuszakció és 2 kocka</summary>
    <small>Fegyveres vagy pusztakezes találat után. A leterítést külön jelöld, ha a találat nem volt kritikus.</small>
    {[false,true].map(crit=><button key={String(crit)} type="button" disabled={dragonMove(c,"finish")===c} onClick={()=>void bonus(true,crit)}>{crit?"Kritikus":"Találat"} · +{crit?4:2}d{die(n)}</button>)}
   </details>)}
   <output>{note}</output>
  </fieldset>
 </details>;
}
