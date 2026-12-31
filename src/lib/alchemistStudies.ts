import type {Character} from "./character";
import type {SpellRule} from "@/types/rules";
import {isWizardSpell} from "./eldritch-knight-spellbook";
import {activeDiscoveries} from "./discoveries";
import {workshop,alchemistLevel} from "./brewing";

export const elements=["sav","hideg","tűz","villám","mennydörgés"];
export type HomunculusState={hp:number;energy?:string;seconds:number;reaction?:boolean};
export function loadCompanion(raw:HomunculusState|undefined,n:number):HomunculusState|undefined{
 if(!raw||n<5||!Number.isInteger(raw.hp)||raw.hp<0)return;
 const seconds=Number.isInteger(raw.seconds)&&elements.includes(raw.energy??"")?Math.min(3600,Math.max(0,raw.seconds)):0;
 return {hp:Math.min(raw.hp,5*n),seconds,energy:seconds?raw.energy:undefined,reaction:raw.reaction===true};
}
export function tickPet(c:Character,seconds:number,reset=false){
 const pet=c.homunculus;
 if(!pet)return;
 const left=Math.max(0,pet.seconds-seconds);
 return {...pet,seconds:left,energy:left?pet.energy:undefined,reaction:reset?false:pet.reaction};
}
export function studyOptions(spells:SpellRule[]){
 return spells.filter(s=>s.level<=2&&isWizardSpell(s));
}
export function cleanStudies(ids:unknown,spells:SpellRule[]){
 if(!Array.isArray(ids)||!ids.length)return [];
 const options=studyOptions(spells);
 return [0,1,2].flatMap(level=>[...new Set(ids.filter((id):id is string=>typeof id==="string"&&options.some(s=>s.level===level&&s.id===id)))].slice(0,level?1:2));
}
export function learnStudy(c:Character,spells:SpellRule[],id:string,replace?:string):Character{
 if(!activeDiscoveries(c).includes("arcane"))return c;
 const old=cleanStudies(c.studyIds,spells),s=spells.find(x=>x.id===id);
 if(!s||old.includes(id)||replace&&(!c.studySwap||!old.includes(replace)||!spells.some(x=>x.id===replace&&x.level===s.level)))return c;
 const next=cleanStudies([...old.filter(x=>x!==replace),id],spells);
 return next.includes(id)?{...c,studyIds:next,studySwap:replace?false:c.studySwap}:c;
}
export function canStudyCast(c:Character,s:SpellRule,slot=false){
 return activeDiscoveries(c).includes("arcane")&&!!c.studyIds?.includes(s.id)&&isWizardSpell(s)&&s.level<=2&&
 (slot?s.level>0:!s.level||!c.studySpent?.includes(s.level));
}
export function useStudy(c:Character,s:SpellRule):Character{
 return s.level&&canStudyCast(c,s)?{...c,studySpent:[...(c.studySpent??[]),s.level]}:c;
}
function pay(c:Character,cost:number):Character{
 const {stock}=workshop(c,0);
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-cost}}};
}
function action(c:Character){
 return {bonusAction:false,reaction:false,...c.turnActionUsage,action:true};
}
export function rechargeStudy(c:Character,level:number):Character{
 if(!activeDiscoveries(c).includes("arcane")||![1,2].includes(level)||!c.studySpent?.includes(level)||
    c.turnActionUsage?.action||workshop(c,0).stock<level)return c;
 return {...pay(c,level),studySpent:c.studySpent.filter(x=>x!==level),turnActionUsage:action(c)};
}
export function createPet(c:Character):Character{
 if(!activeDiscoveries(c).includes("homunculus")||workshop(c,0).stock<3)return c;
 return {...pay(c,3),homunculus:{hp:5*alchemistLevel(c),seconds:0}};
}
export function infusePet(c:Character,energy:string):Character{
 if(!activeDiscoveries(c).includes("homunculus")||!c.homunculus?.hp||!elements.includes(energy)||workshop(c,0).stock<2||c.turnActionUsage?.action)return c;
 return {...pay(c,2),homunculus:{...c.homunculus,energy,seconds:3600},turnActionUsage:action(c)};
}
export function commandPet(c:Character):Character{
 if(!activeDiscoveries(c).includes("homunculus")||!c.homunculus?.hp||c.homunculus.reaction||c.turnActionUsage?.bonusAction)return c;
 return {...c,homunculus:{...c.homunculus,reaction:true},turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
