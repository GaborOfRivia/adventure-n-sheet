import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";
import {warlockLevel} from "./warlock";

export const archLevel=(c:Character)=>c.subclasses?.warlock==="archfey-patron"?warlockLevel(c):0;
export const gifts=[
 ["calm-emotions","faerie-fire","misty-step","phantasmal-force","sleep"],
 ["blink","plant-growth"],["dominate-beast","greater-invisibility"],["dominate-person","seeming"]
];
export const archSpells=(c:Character)=>gifts.flatMap((row,i)=>archLevel(c)>=3+2*i?row:[]);
export const stepsLeft=(c:Character,cha:number)=>archLevel(c)<3?0:Math.max(0,Math.max(1,cha)-(c.archSpent??0));
export function bewitch(c:Character,school:string|undefined,action:boolean,slot:boolean){
 return archLevel(c)>=14&&action&&slot&&/^(bűbáj|illúzió|enchantment|illusion)$/i.test(school??"");
}
export type StepMode="free"|"escape"|"paidEscape"|"woven";
export function stepAllowed(c:Character,cha:number,mode:StepMode){
 const n=archLevel(c);
 if(n<3||c.hp.current<=0||c.barbarianRageActive)return false;
 if(mode==="woven")return n>=14;
 if(mode!=="free"&&(n<6||c.turnActionUsage?.reaction))return false;
 if(mode==="free"&&c.turnActionUsage?.bonusAction)return false;
 return mode==="paidEscape"||stepsLeft(c,cha)>0;
}
export function archWard(c:Character):Character{
 if(archLevel(c)<10||c.archWardSpent||c.turnActionUsage?.reaction||c.hp.current<=0)return c;
 return {...c,archWardSpent:true,turnActionUsage:{action:!!c.turnActionUsage?.action,bonusAction:!!c.turnActionUsage?.bonusAction,reaction:true}};
}
export function restoreWard(c:Character,slot?:DerivedSpellSlot):Character{
 if(archLevel(c)<10||!c.archWardSpent||slot?.id!=="pact-slot"||slot.casterType!=="pact")return c;
 const slots=c.resources?.spellSlots??{},left=slots[slot.id]??slot.current;
 if(left<=0)return c;
 return {...c,archWardSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
}
export function cleanArch(c:Character):Character{
 const level=archLevel(c);
 return {...c,archSpent:level>=3?c.archSpent:0,archVeil:level>=6&&!!c.archVeil,archWardSpent:level>=10&&!!c.archWardSpent,
 conditions:level>=10?c.conditions.filter(k=>k!=="charmed"):c.conditions};
}
