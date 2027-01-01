import {primeLimit} from "./bombRolls";
import type {Character} from "./character";
import {alchemistLevel,batch,craft,workshop} from "./brewing";
import {deliver,useTurn} from "./alchemistTechniques";
import {hasIncapacitatingCondition} from "./engine";
import {adjustHitPoints} from "./adjust-hit-points";

export function apothecary(c:Character){
 const n=alchemistLevel(c);
 return n>=3&&c.subclasses?.alchemist==="apothecary"?n:0;
}
const healing:Record<string,number>={heal:2,greater:4,superior:8,supreme:10};
export function dose(token:string){
 const key=batch(token).id;
 return Object.hasOwn(healing,key)?healing[key]:0;
}
export function concentrated(values:number[]){
 const sorted=[...values].sort((a,b)=>a-b);
 return sorted.slice(0,Math.floor(sorted.length/2)).reduce((sum,x)=>sum+4-x,0);
}
function available(c:Character){
 return c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
}
export function markMedication(c:Character):Character{
 if(apothecary(c)<10)return c;
 return {...c,medicationEnds:c.fighterChampionTurnStarted?2:1};
}
export function endMedication(c:Character){
 return Math.max(0,(c.medicationEnds??0)-1);
}
export type Delivery="drink"|"give"|"reaction"|"action";
export function consumeDose(c:Character,index:number,token:string,mode:Delivery):Character{
 if(!apothecary(c)||!dose(token)||c.resources?.deathSaves?.instantDeath)return c;
 if(mode==="action"||mode==="reaction")return deliver(c,0,index,token,mode);
 if(!available(c)||mode==="drink"&&c.turnActionUsage?.bonusAction)return c;
 const next=craft(c,0,{type:"use",index,id:token});
 if(next===c||mode==="give")return next;
 return useTurn(next,"bonusAction");
}
export function healDose(c:Character,index:number,token:string,mode:Delivery,amount:number,max:number):Character{
 if(!Number.isSafeInteger(amount)||amount<=0)return c;
 const next=consumeDose(c,index,token,mode);
 if(next===c||mode==="give"||mode==="action")return next;
 const healed=adjustHitPoints(next,max,"healing",amount);
 if(!c.hp.current&&healed.hp.current>0)healed.conditions=healed.conditions.filter(x=>x!=="unconscious");
 return markMedication(healed);
}
export const painKey="apothecary.painkiller";
export function painUses(c:Character,int:number){
 const limit=Math.max(1,int);
 return Math.min(limit,c.resources?.featureUses?.[painKey]??limit);
}
export function painBomb(c:Character,int:number,pb:number,cost:number,roll:number,self:boolean):Character{
 const level=apothecary(c),left=painUses(c,int),{stock}=workshop(c,int);
 if(!level||!available(c)||left<1||c.turnActionUsage?.action||!Number.isInteger(cost)||cost<0||c.bombTurn?.formula||cost>Math.min(c.bombTurn?.prime?0:primeLimit(level),stock)||
 !Number.isInteger(roll)||roll<cost||roll>10*cost)return c;
 return {...useTurn(c,"action"),bombTurn:{...c.bombTurn,formula:true,prime:c.bombTurn?.prime||cost>0},hp:self?{...c.hp,temp:Math.max(c.hp.temp,level+roll)}:c.hp,
 resources:{...c.resources,featureUses:{...c.resources?.featureUses,[painKey]:left-1,"alchemist.reagents":stock-cost}}};
}
export function transmute(c:Character,index:number,token:string):Character{
 if(apothecary(c)<14||!available(c)||c.turnActionUsage?.action||!["superior","supreme"].includes(batch(token).id)||c.alchemistPotions?.[index]!==token)return c;
 const items=[...c.alchemistPotions];
 items.splice(index,1);
 return {...useTurn(c,"action"),alchemistPotions:items,resurrectionPotions:(c.resurrectionPotions??0)+1};
}
export function raiseDead(c:Character):Character{
 if(!available(c)||c.turnActionUsage?.bonusAction||!c.resurrectionPotions)return c;
 return {...useTurn(c,"bonusAction"),resurrectionPotions:c.resurrectionPotions-1};
}
