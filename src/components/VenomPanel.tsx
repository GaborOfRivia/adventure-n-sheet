import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {activeDiscoveries} from "@/lib/discoveries";
import {refund} from "@/lib/brewing";
import {venomLevel,ringItem,coatRing,ringStrike,retaliate,advanceReprisal} from "@/lib/venomsmith";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;
 roll:(formula:string,label:string,kind:"damage"|"skill",target?:string)=>Promise<{total:number}|null>};
export function VenomPanel({c,d,change,busy,roll}:Props){
 const n=venomLevel(c),[name,setName]=useState(""),[note,report]=useState("");
 const [pending,lock]=useState(false);
 const blocked=c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const dc=8+d.proficiencyBonus+d.abilities.int.modifier+(activeDiscoveries(c).includes("precision")?(n>=11?2:1):0);
 const items=(c.alchemistPotions??[]).map((token,index)=>({index,token,key:index+":"+token,label:refund(token,0,0,0).recipe?.name})).filter(x=>ringItem(x.token));
 const poison=c.ringPoison&&refund(c.ringPoison,0,0,0).recipe?.name;
 async function tick(target:string){
  if(pending||busy)return;
  lock(true);
  try{
   const result=await roll("2d10","Mérgező megtorlás · "+target,"damage");
   if(result){
    change(prev=>advanceReprisal(prev,target,"rolled"));
    report(target+" · "+result.total+" méregsebzés");
   }
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Méregkovács · NF {dc}{!!c.reprisals?.length&&" · "+c.reprisals.length+" célpont"}</summary>
  <fieldset disabled={busy||pending} className="mt-2 grid gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40">
   <p>A méregsebzésed figyelmen kívül hagyja az ellenállást. A Kacagógázbomba kockái d10-esek.</p>
   {n>=6&&<details>
    <summary className="cursor-pointer">Alkimista orgyilkos · gyűrű</summary>
    <p>A gyűrű elrejtéséhez vagy használatához előnnyel dobhatsz.</p>
    {["sleight-of-hand","stealth"].map((id,i)=>{
     const mod=d.skills[id].bonus,title=i?"Lopakodás":"Kézügyesség";
     return <button type="button" key={id} disabled={blocked} onClick={()=>void roll("1d20"+(mod>=0?"+":"")+mod,"Gyűrű · "+title,"skill","skill."+id)}>{title}</button>;
    })}
    {poison?<div>
     <p>A gyűrűn · {poison}</p>
     <button type="button" disabled={blocked||ringStrike(c)===c} onClick={()=>{
      if(!window.confirm("A célpont 5 lábon belül van?"))return;
      change(ringStrike);
      report("1 szúrósebzés · "+poison+" · a méreg hatását a célpont lapján alkalmazd.");
     }}>Szúrás · bónuszakció</button>
    </div>:<>
     <p>Egy adagot kenhetsz fel. A következő körödtől szúrhatsz vele.</p>
     {!items.length&&<small>Nincs érintésre vagy sérülésre ható méreg a műhelyben.</small>}
     {items.map(x=><button type="button" key={x.key} disabled={blocked||coatRing(c,x.index,x.token)===c} onClick={()=>{
      change(prev=>coatRing(prev,x.index,x.token));report("Felkenve · "+x.label);
     }}>{x.label} · felkenés bónuszakcióval</button>)}
    </>}
   </details>}
   {n>=10&&<strong>Immunitás · méregsebzés és mérgezett állapot. A bájitalaid méregellenállást is adnak.</strong>}
   {n>=14&&<>
    <strong>Mérgező megtorlás · Állóképesség NF {dc}</strong>
    <input className="min-w-0 rounded border bg-background p-2" placeholder="Támadó neve" value={name} maxLength={60} onChange={e=>setName(e.target.value)}/>
    <button type="button" disabled={blocked||retaliate(c,name)===c} onClick={()=>{
     if(!window.confirm("A támadó 5 lábon belül támadással talált el?"))return;
     change(prev=>retaliate(prev,name));setName("");
    }}>Megtorlás · reakció</button>
    {c.reprisals?.map(x=><div key={x.name} className="grid gap-1 border-t pt-2">
     <strong>{x.name} · {x.phase==="initial"?"Első mentő":"Mérgezett · "+x.rounds+" kör"}</strong>
     {x.phase==="start"?<button type="button" onClick={()=>void tick(x.name)}>Célpont körének kezdete · 2d10</button>:<>
      {x.phase==="end"&&<span>Célpont körének vége · ismételt mentő</span>}
      <div>{(["success","fail"] as const).map(event=><button type="button" key={event} onClick={()=>change(prev=>advanceReprisal(prev,x.name,event))}>{event==="success"?"Siker":"Kudarc"}</button>)}</div>
     </>}
     <button type="button" onClick={()=>change(prev=>advanceReprisal(prev,x.name,"clear"))}>Hatás megszűnt</button>
    </div>)}
   </>}
   <output>{note}</output>
  </fieldset>
 </details>;
}
