import {cohorts,remaining,tier} from "./captain";
import {DAMAGE_TYPES,type Character,type ConditionId,type DamageType} from "./character";
import {hasIncapacitatingCondition} from "./engine";

export const holyTier=(c:Character)=>c.subclasses?.captain==="holy-icon"?tier(c):0;
export const wards=DAMAGE_TYPES.filter(t=>!["bludgeoning","piercing","slashing"].includes(t));
export const cures={blinded:"Vakság",deafened:"Süketség",paralyzed:"Bénultság",poisoned:"Mérgezettség"};
export const ready=(c:Character,key:"aura"|"raise")=>(c.resources?.featureUses?.["holy-icon."+key]??1)>0;
export const conscious=(c:Character)=>c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
export function holyStart(c:Character){
 const rounds=holyTier(c)>=10&&conscious(c)?Math.max(0,(c.auraRounds??0)-1):0;
 return {auraRounds:rounds,auraChoice:rounds>0,holyWard:undefined,radiantUsed:false};
}
export function holyMove(c:Character,move:"activate"|"restore"|"raise"|"cohort"|"radiant"):Character{
 const level=holyTier(c),uses={...c.resources?.featureUses};
 if(!conscious(c)||level<6)return c;
 if(move==="radiant")return c.captainBlitz&&!c.radiantUsed?{...c,radiantUsed:true}:c;
 if(level<10)return c;
 let next={...c,resources:{...c.resources,featureUses:uses}};
 if(move==="restore"){
  if(ready(c,"aura")||remaining(c)<2)return c;
  uses["captain.battle"]=remaining(c)-2;
  uses["holy-icon.aura"]=1;
 }else if(move==="activate"){
  if(!ready(c,"aura")||c.turnActionUsage?.action||c.auraRounds)return c;
  uses["holy-icon.aura"]=0;
  next.turnActionUsage={bonusAction:false,reaction:false,...c.turnActionUsage,action:true};
  next.auraRounds=10;
  next.auraChoice=false;
 }else{
  if(level<14||!ready(c,"raise")||c.barbarianRageActive)return c;
  if(move==="cohort"){
   const ally=c.cohort;
   if(!ally||ally.damage<cohorts[ally.kind][2]*(level+1))return c;
   next.cohort={...ally,damage:cohorts[ally.kind][2]*(level+1)-1};
  }
  uses["holy-icon.raise"]=0;
 }
 return next;
}
export function benefit(c:Character,value:DamageType|ConditionId|number):Character{
 if(!c.auraChoice||!c.auraRounds||holyTier(c)<10||!conscious(c))return c;
 const next={...c,auraChoice:false};
 if(typeof value==="number"){
  if(!Number.isInteger(value)||value<2||value>16)return c;
  next.hp={...c.hp,temp:Math.max(c.hp.temp??0,value)};
 }else if(wards.some(w=>w===value))next.holyWard=value as DamageType;
 else if(Object.hasOwn(cures,value)&&c.conditions.includes(value as ConditionId))
  next.conditions=c.conditions.filter(x=>x!==value);
 else return c;
 return next;
}
