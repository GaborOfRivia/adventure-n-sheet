import {useState,useRef,type Dispatch,type SetStateAction} from "react";
import {DAMAGE_TYPES,type DamageType,type Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {fiendLevel,blessing,fiendSpells,chooseWard,hurl,restoreHurl,darkLuck} from "@/lib/fiend";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;d:DerivedSheet;busy:boolean;
 labels:Record<DamageType,string>;spells:{id:string;name:string}[];roll:()=>Promise<number|undefined>};
export function FiendPanel({c,d,change,spells,labels,roll,busy}:Props){
 const n=fiendLevel(c),cha=d.abilities.cha.modifier,dc=8+d.proficiencyBonus+cha;
 const slot=d.spellSlots.find(s=>s.id==="pact-slot");
 const [note,show]=useState(""),[enemy,setEnemy]=useState(""),[isFiend,mark]=useState(false);
 const lock=useRef(false);
 function claim(own:boolean){
   if(!window.confirm(own?"Te csökkentetted egy ellenség ÉP-jét nullára?":"Más csökkentette egy tőled legfeljebb 10 lábra lévő ellenség ÉP-jét nullára?"))return;
   change(prev=>blessing(prev,cha,own,10));
   show("A Sötét Úr áldása · "+blessing(c,cha,own,10).hp.temp+" ideiglenes ÉP marad.");
 }
 async function banish(failed:boolean){
   if(lock.current||busy||hurl(c)===c||!window.confirm("Most találtál el egy lényt támadódobással? A célpont Karizma-mentője "+(failed?"sikertelen":"sikeres")+" volt."))return;
   lock.current=true;
   try{
    const amount=failed&&!isFiend?await roll():0;
    if(amount===undefined)return;
    change(hurl);
    show((enemy.trim()||"Célpont")+" · "+(!failed?"Sikeres mentő, nincs hatás.":(isFiend?"Alvilági lény, nem sebződik.":amount+" pszichikai sebzés.")+" Eltűnik, és a következő köröd végéig cselekvésképtelen. Akkor az eredeti vagy a legközelebbi üres helyre tér vissza."));
   }finally{lock.current=false}
 }
 return <details className="book-management">
 <summary>Pokoli patrónus{n>=6?" · Szerencse "+darkLuck(c,cha)+"/"+Math.max(1,cha):""}</summary>
 <p>{fiendSpells(c).map(id=>spells.find(s=>s.id===id)?.name).join(" · ")}</p>
 <fieldset disabled={busy}><legend>A Sötét Úr áldása · {Math.max(1,n+cha)} ideiglenes ÉP</legend>
 <button type="button" onClick={()=>claim(true)}>Én győztem le</button>
 <button type="button" onClick={()=>claim(false)}>Más győzte le · 10 lábon belül</button></fieldset>
 {n>=6&&<p>A Sötét Úr szerencséje · Próbák és mentők után választhatsz +1d10-et.</p>}
 {n>=10&&<label>Pokoli ellenállás
 <select disabled={busy||!!c.fiendWard&&!c.wardOpen} value={c.fiendWard??""} onChange={e=>{
   const type=DAMAGE_TYPES.find(x=>x===e.target.value);
   if(type&&window.confirm("A következő pihenőig ezt választod? "+labels[type]))change(prev=>chooseWard(prev,type));
 }}>
 <option value="">Válassz sebzéstípust…</option>
 {DAMAGE_TYPES.filter(t=>t!=="force").map(t=><option key={t} value={t}>{labels[t]}</option>)}
 </select></label>}
 {n>=14&&<fieldset disabled={busy}><legend>Pokoli száműzetés · KAR mentő NF {dc}</legend>
 {c.hurlSpent?<button type="button" disabled={restoreHurl(c,slot)===c} onClick={()=>change(prev=>restoreHurl(prev,slot))}>Visszatöltés · 1 paktumhely</button>:c.hurlTurn?<p>Ebben a körben már használtad.</p>:<>
 <input aria-label="Eltalált lény" value={enemy} onChange={e=>setEnemy(e.target.value)} placeholder="Célpont (opcionális)"/>
 <label><input type="checkbox" checked={isFiend} onChange={e=>mark(e.target.checked)}/> Alvilági lény (Fiend)</label>
 <button type="button" onClick={()=>banish(false)}>Sikeres mentő</button>
 <button type="button" onClick={()=>banish(true)}>Sikertelen mentő{isFiend?"":" · 8d10"}</button></>}</fieldset>}
 {note&&<p role="status">{note}</p>}
 </details>;
}