import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import type {SpellRule} from "@/types/rules";
import {selectWizardSpecial,wizardBook,recoverWizard,studies} from "@/lib/wizard";

export function WizardBook({c,d,spells,change}:{c:Character;d:DerivedSheet;spells:SpellRule[];change:Dispatch<SetStateAction<Character>>}){
 const [plan,setPlan]=useState<number[]>([]);
 const [old,replace]=useState("");
 const {knownTricks,bonus,bonusLimit,canStudy,pool,limits:l,tricks,book,learned,prepared,rituals,canLearn,eligible,always,mastery,signatures}=wizardBook(c,spells);
 const ill=c.subclasses?.wizard==="illusionist"&&l.n>=3;
 const ev=c.subclasses?.wizard==="evoker";
 const seer=c.subclasses?.wizard==="diviner";
 const name=(id:string)=>pool.find(s=>s.id===id)?.name??id;
 const patch=(data:Partial<Character>)=>change(prev=>({...prev,...data}));
 function picker(title:string,options:SpellRule[],pick:(s:SpellRule)=>void){
   return <select value="" aria-label={title} onChange={e=>{
     const spell=options.find(s=>s.id===e.target.value);
     if(spell)pick(spell);
   }}><option value="">{title}</option>{options.map(s=><option key={s.id} value={s.id}>{s.level||"◇"} · {s.name}</option>)}</select>;
 }
 const free=pool.filter(s=>book.includes(s.id)&&!prepared.includes(s.id)&&!always.includes(s.id));
 const swap=prepared.includes(old)&&(c.wizardSwap||c.wizardPrepareOpen);
 return <details className="book-management" open={!book.length}>
   <summary>Varázskönyv · {book.length} bejegyzés · {prepared.length}/{l.prepared} előkészítve</summary>
   {l.n>=2&&<label>Tudós · szakértelem
     <select value={c.wizardStudy??""} onChange={e=>patch({wizardStudy:e.target.value})}>
       <option value="">Válassz jártasságot</option>
       {Object.entries(studies).filter(([id])=>d.skills[id]?.proficiency===1||id===c.wizardStudy).map(([id,title])=><option key={id} value={id}>{title}</option>)}
     </select>
   </label>}
   <fieldset><legend>Varázstrükkök · {tricks.length}/{l.tricks}</legend>
     {ill&&<div>Kisebb illúzió · hang és kép
       {knownTricks.has("minor-illusion")&&(c.illusionTrick&&always.includes(c.illusionTrick)?<p>Extra trükk · {name(c.illusionTrick)}</p>:
         picker("Extra varázstrükk",pool.filter(s=>!s.level&&!knownTricks.has(s.id)),s=>patch({illusionTrick:s.id})))}
     </div>}
     {tricks.map(id=><div key={id}>{name(id)} {c.wizardTrickSwap&&<button type="button" onClick={()=>patch({wizardTricks:tricks.filter(t=>t!==id),wizardTrickSwap:false})}>Csere</button>}</div>)}
     {tricks.length<l.tricks&&picker("Új varázstrükk",pool.filter(s=>!s.level&&!tricks.includes(s.id)&&!always.includes(s.id)),s=>patch({wizardTricks:[...tricks,s.id]}))}
   </fieldset>
   {ev&&l.n>=14&&<small>Túlcsatornázás · {c.overchannelUses?"Következő ár szintenként "+(c.overchannelUses+1)+"d12 nekrotikus sebzés":"Az első használat ingyenes"}</small>}
   {bonusLimit>0&&<fieldset><legend>{ill?"Az illúzió tudósa":ev?"Az evokáció tudósa":seer?"A jóslás tudósa":"A védelem tudósa"} · {bonus.length}/{bonusLimit}</legend>
     {bonus.map(id=><div key={id}>{name(id)}</div>)}
     {bonus.length<bonusLimit&&picker(ill?"Ingyenes illúzió":ev?"Ingyenes evokáció":seer?"Ingyenes jóslás":"Ingyenes abjuráció",pool.filter(canStudy),s=>patch(ill?{illusionSpells:[...bonus,s.id]}:ev?{evokerSpells:[...bonus,s.id]}:seer?{divinerSpells:[...bonus,s.id]}:{abjurerSpells:[...bonus,s.id]}))}
   </fieldset>}
   <fieldset><legend>Tanulás · {learned.length}/{l.book}</legend>
     {learned.length<l.book&&picker("Szintlépéssel tanult varázslat",pool.filter(canLearn),s=>patch({wizardLearned:[...learned,s.id]}))}
     {picker("Másolás külső forrásból",pool.filter(s=>s.level>0&&!book.includes(s.id)),s=>{
       if(window.confirm(s.name+" · "+2*s.level+" óra és "+50*s.level+" arany. A költséget külön számold el. Beírod a könyvbe?"))patch({wizardCopied:[...(c.wizardCopied??[]),s.id]});
     })}
     <details><summary>Bejegyzések · {book.length}</summary>{book.map(id=><div key={id}>{name(id)}{rituals.includes(id)?" · rituálé":""}</div>)}</details>
   </fieldset>
   {l.n>=18&&<fieldset><legend>Varázslat-mesterség</legend>
     <small>Mindig előkészítve · Alapszinten korlátlanul, varázshely nélkül.</small>
     {[1,2].map(rank=>{
       const current=mastery.find(id=>pool.some(s=>s.id===id&&s.level===rank));
       return <div key={rank}>
         {current&&<p>{rank}. szint · {name(current)}</p>}
         {(!current||c.wizardMasterySwap)&&picker(rank+". szint · "+(current?"Csere hosszú pihenő után":"Egy akciós varázslat"),
           pool.filter(s=>s.level===rank&&eligible(s)&&s.id!==current),s=>{
             if(window.confirm(s.name+" · "+(current?"Ezt követően a következő hosszú pihenőig nem cserélhetsz újra.":"Választod a varázslatot?")))change(prev=>selectWizardSpecial(prev,spells,s.id));
           })}
       </div>;
     })}
   </fieldset>}
   {l.n>=20&&<fieldset><legend>Védjegyvarázslatok · {signatures.length}/2</legend>
     {signatures.map(id=><p key={id}>{name(id)} · {c.wizardSignatureSpent?.includes(id)?"Pihenő szükséges":"1 ingyenes használat"}</p>)}
     {signatures.length<2&&picker("3. szintű varázslat",pool.filter(s=>s.level===3&&eligible(s)&&!signatures.includes(s.id)),s=>{
       if(window.confirm(s.name+" · Véglegesen védjegyvarázslatnak választod?"))change(prev=>selectWizardSpecial(prev,spells,s.id));
     })}
     <small>Mindig előkészítve · Rövid vagy hosszú pihenő után újra használhatók.</small>
   </fieldset>}
   <fieldset><legend>Előkészítés · {prepared.length}/{l.prepared}</legend>
     {prepared.map(id=><div key={id}>{name(id)} {(c.wizardSwap||c.wizardPrepareOpen)&&<button type="button" onClick={()=>replace(id===old?"":id)}>{id===old?"Mégse":"Csere"}</button>}</div>)}
     {(swap||prepared.length<l.prepared)&&picker(swap?name(old)+" helyett…":"Előkészítés a könyvből",free,s=>{
       patch({wizardPrepared:swap?prepared.map(id=>id===old?s.id:id):[...prepared,s.id],...(swap?{wizardSwap:false}:{})});replace("");
     })}
     {c.wizardSwap&&<small>Memorizálás · Egy varázslatot cserélhetsz.</small>}
     {c.wizardPrepareOpen&&<button type="button" onClick={()=>patch({wizardPrepareOpen:false})}>Előkészítés lezárása</button>}
     {!!rituals.length&&<p>Előkészítés nélkül, rituáléként · {rituals.map(name).join(", ")}</p>}
   </fieldset>
   <fieldset><legend>Arkán visszanyerés · {l.recovery} szint</legend>
     {c.wizardRecoverOpen&&!c.wizardRecovered?<div>
       {d.spellSlots.filter(s=>s.casterType==="spell"&&s.level<=5&&s.current<s.max).map(s=><button type="button" key={s.id} disabled={recoverWizard(c,d.spellSlots,[...plan,s.level])===c} onClick={()=>setPlan([...plan,s.level])}>+{s.level}. szint</button>)}
       <p>{plan.join(" + ")||"Válassz elhasznált varázshelyeket."}</p>
       <button type="button" onClick={()=>setPlan([])}>Törlés</button>
       <button type="button" disabled={recoverWizard(c,d.spellSlots,plan)===c} onClick={()=>{change(prev=>recoverWizard(prev,d.spellSlots,plan));setPlan([]);}}>Visszanyerés</button>
     </div>:<small>{c.wizardRecovered?"Hosszú pihenő szükséges.":"Rövid pihenő végén használható."}</small>}
   </fieldset>
 </details>;
}
