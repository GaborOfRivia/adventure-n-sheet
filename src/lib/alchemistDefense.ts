import type {Character} from "./character";
import {alchemistLevel,craft,workshop} from "./brewing";

export function alchemistDamage(level:number,amount:number,choice:string,incapacitated:boolean){
 if(choice==="own"&&level>=11)return 0;
 if(level<7||incapacitated)return amount;
 if(choice==="success")return 0;
 return choice==="fail"?Math.floor(amount/2):amount;
}

export const hasStone=(c:Character)=>alchemistLevel(c)>=20&&!c.stoneDestroyed;
export function regenerateReagents(c:Character):Character{
 if(!hasStone(c)||workshop(c,0).stock>5)return c;
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":6}}};
}
export function stoneAction(c:Character,order:{type:"brew";id:string;int:number}|{type:"bomb"}):Character{
 if(!hasStone(c)||c.turnActionUsage?.action)return c;
 const next=order.type==="bomb"?{...c,stoneDestroyed:true}:craft(c,order.int,order);
 if(next===c)return c;
 return {...next,turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
}
