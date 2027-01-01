import {venomLevel} from "./venomsmith";
import type {Character,DamageType} from "./character";
import {alchemistLevel} from "./brewing";
import {options} from "./bombRolls";

export const shields:DamageType[]=["acid","cold","fire","lightning","thunder"];
export function bomber(c:Character){
 const n=alchemistLevel(c);
 return c.subclasses?.alchemist==="mad-bomber"&&n>=3?n:0;
}
export function shield(c:Character,type:DamageType):Character{
 if(bomber(c)<10||!c.shieldReady||!shields.includes(type))return c;
 return {...c,blastShield:type,shieldReady:false};
}
export function incoming(c:Character,type:DamageType|undefined,amount:number){
 if(type==="poison"&&venomLevel(c)>=10)return 0;
 return (bomber(c)>=10&&type&&c.blastShield===type||c.subclasses?.alchemist==="ooze-rancher"&&alchemistLevel(c)>=3&&type==="acid")?Math.floor(amount/2):amount;
}
const key="mad-bomber.powder";
export function uses(c:Character,int:number){
 const limit=Math.max(1,int);
 return bomber(c)?Math.min(limit,c.resources?.featureUses?.[key]??limit):0;
}
export function powder(c:Character,int:number):Character{
 const left=uses(c,int);
 if(left<1)return c;
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:left-1}}};
}
export type Timed={formula:string;rounds:number;fresh:boolean;label:string};
export function loadTimers(raw:unknown,n:number):Timed[]{
 if(n<6||!Array.isArray(raw))return [];
 return raw.filter(x=>x&&Number.isInteger(x.rounds)&&x.rounds>=0&&x.rounds<=100&&typeof x.formula==="string"&&typeof x.label==="string")
  .map(x=>({formula:x.formula,rounds:x.rounds,fresh:x.fresh===true,label:x.label.slice(0,40)}));
}
export function delay(c:Character,id:string,int:number,rounds:number,label:string):Character{
 if(bomber(c)<6||id!=="base"&&c.bombTurn?.formula||c.turnActionUsage?.action||!Number.isInteger(rounds)||rounds<1||rounds>100||!options(c).some(x=>x.id===id))return c;
 const next=id==="powder"?powder(c,int):c;
 if(id==="powder"&&next===c)return c;
 return {...next,turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true},
 bombTurn:{...c.bombTurn,formula:c.bombTurn?.formula||id!=="base"},timedBombs:[...c.timedBombs??[],{formula:id,rounds,fresh:false,label:label.trim().slice(0,40)}]};
}
export function startTimers(c:Character){
 return c.timedBombs?.map(x=>({...x,rounds:Math.max(0,x.rounds-1),fresh:false}));
}
export function clearTimer(c:Character,i:number):Character{
 if(c.timedBombs?.[i]?.rounds!==0)return c;
 return {...c,timedBombs:c.timedBombs.filter((_,j)=>i!==j)};
}
export function resultText(total:number,area:boolean,black:boolean){
 const damage=Math.max(0,total),half=Math.floor(damage/2);
 return damage+" · tárgy/építmény "+2*damage+(area?" · sikeres mentő "+half:"")+
 (black?" · tűzellenállással "+damage+" · tűzimmunitással "+half+(area?" (mentővel "+Math.floor(half/2)+")":""):"");
}
