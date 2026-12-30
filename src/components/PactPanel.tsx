import type {Dispatch,SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {warlockLevel,pactLimits,finishRite,recoverable,contactPatron} from "@/lib/warlock";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;notice:(msg:string)=>void};
export function PactPanel({c,d,change,busy,notice}:Props){
  const n=warlockLevel(c),limits=pactLimits(c);
  const slot=d.spellSlots.find(s=>s.id==="pact-slot");
  if(!slot||!n)return null;
  const blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions??[]);
  const amount=recoverable(c,slot);
  return <section className="ddb-card">
    <strong>Paktummágia · {slot.current}/{slot.max} hely · {slot.level}. szint</strong>
    <details className="book-management"><summary>Szint szerinti keretek</summary>
      <p>{limits.invocations} tiltott fohász · {limits.cantrips} varázstrükk · {limits.prepared} előkészített varázslat</p>
      {limits.arcana.length>0&&<p>Misztikus arkánumok · {limits.arcana.join("., ")}. szint</p>}
      <p>Rövid és hosszú pihenő után minden paktumhely visszatér.</p>
    </details>
    {n>=2&&<button type="button" disabled={blocked||!amount} onClick={()=>{
      if(!window.confirm("Befejezted az egyperces rítust? Visszanyert paktumhelyek száma: "+amount))return;
      change(prev=>finishRite(prev,slot,d.abilities.cha.modifier));
    }}>Mágikus fortély · {c.pactRiteSpent?"elhasználva":amount?"+"+amount+" hely":"minden hely elérhető"}</button>}
    {n>=9&&<details className="book-management"><summary>Kapcsolat a patrónussal</summary>
      <p>Egyperces varázslás után egy perced van legfeljebb öt kérdésre. A patrónusnak szóló ingyenes kapcsolatfelvételnél az Intelligencia-mentő automatikusan sikerül.</p>
      <button type="button" disabled={blocked||contactPatron(c)===c} onClick={()=>{
        if(!window.confirm("Befejezted az egyperces kapcsolatfelvételt a patrónusoddal?"))return;
        change(contactPatron);
        notice("Kapcsolat a patrónussal · Sikeres mentő, legfeljebb öt kérdés egy perc alatt. Varázshely nem fogyott.");
      }}>{c.patronContactSpent?"Hosszú pihenő után újra elérhető":"Kapcsolatfelvétel varázshely nélkül"}</button>
    </details>}
  </section>;
}
