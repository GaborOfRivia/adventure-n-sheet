import type {Character} from "./character";
import {tier,remaining} from "./captain";
import {hasIncapacitatingCondition} from "./engine";


export const daggerTier=(c:Character)=>c.subclasses?.captain==="daggermark"?tier(c):0;
export function flank(c:Character,target:string,remove=false):Character{
 const name=target.trim().slice(0,80);
 if(!name||daggerTier(c)<6)return c;
 const marks=(c.flanking??[]).filter(m=>m.name!==name);
 return {...c,flanking:remove?marks:[...marks,{name,expires:false}]};
}
export function endDagger(c:Character){
 return {flanking:c.flanking?.filter(x=>!x.expires),daggerDisengage:false};
}
export function startDagger(c:Character){
 const marks=c.fighterChampionTurnStarted?endDagger(c).flanking:c.flanking;
 return {flanking:marks?.map(m=>({...m,expires:true})),daggerDodge:false,daggerDisengage:false};
}
export function armorBlocks(c:Character){
 const armor=c.equipment?.find(x=>x.equipped&&x.slot==="armor");
 return armor?armor.armorType==="medium"||armor.armorType==="heavy":!!c.wearingHeavyArmor;
}
const key="daggermark.preempt";
export const ready=(c:Character)=>daggerTier(c)>=14&&(c.resources?.featureUses?.[key]??1)>0;
export function daggerAction(c:Character,id:"hide"|"dodge"|"leave"|"preempt"|"restore"):Character{
 const n=daggerTier(c);
 if(n<3||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 const uses={...c.resources?.featureUses};
 if(id==="restore"){
  if(n<14||ready(c)||remaining(c)<1)return c;
  uses[key]=1;
  uses["captain.battle"]=remaining(c)-1;
 }else if(id==="preempt"){
  if(!ready(c)||usage.reaction)return c;
  usage.reaction=true;
  uses[key]=0;
 }else{
  if(usage.bonusAction)return c;
  usage.bonusAction=true;
  if(id!=="hide"){
   if(armorBlocks(c)||remaining(c)<1)return c;
   uses["captain.battle"]=remaining(c)-1;
  }
 }
 return {...c,turnActionUsage:usage,resources:{...c.resources,featureUses:uses},
  daggerDodge:id==="dodge"||c.daggerDodge,daggerDisengage:id==="leave"||c.daggerDisengage};
}
export function evade(amount:number,mode:string,blocked:boolean){
 if(blocked)return amount;
 return mode==="success"?0:mode==="fail"?Math.floor(amount/2):amount;
}
