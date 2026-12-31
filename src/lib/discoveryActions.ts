import type {Character} from "./character";
import {activeDiscoveries} from "./discoveries";
import {workshop} from "./brewing";
import {hasIncapacitatingCondition} from "./engine";

function available(c:Character,id:string){
 return c.hp.current>0&&!hasIncapacitatingCondition(c.conditions)&&activeDiscoveries(c).includes(id);
}
function setStock(c:Character,value:number):Character{
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":value}}};
}
export function payForRoll(c:Character,id:"guided"|"combat"):Character{
 const {stock}=workshop(c,0);
 return available(c,id)&&stock>=1?setStock(c,stock-1):c;
}
export function convertDice(c:Character,counts:Record<string,number>):Character{
 if(!available(c,"necro")||c.turnActionUsage?.bonusAction)return c;
 const {max,stock}=workshop(c,0);
 const hitDice={...c.resources?.hitDice};
 let total=0;
 for(const [id,count] of Object.entries(counts)){
  const level=c.classLevels.find(row=>row.classId===id)?.level;
  if(!level||!Number.isInteger(count)||count<0)return c;
  const left=Math.min(level,hitDice[id]??level);
  if(count>left)return c;
  hitDice[id]=left-count;
  total+=count;
 }
 if(total<2||stock>=max)return c;
 const paid=setStock(c,Math.min(max,stock+Math.floor(total/2)));
 return {...paid,resources:{...paid.resources,hitDice},
  turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function revive(c:Character):Character{
 if(!available(c,"necro")||c.lazarusUsed||c.turnActionUsage?.action)return c;
 return {...c,lazarusUsed:true,turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
}
export function rechargeRevive(c:Character):Character{
 const {stock}=workshop(c,0);
 if(!activeDiscoveries(c).includes("necro")||!c.lazarusUsed||stock<5)return c;
 return {...setStock(c,stock-5),lazarusUsed:false};
}
