import type {Character} from "./character";
import type {SpellRule} from "@/types/rules";
import {isMaester,level} from "./craftsman";
import {PHB_WIZARD_SPELL_IDS_BY_LEVEL} from "./rules";
export {isMaester};
const wizard=new Set<string>(PHB_WIZARD_SPELL_IDS_BY_LEVEL[0]);
export const eligible=(s:SpellRule)=>s.level===0&&wizard.has(s.id)&&s.id!=="true-strike";
export function guildSpells(c:Character,spells:readonly SpellRule[]){
 if(!isMaester(c))return [];
 const ids=c.guildChoices?.slice(0,2);
 return spells.filter(s=>s.id==="true-strike"&&s.level===0||eligible(s)&&ids?.includes(s.id));
}
export function learn(c:Character,index:number,s:SpellRule):Character{
 const ids=[...c.guildChoices??[]],n=level(c);
 if(!isMaester(c)||!eligible(s)||![0,1].includes(index)||index>ids.length||ids.includes(s.id))return c;
 if(ids[index]&&n<=(c.guildChoiceLevel??n))return c;
 ids[index]=s.id;
 return {...c,guildChoices:ids,guildChoiceLevel:n};
}
export function sever(c:Character,id:string):Character{
 const e=c.equipment?.find(x=>x.id===id);
 if(!isMaester(c)||level(c)<10||c.turnActionUsage?.reaction||!e?.magic||!e.attuned||c.opus?.id===id||c.hp.current<=0)return c;
 return {...c,guildShield:true,severedSlots:(c.severedSlots??0)+1,
  turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true},
  equipment:c.equipment?.map(x=>x===e?{...x,attuned:false}:x)};
}

export function recharge(c:Character,rest:"short"|"long",intelligence:number):Character{
 if(!isMaester(c)||level(c)<14)return c;
 let remaining=rest==="short"&&!c.guildRechargeUsed?Math.max(0,intelligence):0;
 let used=false;
 const equipment=c.equipment?.map(item=>{
  const d=item.dawn;
  if(!d?.selected)return item;
  const gain=item.magic&&remaining>0?Math.min(d.gain,d.max-d.left):0;
  if(gain>0){remaining--;used=true}
  return {...item,dawn:{...d,selected:false,left:d.left+gain}};
 });
 return {...c,equipment,guildRechargeUsed:rest==="short"&&(used||!!c.guildRechargeUsed)};
}

export const canStrike=(c:Character)=>isMaester(c)&&level(c)>=6&&c.hp.current>0&&!c.turnActionUsage?.action;
export function strikeItem(c:Character,id:string,cost:number):Character{
 const item=c.equipment?.find(x=>x.id===id);
 if(!canStrike(c)||!item?.magic||!Number.isSafeInteger(cost)||cost<0||cost>(item.dawn?.left??0))return c;
 return {...c,guildStrike:item.name,turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true},
 equipment:c.equipment?.map(x=>x===item&&x.dawn?{...x,dawn:{...x.dawn,left:x.dawn.left-cost}}:x)};
}
