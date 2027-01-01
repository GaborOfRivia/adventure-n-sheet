import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {SpellRule} from "@/types/rules";
import {artisanSpells,artisanSpell,createOpus,recall,type Opus} from "@/lib/opus";
import {level} from "@/lib/craftsman";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;cast:(s:SpellRule,name:string,detail:string,store:boolean)=>void};
export function Artisan({c,change,busy,cast}:Props){
 const [id,pick]=useState("identify"),[name,target]=useState(""),[detail,note]=useState(""),[store,pack]=useState(false);
 const [item,select]=useState(""),[title,rename]=useState(""),[text,describe]=useState("");
 const [rarity,grade]=useState<Opus["rarity"]>("very-rare"),[requires,attune]=useState(true);
 const spell=artisanSpell(c,id)??artisanSpells[0],items=c.equipment??[],opus=items.find(e=>e.id===c.opus?.id);
 const fabric=spell.id==="fabricate",full=items.length>=200;
 function make(){
  const label=item?items.find(e=>e.id===item)?.name:title.trim();
  if(!label||!window.confirm(label+" legyen az egyszeri Főműved? A döntés pihenővel sem áll vissza."))return;
  const key=item||crypto.randomUUID();
  change(p=>createOpus(p,{id:key,rarity,requires},item?undefined:{id:key,name:label,description:text.trim(),slot:"other",quantity:1,weight:0,equipped:false,kind:"gear"}));
 }
 return <>
  <details><summary>Értő szem{level(c)>=15&&" és Gyártás"}</summary>
   <div className="grid gap-2">
    <select aria-label="Mesterember varázslata" value={spell.id} onChange={e=>{pick(e.target.value);target("");note("");pack(false)}}>
     {artisanSpells.filter(s=>artisanSpell(c,s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
    <small>Intelligencia · {spell.castingTime} · {spell.range} · {spell.duration} · varázshely és komponensek nélkül</small>
    <p>{spell.description}</p>
    <input aria-label="Cél vagy késztermék" placeholder={fabric?"Késztermék neve":"Cél neve vagy leírása"} list="artisan-items" value={name} maxLength={100} onChange={e=>target(e.target.value)}/>
    <datalist id="artisan-items">{items.map(e=><option key={e.id} value={e.name}/>)}</datalist>
    <input aria-label="Műhelynapló megjegyzése" placeholder={fabric?"Felhasznált alapanyag":spell.id==="identify"?"Piaci érték és tulajdonságok a mesélőtől":"Ismertetőjegyek"} value={detail} maxLength={180} onChange={e=>note(e.target.value)}/>
    {fabric&&<label><input type="checkbox" checked={store} onChange={e=>pack(e.target.checked)}/> Késztermék a felszerelésbe · az anyagot és súlyt kézzel vezesd</label>}
    <button type="button" disabled={busy||!name.trim()||fabric&&(!detail.trim()||store&&full)||c.barbarianRageActive} onClick={()=>{
     if(spell.level!==2&&!window.confirm("Eltelt a varázslási idő, és teljesültek a feltételek?"))return;
     cast(spell,name.trim(),detail.trim(),fabric&&store);
    }}>Elmondás</button>
    {!!c.craftNotes?.length&&<details><summary>Műhelynapló · utolsó 20 bejegyzés</summary>{c.craftNotes.map((s,i)=><p key={i}>{s}</p>)}</details>}
   </div>
  </details>
  {level(c)>=20&&<details><summary>Főmű {opus&&"· "+opus.name}</summary>
   <div className="grid gap-2">
    {c.opus?<>{opus?<>
     <strong>{c.opus.rarity==="legendary"?"Legendás":"Nagyon ritka"} · {c.opus.requires?"Ráhangolva, szabad hely felhasználása nélkül":"Nem igényel ráhangolódást"}</strong>
     <p>{opus.description}</p>
     <button type="button" disabled={busy||recall(c,true)===c} onClick={()=>{if(window.confirm("A Főmű veled azonos létsíkon van?"))change(p=>recall(p,true))}}>Magamhoz hívom · bónuszakció</button>
    </>:<p>A Főmű nincs a felszerelésben. Újat nem készíthetsz.</p>}</>:<>
     <select aria-label="Főmű tárgya" value={item} onChange={e=>select(e.target.value)}>
      <option value="">Új mágikus tárgy</option>{items.filter(e=>e.quantity===1&&!e.temporaryCraft&&e.kind!=="consumable").map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
     </select>
     {!item&&<><input aria-label="Főmű neve" placeholder="Főmű neve" maxLength={100} value={title} onChange={e=>rename(e.target.value)}/>
      <textarea aria-label="Főmű tulajdonságai" placeholder="Tulajdonságok és hatások" maxLength={1900} value={text} onChange={e=>describe(e.target.value)}/></>}
     <select aria-label="Ritkaság" value={rarity} onChange={e=>grade(e.target.value==="legendary"?"legendary":"very-rare")}><option value="very-rare">Nagyon ritka</option><option value="legendary">Legendás</option></select>
     <label><input type="checkbox" checked={requires} onChange={e=>attune(e.target.checked)}/> Ráhangolódást igényel</label>
     <small>Életedben csak te hangolódhatsz rá. A mágikus hatásokat kézzel kezeld.</small>
     <button type="button" disabled={busy||!item&&(!title.trim()||full)} onClick={make}>Főmű elkészítése · egyszeri</button>
    </>}
   </div>
  </details>}
 </>;
}
