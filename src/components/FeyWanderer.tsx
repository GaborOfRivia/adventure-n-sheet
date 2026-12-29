import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {SKILLS} from "@/lib/rules";
import type {SpellRule} from "@/types/rules";

export const feyLevel=(c:Character)=>c.subclasses?.ranger==="fey-wanderer"?(c.classLevels.find(row=>row.classId==="ranger")?.level??0):0;
export const gifts=["Pihenéskor illuzórikus lepkék vesznek körül.","Hajnalban virágok nyílnak a hajadban.","Nyugtató illat leng körül.","Árnyékod táncol, amikor senki sem nézi.","Szarvad vagy agancsod nő.","Hajnalonként megváltozik a hajad és a bőröd színe."];
export function dread(c:Character,id:string){
  const n=feyLevel(c);
  if(n<3||!id.trim()||c.feyHits?.includes(id))return "";
  return n>=11?"1d6":"1d4";
}
export function feyPool(c:Character,id:string){
  const n=feyLevel(c);
  if(id==="summon-fey"&&n>=11)return "fey-wanderer.fey-reinforcements";
  if(id==="misty-step"&&n>=15)return "fey-wanderer.misty-wanderer";
}
export function feySpell(c:Character,s:SpellRule,brief:boolean):SpellRule{
  if(feyLevel(c)<11||s.id!=="summon-fey")return s;
  return {...s,components:{...s.components,material:false,materialDescription:""},
    ...(brief?{duration:"1 perc",concentration:false}:{})};
}
type Row={id:string;name:string;distance:number};
const inRange=(t:Row)=>!!t.id&&Number.isFinite(t.distance)&&t.distance>=0&&t.distance<=120;
export function twist(c:Character,source:Row,target:Row):Character{
  if(feyLevel(c)<7||c.turnActionUsage?.reaction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions)||
    !inRange(source)||!inRange(target)||source.id===target.id||target.id==="self")return c;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function FeyPanel({c,d,change,rows,busy,spells,cast,target,select,ward,protect}:{
  c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;rows:Row[];busy:boolean;spells:SpellRule[];
  cast:(s:SpellRule)=>void;target:string;select:(id:string)=>void;ward:boolean;protect:(on:boolean)=>void;
}){
  const n=feyLevel(c);
  const [from,setFrom]=useState("self"),[to,setTo]=useState(""),[fear,setFear]=useState(false),[notice,say]=useState("");
  const pool=rows.filter(inRange);
  const source=from==="self"?{id:"self",name:c.name,distance:0}:pool.find(t=>t.id===from);
  const victim=pool.find(t=>t.id===to);
  if(n<3)return null;
  return <details className="ddb-card"><summary>Tündérvándor · Karizma-próbák +{d.feyGlamour}</summary>
    <div className="ddb-feature-controls">
      <label>Jártasság <select value={c.feySkill??""} onChange={e=>{
        const feySkill=e.target.value;change(prev=>({...prev,feySkill}));
      }}><option value="">Válassz képzettséget</option>
      {SKILLS.filter(s=>["deception","performance","persuasion"].includes(s.id)).map(s=>
        <option key={s.id} value={s.id} disabled={!!d.skills[s.id]?.proficiency&&c.feySkill!==s.id}>{s.name}</option>)}</select></label>
      <label>Tündérvilági ajándék <select value={c.feyGift??0} onChange={e=>{
        const feyGift=Number(e.target.value);change(prev=>({...prev,feyGift}));
      }}><option value={0}>Válassz ajándékot</option>{gifts.map((g,i)=><option key={g} value={i+1}>{i+1}. {g}</option>)}</select></label>
      <label>Rémítő csapások <select value={target} onChange={e=>select(e.target.value)}>
        <option value="">Nincs extra sebzés</option>
        {rows.map(t=><option key={t.id} value={t.id} disabled={!dread(c,t.id)}>{t.name} · {dread(c,t.id)||"felhasználva"}</option>)}
      </select></label>
      <input placeholder="Vagy célpont neve kézzel" aria-label="Kézi célpont" maxLength={70} value={target.startsWith("manual:")?target.slice(7):""}
        onChange={e=>select(e.target.value?"manual:"+e.target.value:"")}/>
      <small>A következő fegyversebzéshez adódik. Célpontonként egyszer, körönként.</small>
      {!!c.feyHits?.length&&<button type="button" onClick={()=>change(prev=>({...prev,feyHits:[]}))}>Másik lény köre kezdődött</button>}
      {n>=7&&<>
        <label><input type="checkbox" checked={ward} onChange={e=>protect(e.target.checked)}/>Következő mentő bűvölés vagy félelem ellen · előny</label>
        <details><summary>Bűvös fordulat · Reakció</summary>
          <label>Sikeresen mentett <select value={from} onChange={e=>setFrom(e.target.value)}><option value="self">Én</option>
            {pool.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label>Másik lény <select value={to} onChange={e=>setTo(e.target.value)}><option value="">120 lábon belül</option>
            {pool.map(t=><option key={t.id} value={t.id} disabled={from===t.id}>{t.name}</option>)}</select></label>
          <label><input type="checkbox" checked={fear} onChange={e=>setFear(e.target.checked)}/>Bűvölés helyett félelem</label>
          <button type="button" disabled={busy||!source||!victim||twist(c,source,victim)===c} onClick={()=>{
            if(!source||!victim||!window.confirm("Sikeres mentő történt bűvölés vagy félelem ellen, és látod az érintett lényeket?"))return;
            change(prev=>twist(prev,source,victim));
            say(victim.name+" · Bölcsesség-mentő NF "+(8+d.proficiencyBonus+d.abilities.wis.modifier)+". Kudarc esetén "+(fear?"megrémült":"elbűvölt")+" 10 körig. Jelöld a célpont lapján. Minden saját köre végén újramenthet.");
          }}>Reakció használata</button><small role="status">{notice}</small>
        </details>
      </>}
      {spells.filter(s=>feyPool(c,s.id)).map(s=>{
        const resource=d.resources.find(r=>r.id===feyPool(c,s.id));
        return <button type="button" key={s.id} disabled={busy||!resource?.current||c.barbarianRageActive} onClick={()=>cast(s)}>
          {s.name} · varázslathely nélkül · {resource?.current??0}/{resource?.max??0}</button>;
      })}
      {n>=11&&<small>A Tündérlény megidézése anyagi összetevő nélkül is működik. Varázslathely használatához válaszd a Varázslatok fület.</small>}
    </div>
  </details>;
}
