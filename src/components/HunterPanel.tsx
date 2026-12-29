import type {Character} from "@/lib/character";
import type {Dispatch,SetStateAction} from "react";
import {hunterLevel,chooseHunter,clearHunter,spread,loreFor,wounded} from "@/lib/hunter";
import {markDie,markedName} from "./RangerPowers";
import {targetSeparation,encounterFor} from "./monkTargets";

type Row={id:string;name:string;distance:number};
export function HunterPanel({c,change,rows,target,select,feet,setFeet,busy,roll}:{
  c:Character;change:Dispatch<SetStateAction<Character>>;rows:Row[];target:string;select:(v:string)=>void;
  feet:string;setFeet:(v:string)=>void;busy:boolean;roll:(dice:string,label:string)=>Promise<boolean>;
}){
  const n=hunterLevel(c),mark=markedName(c);
  const token=c.concentrationSpell?.quarryId;
  const matches=rows.filter(t=>token?t.id===token:t.name===mark);
  const targetId=rows.find(t=>t.id===target)?.id;
  const facts=encounterFor(c.linkedMiniId,token);
  const injured=wounded(encounterFor(c.linkedMiniId,targetId));
  const supplied=[facts?.immune,facts?.resist,facts?.weak];
  const name=rows.find(t=>t.id===target)?.name??(target.startsWith("manual:")?target.slice(7):"");
  const distance=(matches.length===1?targetSeparation(c.linkedMiniId,matches[0].id,target):undefined)??(feet.trim()?Number(feet):NaN);
  const lore=loreFor(c,facts);
  const choose=(id:string)=>change(prev=>chooseHunter(prev,id));
  return <details className="ddb-card"><summary>Vadász · {c.hunterPrey==="horde"?"Hordatörő":c.hunterPrey==="slayer"?"Óriásölő":"Prédaválasztás"}</summary>
    <div className="ddb-feature-controls">
      <select aria-label="A vadász prédája" value={c.hunterPrey??""} disabled={!!c.hunterPrey&&!c.hunterPreySwap} onChange={e=>choose(e.target.value)}>
        <option value="" disabled>Válassz prédát</option><option value="slayer">Óriásölő</option><option value="horde">Hordatörő</option>
      </select>
      {n>=7&&<select aria-label="Védekező taktikák" value={c.hunterTactic??""} disabled={!!c.hunterTactic&&!c.hunterTacticSwap} onChange={e=>choose(e.target.value)}>
        <option value="" disabled>Válassz taktikát</option><option value="escape">Kitörés a hordából</option><option value="multi">Védelem több támadás ellen</option>
      </select>}
      <small>Pihenő után mindkét választás módosítható.</small>
      {c.hunterTactic&&<small>{c.hunterTactic==="escape"?"Az ellened irányuló alkalmi támadások hátránnyal történnek.":"Találat után a támadó további dobásai ellened ebben a körben hátrányt kapnak."}</small>}
      {c.hunterPrey==="slayer"&&<small>Óriásölő · {c.hunterUsed?"Ebben a körben felhasználva":"Sérült célpontnál a sebzésdobás előtt választható +1d8"}</small>}
      {mark&&<details><summary>A vadász ismeretei · {mark}</summary>
        <small>A figurán megadott értékek automatikusan megjelennek. A hiányzókat a mesélő adhatja meg.</small>
        {["Immunitások","Ellenállások","Sebezhetőségek"].map((label,i)=><label key={label}>{label}
          <input readOnly={!!supplied[i]?.trim()} value={lore?.[i]??""} maxLength={180} onChange={e=>{
            const notes=[...loreFor(c)];notes[i]=e.target.value;change(prev=>({...prev,hunterLore:{token,name:mark,notes}}));
          }}/></label>)}
      </details>}
      {(c.hunterPrey||n>=11&&mark)&&<>
        <select aria-label="Vadász célpontja" value={target.startsWith("manual:")?"":target} onChange={e=>{select(e.target.value);setFeet("");}}>
          <option value="">Célpont kiválasztása</option>
          {rows.map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
        </select>
        <input aria-label="Kézi célpont neve" maxLength={70} placeholder="Vagy név kézzel" value={target.startsWith("manual:")?target.slice(7):""}
          onChange={e=>{select(e.target.value?"manual:"+e.target.value:"");setFeet("");}}/>
        {c.hunterPrey==="slayer"&&<small>{injured===false?"Teljes HP · nincs extra sebzés":injured?"Sérült · +1d8 választható":"Ismeretlen HP · kézi megerősítés sebzéskor"}</small>}
        {(c.hunterPrey==="horde"||n>=11&&mark)&&<input type="number" min={0} placeholder="Távolság a két lény között lábban" aria-label="Két célpont távolsága" value={feet} onChange={e=>setFeet(e.target.value)}/>}
        {c.hunterPrey==="horde"&&<small>Válassz célpontot az első támadás előtt, majd jelölj ki egy másikat 5 lábon belül. A Hordatörő gomb az eredeti fegyvernél jelenik meg. Ha nincs térképes távolság, add meg kézzel.</small>}
        {n>=11&&mark&&<button type="button" disabled={busy||!spread(c,name,distance,targetId)} onClick={async()=>{
          if(!window.confirm("Most sebezte meg a támadásod a megjelölt lényt ("+mark+"), és látod az új célpontot ("+name+")?"))return;
          if(await roll(markDie(c),"A vadász prédája · "+name+" · erő"))change(prev=>({...prev,hunterSpread:true}));
        }}>Második célpont · {markDie(c)} erő · 30 láb</button>}
      </>}
      {(c.hunterWard||c.hunterUsed||c.hunterSpread)&&!c.fighterChampionTurnStarted&&<button type="button" onClick={()=>change(prev=>({...prev,...clearHunter}))}>Másik lény köre kezdődött</button>}
    </div>
  </details>;
}
