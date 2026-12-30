import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";

export function oldLevel(c:Character){
 return c.subclasses?.warlock==="great-old-one-patron"
   ? c.classLevels.find(row=>row.classId==="warlock")?.level??0 : 0;
}
export function oldSpells(c:Character){
 const n=oldLevel(c);
 return [
   ["detect-thoughts","dissonant-whispers","phantasmal-force","tashas-hideous-laughter"],
   ["clairvoyance","hunger-of-hadar"],["confusion","summon-aberration"],
   ["modify-memory","telekinesis"],["hex"]
 ].flatMap((ids,i)=>n>=[3,5,7,9,10][i]?ids:[]);
}
export function sightTarget(c:Character,kind:string){
 if(kind!=="attack"||oldLevel(c)<6||!c.mindEdge||!(Number(c.awakenedRounds)>0))return "";
 return c.mindTarget?.trim()??"";
}
export function bond(c:Character,target:string,failed?:boolean,feet?:number):Character{
 const n=oldLevel(c),combat=failed!==undefined;
 if(c.turnActionUsage?.bonusAction||feet!==undefined&&(!Number.isFinite(feet)||feet<0||feet>30))return c;
 if(n<3||!target.trim()||(combat&&(n<6||c.sightSpent)))return c;
 return {...c,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
   mindTarget:target.trim().slice(0,80),awakenedRounds:n*10,
   mindEdge:failed===true,sightSpent:combat||c.sightSpent};
}
export function tickBond(c:Character):Partial<Character>{
 if(!c.awakenedRounds)return {};
 return c.awakenedRounds>1?{awakenedRounds:c.awakenedRounds-1}:{awakenedRounds:0,mindTarget:undefined,mindEdge:false};
}
export function rechargeSight(c:Character,slot?:DerivedSpellSlot):Character{
 if(oldLevel(c)<6||!c.sightSpent||slot?.id!=="pact-slot"||slot.casterType!=="pact")return c;
 const slots=c.resources?.spellSlots??{},left=slots[slot.id]??slot.current;
 if(left<1)return c;
 return {...c,sightSpent:false,resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}}};
}
