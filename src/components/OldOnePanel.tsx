import {assignHex,thrallReady} from "@/lib/oldOne";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {recentTargets} from "./monkTargets";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {bond,oldLevel,oldSpells,rechargeSight} from "@/lib/oldOne";

type Props={hit:()=>void;c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;spells:{id:string;name:string}[]};
export function OldOnePanel({c,d,change,spells,hit}:Props){
 const [target,setTarget]=useState(""),[id,select]=useState("");
 const rows=recentTargets(c.linkedMiniId);
 const selected=rows.find(row=>row.id===id);
 const blocked=hasIncapacitatingCondition(c.conditions)?"Cselekvőképtelen vagy.":
   c.turnActionUsage?.bonusAction?"A bónuszakciódat már felhasználtad.":"";
 const ready=!blocked&&(id?!!selected&&selected.distance<=30:!!target.trim());
 const n=oldLevel(c),cha=d.abilities.cha.modifier;
 const servant=c.activeSpellEffects?.find(e=>e.spellId==="summon-aberration"&&e.thrallTemp!==undefined);
 const hex=c.concentrationSpell?.spellId==="hex"?c.concentrationSpell:undefined;
 const slot=d.spellSlots.find(s=>s.id==="pact-slot");
 function connect(failed?:boolean){
   if(!ready)return;
   const name=selected?.name??target.trim();
   if(!window.confirm(name+" · Látod a lényt 30 lábon belül? A kapcsolat egy bónuszakcióba kerül."+
     (c.awakenedRounds?" Az előző kapcsolat megszűnik.":"")))return;
   change(prev=>hasIncapacitatingCondition(prev.conditions)?prev:bond(prev,name,failed,selected?.distance));
   select("");
   setTarget("");
 }
 return <details className="book-management">
 <summary>Ősi entitás{c.awakenedRounds?" · "+c.mindTarget+" · "+c.awakenedRounds+" kör":""}</summary>
 <p>{oldSpells(c).map(id=>spells.find(s=>s.id===id)?.name??id).join(" · ")}</p>
 <fieldset><legend>Éber elme · bónuszakció · {n} perc · {Math.max(1,cha)} mérföld</legend>
 {!!c.awakenedRounds&&<p role="status">{c.mindTarget} · {c.awakenedRounds} kör
 {n>=6&&c.mindEdge?" · Támadáskor erősítsd meg a célpontot az előnyhöz. Ő hátránnyal támad téged.":""}</p>}
 {blocked&&<p role="status">{blocked}</p>}
 {(rows.length>0||id)&&<label>Célpont a térképről
 <select value={id} onChange={e=>select(e.target.value)}>
 <option value="">Kézi megadás</option>
 {rows.map(row=><option key={row.id} value={row.id} disabled={row.distance>30}>
 {row.name} · {Math.ceil(row.distance)} láb</option>)}
 </select></label>}
 {!id&&<input maxLength={80} aria-label="Kapcsolat célpontja" placeholder="Látható lény 30 lábon belül" value={target} onChange={e=>setTarget(e.target.value)}/>}
 <button type="button" disabled={!ready} onClick={()=>connect()}>Kapcsolódás</button>
 {n>=6&&<><p>Harc előrelátással · kapcsolódás BÖL mentővel · NF {8+d.proficiencyBonus+cha}</p>
 {c.sightSpent?<button type="button" disabled={rechargeSight(c,slot)===c} onClick={()=>change(prev=>rechargeSight(prev,slot))}>Visszatöltés · 1 paktumhely</button>:<>
 <button type="button" disabled={!ready} onClick={()=>connect(false)}>Sikeres mentő</button>
 <button type="button" disabled={!ready} onClick={()=>connect(true)}>Sikertelen mentő</button></>}</>}
 </fieldset>
 <p>A varázslat sebzését pszichikaira válthatod. Bűbájhoz és illúzióhoz elhagyhatod a szót és a mozdulatot. Csak boszorkánymester-varázslatokra érvényes.</p>
 {n>=10&&<p>Tiltott átok · {hex?.hexAbility??'A választott tulajdonság'} próbáira és mentőire hátrány jár. Gondolatpajzs · Az ÉP ± menüben a teljes pszichikai sebzést add meg. A visszasebzést a támadó lapján kell rögzíteni.</p>}
 {n>=14&&<fieldset><legend>Szolga teremtése</legend>
 {servant?<><p>{Math.ceil(servant.remainingSeconds/6)} kör · {servant.thrallTemp} ideiglenes ÉP</p>
 <button type="button" onClick={()=>{
   const amount=Number(window.prompt("A szolgát ért sebzés"));
   if(Number.isSafeInteger(amount)&&amount>0)change(prev=>({...prev,activeSpellEffects:prev.activeSpellEffects?.map(e=>e.spellId===servant.spellId&&e.thrallTemp!==undefined?{...e,thrallTemp:Math.max(0,e.thrallTemp-amount)}:e)}));
 }}>Ideiglenes ÉP csökkentése</button>
 {hex?<button type="button" disabled={!thrallReady(c)} onClick={hit}>{hex.thrallHit?"Ebben a körben már felhasználtad":"Rontás · első találat +1d6 pszichikai"}</button>:<small>Az extra sebzéshez aktív Rontás kell.</small>}</>:<small>Idézéskor választható · 1 perc koncentráció nélkül · {n+cha} ideiglenes ÉP</small>}
 </fieldset>}
 </details>;
}

export function HexTarget({c,change,roll,busy}:Pick<Props,"c"|"change">&{roll:(crit:boolean)=>void;busy:boolean}){
 const [id,select]=useState("");
 const [name,edit]=useState("");
 const rows=recentTargets(c.linkedMiniId);
 const selected=rows.find(row=>row.id===id);
 const target=id?selected?.name??"":name.trim();
 const previous=c.concentrationSpell?.targetNames?.[0];
 const blocked=busy||(!previous&&!!selected&&selected.distance>90)||hasIncapacitatingCondition(c.conditions)||!!(previous&&c.turnActionUsage?.bonusAction);
 function apply(){
   if(previous&&!window.confirm(previous+" egy korábbi körben 0 ÉP-re esett? Az átok áthelyezése egy bónuszakcióba kerül. Új célpont: "+target))return;
   change(current=>current.concentrationSpell!==c.concentrationSpell||hasIncapacitatingCondition(current.conditions)
     ?current:assignHex(current,target,!!previous,selected?.id));
 }
 return <details className="book-management">
   <summary>Rontás · {previous??"Célpont rögzítése"}</summary>
   <p>{c.concentrationSpell?.hexAbility} · {oldLevel(c)>=10?"Hátrány a próbákra és a mentődobásokra":"Hátrány a próbákra"}</p>
   {previous&&<div>
     <button type="button" disabled={busy} onClick={()=>roll(false)}>Találat · +1d6 nekrotikus</button>
     <button type="button" disabled={busy} onClick={()=>roll(true)}>Kritikus · +2d6</button>
   </div>}
   {(rows.length>0||id)&&<select aria-label="Az átok célpontja" value={id} onChange={e=>select(e.target.value)}>
     <option value="">Kézi megadás</option>
     {rows.map(row=><option key={row.id} value={row.id} disabled={!previous&&row.distance>90}>{row.name} · {Math.ceil(row.distance)} láb</option>)}
   </select>}
   {!id&&<input maxLength={80} aria-label="Az átkozott lény neve" value={name} onChange={e=>edit(e.target.value)}/>}
   <button type="button" disabled={blocked||assignHex(c,target,!!previous,selected?.id)===c} onClick={apply}>
     {previous?"Áthelyezés · bónuszakció":"Célpont rögzítése"}
   </button>
 </details>
}
