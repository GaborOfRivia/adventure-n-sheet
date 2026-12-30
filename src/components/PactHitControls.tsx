import {useState,useRef,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {planHit,type Power,type PactHit} from "@/lib/pactHit";
export type CompanionRoll=(formula:string,label:string,kind:"damage"|"check",critical?:boolean)=>Promise<{total:number;natural?:number}|null>;
export function PactHitControls({c,d,hit,change,roll,busy}:{c:Character;d:DerivedSheet;hit:PactHit;change:Dispatch<SetStateAction<Character>>;roll:CompanionRoll;busy:boolean}){
 const [die,pick]=useState(""),[type,setType]=useState("nekrotikus"),[note,report]=useState("");
 const lock=useRef(false);
 const smite=planHit(c,d,hit,"smite"),life=planHit(c,d,hit,"life");
 async function usePower(power:Power){
   const plan=planHit(c,d,hit,power,power==="life"?die:"");
   if(!plan||busy||lock.current)return;
   lock.current=true;
   try{
    const label=power==="smite"?"Tiltott sújtás · erő":"Életszívó · "+type;
    const damage=await roll(plan.formula,label,"damage",plan.critical);
    if(!damage)return;
    const healing=plan.die?await roll("1d"+plan.die.die,"Életszívó · gyógyítás","check"):null;
    const heal=healing?Math.max(1,healing.total+d.abilities.con.modifier):0;
    const final=plan.die&&!healing?planHit(c,d,hit,power)!:plan;
    change(prev=>final.apply(prev,heal,d.hitPoints.max));
    report(prev=>prev+" "+label+" · "+damage.total+" sebzés. "+(power==="smite"?"Hatalmas vagy kisebb célpontot földre dönthetsz.":heal?"Gyógyítás · "+heal+" ÉP.":""));
   }finally{lock.current=false}
 }
 if(!life&&!smite&&!note)return null;
 return <fieldset><legend>Paktumtalálat{hit.critical?" · Kritikus":""}</legend>
 {smite&&<button type="button" disabled={busy} onClick={()=>usePower("smite")}>Tiltott sújtás · {smite.formula} · 1 paktumhely</button>}
 {life&&<>
 <select aria-label="Életszívó sebzéstípusa" value={type} onChange={e=>setType(e.target.value)}>{["nekrotikus","pszichikai","sugárzó"].map(t=><option key={t}>{t}</option>)}</select>
 <select aria-label="Életszívó gyógyítása" value={die} onChange={e=>pick(e.target.value)}><option value="">Gyógyítás nélkül</option>{d.hitDice.filter(x=>x.current>0).map(x=><option key={x.classId} value={x.classId}>{x.classId} · 1d{x.die} + ÁLL</option>)}</select>
 <button type="button" disabled={busy||!planHit(c,d,hit,"life",die)} onClick={()=>usePower("life")}>Életszívó · 1d6</button></>}
 <small role="status">{note}</small></fieldset>;
}