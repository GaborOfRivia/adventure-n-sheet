import type {SpellRule} from "@/types/rules";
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

export function silentPact(c:Character,spell:SpellRule,pact:boolean):SpellRule{
 if(!pact||oldLevel(c)<3||!/^(bűbáj|illúzió|enchantment|illusion)$/i.test(spell.school??""))return spell;
 return {...spell,components:{...spell.components,verbal:false,somatic:false}};
}

const convertible=(type?:string)=>!!type&&!/gyógyítás|healing|pszichikai|pszichikus|psychic/i.test(type);
export function psychicCast(c:Character,spell:SpellRule,pact:boolean):SpellRule{
 if(!pact||oldLevel(c)<3)return spell;
 const primary=convertible(spell.damageType);
 const secondary=spell.secondaryDamage;
 const extra=secondary&&convertible(secondary.damageType);
 const options=spell.rollOptions?.some(o=>convertible(o.damageType));
 if(!primary&&!extra&&!options)return spell;
 return {...spell,...(primary?{damageType:"pszichikai"}:{}),
   ...(extra?{secondaryDamage:{...secondary,damageType:"pszichikai"}}:{}),
   ...(options?{rollOptions:spell.rollOptions?.map(o=>convertible(o.damageType)?{...o,damageType:"pszichikai"}:o)}:{})};
}

export function thoughtShield(c:Character,raw:number,creature:boolean){
 if(oldLevel(c)<10||!Number.isSafeInteger(raw)||raw<=0)return;
 const active=(kind:string)=>c.activeDefenses?.some(d=>d.active&&d.damageType==="psychic"&&d.kind===kind);
 const taken=active("immunity")?0:Math.floor(raw/2)*(active("vulnerability")?2:1);
 return {taken,reflected:creature?taken:0};
}

export const hexAbilities = ["Erő","Ügyesség","Állóképesség","Intelligencia","Bölcsesség","Karizma"];
export function hexHours(level:number){
 return level>=5?24:level>=3?8:level===2?4:1;
}
export function thrallHp(c:Character,id:string,cha:number){
 const level=oldLevel(c);
 return level>=14 && id==="summon-aberration" ? level+cha : undefined;
}
export function thrallReady(c:Character){
 const hex=c.concentrationSpell;
 return oldLevel(c)>=14 && hex?.spellId==="hex" && !hex.thrallHit &&
   !!c.activeSpellEffects?.some(e=>e.spellId==="summon-aberration"&&e.thrallTemp!==undefined&&e.remainingSeconds>0);
}
export function markThrallHit(c:Character):Character{
 return thrallReady(c)&&c.concentrationSpell
   ? {...c,concentrationSpell:{...c.concentrationSpell,thrallHit:true}} : c;
}

export function assignHex(c:Character, name:string, previousFellOnEarlierTurn:boolean, tokenId?:string):Character {
 const hex=c.concentrationSpell;
 const target=name.trim().slice(0,80);
 if(!c.classLevels.some(row=>row.classId==="warlock"&&row.level>0) || hex?.spellId!=="hex" || !target || (hex.remainingSeconds??1)<=0)return c;
 const previous=hex.targetNames?.[0];
 if(previous){
   if(!previousFellOnEarlierTurn || c.turnActionUsage?.bonusAction)return c;
   if(tokenId && hex.hexTokenId ? tokenId===hex.hexTokenId : previous===target)return c;
 }
 return {...c,
   ...(previous?{turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}}:{}),
   concentrationSpell:{...hex,targetNames:[target],hexTokenId:tokenId}
 };
}
