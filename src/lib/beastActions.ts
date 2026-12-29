import type {Character} from "./character";
import {hasIncapacitatingCondition,type DerivedSpellSlot} from "./engine";
import {attackBudget} from "./monkTurn";
import {beastLevel,forms,stats,type Form} from "./primalBeast";

export const fallen=(c:Character)=>!!c.resources.deathSaves?.instantDeath||(c.resources.deathSaves?.failures??0)>=3;
export const independent=(c:Character)=>c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
export function summon(c:Character,form:Form,name:string,damage:string):Character{
  if(beastLevel(c)<3||fallen(c)||independent(c)||(c.companion&&!c.beastSwap)||!forms[form].types.includes(damage))return c;
  return {...c,activeSpellEffects:c.activeSpellEffects?.map(e=>e.sharedWithBeast?{...e,sharedWithBeast:false}:e),beastSwap:false,companion:{form,name:name.trim().slice(0,60)||forms[form].title,damage,lost:0}};
}
export function command(c:Character,way:"bonus"|"attack"|"free",action:string,extra=""):Character{
  const b=c.companion,n=beastLevel(c);
  if(!b||n<3||fallen(c)||b.action||!action||b.lost>=stats(b.form,n,0,0).max)return c;
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  if(extra&&(way!=="bonus"||n<7||!["Rohanás","Kivonulás","Kitérés","Segítés"].includes(extra)))return c;
  if(way==="free"?action!=="Kitérés"&&!independent(c):independent(c))return c;
  if(way==="bonus"&&turn.bonusAction)return c;
  if(way==="attack"&&(!c.fighterChampionTurnStarted||action!=="Csapás"||!attackBudget(c).remaining))return c;
  return {...c,companion:{...b,action,bonus:extra,strikes:action==="Csapás"?(n>=11&&way!=="free"?2:1):0},
    ...(way==="attack"?{monkAttacksUsed:(c.monkAttacksUsed??0)+1,turnActionUsage:{...turn,action:true}}:
      way==="bonus"?{turnActionUsage:{...turn,bonusAction:true}}:{})};
}
export function revive(c:Character,slot:DerivedSpellSlot):Character{
  const b=c.companion,n=beastLevel(c),slots=c.resources.spellSlots??{};
  const left=Math.min(slot.current,slots[slot.id]??slot.current);
  if(!b||n<3||b.revive||(b.deadRounds??0)>=600||b.lost<stats(b.form,n,0,0).max||
    fallen(c)||independent(c)||c.turnActionUsage?.action||left<1||slot.level<1)return c;
  return {...c,companion:{...b,revive:10},resources:{...c.resources,spellSlots:{...slots,[slot.id]:left-1}},
    turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
}
export function share(c:Character,distance:number,spell:string):Character{
  if(beastLevel(c)<15||!c.companion||c.companion.lost>=stats(c.companion.form,beastLevel(c),0,0).max||fallen(c)||!spell||!Number.isFinite(distance)||distance<0||distance>30)return c;
  return {...c,companion:{...c.companion,shared:spell}};
}
