import rangerTraits from "@/data/rules/ranger-class-2024.json";
import {languages2024,takeRangerKit} from "@/lib/rangerKit";
import type {Dispatch,SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {FEATS,SKILLS,spellDisplayName} from "@/lib/rules";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {isDruidSpell} from "@/lib/druid-spellbook";
import {rangerBook,prepareRanger} from "@/lib/rangerBook";
import type {SpellRule} from "@/types/rules";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[]};
const level=(c:Character)=>c.classLevels.find(row=>row.classId==="ranger")?.level??0;
const replace=(values:string[]|undefined,i:number,id:string)=>{
  const next=[...(values??[])];while(next.length<=i)next.push("");next[i]=id;return next;
};
export function rangerWeapon(c:Character,i:number,id:string){
  if(!level(c)||![0,1].includes(i)||c.rangerLocks?.[i]||c.rangerWeapons?.includes(id)||!WEAPON_CATALOG.some(w=>w.id===id))return c;
  const locks=[...(c.rangerLocks??[])];locks[i]=true;
  return {...c,rangerLocks:locks,rangerWeapons:replace(c.rangerWeapons,i,id)};
}
export function rangerTrick(c:Character,i:number,sp:SpellRule){
  const n=level(c),swap=!!c.rangerCantrips?.[i];
  if(n<2||c.rangerStyle!=="druidic-warrior"||![0,1].includes(i)||sp.level!==0||!isDruidSpell(sp)||c.rangerCantrips?.includes(sp.id)||
    (swap&&n<=(c.rangerCantripLevel??n)))return c;
  return {...c,rangerCantrips:replace(c.rangerCantrips,i,sp.id),rangerCantripLevel:n};
}
export function RangerChoices({c,d,spells,change}:Props&{d:DerivedSheet}){
  const n=level(c);
  const two=[0,1];
  return <details className="ddb-card"><summary>Vándor · Mesterségek és képzettségek</summary>
    <small>{c.classLevels[0]?.classId==="ranger"?"Egyszerű és harci fegyverek":"Harci fegyverek"} · Könnyű és közepes páncél · Pajzs</small>
    {c.classLevels[0]?.classId!=="ranger"&&<label className="ddb-inline-edit">Vándor képzettsége
      <select value={c.rangerTraining??""} onChange={e=>{
        const id=e.target.value;change(prev=>({...prev,rangerTraining:id||undefined}));
      }}><option value="">Válassz képzettséget</option>
        {SKILLS.filter(s=>rangerTraits.skillOptions.includes(s.id)).map(s=>
          <option key={s.id} value={s.id} disabled={!!d.skills[s.id]?.proficiency&&s.id!==c.rangerTraining}>{s.name}</option>)}
      </select>
    </label>}
    {c.classLevels[0]?.classId==="ranger"&&<details>
      <summary>Kezdőfelszerelés{c.rangerKit?" · "+c.rangerKit+" átvéve":""}</summary>
      {!c.rangerKit&&<>
        <p>A · Szegecselt bőrpáncél, handzsár, rövidkard, hosszú íj, 20 nyílvessző, tegez, fagyöngyág, felfedezőcsomag és 7 arany.</p>
        <small>Egyszer választhatsz. A fegyvereket a felszerelésnél veheted kézbe.</small>
        {(c.equipment?.length??0)>192&&<p>Az A csomaghoz 8 szabad tárgyhely szükséges.</p>}
        {(["A","B"] as const).map(kit=><button type="button" className="ddb-secondary-button" key={kit}
          disabled={kit==="A"&&(c.equipment?.length??0)>192} onClick={()=>{
            if(window.confirm("Biztosan átveszed a(z) "+kit+" csomagot? Csak egyszer választhatsz."))change(prev=>takeRangerKit(prev,kit));
          }}>{kit==="A"?"A · Felszerelés és 7 arany":"B · 150 arany"}</button>)}
      </>}
    </details>}
    {two.map(i=><label className="ddb-inline-edit" key={i}>Fegyver {i+1}
      <select value={c.rangerWeapons?.[i]??""} disabled={!!c.rangerLocks?.[i]} onChange={e=>{
        const id=e.target.value;change(prev=>rangerWeapon(prev,i,id));
      }}><option disabled value="">Válassz fegyvert</option>
      {WEAPON_CATALOG.map(w=><option key={w.id} disabled={c.rangerWeapons?.[1-i]===w.id} value={w.id}>{w.name} · {w.mastery.toUpperCase()}</option>)}</select></label>)}
    <small>Mindkét választást hosszú pihenő után cserélheted.</small>
    {n>=2&&<>
      <label className="ddb-inline-edit">Harci stílus<select value={c.rangerStyle??""} onChange={e=>{
        const id=e.target.value;change(prev=>({...prev,rangerStyle:id||undefined}));
      }}><option value="">Válassz stílust</option><option value="druidic-warrior">Druida harcos</option>
        {FEATS.filter(f=>f.category==="fighting-style").map(f=><option key={f.id} value={f.id} disabled={c.paladinStyle===f.id||c.fighterFightingStyleFeatIds?.includes(f.id)}>{f.name}</option>)}
      </select></label>
      {c.rangerStyle==="druidic-warrior"?two.map(i=><label className="ddb-inline-edit" key={i}>Druida trükk {i+1}
        <select value={c.rangerCantrips?.[i]??""} disabled={!!c.rangerCantrips?.[i]&&n<=(c.rangerCantripLevel??n)} onChange={e=>{
          const sp=spells.find(x=>x.id===e.target.value);if(sp)change(prev=>rangerTrick(prev,i,sp));
        }}><option value="" disabled>Válassz trükköt</option>{spells.filter(s=>s.level===0&&isDruidSpell(s)).map(s=>
          <option value={s.id} key={s.id} disabled={c.rangerCantrips?.[1-i]===s.id}>{spellDisplayName(s)}</option>)}</select></label>):
        <small>{FEATS.find(f=>f.id===c.rangerStyle)?.features[0]?.description}</small>}
      {(n>=9?[0,1,2]:[0]).map(i=><label className="ddb-inline-edit" key={"expert"+i}>Szakértelem {i+1}
        <select value={c.rangerExpertise?.[i]??""} onChange={e=>{
          const id=e.target.value;change(prev=>({...prev,rangerExpertise:replace(prev.rangerExpertise,i,id)}));
        }}><option value="">Válassz képzettséget</option>
          {SKILLS.filter(s=>d.skills[s.id]?.proficiency===1||c.rangerExpertise?.[i]===s.id).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
        </select></label>)}
      {two.map(i=><label className="ddb-inline-edit" key={"lang"+i}>Nyelv {i+1}
        <select value={c.rangerLanguages?.[i]??""} onChange={e=>{
          const v=e.target.value;change(prev=>({...prev,rangerLanguages:replace(prev.rangerLanguages,i,v)}));
        }}><option value="">Válassz nyelvet</option>
          {[...new Set([...languages2024,...(c.rangerLanguages??[]).filter(Boolean)])].map(lang=><option key={lang} value={lang} disabled={lang===c.rangerLanguages?.[1-i]}>{lang}</option>)}
        </select></label>)}
    </>}
  </details>;
}
export function RangerSpellbook({c,change,spells}:Props){
  const book=rangerBook(c);
  return <details className="ddb-card"><summary>Vándor · Előkészítés {book.manual.length}/{book.limit}</summary>
    <p>Mindig előkészítve · {["Vadász jele",...book.automatic.map(id=>spells.find(s=>s.id===id)?.name)].join(", ")}</p>
    {Array.from({length:Math.ceil(level(c)/4)},(_,i)=><details key={i}><summary>{i+1}. szint</summary>
      {spells.filter(s=>s.level===i+1&&book.choices.includes(s.id)).sort((a,b)=>a.name.localeCompare(b.name,"hu")).map(s=>
        <details key={s.id}><summary>{book.manual.includes(s.id)?"✓ ":""}{spellDisplayName(s)}</summary>
          <small>{s.castingTime} · {s.range} · {s.duration}{s.concentration?" · Koncentráció":""}{s.ritual?" · Rituálé":""}</small>
          <p>{s.description}</p>
          {!book.manual.includes(s.id)&&<>
            {book.manual.length<book.limit&&<button type="button" onClick={()=>change(prev=>prepareRanger(prev,s.id))}>Előkészítés</button>}
            {c.rangerSwap&&book.manual.length>0&&<select value="" aria-label="Vándor varázslat cseréje" onChange={e=>{
              const out=e.target.value;change(prev=>prepareRanger(prev,s.id,out));
            }}><option value="" disabled>Csere hosszú pihenő után</option>
              {book.manual.map(id=><option key={id} value={id}>{spells.find(x=>x.id===id)?.name} helyett</option>)}</select>}
          </>}
        </details>)}
    </details>)}
  </details>;
}
