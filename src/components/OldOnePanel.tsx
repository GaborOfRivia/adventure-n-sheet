import {hasIncapacitatingCondition} from "@/lib/engine";
import {recentTargets} from "./monkTargets";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {bond,oldLevel,oldSpells,rechargeSight} from "@/lib/oldOne";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;spells:{id:string;name:string}[]};
export function OldOnePanel({c,d,change,spells}:Props){
 const [target,setTarget]=useState(""),[id,select]=useState("");
 const rows=recentTargets(c.linkedMiniId);
 const selected=rows.find(row=>row.id===id);
 const blocked=hasIncapacitatingCondition(c.conditions)?"Cselekvőképtelen vagy.":
   c.turnActionUsage?.bonusAction?"A bónuszakciódat már felhasználtad.":"";
 const ready=!blocked&&(id?!!selected&&selected.distance<=30:!!target.trim());
 const n=oldLevel(c),cha=d.abilities.cha.modifier;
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
 {n>=10&&<p>Hex · A választott tulajdonság mentőire is hátrány jár. Gondolatpajzs · Az ÉP ± menüben a teljes pszichikai sebzést add meg. A visszasebzést a támadó lapján kell rögzíteni.</p>}
 {n>=14&&<p>Szolga teremtése · 1 perc koncentráció nélkül · {n+cha} ideiglenes ÉP. Hex ellen körönként az első találat extra pszichikai sebzést okoz.</p>}
 </details>;
}
