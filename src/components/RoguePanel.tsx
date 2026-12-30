import type {Dispatch,SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {SKILLS} from "@/lib/rules";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {languages2024} from "@/lib/rangerKit";
import {takeRogueKit} from "@/lib/rogueKit";
import {thiefLevel,takeAssassinTools,assassinLevel,rogueBonus,rogueLevel,strikeOptions,luckId} from "@/lib/rogue";
import traits from "@/data/rules/rogue-class-2024.json";

export const blankSneak={first:false,before:false,enabled:false,ally:false,kit:false,effects:[] as string[]};
export function RoguePanel({c,d,change,plan,setPlan,busy,poisonRoll}:{
 c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;
 plan:typeof blankSneak;setPlan:(p:typeof blankSneak)=>void;busy:boolean;poisonRoll:()=>void;
}){
 const assassin=assassinLevel(c),n=rogueLevel(c),dice=Math.ceil(n/2);
 const cost=strikeOptions.reduce((sum,o)=>sum+(plan.effects.includes(o.id)?o.cost:0),0);
 const patch=(p:Partial<Character>)=>change(prev=>({...prev,...p}));
 const dc=8+d.proficiencyBonus+d.abilities.dex.modifier;
 return <section className="ddb-card">
 {assassin>0&&<details className="book-management">
 <summary>Orgyilkos · Kezdeményezés előnnyel</summary>
 {!c.assassinTools&&<button type="button" disabled={busy||(c.equipment?.length??0)>198} onClick={()=>change(takeAssassinTools)}>Álcázó- és méregkeverő készlet átvétele</button>}
 <label><input type="checkbox" disabled={busy} checked={plan.first} onChange={e=>setPlan({...plan,first:e.target.checked,before:false})}/>Következő támadás · első forduló (+{assassin} Orvtámadáskor)</label>
 {plan.first&&<label><input type="checkbox" disabled={busy} checked={plan.before} onChange={e=>setPlan({...plan,before:e.target.checked})}/>A célpontnak még nem volt köre · Előny</label>}
 {assassin>=9&&<p>Biztos célzás után mozoghatsz. Egy óra megfigyelés után hibátlanul utánzod a beszédet és a kézírást.</p>}
 {assassin>=13&&<><p>Mérgezés · Állóképesség-mentő NF {dc}. Minden kudarc után külön dobj. A méregellenállás nem érvényesül.</p>
 <button type="button" disabled={busy} onClick={poisonRoll}>Elbukott mentő · 2d6 méreg</button></>}
 {assassin>=17&&<p>Halálos csapás · Állóképesség-mentő NF {dc}</p>}
 </details>}
 <details><summary>Zsivány · Szakértelem és felszerelés</summary>
 <div className="ddb-feature-controls">
 {c.classLevels[0]?.classId==="rogue"?!c.rogueKit&&<details><summary>Kezdőfelszerelés · egyszeri választás</summary>
 <p>Bőrpáncél, két tőr, rövidkard, rövid íj, 20 nyílvessző, tegez, tolvajszerszámok és betörőcsomag. A fegyvereket a felszerelésnél veheted kézbe.</p>
 {(["A","B"] as const).map(k=><button type="button" key={k} disabled={k==="A"&&(c.equipment?.length??0)>191}
 onClick={()=>{if(window.confirm("Biztosan átveszed a(z) "+k+" csomagot?"))change(prev=>takeRogueKit(prev,k))}}>{k==="A"?"A · Felszerelés és 8 arany":"B · 100 arany"}</button>)}</details>:
 <label>Képzettség<select value={c.rogueSkill??""} onChange={e=>patch({rogueSkill:e.target.value})}><option value="">Válassz</option>
 {SKILLS.filter(s=>traits.skillOptions.includes(s.id)).map(s=><option key={s.id} value={s.id} disabled={!!d.skills[s.id]?.proficiency&&s.id!==c.rogueSkill}>{s.name}</option>)}</select></label>}
 {Array.from({length:n>=6?4:2},(_,i)=><label key={i}>Szakértelem {i+1}
 <select value={c.rogueExpertise?.[i]??""} onChange={e=>{const ids=[...(c.rogueExpertise??[])];ids[i]=e.target.value;patch({rogueExpertise:ids})}}>
 <option value="">Válassz</option>{SKILLS.filter(s=>d.skills[s.id]?.proficiency===1||s.id===c.rogueExpertise?.[i]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>)}
 <label>Tolvajnyelv mellé<select value={c.rogueLanguage??""} onChange={e=>patch({rogueLanguage:e.target.value})}><option value="">Nyelv</option>
 {languages2024.filter(s=>s!=="Tolvajnyelv").map(s=><option key={s}>{s}</option>)}</select></label>
 {[0,1].map(i=><label key={i}>Mesterség {i+1}<select disabled={c.rogueLocks?.[i]} value={c.rogueMastery?.[i]??""} onChange={e=>{
 const ids=[...(c.rogueMastery??[])],locks=[...(c.rogueLocks??[])];ids[i]=e.target.value;locks[i]=true;patch({rogueMastery:ids,rogueLocks:locks})}}>
 <option value="" disabled>Fegyver</option>{WEAPON_CATALOG.filter(w=>w.category==="simple"||w.properties.includes("light")||w.properties.includes("finesse")||d.otherProficiencies["Martial weapons"]).map(w=><option key={w.id} disabled={c.rogueMastery?.[1-i]===w.id} value={w.id}>{w.name} · {w.mastery}</option>)}</select></label>)}
 <small>Fegyvercsere hosszú pihenő után.</small></div></details>
 <div className="ddb-feature-controls">
 {n>=2&&<details><summary>Bónuszakció · {c.rogueBonus??"Ravasz akció"}</summary>
 {["Rohanás","Kivonulás","Rejtőzés",...(n>=3?["Biztos célzás"]:[])].map(a=><button type="button" key={a} disabled={busy||rogueBonus(c,a)===c}
 onClick={()=>{if(a!=="Biztos célzás"||window.confirm(assassin>=9?"Még nem mozogtál ebben a körben? Célzás után mozoghatsz.":"Még nem mozogtál ebben a körben? A sebességed a kör végéig 0 lesz."))change(prev=>rogueBonus(prev,a))}}>{a}</button>)}
 <small>A mozgást és a rejtőzés próbáját külön kezeld.</small></details>}
 {c.rogueUsed?<><strong>Orvtámadás felhasználva</strong>{!c.fighterChampionTurnStarted&&<button type="button" disabled={busy} onClick={()=>patch({rogueUsed:false})}>Másik lény köre kezdődött</button>}</>:
 <><label><input type="checkbox" checked={plan.enabled} onChange={e=>setPlan(e.target.checked?{...plan,enabled:true}:{...blankSneak,first:plan.first,before:plan.before})}/>Orvtámadás · {dice-cost}d6</label>
 {plan.enabled&&<>
 <small>Előnnyel vagy az alábbi feltétellel. Csak finom vagy távolsági fegyver találatakor.</small>
 <label><input type="checkbox" checked={plan.ally} onChange={e=>setPlan({...plan,ally:e.target.checked})}/>Cselekvőképes szövetséges a célpont 5 lábán belül</label>
 {n>=5&&<details><summary>Ravasz csapás · NF {dc} · {cost}d6 költség</summary>
 <label><input type="checkbox" checked={plan.kit} onChange={e=>setPlan({...plan,kit:e.target.checked,effects:plan.effects.filter(x=>x!=="poison")})}/>Van nálam méregkeverő készlet</label>
 {strikeOptions.filter(o=>n>=o.level&&(o.id!=="stealth-attack"||thiefLevel(c)>=9)).map(o=>{
 const on=plan.effects.includes(o.id);
 return <label key={o.id}><input type="checkbox" checked={on} disabled={!on&&(o.cost+cost>dice||plan.effects.length>=(n>=11?2:1)||o.id==="poison"&&!plan.kit)}
 onChange={()=>setPlan({...plan,effects:on?plan.effects.filter(x=>x!==o.id):[...plan.effects,o.id]})}/>{o.name} · {o.cost}d6 <small>{o.rule}</small></label>
 })}</details>}</>}</>}
 {n>=7&&<small>Jártasságos képzettségpróbák · minimum 10 a d20-on</small>}
 {n>=18&&<small>Megfoghatatlan · amíg cselekvőképes vagy, nem támadhatnak előnnyel.</small>}
 {n>=20&&<small>Szerencsés fordulat · {d.resources.find(r=>r.id===luckId)?.current??0}/1</small>}
 </div></section>;
}
