import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {SpellRule} from "@/types/rules";
import {spellDisplayName} from "@/lib/rules";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {aberrantLevel,aberrantPower,mutations,psionicIds,psiCost,quote,tickAberrant} from "@/lib/sorcerer";

type Props={
 c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[];
 busy:boolean;dc:number;cha:number;plan:string[];cast:(s:SpellRule)=>void;
 ward:boolean;protect:(value:boolean)=>void;roll:()=>Promise<number|undefined>;
};
export function AberrantPanel({c,change,spells,busy,dc,cha,plan,cast,ward,protect,roll}:Props){
 const n=aberrantLevel(c),ids=psionicIds(c),price=quote(c,plan);
 const [name,type]=useState(""),[choices,choose]=useState<string[]>([]),[note,report]=useState("");
 const blocked=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions??[]);
 const active=c.mutationRounds?c.mutations??[]:[];
 async function implode(){
  if(blocked||aberrantPower(c,"implode")===c)return;
  const total=await roll();
  if(total===undefined)return;
  change(prev=>aberrantPower(prev,"implode"));
  report("Erő-mentő NF "+dc+" · Kudarc esetén "+total+" erősebzés és behúzás a kiindulóponthoz. Siker esetén "+Math.floor(total/2)+" sebzés, mozgás nélkül.");
 }
 return <section className="ddb-card">
 <strong>Rendellenes mágia</strong>
 <details className="book-management"><summary>Pszionikus varázslatok · {ids.length} állandó</summary>
 <p>A varázshelyes változat az előkészített varázslatok között érhető el.</p>
 {n>=6&&<p>Pontból varázsolva csak az elfogyó vagy meghatározott értékű anyagi összetevő kell.</p>}
 {spells.filter(s=>ids.includes(s.id)).sort((a,b)=>a.level-b.level).map(s=>
 <div key={s.id}>{spellDisplayName(s)} {n>=6&&s.level>0&&<button type="button" disabled={blocked||!price.valid||psiCost(c,s,price.cost)===null} onClick={()=>cast(s)}>{s.level+price.cost} pont · Varázslás</button>}</div>)}
 </details>
 <details className="book-management"><summary>Telepatikus beszéd{c.mindLink?" · "+c.mindLink:""}</summary>
 <p>Látható lény 30 lábon belül · Közös nyelv · {Math.max(1,cha)} mérföld · {n} perc</p>
 <input aria-label="Telepatikus társ" maxLength={80} value={name} onChange={e=>type(e.target.value)}/>
 <button type="button" disabled={blocked||!name.trim()||!!c.turnActionUsage?.bonusAction} onClick={()=>{change(prev=>aberrantPower(prev,"speech",[],name));type("")}}>Kapcsolódás · Bónuszakció</button>
 </details>
 {n>=6&&<label><input type="checkbox" checked={ward} onChange={e=>protect(e.target.checked)}/>Következő mentő · Bűvölés vagy félelem ellen előnnyel</label>}
 {n>=14&&<details className="book-management"><summary>Testi átlényegülés · {choices.length} pont</summary>
 {mutations.map(([id,label])=><div key={id}><label><input type="checkbox" checked={choices.includes(id)} onChange={e=>choose(e.target.checked?[...choices,id]:choices.filter(x=>x!==id))}/>{label}</label></div>)}
 <button type="button" disabled={blocked||aberrantPower(c,"form",choices)===c} onClick={()=>{change(prev=>aberrantPower(prev,"form",choices));choose([])}}>Átalakulás · Bónuszakció</button>
 </details>}
 {!!c.mindRounds&&<p>{c.mindLink} · {c.mindRounds} kör</p>}
 {active.length>0&&<p>{c.mutationRounds} kör · {mutations.filter(([id])=>active.includes(id)).map(m=>m[1]).join(" · ")}</p>}
 {!!(c.mindRounds||c.mutationRounds)&&<button type="button" onClick={()=>change(prev=>({...prev,...tickAberrant(prev,10)}))}>Eltelt 1 perc</button>}
 {n>=18&&<details className="book-management"><summary>Térroppantás · {c.imploded?"Kimerítve":"Mágikus akció"}</summary>
 <p>Válassz látható, üres helyet 120 lábon belül. Mozgasd oda a figurát. Minden lény mentőt dob az eredeti hely 30 lábas körzetében.</p>
 {c.imploded?<button type="button" disabled={blocked||aberrantPower(c,"restore")===c} onClick={()=>change(prev=>aberrantPower(prev,"restore"))}>Visszatöltés · 5 pont</button>:
 <button type="button" disabled={blocked||!!c.turnActionUsage?.action} onClick={()=>void implode()}>Térroppantás · 5d10</button>}
 <p role="status">{note}</p></details>}
 </section>;
}
