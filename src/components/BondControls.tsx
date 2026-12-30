import {familiarStat,type Strike} from "@/lib/familiarStats";
import type {CompanionRoll} from "./PactHitControls";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {bind,command,energies} from "@/lib/bonds";
import {canAttack} from "@/lib/monkTurn";
import {hasIncapacitatingCondition} from "@/lib/engine";

export function BondControls({c,change,dc,busy,notice,roll}:{roll:CompanionRoll;c:Character;change:Dispatch<SetStateAction<Character>>;dc:number;busy:boolean;notice:(msg:string)=>void}){
 const [choice,pick]=useState("");
 const b=c.bond,f=c.familiar,invest=c.prayers?.includes("invest");
 const profile=f&&familiarStat(f.form);
 const [energy,setEnergy]=useState(""),[log,result]=useState("");
 const hp=f?.hp??profile?.hp;
 async function strike(a:Strike){
   if(!f?.ready||busy||!hp)return;
   const hit=await roll("1d20+"+a.bonus,f.form+" · "+a.name,"check");
   if(!hit)return;
   change(prev=>prev.familiar?.form===f.form?{...prev,familiar:{...prev.familiar,ready:false}}:prev);
   if(hit.natural===1||hit.natural!==20&&!window.confirm(f.form+" · "+a.name+" · "+hit.total+" · Talált?")){
     result("Támadás · "+hit.total+" · Mellé");return;
   }
   const type=invest&&energy||a.type;
   const damage=a.dice==="1"?1:(await roll(a.dice,f.form+" · "+type,"damage",hit.natural===20))?.total;
   const extra=a.extra?await roll(a.extra,f.form+" · "+a.energy,"damage",hit.natural===20):null;
   result("Támadás · "+hit.total+" · "+(damage??"—")+" "+type+(extra?" + "+extra.total+" "+a.energy:""));
 }
 const existing=c.attacks.find(a=>"item:"+a.id===choice&&a.weaponId);
 const blocked=busy||hasIncapacitatingCondition(c.conditions)||c.hp.current<=0;
 function order(mode:"attack"|"bonusAction"|"reaction",message:string){
   const next=command(c,mode,canAttack(c));
   return <button type="button" disabled={blocked||next===c||hp===0||mode!=="reaction"&&profile&&(!profile.attacks.length||f?.ready===true)} onClick={()=>{change(next);notice(message)}}>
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
   {profile&&<>
   <p>VF {profile.ac} · ÉP {hp}/{profile.hp} · Sebesség {profile.speed} láb</p>
   <label>Aktuális ÉP <input type="number" min={0} max={profile.hp} value={hp} onChange={e=>change({...c,familiar:{...f,hp:Math.min(profile.hp,Math.max(0,Math.floor(Number(e.target.value))))}})}/></label>
   <p>{profile.scores.map((n,i)=>["ERŐ","ÜGY","ÁLL","INT","BÖL","KAR"][i]+" "+n).join(" · ")}</p>
   <small>{invest?profile.notes.replace(/NF \d+/g,"NF "+dc):profile.notes}</small>
   {invest&&<select aria-label="Familiáris fizikai sebzése" value={energy} onChange={e=>setEnergy(e.target.value)}><option value="">Eredeti típus</option><option>nekrotikus</option><option>sugárzó</option></select>}
   {profile.attacks.map(a=><button type="button" key={a.name} disabled={!f.ready||busy||!hp} onClick={()=>strike(a)}>{a.name} +{a.bonus} · {a.dice} {invest&&energy||a.type}{a.extra?" + "+a.extra+" "+a.energy:""}</button>)}
   {f.ready&&<button type="button" disabled={busy} onClick={()=>change({...c,familiar:{...f,ready:false}})}>Támadás lezárása dobás nélkül</button>}
   <p role="status">{log}</p>
   </>}
   {order("attack","A familiáris a reakciójával egy támadást tehet.")}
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