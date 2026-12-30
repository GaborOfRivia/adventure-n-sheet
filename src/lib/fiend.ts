import type {Character,DamageType} from "./character";
import type {DerivedSpellSlot} from "./engine";

export const fiendLevel=(c:Character)=>c.subclasses?.warlock==="fiend-patron"?(c.classLevels.find(row=>row.classId==="warlock")?.level??0):0;
export const fiendSpells=(c:Character)=>[
 ["burning-hands","command","scorching-ray","suggestion"],
 ["fireball","stinking-cloud"],["fire-shield","wall-of-fire"],["geas","insect-plague"]
].flatMap((ids,i)=>fiendLevel(c)>=3+2*i?ids:[]);
export function blessing(c:Character,cha:number,own:boolean,feet:number):Character{
 const level=fiendLevel(c);
 if(level<3||!own&&(!Number.isFinite(feet)||feet<0||feet>10))return c;
 return {...c,hp:{...c.hp,temp:Math.max(c.hp.temp,1,level+cha)}};
}
export function darkLuck(c:Character,cha:number){
 return fiendLevel(c)<6?0:Math.max(0,Math.max(1,cha)-(c.darkSpent??0));
}
export function luckyRoll(kind:string,natural?:number){
 return natural!==undefined&&["check","save","skill","initiative"].includes(kind);
}
export function chooseWard(c:Character,type:DamageType):Character{
 if(fiendLevel(c)<10||type==="force"||c.fiendWard&&!c.wardOpen)return c;
 return {...c,fiendWard:type,wardOpen:false};
}
export function hurl(c:Character):Character{
 if(fiendLevel(c)<14||c.hurlSpent||c.hurlTurn)return c;
 return {...c,hurlSpent:true,hurlTurn:true};
}
export function restoreHurl(c:Character,slot?:DerivedSpellSlot):Character{
 if(fiendLevel(c)<14||!c.hurlSpent||slot?.id!=="pact-slot"||slot.casterType!=="pact")return c;
 const slots=c.resources?.spellSlots??{},left=slots[slot.id]??slot.current;
 if(left<=0)return c;
 return {...c,hurlSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
}