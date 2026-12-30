import {oldSpells} from "./oldOne";
import {fiendSpells} from "./fiend";
import {skySpells} from "./celestial";
import {archSpells,cleanArch} from "./archfey";
import type {Character} from "./character";
import {contactId,pactLimits,warlockLevel} from "./warlock";

export const pactBook:string[][]=[
  ["blade-ward","chill-touch","eldritch-blast","friends","mage-hand","mind-sliver","minor-illusion","poison-spray","prestidigitation","thunderclap","toll-the-dead","true-strike"],
  ["armor-of-agathys","arms-of-hadar","bane","charm-person","comprehend-languages","detect-magic","expeditious-retreat","hellish-rebuke","hex","illusory-script","protection-from-evil-and-good","speak-with-animals","tashas-hideous-laughter","unseen-servant","witch-bolt"],
  ["cloud-of-daggers","crown-of-madness","darkness","enthrall","hold-person","invisibility","mind-spike","mirror-image","misty-step","ray-of-enfeeblement","spider-climb","suggestion"],
  ["counterspell","dispel-magic","fear","fly","gaseous-form","hunger-of-hadar","hypnotic-pattern","magic-circle","major-image","remove-curse","summon-fey","summon-undead","tongues","vampiric-touch"],
  ["banishment","blight","charm-monster","dimension-door","hallucinatory-terrain","summon-aberration"],
  ["contact-other-plane","dream","hold-monster","jallarzis-storm-of-radiance","mislead","planar-binding","scrying","synaptic-static","teleportation-circle"],
  ["arcane-gate","circle-of-death","create-undead","eyebite","summon-fiend","tashas-bubbling-cauldron","true-seeing"],
  ["etherealness","finger-of-death","forcecage","plane-shift"],
  ["befuddlement","demiplane","dominate-monster","glibness","power-word-stun"],
  ["astral-projection","foresight","gate","imprisonment","power-word-kill","true-polymorph","weird"]
];
export const pactRank=(id:string)=>pactBook.findIndex(row=>row.includes(id));
export const pactMax=(c:Character)=>Math.min(5,Math.ceil(warlockLevel(c)/2));
export function cleanBook(c:Character):Character{
 const limits=pactLimits(c),max=pactMax(c);
 const prepared=[...new Set(c.pactPrepared)].filter(id=>pactRank(id)>0&&pactRank(id)<=max&&id!==contactId&&!oldSpells(c).includes(id)&&!fiendSpells(c).includes(id)&&!skySpells(c).includes(id)&&!archSpells(c).includes(id)&&!c.tomeRituals?.includes(id)).slice(0,limits.prepared);
 const arcana=limits.arcana.flatMap(rank=>(c.arcana??[]).filter(id=>pactRank(id)===rank).slice(0,1));
 return {...cleanArch(c),pactPrepared:prepared,arcana,arcanaSpent:limits.arcana.filter(rank=>c.arcanaSpent?.includes(rank))};
}
export function chooseSpell(c:Character,id:string,old=""):Character{
 const rank=pactRank(id),level=warlockLevel(c),limit=pactLimits(c);
 if(!level||rank<0||oldSpells(c).includes(id)||fiendSpells(c).includes(id)||skySpells(c).includes(id)||archSpells(c).includes(id)||id===contactId||c.tomeTricks?.includes(id)||c.tomeRituals?.includes(id))return c;
 const field=rank===0?"pactTricks":rank<6?"pactPrepared":"arcana";
 const list=c[field]??[];
 if(list.includes(id)||rank>0&&rank<6&&rank>pactMax(c)||rank>=6&&!limit.arcana.includes(rank))return c;
 if(old){
   if(!list.includes(old)||level<=1||(c.pactChanges?.[field]??0)>=level)return c;
   if(rank>=6&&(pactRank(old)!==rank||level===11))return c;
   if(!rank&&c.prayers?.some(k=>k.endsWith(":"+old)))return c;
 }else if(rank===0?list.length>=limit.cantrips:rank<6?list.length>=limit.prepared:list.some(k=>pactRank(k)===rank))return c;
 return {...c,[field]:old?list.map(x=>x===old?id:x):[...list,id],
   ...(old?{pactChanges:{...c.pactChanges,[field]:level}}:{})};
}
export function useArcanum(c:Character,id:string):Character{
 const rank=pactRank(id);
 if(!pactLimits(c).arcana.includes(rank)||!c.arcana?.includes(id)||c.arcanaSpent?.includes(rank)||c.hp.current<=0||c.barbarianRageActive)return c;
 return {...c,arcanaSpent:[...(c.arcanaSpent??[]),rank]};
}
