import {resilience} from "./celestial";
import type {Character} from "./character";
import type {DerivedSheet,DerivedSpellSlot} from "./engine";

export const warlockLevel=(c:Character)=>c.classLevels.find(row=>row.classId==="warlock")?.level??0;
export const contactId="contact-other-plane";
export function pactLimits(c:Character){
  const n=warlockLevel(c);
  return {
    invocations:[0,1,3,3,3,5,5,6,6,7,7,7,8,8,8,9,9,9,10,10,10][n],
    cantrips:!n?0:n<4?2:n<10?3:4,
    prepared:[0,2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15][n],
    arcana:[6,7,8,9].filter(rank=>n>=2*rank-1)
  };
}
export function recoverable(c:Character,slot?:DerivedSpellSlot){
  const level=warlockLevel(c);
  if(level<2||c.pactRiteSpent||slot?.casterType!=="pact"||slot.id!=="pact-slot")return 0;
  const current=c.resources?.spellSlots?.[slot.id]??slot.max;
  return Math.max(0,Math.min(slot.max-current,level>=20?slot.max:Math.ceil(slot.max/2)));
}
export function finishRite(c:Character,slot:DerivedSpellSlot,cha=0):Character{
  const amount=recoverable(c,slot);
  if(!amount||c.hp.current<=0)return c;
  const slots=c.resources?.spellSlots??{};
  return {...c,hp:{...c.hp,temp:Math.max(c.hp.temp,resilience(c,cha).self)},pactRiteSpent:true,resources:{...c.resources,spellSlots:{...slots,[slot.id]:(slots[slot.id]??slot.max)+amount}}};
}
export function contactPatron(c:Character):Character{
  return warlockLevel(c)>=9&&!c.patronContactSpent&&c.hp.current>0&&!c.barbarianRageActive
    ? {...c,patronContactSpent:true}:c;
}
export function pactCapacity(c:Character,before:DerivedSheet,after:DerivedSheet):Character{
  const old=before.spellSlots.find(s=>s.id==="pact-slot");
  const next=after.spellSlots.find(s=>s.id==="pact-slot");
  const slots=c.resources?.spellSlots;
  if(!slots||slots["pact-slot"]===undefined)return c;
  const copy={...slots};
  if(!next||!old)delete copy["pact-slot"];
  else copy["pact-slot"]=Math.min(next.max,old.current+Math.max(0,next.max-old.max));
  return {...c,resources:{...c.resources,spellSlots:copy}};
}
