import type {Dispatch,SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {RollResult} from "@/lib/roller";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {bend,rangeFor,surgeTable,wildLevel} from "@/lib/wildMagic";
import {wildDie} from "@/lib/wildFlow";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;choice:number;
  select:(row:number)=>void;log:(r:RollResult)=>void};
export function WildPanel({c,change,busy,choice,select,log}:Props){
  const n=wildLevel(c);
  const blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions??[]);
  function luck(sign:number){
    if(blocked||bend(c)===c)return;
    const value=wildDie(1,4,sign>0?"Szerencsefordítás · hozzáadás":"Szerencsefordítás · levonás",log);
    change(prev=>({...bend(prev),wildNote:"A másik lény próbájának módosítója: "+(sign>0?"+":"−")+value}));
  }
  return <section className="ddb-card">
    <strong>Vad mágia</strong>
    {[
      ["Ismételt kitörés",c.wildRepeat],["Gyógyulás · 5 ÉP",c.wildHeal],
      ["Bónuszakciós varázslás",c.wildQuick],["Ellenállás minden sebzésre",c.wildResist],
      ["+2 VÉ · Varázslövedék elleni immunitás",c.wildShield]
    ].map(([label,rounds])=>rounds?<p key={label}>{label} · {rounds} kör</p>:null)}
    {c.wildNote&&<p role="status">{c.wildNote}</p>}
    <button type="button" disabled={blocked||c.tidesSpent} aria-pressed={!!c.tidesReady}
      onClick={()=>change(prev=>({...prev,tidesReady:!prev.tidesReady}))}>
      A káosz árja · {c.tidesSpent?"következő varázshelyes mágusvarázslat → kitörés":c.tidesReady?"előny bekapcsolva":"előny a következő próbára"}
    </button>
    {c.wildExtra&&<button type="button" disabled={blocked||!c.turnActionUsage?.action}
      onClick={()=>change(prev=>prev.wildExtra&&prev.turnActionUsage?.action?
        {...prev,wildExtra:false,turnActionUsage:{...prev.turnActionUsage,action:false}}:prev)}>Extra akció felhasználása</button>}
    {n>=6&&<details className="book-management"><summary>Szerencsefordítás · reakció · 1 pont</summary>
      <p>Másik látható lény d20-próbája után jelezd neki a módosítót.</p>
      {[1,-1].map(sign=><button type="button" key={sign} disabled={blocked||bend(c)===c} onClick={()=>luck(sign)}>{sign>0?"+":"−"}1d4</button>)}
    </details>}
    {n>=18&&<label>Megszelídített kitörés {c.tamedSpent?"· elhasználva":
      <select style={{maxWidth:"100%"}} value={choice} onChange={e=>select(Number(e.target.value))}>
        <option value={-1}>Normál dobás</option>
        {surgeTable.slice(0,24).map((text,i)=><option key={i} value={i}>{rangeFor(i)} · {text.slice(0,55)}</option>)}
      </select>}</label>}
    <details className="book-management"><summary>D100 · Kitöréstábla</summary>
      {surgeTable.map((text,i)=><p key={i}><strong>{rangeFor(i)}</strong> {text}</p>)}
    </details>
  </section>;
}
