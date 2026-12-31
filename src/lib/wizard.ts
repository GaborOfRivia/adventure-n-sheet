import {illusionist,illusion,phantasms} from "./illusionist";
import {evocation,evoker} from "./evoker";
import {diviner,divination,eyeSpell} from "./diviner";
import {abjurer,abjuration,breakers} from "./abjurer";
import {isOneActionCastingTime} from "./actionCastingTime";
import type {Character} from "./character";
import type {DerivedSpellSlot} from "./engine";
import type {SpellRule} from "@/types/rules";
import {isWizardSpell} from "./eldritch-knight-spellbook";

export const studies={arcana:"Mágiaismeret",history:"Történelem",investigation:"Nyomozás",medicine:"Orvoslás",nature:"Természetismeret",religion:"Vallás"};
export function wizardLimits(c:Character){
 const n=c.classLevels.find(row=>row.classId==="wizard")?.level??0;
 return {n,tricks:n===0?0:n<4?3:n<10?4:5,book:n?4+2*n:0,rank:Math.min(9,Math.ceil(n/2)),
   prepared:[0,4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25][n],recovery:Math.ceil(n/2)};
}
export function wizardBook(c:Character,spells:SpellRule[]){
 const limits=wizardLimits(c);
 const pool=spells.filter(s=>limits.n&&isWizardSpell(s)&&s.level<=limits.rank);
 const byId=new Map(pool.map(s=>[s.id,s]));
 const unique=(ids:string[]=[])=>[...new Set(ids)];
 const tricks=unique(c.wizardTricks).filter(id=>byId.get(id)?.level===0).slice(0,limits.tricks);
 const learned=unique(c.wizardLearned).filter(id=>!!byId.get(id)?.level).slice(0,limits.book);
 const n=abjurer(c),seer=diviner(c),ev=evoker(c),ill=illusionist(c),bonusLimit=Math.max(n,seer,ev,ill)>=3?limits.rank:0;
 const school=ill?illusion:ev?evocation:seer?divination:abjuration;
 const bonus=unique(ill?c.illusionSpells:ev?c.evokerSpells:seer?c.divinerSpells:c.abjurerSpells).filter(id=>{
   const s=byId.get(id);
   return s&&s.level>0&&school(s);
 }).slice(0,bonusLimit);
 const book=unique([...bonus,...learned,...(c.wizardCopied??[])]).filter(id=>!!byId.get(id)?.level);
 function canStudy(s:SpellRule){
   if(!s.level||!school(s)||book.includes(s.id)||bonus.length>=bonusLimit)return false;
   const ranks=[...bonus.map(id=>byId.get(id)!.level),s.level].sort((a,b)=>b-a);
   return ranks.every((rank,i)=>rank<=Math.max(2,bonusLimit-i));
 }
 const eligible=(s:SpellRule)=>book.includes(s.id)&&(
   s.level===3?limits.n>=20:limits.n>=18&&(s.level===1||s.level===2)&&isOneActionCastingTime(s.castingTime)
 );
 const mastery:string[]=[];
 for(const rank of [1,2]){
   const match=c.wizardMastery?.find(id=>{
     const s=byId.get(id);
     return s?.level===rank&&eligible(s);
   });
   if(match)mastery.push(match);
 }
 const signatures=unique(c.wizardSignatures).filter(id=>byId.get(id)?.level===3&&book.includes(id)&&limits.n>=20).slice(0,2);
 const knownTricks=new Set([tricks,c.spellIds,c.pactTricks,c.tomeTricks,c.sorceryChoices,c.trickCantrips,c.fighterEldritchKnightCantripIds].flatMap(ids=>ids??[]));
 const bonusTrick=ill>=3?(knownTricks.has("minor-illusion")?c.illusionTrick:"minor-illusion"):undefined;
 const always=[...new Set([...(bonusTrick&&byId.get(bonusTrick)?.level===0&&!tricks.includes(bonusTrick)?[bonusTrick]:[]),...(ill>=6?phantasms:[]),...mastery,...signatures,...(n>=10?breakers:[])])];
 const prepared=unique(c.wizardPrepared).filter(id=>book.includes(id)&&!always.includes(id)).slice(0,limits.prepared);
 const rituals=book.filter(id=>byId.get(id)?.ritual&&!prepared.includes(id)&&!always.includes(id));
 // Each pair of level-up picks must fit the rank available at that level.
 function canLearn(s:SpellRule){
   if(!s.level||!byId.has(s.id)||book.includes(s.id)||learned.length>=limits.book)return false;
   const levels=[...learned.map(id=>byId.get(id)!.level),s.level].sort((a,b)=>a-b);
   return levels.every((rank,i)=>(rank===1||levels.length-i<=2*(limits.n-2*rank+2)));
 }
 return {knownTricks,bonus,bonusLimit,canStudy,limits,pool,tricks,learned,book,prepared,rituals,canLearn,eligible,always,mastery,signatures};
}
export function recoverWizard(c:Character,slots:DerivedSpellSlot[],plan:number[]):Character{
 const limits=wizardLimits(c);
 if(!c.wizardRecoverOpen||c.wizardRecovered||!plan.length||plan.reduce((sum,n)=>sum+n,0)>limits.recovery)return c;
 const spellSlots={...c.resources?.spellSlots};
 for(const n of plan){
   const slot=slots.find(s=>s.level===n&&s.casterType==="spell");
   if(!slot||n<1||n>5)return c;
   const left=spellSlots[slot.id]??slot.current;
   if(left>=slot.max)return c;
   spellSlots[slot.id]=left+1;
 }
 return {...c,wizardRecovered:true,wizardRecoverOpen:false,resources:{...c.resources,spellSlots}};
}

export function selectWizardSpecial(c:Character,spells:SpellRule[],id:string):Character {
 const w=wizardBook(c,spells),s=w.pool.find(row=>row.id===id);
 if(!s||!w.eligible(s)||w.always.includes(id))return c;
 const wizardPrepared=w.prepared.filter(key=>key!==id);
 if(s.level===3){
   if(w.signatures.length>=2)return c;
   return {...c,wizardPrepared,wizardSignatures:[...w.signatures,id]};
 }
 const old=w.mastery.find(key=>w.pool.some(row=>row.id===key&&row.level===s.level));
 if(old&&!c.wizardMasterySwap)return c;
 return {...c,wizardPrepared,wizardMastery:[...w.mastery.filter(key=>key!==old),id],
   ...(old?{wizardMasterySwap:false}:{})};
}

export function wizardFreeCast(c:Character,w:ReturnType<typeof wizardBook>,id:string){
 if(eyeSpell(c,id))return "Harmadik szem";
 if(w.mastery.includes(id))return "Varázslat-mesterség";
 if(w.signatures.includes(id)&&!c.wizardSignatureSpent?.includes(id))return "Védjegyvarázslat";
}
export function spendSignature(c:Character,spells:SpellRule[],id:string):Character{
 const w=wizardBook(c,spells);
 if(!w.signatures.includes(id)||!wizardFreeCast(c,w,id))return c;
 return {...c,wizardSignatureSpent:[...(c.wizardSignatureSpent??[]),id]};
}
