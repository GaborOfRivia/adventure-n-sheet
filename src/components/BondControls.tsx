import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {bind,command,energies} from "@/lib/bonds";
import {canAttack} from "@/lib/monkTurn";
import {hasIncapacitatingCondition} from "@/lib/engine";

export function BondControls({c,change,dc,busy,notice}:{c:Character;change:Dispatch<SetStateAction<Character>>;dc:number;busy:boolean;notice:(msg:string)=>void}){
 const [choice,pick]=useState("");
 const b=c.bond,f=c.familiar,invest=c.prayers?.includes("invest");
 const existing=c.attacks.find(a=>"item:"+a.id===choice&&a.weaponId);
 const blocked=busy||hasIncapacitatingCondition(c.conditions)||c.hp.current<=0;
 function order(mode:"attack"|"bonusAction"|"reaction",message:string){
   const next=command(c,mode,canAttack(c));
   return <button type="button" disabled={blocked||next===c} onClick={()=>{change(next);notice(message)}}>
     {mode==="attack"?"Támadás átengedése":mode==="bonusAction"?"Támadási parancs · Bónuszakció":"Ellenállás · Reakció"}
   </button>;
 }
 return <>
 {c.prayers?.includes("blade")&&<details className="book-management">
   <summary>A Penge paktuma · {b?(c.attacks.find(a=>a.id===b.existing)?.name??WEAPON_CATALOG.find(w=>w.id===b.weapon)?.name):"Nincs kötés"}</summary>
   <select aria-label="Paktumfegyver" value={choice} onChange={e=>pick(e.target.value)}>
    <option value="">Fegyver választása…</option>
    <optgroup label="Megidézés">{WEAPON_CATALOG.filter(w=>w.attackType==="melee").map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</optgroup>
    <optgroup label="Mágikus fegyverhez kötődés">{c.attacks.filter(a=>a.weaponId).map(a=><option key={a.id} value={"item:"+a.id}>{a.name}</option>)}</optgroup>
   </select>
   <button type="button" disabled={blocked||!choice||!!(c.fighterChampionTurnStarted&&c.turnActionUsage?.bonusAction)} onClick={()=>{
     if(existing&&!window.confirm("Megérinted a mágikus fegyvert, amelyre más nem hangolódott rá, és nem köti másik paktum?"))return;
     change(prev=>bind(prev,existing?.weaponId??choice,existing?.id));
   }}>Kötés · Bónuszakció</button>
   {b&&<>
    <label><input type="checkbox" checked={b.cha} onChange={()=>change({...c,bond:{...b,cha:!b.cha}})}/> Karizma támadáshoz és sebzéshez</label>
    <select aria-label="Paktumsebzés" value={b.damage} onChange={e=>change({...c,bond:{...b,damage:e.target.value}})}>
      {energies.map(t=><option key={t} value={t}>{t||"Eredeti sebzéstípus"}</option>)}
    </select>
    <small>Jártasság és varázslási fókusz. Ha a fegyver egy percen át 5 lábnál távolabb van, bontsd a kötést.</small>
    <button type="button" onClick={()=>change({...c,bond:undefined})}>Kötés bontása</button>
   </>}
 </details>}
 {f&&<details className="book-management"><summary>Familiáris · {f.form}</summary>
   {order("attack","A familiáris a reakciójával egy támadást tehet. A dobást a lény adatlapján végezd.")}
   {f.reaction&&<button type="button" onClick={()=>change({...c,familiar:{...f,reaction:false}})}>Familiáris köre · Reakció visszaállítása</button>}
   {invest&&<>
    <p>Mentő NF {dc} · A fizikai sebzés helyett sugárzó vagy nekrotikus sebzést választhatsz.</p>
    <strong>{f.movement==="fly"?"Repülés":"Úszás"} · 40 láb</strong>
    {order("bonusAction","A familiáris a következő saját körében a Támadás akciót használja.")}
    {order("reaction","A familiáris ellenállást kap az éppen elszenvedett sebzéssel szemben.")}
   </>}
   <button type="button" onClick={()=>change({...c,familiar:undefined})}>Familiáris végleges elbocsátása</button>
 </details>}
 </>;
}