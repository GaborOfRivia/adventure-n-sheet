import type {Dispatch,SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {dragonLevel,dragonIds,elements,isElement,wings} from "@/lib/dragonMagic";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {points} from "@/lib/sorcerer";
import type {SpellRule} from "@/types/rules";
import {spellDisplayName} from "@/lib/rules";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[];
  busy:boolean;cha:number;cast:(s:SpellRule)=>void};
export function DragonPanel({c,change,spells,busy,cha,cast}:Props){
  const n=dragonLevel(c), ids=dragonIds(c);
  const summon=spells.find(s=>s.id==="summon-dragon");
  const blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions??[]);
  return <section className="ddb-card">
    <strong>Sárkánymágia · +{n} max. ÉP</strong>
    <details className="book-management"><summary>Sárkányvarázslatok · {ids.length} állandó</summary>
      <p>{spells.filter(s=>ids.includes(s.id)).map(s=>spellDisplayName(s)).join(" · ")}</p>
    </details>
    {n>=6&&<label>Elemi affinitás
      <select value={c.dragonElement??""} disabled={busy} onChange={event=>{
        const key=event.target.value;
        if(isElement(key)&&(!c.dragonElement||window.confirm("Módosítod a karakter elemi affinitását?")))
          change(prev=>({...prev,dragonElement:key}));
      }}>
        <option value="" disabled>Válassz elemet</option>
        {Object.entries(elements).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select>
      {c.dragonElement&&<small> Ellenállás · egy sebzésdobásra {cha>=0?"+":""}{cha}</small>}
    </label>}
    {n>=14&&<details className="book-management"><summary>Sárkányszárnyak {c.wingRounds?"· 60 láb · "+Math.ceil(c.wingRounds/10)+" perc":""}</summary>
      {c.wingRounds?<><button type="button" onClick={()=>change(prev=>wings(prev,"dismiss"))}>Eltüntetés</button>
        {[1,10].map(m=><button type="button" key={m} onClick={()=>change(prev=>({...prev,wingRounds:Math.max(0,(prev.wingRounds??0)-10*m)}))}>−{m} perc</button>)}</>:
        <button type="button" disabled={blocked||wings(c,"activate")===c} onClick={()=>change(prev=>wings(prev,"activate"))}>Szárnyak · bónuszakció</button>}
      {c.wingsSpent&&<button type="button" disabled={blocked||points(c)<3} onClick={()=>change(prev=>wings(prev,"restore"))}>Visszatöltés · 3 pont</button>}
    </details>}
    {n>=18&&summon&&<div>
      <button type="button" disabled={blocked||c.dragonSummonSpent} onClick={()=>cast(summon)}>
        Sárkánytárs · {c.dragonSummonSpent?"elhasználva":"varázshely nélkül"}
      </button>
      <small>Anyagi összetevő nélkül. Varázshelyből az előkészített listán idézhetsz.</small>
    </div>}
  </section>;
}
