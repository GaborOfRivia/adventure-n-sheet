import { useState, type Dispatch, type SetStateAction } from "react";
import type { Character } from "@/lib/character";
import type { SpellRule } from "@/types/rules";
import { hasIncapacitatingCondition } from "@/lib/engine";
import { spellDisplayName } from "@/lib/rules";
import { choose, selection, steal, trickLevel } from "@/lib/arcane-trickster";

type Props = { c: Character; spells: SpellRule[]; change: Dispatch<SetStateAction<Character>>; dc: number };

export function TrickBook({c,spells,change,dc}: Props) {
  return <section className="ddb-spellbook">
    <strong>Misztikus csaló · Intelligencia · NF {dc}</strong>
    <p>Máguskezek · állandó · Arkán fókusz</p>
    {trickLevel(c)>=9 && <p>Mágikus rajtaütés · Ha láthatatlanul varázsolsz a célpontra, ebben a körödben hátránnyal dobja a mentőit a varázslat ellen.</p>}
    {[true,false].map(kind => {
      const {limit,chosen,options,replace} = selection(c,spells,kind);
      return <details key={String(kind)} className="book-management">
        <summary>{kind?"Varázstrükkök":"Előkészített varázslatok"} · {chosen.length}/{limit}</summary>
        {options.filter(s=>chosen.includes(s.id)).map(s=><p key={s.id}>{spellDisplayName(s)}</p>)}
        {replace && <small>Zsiványszintenként egy csere. A választás azonnal mentődik.</small>}
        {options.filter(s=>!chosen.includes(s.id)).sort((a,b)=>a.level-b.level || spellDisplayName(a).localeCompare(spellDisplayName(b),"hu")).map(s=>
          <details key={s.id} className="ddb-spellbook-details">
            <summary>{s.level ? s.level+". · " : ""}{spellDisplayName(s)}</summary>
            <p>{s.description}</p>
            {chosen.length<limit && <button type="button" onClick={()=>change(prev=>choose(prev,spells,kind,s.id))}>Kiválasztás</button>}
            {replace && chosen.length>0 && <select aria-label="Lecserélendő varázslat" value="" onChange={e=>{
              const old=e.target.value;
              if(old) change(prev=>choose(prev,spells,kind,s.id,old));
            }}><option value="">Csere erre…</option>{options.filter(o=>chosen.includes(o.id)).map(o=>
              <option key={o.id} value={o.id}>{spellDisplayName(o)} helyett</option>)}</select>}
          </details>)}
      </details>;
    })}
  </section>;
}

export function TrickActions({c,spells,change,dc,maxSlot,castHand,busy}: Props & {
  maxSlot:number; castHand:()=>void; busy:boolean;
}) {
  const [id,pick]=useState("");
  const [note,report]=useState("");
  const spell=spells.find(s=>s.id===id);
  const stolen=spells.find(s=>s.id===c.trickStolen);
  const blocked=busy || c.hp.current<=0 || hasIncapacitatingCondition(c.conditions);
  const n=trickLevel(c);
  function resolve(failed:boolean){
    if(!spell || blocked) return;
    const next=steal(c,spell,maxSlot,failed);
    if(next===c) return;
    change(next);
    report(!failed?"Sikeres mentő · A varázslat hatása megmarad.":next.trickSpent?"A varázslat rád nem hat.":"Rád nem hat, de ezt a varázslatot nem tudod ellopni.");
  }
  return <details className="book-management">
    <summary>Misztikus csaló · NF {dc}{c.trickHand?" · Aktív kéz":""}</summary>
    <p>Bűvészkéz · A kéz láthatatlan is lehet. Kézügyességpróbához is használhatod.</p>
    <button type="button" disabled={blocked||c.turnActionUsage?.bonusAction} onClick={castHand}>Máguskezek · Bónuszakció</button>
    {c.trickHand && <>
      <button type="button" disabled={blocked||c.turnActionUsage?.bonusAction} onClick={()=>change(prev=>prev.turnActionUsage?.bonusAction?prev:{
        ...prev,turnActionUsage:{action:prev.turnActionUsage?.action??false,reaction:prev.turnActionUsage?.reaction??false,bonusAction:true}
      })}>Irányítás · Bónuszakció</button>
      <button type="button" onClick={()=>change(prev=>({...prev,trickHand:false}))}>Kéz lezárása · 1 perc</button>
      {n>=13&&<p>Buktatáskor a kéztől 5 lábon belül egy másik célpontot is választhatsz.</p>}
    </>}
    {n>=17&&<details><summary>Varázstolvaj · {c.trickSpent?"Kimerítve":"Reakció"}</summary>
      <p>Ha a varázslat téged céloz vagy a hatóterületén vagy, a varázsló Intelligencia-mentőt dob. NF {dc}.</p>
      {!c.trickSpent && <><select aria-label="Beérkező varázslat" value={id} onChange={e=>{pick(e.target.value);report("")}}>
        <option value="">Varázslat kiválasztása</option>
        {spells.map(s=><option key={s.id} value={s.id}>{spellDisplayName(s)} · {s.level}</option>)}
      </select>
      <button type="button" disabled={!spell||blocked||c.turnActionUsage?.reaction} onClick={()=>resolve(false)}>Sikeres mentő</button>
      <button type="button" disabled={!spell||blocked||c.turnActionUsage?.reaction} onClick={()=>resolve(true)}>Sikertelen mentő</button></>}
      <p role="status">{note}</p>
      {stolen&&<><p>{spellDisplayName(stolen)} · 8 játékórára előkészítve. Az eredeti varázsló addig nem használhatja.</p>
        <button type="button" onClick={()=>change(prev=>({...prev,trickStolen:undefined}))}>Letelt a 8 óra</button></>}
    </details>}
  </details>;
}
