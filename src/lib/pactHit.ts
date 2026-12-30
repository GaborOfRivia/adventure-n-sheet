import type {Character} from "./character";
import type {DerivedSheet} from "./engine";
import {bonded} from "./bonds";
export type PactHit={id:string;critical:boolean};
export type Power="smite"|"life";
export function planHit(c:Character,d:Pick<DerivedSheet,"spellSlots"|"hitDice">,hit:PactHit,power:Power,dieId=""){
 if(!bonded(c,hit.id)||!c.prayers?.includes(power)||c.pactUsed?.includes(power))return;
 const slot=d.spellSlots.find(s=>s.id==="pact-slot"&&s.casterType==="pact");
 const die=d.hitDice.find(x=>x.classId===dieId);
 if(power==="smite"&&(!slot||slot.current<1))return;
 if(power==="life"&&dieId&&(!die||die.current<1))return;
 return {formula:power==="smite"?(slot!.level+1)+"d8":"1d6",critical:hit.critical,die:power==="life"?die:undefined,
 apply(prev:Character,heal:number,max:number):Character{
   if(!bonded(prev,hit.id)||prev.pactUsed?.includes(power))return prev;
   const resources={...prev.resources};
   if(power==="smite"){
     const left=resources.spellSlots?.[slot!.id]??slot!.current;
     if(!left)return prev;
     resources.spellSlots={...resources.spellSlots,[slot!.id]:left-1};
   }else if(die){
     const left=resources.hitDice?.[die.classId]??die.current;
     if(!left)return prev;
     resources.hitDice={...resources.hitDice,[die.classId]:left-1};
   }
   return {...prev,resources,pactUsed:[...(prev.pactUsed??[]),power],
     hp:power==="life"&&die?{...prev.hp,current:Math.min(max,prev.hp.current+Math.max(1,heal))}:prev.hp};
 }};
}