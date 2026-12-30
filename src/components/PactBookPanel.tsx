import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {SpellRule} from "@/types/rules";
import {chooseSpell,pactMax,pactRank,useArcanum} from "@/lib/pactBook";
import {pactLimits,warlockLevel} from "@/lib/warlock";
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[];busy:boolean;cast:(spell:SpellRule)=>void};
export function PactBookPanel({c,change,spells,busy,cast}:Props){
 const [old,swap]=useState(""),[pick,select]=useState("");
 const limits=pactLimits(c),level=warlockLevel(c);
 const rows=spells.filter(s=>pactRank(s.id)===s.level).sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,"hu"));
 const available=rows.filter(s=>chooseSpell(c,s.id,old)!==c);
 const chosen=available.find(s=>s.id===pick);
 const known=[...(c.pactTricks??[]),...(c.pactPrepared??[]),...(c.arcana??[])];
 return <details className="book-management">
   <summary>Paktummágia · {c.pactPrepared?.length??0}/{limits.prepared} előkészítve</summary>
   <small>Legfeljebb {pactMax(c)}. szintű varázslatok. A patrónussal való kapcsolat külön jár.</small>
   {level>1&&<select aria-label="Paktummágia szintlépéskori cseréje" value={old} onChange={e=>{swap(e.target.value);select("")}}>
    <option value="">Új választás vagy csere…</option>
    {rows.filter(s=>known.includes(s.id)).map(s=><option key={s.id} value={s.id} disabled={!rows.some(x=>chooseSpell(c,x.id,s.id)!==c)}>{s.level||"Trükk"} · {s.name}</option>)}
   </select>}
   {available.length>0&&<>
    <select value={chosen?.id??""} aria-label="Új paktumvarázslat" onChange={e=>select(e.target.value)}>
     <option value="">Válassz varázslatot…</option>
     {available.map(s=><option key={s.id} value={s.id}>{s.level>=6?"Arkánum · ":""}{s.level||"Trükk"} · {s.name}</option>)}
    </select>
    {chosen&&<><p>{chosen.castingTime} · {chosen.range} · {chosen.duration}{chosen.concentration?" · Koncentráció":""}</p>
    <p>{chosen.description}</p>
    <button type="button" disabled={busy} onClick={()=>{change(prev=>chooseSpell(prev,chosen.id,old));swap("");select("")}}>{old?"Csere":chosen.level>=6?"Arkánum kiválasztása":"Megtanulás"}</button></>}
   </>}
   {rows.filter(s=>c.pactPrepared?.includes(s.id)).map(s=><details key={s.id}><summary>{s.level}. · {s.name}</summary>{s.description}</details>)}
   {limits.arcana.length>0&&<fieldset><legend>Misztikus arkánum</legend>
     {limits.arcana.map(rank=>{
       const spell=rows.find(s=>s.level===rank&&c.arcana?.includes(s.id));
       return spell?<details key={rank}><summary>{rank}. · {spell.name}{c.arcanaSpent?.includes(rank)?" · elhasználva":""}</summary>
       <p>{spell.castingTime} · {spell.range} · {spell.duration}{spell.concentration?" · Koncentráció":""}</p>
       <p>{spell.description}</p><small>{spell.components?.materialDescription}</small>
       <button type="button" disabled={busy||useArcanum(c,spell.id)===c} onClick={()=>cast(spell)}>Varázslás hely nélkül</button></details>:<p key={rank}>{rank}. szint · Válassz fent arkánumot</p>;
     })}
   </fieldset>}
 </details>;
}