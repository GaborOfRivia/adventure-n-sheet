import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {type DerivedSheet} from "@/lib/engine";
import {SKILLS} from "@/lib/rules";
import type {SpellRule} from "@/types/rules";

import {feyLevel,feyPool,dread,inRange,beginTwist,resolveTwist,passenger,feyActions,type Row} from "@/lib/feyActions";
export {feyLevel,feyPool,feySpell,dread,twist} from "@/lib/feyActions";
export const gifts=["Pihenéskor illuzórikus lepkék vesznek körül.","Hajnalban virágok nyílnak a hajadban.","Nyugtató illat leng körül.","Árnyékod táncol, amikor senki sem nézi.","Szarvad vagy agancsod nő.","Hajnalonként megváltozik a hajad és a bőröd színe."];
export function FeyPanel({c,d,change,rows,busy,spells,cast,target,select,ward,protect,guest,chooseGuest,brief,chooseBrief}:{
  c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;rows:Row[];busy:boolean;spells:SpellRule[];
  brief?:boolean;chooseBrief?:(on:boolean)=>void;
  guest?:string;chooseGuest?:(id:string)=>void;
  cast:(s:SpellRule)=>void;target:string;select:(id:string)=>void;ward:boolean;protect:(on:boolean)=>void;
}){
  const n=feyLevel(c);
  const [from,setFrom]=useState("self"),[to,setTo]=useState(""),[fear,setFear]=useState(false),[confirmed,confirm]=useState(false);
  const pool=rows.filter(inRange);
  const source=from==="self"?{id:"self",name:c.name,distance:0}:pool.find(t=>t.id===from);
  const victim=pool.find(t=>t.id===to);
  const dc=8+d.proficiencyBonus+d.abilities.wis.modifier;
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
      <label>{feyActions.dread.name} <select value={target} onChange={e=>select(e.target.value)}>
        <option value="">Nincs extra sebzés</option>
        {rows.map(t=><option key={t.id} value={t.id} disabled={!dread(c,t.id)}>{t.name} · {dread(c,t.id)||"felhasználva"}</option>)}
      </select></label>
      <input placeholder="Vagy célpont neve kézzel" aria-label="Kézi célpont" maxLength={70} value={target.startsWith("manual:")?target.slice(7):""}
        onChange={e=>select(e.target.value?"manual:"+e.target.value:"")}/>
      <small>A következő fegyversebzéshez adódik. Célpontonként egyszer, körönként.</small>
      {!!c.feyHits?.length&&<button type="button" onClick={()=>change(prev=>({...prev,feyHits:[]}))}>Másik lény köre kezdődött</button>}
      {n>=7&&<>
        <label><input type="checkbox" checked={ward} onChange={e=>protect(e.target.checked)}/>Következő mentő bűvölés vagy félelem ellen · előny</label>
        <details><summary>{feyActions.twist.name} · {c.turnActionUsage?.reaction?"Reakció elhasználva":"Reakció"} · NF {dc}</summary>
          <label>Sikeresen mentett <select value={from} onChange={e=>{setFrom(e.target.value);confirm(false)}}><option value="self">Én</option>
            {pool.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label>Másik lény <select value={to} onChange={e=>{setTo(e.target.value);confirm(false)}}><option value="">120 lábon belül</option>
            {pool.map(t=><option key={t.id} value={t.id} disabled={from===t.id}>{t.name}</option>)}</select></label>
          <label><input type="checkbox" checked={fear} onChange={e=>setFear(e.target.checked)}/>Bűvölés helyett félelem</label>
          <label><input type="checkbox" checked={confirmed} onChange={e=>confirm(e.target.checked)}/>Sikeres mentő bűvölés vagy félelem ellen, látom az érintetteket</label>
          <button type="button" disabled={busy||!confirmed||!source||!victim||beginTwist(c,source,victim,fear,dc)===c} onClick={()=>{
            if(!confirmed||!source||!victim)return;
            change(prev=>beginTwist(prev,source,victim,fear,dc));
            confirm(false);setTo("");
          }}>Reakció használata</button>
        </details>
        {c.feyEffects?.map(e=><div key={JSON.stringify([e.id,e.fear,e.pending])} className="ddb-card">
          <strong>{e.name} · {e.fear?"Félelem":"Bűvölés"} · {e.pending?"Első mentő":e.rounds+" kör"}</strong>
          <small>{e.pending?"":"A célpont köre végén · "}Bölcsesség-mentő NF {e.dc}</small>
          {[true,false].map(ok=><button type="button" key={String(ok)} disabled={busy} onClick={()=>change(prev=>resolveTwist(prev,e.id,ok,e.fear,e.pending))}>
            {ok?"Sikerült · lezárás":e.pending?"Elbukta · 10 kör":"Elbukta · −1 kör"}
          </button>)}
        </div>)}
      </>}
      {n>=feyActions.mist.level&&chooseGuest&&<label>{feyActions.mist.name} · utas
        <select value={guest??""} onChange={e=>chooseGuest(e.target.value)}>
          <option value="">Egyedül</option>
          {guest&&guest!=="manual:guest"&&!passenger(c,rows,guest)&&<option value={guest}>A társ már nincs elérhető közelségben</option>}
          {rows.filter(t=>passenger(c,[t],t.id)).map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
          <option value="manual:guest">Kézi · 5 lábon belül</option>
        </select><small>Csak látható, beleegyező társat válassz. Az érkezés után helyezd 5 lábon belüli üres mezőre.</small>
      </label>}
      {n>=11&&chooseBrief&&<label><input type="checkbox" checked={!!brief} onChange={e=>chooseBrief(e.target.checked)}/>Következő tündéridézés · 1 perc koncentráció nélkül</label>}
      {spells.filter(s=>feyPool(c,s.id)).map(s=>{
        const resource=d.resources.find(r=>r.id===feyPool(c,s.id));
        return <button type="button" key={s.id} disabled={busy||!resource?.current||c.barbarianRageActive} onClick={()=>cast(s)}>
          {s.name} · varázslathely nélkül · {resource?.current??0}/{resource?.max??0}</button>;
      })}
      {n>=11&&<small>A Tündérlény megidézése anyagi összetevő nélkül is működik. Varázslathely használatához válaszd a Varázslatok fület.</small>}
    </div>
  </details>;
}
