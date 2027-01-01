import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {SpellRule} from "@/types/rules";
import {spellDisplayName} from "@/lib/rules";
import {isWizardSpell} from "@/lib/eldritch-knight-spellbook";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {bank,limits,engineer,castRank,configure,prepareDynamo,recycle,discharge} from "@/lib/dynamo";

export function DynamoPanel({c,change,spells,cast,busy}:{c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[];cast:(s:SpellRule,i:number)=>void;busy:boolean}){
 const [swap,replace]=useState(""),[incoming,pick]=useState(""),[rank,setRank]=useState(1);
 const b=bank(c);
 if(!b)return null;
 const n=engineer(c),l=limits(n),ready=b.cells.filter(x=>!x.spent).length;
 const find=(id:string)=>spells.find(s=>s.id===id);
 const detect=find("detect-magic"),caught=find(incoming);
 const replacing=b.swap&&b.prepared.includes(swap)?swap:undefined;
 const blocked=busy||!c.hp.current||hasIncapacitatingCondition(c.conditions);
 const sorted=[...spells].sort((a,b)=>a.level-b.level||spellDisplayName(a).localeCompare(spellDisplayName(b),"hu"));
 const option=(s:SpellRule)=><option key={s.id} value={s.id}>{s.level}. · {spellDisplayName(s)}</option>;
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Varázsdinamók · {ready}/{l.count} · {l.rank}. szint</summary>
  <fieldset disabled={busy} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2">
   {detect&&<button type="button" disabled={blocked||castRank(c,-1,detect.id)===undefined} onClick={()=>cast(detect,-1)}>Spektrumelemző · Mágia érzékelése</button>}
   <details open={b.prepared.length<l.prepared}>
    <summary className="cursor-pointer">Előkészített varázslatok · {b.prepared.length}/{l.prepared}</summary>
    {b.prepared.map(id=>{
     const spell=find(id);
     return spell&&<div key={id}>{spellDisplayName(spell)} {b.swap&&<button type="button" onClick={()=>replace(swap===id?"":id)}>{swap===id?"Mégse":"Csere"}</button>}</div>;
    })}
    {(replacing||b.prepared.length<l.prepared)&&<select aria-label="Előkészítés" value="" onChange={e=>{
     const spell=find(e.target.value);
     if(spell){change(prev=>prepareDynamo(prev,spell,replacing));replace("")}
    }}><option value="">{replacing?"Csere erre…":"Varázslat hozzáadása…"}</option>
     {sorted.filter(s=>s.level>0&&s.level<=l.rank&&isWizardSpell(s)&&!b.prepared.includes(s.id)).map(option)}
    </select>}
   </details>
   <small>Rövid pihenő után a még töltött dinamókat állíthatod át. Hosszú pihenő után mindegyik újratöltődik és átállítható.</small>
   {b.cells.map((cell,i)=>{
    const spell=find(cell.id);
    return <div key={i} className="flex flex-wrap items-center gap-2 border-t pt-2">
     <strong>{i+1}.</strong>
     {cell.editable&&!cell.spent?<select aria-label={(i+1)+". dinamó"} value={cell.id} onChange={e=>{
      const id=e.target.value;change(prev=>configure(prev,i,id));
     }}><option value="" disabled>Beállítás…</option>
      {cell.captured!==undefined&&spell&&!b.prepared.includes(cell.id)&&option(spell)}
      {sorted.filter(s=>b.prepared.includes(s.id)).map(option)}
     </select>:<span>{spell?spellDisplayName(spell):"Üres"}</span>}
     {cell.captured!==undefined&&<span>Elfogva · {cell.captured}. szint</span>}
     {cell.spent?<span>Elhasználva</span>:<>
      {spell&&<button type="button" disabled={blocked} onClick={()=>cast(spell,i)}>Elmondás</button>}
      {n>=10&&<button type="button" disabled={blocked||c.turnActionUsage?.reaction} onClick={()=>{
       if(window.confirm("Egy látható lény 60 lábon belül rád ható varázslatot mondott?"))change(prev=>discharge(prev,i));
      }}>Ellenkisülés</button>}
     </>}
    </div>;
   })}
   {b.counter&&<button type="button" onClick={()=>change(prev=>prev.dynamo?{...prev,dynamo:{...prev.dynamo,counter:false}}:prev)}>Ellenkisülés · hatás lezárása</button>}
   {n>=14&&<details><summary className="cursor-pointer">Arkán újrahasznosítás · reakció</summary>
    <p>A téged célzó vagy a területén érintő varázslatot az elmondás szintjén foghatod el.</p>
    <select value={incoming} aria-label="Elfogott varázslat" onChange={e=>{pick(e.target.value);setRank(find(e.target.value)?.level??1)}}>
     <option value="">Varázslat…</option>{sorted.map(option)}
    </select>
    {caught&&<>
     <select value={rank} aria-label="Elfogott varázslat szintje" onChange={e=>setRank(Number(e.target.value))}>
      {Array.from({length:caught.level?10-caught.level:1},(_,i)=><option key={i} value={caught.level+i}>{caught.level+i}. szint</option>)}
     </select>
     {b.cells.map((cell,i)=><button type="button" key={i} disabled={blocked||recycle(c,i,caught,rank)===c} onClick={()=>{
      if(cell.spent||window.confirm("Felülírod a töltött dinamót?"))change(prev=>recycle(prev,i,caught,rank));
     }}>Elfogás · {i+1}.</button>)}
    </>}
   </details>}
  </fieldset>
 </details>;
}
