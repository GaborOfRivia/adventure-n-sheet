import type {Character} from "./character";
import {alchemistLevel,batch,craft} from "./brewing";

export function venomLevel(c:Character){
 const n=alchemistLevel(c);
 return n>=3&&c.subclasses?.alchemist==="venomsmith"?n:0;
}
export function purgePoison(c:Character):Character{
 return venomLevel(c)>=10&&c.conditions.includes("poisoned")?
  {...c,conditions:c.conditions.filter(x=>x!=="poisoned")}:c;
}
export function ringItem(token:string){
 return ["crawler","lolth","snake","wyvern"].includes(batch(token).id);
}
export function loadRing(raw:unknown,n:number){
 return n>=6&&typeof raw==="string"&&ringItem(raw)&&!raw.includes(":")?raw:undefined;
}
function useBonus(c:Character,ringPoison?:string):Character{
 return {...c,ringPoison,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function coatRing(c:Character,index:number,token:string):Character{
 if(venomLevel(c)<6||c.ringPoison||c.turnActionUsage?.bonusAction||c.hp.current<=0||!ringItem(token))return c;
 const next=craft(c,0,{type:"use",index,id:token});
 return next===c?c:useBonus(next,batch(token).id);
}
export function ringStrike(c:Character):Character{
 if(!loadRing(c.ringPoison,venomLevel(c))||c.turnActionUsage?.bonusAction||c.hp.current<=0)return c;
 return useBonus(c);
}

export type Reprisal={name:string;rounds:number;phase:"initial"|"start"|"end"};
export function loadReprisals(raw:unknown,n:number):Reprisal[]{
 if(n<14||!Array.isArray(raw))return [];
 const seen=new Set<string>();
 const result:Reprisal[]=[];
 for(const x of raw){
  const name=typeof x?.name==="string"?x.name.trim().slice(0,60):"";
  if(!name||seen.has(name)||!Number.isInteger(x.rounds)||x.rounds<1||x.rounds>10||!["initial","start","end"].includes(x.phase))continue;
  seen.add(name);
  result.push({name,rounds:x.rounds,phase:x.phase});
 }
 return result;
}
export function retaliate(c:Character,target:string):Character{
 const name=target.trim().slice(0,60);
 if(venomLevel(c)<14||!name||c.hp.current<=0||c.turnActionUsage?.reaction||c.reprisals?.some(x=>x.name===name))return c;
 return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true},
  reprisals:[...c.reprisals??[],{name,rounds:10,phase:"initial"}]};
}
export function advanceReprisal(c:Character,name:string,event:"success"|"fail"|"rolled"|"clear"):Character{
 const rows=c.reprisals??[],row=rows.find(x=>x.name===name);
 if(!row||venomLevel(c)<14||event!=="clear"&&(event==="rolled")!==(row.phase==="start"))return c;
 if(event==="clear"||event==="success"||row.phase==="end"&&row.rounds===1)
  return {...c,reprisals:rows.filter(x=>x!==row)};
 return {...c,reprisals:rows.map(x=>x!==row?x:{name,rounds:x.rounds-Number(x.phase==="end"),phase:event==="rolled"?"end":"start"})};
}
