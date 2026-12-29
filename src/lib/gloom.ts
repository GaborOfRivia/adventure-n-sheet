import type {Character} from "./character";
import {hasIncapacitatingCondition} from "./engine";

export const ambushId="gloom-stalker.dread-ambusher";
export const gloomLevel=(c:Character)=>c.subclasses?.ranger==="gloom-stalker"?(c.classLevels.find(row=>row.classId==="ranger")?.level??0):0;
export function beginGloom(c:Character):Partial<Character>{
  return {gloomLeap:gloomLevel(c)>=3&&!!c.gloomOpening,gloomOpening:false,gloomUsed:false,gloomExtra:undefined};
}
export function gloomStrike(c:Character,weapon:string,remaining:number,option:"none"|"fear"|"attack"="none"){
  const n=gloomLevel(c);
  const uses=c.resources.featureUses??{};
  const left=Math.min(remaining,uses[ambushId]??remaining);
  if(n<3||!weapon||c.gloomUsed||!Number.isInteger(left)||left<1||c.hp.current<=0||
    hasIncapacitatingCondition(c.conditions)||(n<11&&option!=="none"))return null;
  const next:Character={...c,gloomUsed:true,gloomExtra:option==="attack"?weapon:undefined,
    resources:{...c.resources,featureUses:{...uses,[ambushId]:left-1}}};
  return {next,die:n>=11?"2d8":"2d6"};
}
export function shadowDodge(c:Character):Character{
  if(gloomLevel(c)<15||c.turnActionUsage?.reaction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
