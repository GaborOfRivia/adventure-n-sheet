import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSpellSlot} from "@/lib/engine";
import {canSummon,duplicate,illusionist,phantasms,realize,tangible} from "@/lib/illusionist";
import type {SpellRule} from "@/types/rules";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;slots:DerivedSpellSlot[];spells:SpellRule[];busy:boolean;cast:(s:SpellRule)=>void};
export function IllusionistPanel({c,change,slots,spells,busy,cast}:Props){
 const n=illusionist(c),blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const [notice,note]=useState("");
 const sources=tangible(c);
 return <details className="book-management">
   <summary>Illuzionista{c.duplicateUsed?" · Képmás felhasználva":""}</summary>
   <small>Illúzió · szóbeli összetevő nélkül · 10 lábtól +60 láb</small>
   {n>=6&&<fieldset><legend>Káprázatlények · fél ÉP</legend>
     {spells.filter(s=>phantasms.includes(s.id)).map(s=><button type="button" key={s.id}
       disabled={blocked||!canSummon(c,s.id)} onClick={()=>cast(s)}>
       {s.name} · {canSummon(c,s.id)?"varázshely nélkül":"hosszú pihenő szükséges"}
     </button>)}
     {c.concentrationSpell?.spectralHp&&<p>{c.concentrationSpell.name} · {c.concentrationSpell.spectralHp} kezdő ÉP</p>}
   </fieldset>}
   {n>=10&&<fieldset><legend>Illuzórikus más</legend>
     <button type="button" disabled={blocked||duplicate(c)===c} onClick={()=>{
       if(!window.confirm("Egy támadódobással eltaláltak? A képmás egy reakcióért felfogja a találatot."))return;
       change(prev=>duplicate(prev));note("A támadás célt tévesztett. Ne vond le a sebzést.");
     }}>Találat kivédése · reakció</button>
     {c.duplicateUsed&&<select value="" aria-label="Képmás visszatöltése" disabled={busy} onChange={e=>{
       const slot=slots.find(s=>s.id===e.target.value);
       if(slot){change(prev=>duplicate(prev,slot));note("A képmás ismét elérhető, ha van reakciód.");}
     }}><option value="">Visszatöltés varázshelyből</option>
       {slots.filter(s=>duplicate(c,s)!==c).map(s=><option key={s.id} value={s.id}>{s.level}. szint · {s.current}/{s.max}{s.casterType==="pact"?" · paktum":""}</option>)}
     </select>}
     {notice&&<p role="status">{notice}</p>}
   </fieldset>}
   {n>=14&&<fieldset><legend>Illuzórikus valóság · bónuszakció</legend>
     {!sources.length&&<small>Aktív, varázshellyel elmondott illúzió szükséges.</small>}
     {sources.map(s=><button key={s.spellId} type="button" disabled={blocked||!c.fighterChampionTurnStarted||c.turnActionUsage?.bonusAction} onClick={()=>{
       const name=window.prompt("Melyik élettelen, nem mágikus tárgyat teszed valóságossá az illúzióból?");
       if(name?.trim())change(prev=>realize(prev,s.spellId,name));
     }}>{s.name} · tárgy valóságossá tétele</button>)}
     {!!sources.length&&!c.fighterChampionTurnStarted&&<small>A saját körödben használhatod.</small>}
     {c.realObjects?.map((o,i)=><p key={i}>{o.name} · {o.rounds} kör · Nem okozhat sebzést vagy állapotot.</p>)}
   </fieldset>}
 </details>;
}
