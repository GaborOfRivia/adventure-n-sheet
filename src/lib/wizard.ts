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
 const book=unique([...learned,...(c.wizardCopied??[])]).filter(id=>!!byId.get(id)?.level);
 const prepared=unique(c.wizardPrepared).filter(id=>book.includes(id)).slice(0,limits.prepared);
 const rituals=book.filter(id=>byId.get(id)?.ritual&&!prepared.includes(id));
 // Each pair of level-up picks must fit the rank available at that level.
 function canLearn(s:SpellRule){
   if(!s.level||!byId.has(s.id)||book.includes(s.id)||learned.length>=limits.book)return false;
   const levels=[...learned.map(id=>byId.get(id)!.level),s.level].sort((a,b)=>a-b);
   return levels.every((rank,i)=>(rank===1||levels.length-i<=2*(limits.n-2*rank+2)));
 }
 return {limits,pool,tricks,learned,book,prepared,rituals,canLearn};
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
