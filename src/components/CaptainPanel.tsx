import {groupSaves,presence} from "@/lib/lionBanner";
import {PiratePanel} from "./PiratePanel";
import {CohortPanel,type CohortRoll} from "./CohortPanel";
import {useState,type Dispatch,type SetStateAction} from "react";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {FEATS} from "@/lib/rules";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {tier,die,count,remaining,tactic,moves,recover,cohorts} from "@/lib/captain";

type Props={cohortRoll:CohortRoll;c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;roll:(formula:string,label:string)=>Promise<{total:number}|null>};
export function CaptainPanel({c,d,change,busy,roll,cohortRoll}:Props){
 const [id,pick]=useState("bolster"),[pending,lock]=useState(false),[last,report]=useState("");
 const n=tier(c),cha=d.abilities.cha.modifier,pb=d.proficiencyBonus,banner=c.subclasses?.captain;
 const selected=moves.find(m=>m[0]===id)??moves[0],plan=tactic(c,id,cha);
 const [multiple,group]=useState(false),[raw,enter]=useState("");
 const mass=banner==="lion-banner"&&n>=6&&id==="morale"&&multiple;
 const saves=mass?groupSaves(raw):[];
 const heroic=banner==="lion-banner"&&n>=14&&["rally","bolster"].includes(id);
 const blocked=busy||pending||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const ally=c.cohort,row=ally&&cohorts[ally.kind],max=row?row[2]*(n+1):0;
 const dc=8+pb+Math.max(d.abilities.str.modifier,d.abilities.dex.modifier);
 async function useMove(){
  if(!plan||blocked||mass&&!saves.length)return;
  lock(true);
  try{
   const hit=await roll(plan.formula,mass?"Magas harci szellem · "+saves.map(s=>s.name).join(", "):selected[1]);
   if(!hit)return;
   change(prev=>tactic(prev,id,cha)?.next??prev);
   report(mass?saves.map(s=>s.name+" · "+s.total+" + "+hit.total+" = "+(s.total+hit.total)).join(" / "):
    selected[1]+" · "+(id==="rally"?Math.max(0,hit.total)+" ÉP":hit.total)+(heroic?" · A célpont jelölje a hősi ihletet, ha még nincs neki.":""));
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Kapitány · {remaining(c)}/{count(n)} harci kocka · d{die(n)}</summary>
  <div className="mt-3 grid gap-2 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50">
   {banner==="jolly-roger"&&n>=3&&<PiratePanel c={c} change={change} busy={blocked} cha={cha}/>}
   <label>Manőver · NF {dc} <select value={id} onChange={e=>pick(e.target.value)}>
    {moves.map(([key,name])=><option key={key} value={key}>{name}</option>)}
   </select></label>
   <p>{selected[3]} {id==="rally"&&(banner==="holy-icon"?"0 ÉP-n is használható.":"0 ÉP-n nem használható.")}</p>
   {n>=18&&["rally","bolster","morale"].includes(id)&&<small>Második szövetségest is választhatsz.</small>}
   {heroic&&<small>Hősies vezetés · A hősi ihlet nem halmozható.</small>}
   {c.lionRefund&&<div className="grid gap-1">
    <strong>Parancsoló fellépés · Sikerült a javított próba?</strong>
    <button type="button" disabled={pending} onClick={()=>change(p=>presence(p,false))}>Igen</button>
    <button type="button" disabled={pending} onClick={()=>change(p=>presence(p,true))}>Nem · harci kocka vissza</button>
   </div>}
   {banner==="lion-banner"&&n>=6&&id==="morale"&&<>
    <label><input type="checkbox" checked={multiple} onChange={e=>group(e.target.checked)}/> Magas harci szellem · közös mentő</label>
    {mass&&<>
     <small>Legalább két lény egyszerre rontotta el a mentőt ugyanazon hatás ellen. Magadat is megadhatod. Soronként név és dobott összeg.</small>
     <textarea aria-label="Elrontott mentők" placeholder={"Kapitány 11\nMira 9"} value={raw} onChange={e=>enter(e.target.value)}/>
    </>}
   </>}
   <button type="button" disabled={blocked||!plan||mass&&!saves.length} onClick={()=>void useMove()}>{selected[2]==="reaction"?"Reakció":selected[2]?"Bónuszakció":"Próba javítása"} · {plan?.formula??"Nem elérhető"}</button>
   {n>=5&&<button type="button" disabled={blocked||c.captainBlitz} onClick={()=>{
    change(prev=>({...prev,captainBlitz:true}));
    report("Villámparancs · 60 lábon belül a társ reakcióból mozoghat vagy egyszer támadhat."+(banner==="holy-icon"&&n>=6?" Találatra +1d6 sugárzó sebzés, félelem vagy elbájolás ellen új mentő.":""));
   }}>Villámparancs</button>}
   {n>=7&&<button type="button" disabled={remaining(c)>=count(n)||pending} onClick={()=>change(prev=>recover(prev))}>Vitézi lendület · kritikus vagy leterítés után +1 kocka</button>}
   {n>=11&&<button type="button" disabled={blocked||c.captainStrike} onClick={async()=>{
    lock(true);
    try{
     const hit=await roll("2d8","Összehangolt csapás");
     if(hit){change(prev=>({...prev,captainStrike:true}));report("Összehangolt csapás · +"+hit.total+" sebzés")}
    }finally{lock(false)}
   }}>Összehangolt csapás · a hadsegéd már sebezte a célpontot</button>}
   {last&&<p role="status">{last}</p>}
   <details><summary>Fegyvermesterség és kiképzés</summary>
    <div className="grid gap-2 py-2">
    {[0,1].map(i=><select key={i} aria-label={"Kapitány fegyvere "+(i+1)} disabled={c.captainLocks?.[i]} value={c.captainWeapons?.[i]??""} onChange={e=>{
     const id=e.target.value;
     if(!id)return;
     change(prev=>{
      const choices=[...(prev.captainWeapons??[])],locks=[...(prev.captainLocks??[])];
      if(locks[i]||choices.includes(id))return prev;
      choices[i]=id;locks[i]=true;
      return {...prev,captainWeapons:choices,captainLocks:locks};
     });
    }}><option value="">Fegyver {i+1}</option>{WEAPON_CATALOG.map(w=><option key={w.id} disabled={c.captainWeapons?.[1-i]===w.id} value={w.id}>{w.name} · {w.mastery}</option>)}</select>)}
    <small>Hosszú pihenő után cserélhetsz fegyvertípust.</small>
    {n>=2&&<select aria-label="Kapitány harci stílusa" value={c.captainStyle??""} onChange={e=>{
     const value=e.target.value;change(prev=>({...prev,captainStyle:value||undefined}));
    }}><option value="">Harci stílus</option>{FEATS.filter(f=>f.category==="fighting-style").map(f=><option value={f.id} key={f.id} disabled={c.featIds?.includes(f.id)||c.fighterFightingStyleFeatIds?.includes(f.id)||c.rangerStyle===f.id||c.paladinStyle===f.id}>{f.name}</option>)}</select>}
    </div>
   </details>
   {n>=2&&<details><summary>Hadsegéd {ally&&row&&"· "+(ally.name||row[0])+" · "+(max-ally.damage)+"/"+max+" ÉP"}</summary>
    <div className="grid gap-2 py-2">
     <select aria-label="Hadsegéd típusa" value={ally?.kind??""} onChange={e=>{
      const kind=Number(e.target.value);
      if(window.confirm("Megtörtént a nyolcórás beavatás? Az új hadsegéd felváltja a régit."))change(prev=>({...prev,cohort:{kind,name:"",damage:0}}));
     }}><option value="" disabled>Hadsegéd választása</option>{cohorts.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select>
     {ally&&row&&<>
      <input aria-label="Hadsegéd neve" placeholder="Név" maxLength={60} value={ally.name} onChange={e=>{
       const name=e.target.value;change(prev=>({...prev,cohort:{...ally,name}}));
      }}/>
      <CohortPanel key={ally.kind} c={c} ally={ally} n={n} cha={cha} pb={pb} busy={busy} change={change} roll={cohortRoll}/>
     </>}
    </div>
   </details>}
  </div>
 </details>;
}
