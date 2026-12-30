import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {spellDisplayName} from "@/lib/rules";
import type {SpellRule} from "@/types/rules";
import {mageLevel,mageKit,book,learn,meta,quote,points,awaken,convert,prices,innateId} from "@/lib/sorcerer";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;spells:SpellRule[]};
export function MageBook({c,change,spells}:Props){
 const [search,find]=useState("");
 const labels=new Map(spells.map(s=>[s.id,spellDisplayName(s)]));
 for(const [id,name] of meta)labels.set("meta:"+id,name);
 return <section className="ddb-card">
 <strong>Mágus · Karizma · Arkán fókusz</strong>
 <input aria-label="Keresés a mágus választásai között" placeholder="Keresés…" value={search} onChange={e=>find(e.target.value)}/>
 {(["cantrip","prepared","meta"] as const).map(g=>{
   const {chosen,ids,limit,swap}=book(c,g);
   if(!limit)return null;
   const options=g==="meta"?meta.map(([id,name,cost,description])=>({id:"meta:"+id,title:name+" · "+cost+" pont",description})):
    spells.filter(s=>ids.includes(s.id)).sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,"hu")).map(s=>({id:s.id,title:s.level+" · "+spellDisplayName(s),description:s.description}));
   return <details key={g} className="book-management">
    <summary>{{cantrip:"Varázstrükkök",prepared:"Varázslatok",meta:"Metamágia"}[g]} · {chosen.length}/{limit}</summary>
    <p>{chosen.map(x=>labels.get(x)).join(" · ")}</p>
    {options.filter(x=>!chosen.includes(x.id)&&x.title.toLocaleLowerCase("hu").includes(search.toLocaleLowerCase("hu"))).map(x=>
     <details key={x.id}><summary>{x.title}</summary><p>{x.description}</p>
      {chosen.length<limit&&<button type="button" onClick={()=>change(prev=>learn(prev,g,x.id))}>Kiválasztás</button>}
      {swap&&chosen.length>0&&<select value="" aria-label="Szintlépésenként egy csere" onChange={e=>{
        const old=e.target.value;
        if(old)change(prev=>learn(prev,g,x.id,old));
      }}><option value="">Csere · szintenként egyszer</option>{chosen.map(old=><option key={old} value={old}>{labels.get(old)} helyett</option>)}</select>}
     </details>)}
   </details>;
 })}
 </section>;
}
export function MagePanel({c,d,change,busy,plan,select,element,setElement,notice}:Omit<Props,"spells">&{
 d:DerivedSheet;busy:boolean;plan:string[];select:(p:string[])=>void;element:string;setElement:(s:string)=>void;notice:string;
}){
 const n=mageLevel(c),left=points(c),uses=c.resources?.featureUses?.[innateId]??2;
 const unable=busy||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const known=book(c,"meta").chosen;
 const price=quote(c,plan);
 return <section className="ddb-card">
 <strong>Mágus · NF {8+d.proficiencyBonus+d.abilities.cha.modifier+Number(!!c.innateRounds)}{n>=2?" · "+left+"/"+n+" varázslópont":""}</strong>
 {c.classLevels[0]?.classId==="sorcerer"&&!c.sorceryKit&&<details><summary>Kezdőfelszerelés · egyszeri választás</summary>
 <button type="button" onClick={()=>change(prev=>mageKit(prev,"A"))}>Lándzsa, két tőr, kristály, kazamatakutató csomag és 28 arany</button>
 <button type="button" onClick={()=>change(prev=>mageKit(prev,"B"))}>50 arany</button></details>}
 <div><button type="button" disabled={unable||!!c.innateRounds||awaken(c)===c} onClick={()=>change(awaken)}>Ösztönös varázslás · {uses?uses+"/2":n>=7?"2 pont":"0/2"}</button>
 {!!c.innateRounds&&<button type="button" onClick={()=>change(prev=>({...prev,innateRounds:0}))}>{c.innateRounds} kör · Lezárás</button>}</div>
 {n>=2&&<details className="book-management"><summary>A mágia forrása · Átváltás</summary>
 {d.spellSlots.map(slot=><div key={slot.id}><span>{slot.level}. szint · {slot.current}/{slot.max}</span>
 <button type="button" disabled={unable||convert(c,slot,false)===c} onClick={()=>change(prev=>convert(prev,slot,false))}>Hely → {Math.min(slot.level,c.sorcerySpent??0)} pont</button>
 {slot.casterType==="spell"&&prices[slot.level]&&n>=2*slot.level-1&&<button type="button" disabled={unable||convert(c,slot,true)===c} onClick={()=>change(prev=>convert(prev,slot,true))}>{prices[slot.level]} pont → hely · Bónuszakció</button>}</div>)}
 {n>=5&&<small>Mágikus megújulás · {c.sorceryRestored?"Felhasználva":"Rövid pihenőkor legfeljebb "+Math.floor(n/2)+" pont"}</small>}</details>}
 {known.length>0&&<details className="book-management"><summary>Metamágia · {price.cost} pont{price.free?" · Egy ingyenes":""}</summary>
 {meta.filter(([id])=>known.includes("meta:"+id)).map(([id,name,cost,rule])=>{
 const on=plan.includes(id),next=on?plan.filter(p=>p!==id):[...plan,id];
 const after=id==="seeking"||id==="empowered";
 return <div key={id}>{after?<button type="button" disabled={unable||!quote(c,[id]).valid} onClick={()=>change(prev=>{
 const q=quote(prev,[id]);return !q.valid?prev:{...prev,sorcerySpent:(prev.sorcerySpent??0)+q.cost,sorceryFree:prev.sorceryFree||q.free};
 })}>{name} · Kézi újradobás elszámolása ({quote(c,[id]).cost} pont)</button>:
 <label><input type="checkbox" checked={on} disabled={busy||!on&&!quote(c,next).valid} onChange={()=>select(next)}/>{name} · {cost} pont</label>}
 <small>{rule}</small></div>;
 })}
 {plan.includes("transmuted")&&<select aria-label="Új sebzéstípus" value={element} onChange={e=>setElement(e.target.value)}>{["tűz","hideg","villám","méreg","sav","mennydörgés"].map(t=><option key={t}>{t}</option>)}</select>}
 </details>}
 {notice&&<p role="status">{notice}</p>}
 </section>;
}
