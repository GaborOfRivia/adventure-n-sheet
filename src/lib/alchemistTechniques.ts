import type {Character} from "./character";
import {alchemistLevel,batch,craft,workshop} from "./brewing";
import {activeDiscoveries} from "./discoveries";
import {hasIncapacitatingCondition} from "./engine";

export const vials=["Sav","Alkimistatűz","Szenteltvíz","Olaj"];
export function useTurn(c:Character,key:"action"|"bonusAction"|"reaction"):Character{
 return {...c,turnActionUsage:{action:false,bonusAction:false,reaction:false,...c.turnActionUsage,[key]:true}};
}
export function mixVials(c:Character,int:number,group:string):Character{
 const {limit,items,stock,bonus}=workshop(c,int);
 const groups=c.vialGroups??[];
 if(!activeDiscoveries(c).includes("basic")||!/^[0-3]{4}$/.test(group)||items.length+groups.length>=limit||stock+bonus<1)return c;
 return {...c,vialGroups:[...groups,group],...(bonus?{brewingBonus:bonus-1}:{resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-1}}})};
}
export function useVial(c:Character,group:string,i:number,j:number,quick:boolean):Character{
 if(!Number.isInteger(j)||!group[j]||c.vialGroups?.[i]!==group||!Number.isInteger(i)||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
 if(quick&&(!activeDiscoveries(c).includes("basic")||c.turnActionUsage?.bonusAction))return c;
 const groups=[...c.vialGroups];
 groups[i]=group.slice(0,j)+group.slice(j+1);
 if(!groups[i])groups.splice(i,1);
 return {...(quick?useTurn(c,"bonusAction"):c),vialGroups:groups};
}
export function deliver(c:Character,int:number,index:number,id:string,mode:"reaction"|"action"):Character{
 if(!activeDiscoveries(c).includes("toss")||c.turnActionUsage?.[mode])return c;
 const potion=batch(id).id;
 if(!["climb","shrink","grow","heal","resist","water","greater","invisible","hero","hill","superior","fly","frost","stone","invulnerable","fire","speed","love","gas","mind","animal","health","long","vital","supreme"].includes(potion))return c;
 const rescue=mode==="reaction"&&c.hp.current===0&&["heal","greater","superior","supreme"].includes(potion);
 if((c.hp.current<=0&&!rescue)||hasIncapacitatingCondition(c.conditions.filter(x=>!rescue||x!=="unconscious")))return c;
 const next=craft(c,int,{type:"use",index,id});
 return next===c?c:useTurn(next,mode);
}
export function amorist(c:Character){
 return c.subclasses?.alchemist==="amorist"?alchemistLevel(c):0;
}
export function specialBonus(c:Character,mode:"cone"|"bow"|"influence"):Character{
 if(c.turnActionUsage?.bonusAction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
 if(mode==="influence"?amorist(c)<6:!activeDiscoveries(c).includes("unusual"))return c;
 return useTurn(c,"bonusAction");
}
export const romance=["Álomszerű köd","Hosszabb bűvölés","Immunitás megkerülése","Mérgező szerelem"];
export function enhanceCharm(c:Character,choices:string[]):Character{
 const {stock}=workshop(c,0);
 if(amorist(c)<14||!choices.length||choices.length>stock||new Set(choices).size!==choices.length||choices.some(x=>!romance.includes(x)))return c;
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-choices.length}}};
}
