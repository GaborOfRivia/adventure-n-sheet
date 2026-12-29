import type {Character} from "./character";
import type {SpellRule} from "@/types/rules";
import {hasIncapacitatingCondition} from "./engine";

export const feyActions={
  dread:{id:"dreadful-strikes",name:"Rémítő csapások",level:3,activation:"weapon-hit",icon:"swords"},
  twist:{id:"beguiling-twist",name:"Bűvös fordulat",level:7,activation:"reaction",icon:"sparkles",range:120},
  summon:{id:"fey-reinforcements",name:"Tündéri erősítés",level:11,activation:"action",icon:"leaf"},
  mist:{id:"misty-wanderer",name:"Ködvándor",level:15,activation:"bonusAction",icon:"wind",range:5}
} as const;
export const feyLevel=(c:Character)=>c.subclasses?.ranger==="fey-wanderer"?(c.classLevels.find(row=>row.classId==="ranger")?.level??0):0;
export function dread(c:Character,id:string){
  const n=feyLevel(c);
  if(n<feyActions.dread.level||!id.trim()||c.feyHits?.includes(id))return "";
  return n>=11?"1d6":"1d4";
}
export function feyPool(c:Character,id:string){
  const n=feyLevel(c);
  if(id==="summon-fey"&&n>=11)return "fey-wanderer.fey-reinforcements";
  if(id==="misty-step"&&n>=15)return "fey-wanderer.misty-wanderer";
}
export function feySpell(c:Character,s:SpellRule,brief:boolean):SpellRule{
  if(feyLevel(c)<11||s.id!=="summon-fey")return s;
  return {...s,components:{...s.components,material:false,materialDescription:""},
    ...(brief?{duration:"1 perc",concentration:false}:{})};
}
export type Row={id:string;name:string;distance:number};
export const inRange=(t:Row)=>!!t.id&&Number.isFinite(t.distance)&&t.distance>=0&&t.distance<=feyActions.twist.range;
export function twist(c:Character,source:Row,target:Row):Character{
  if(feyLevel(c)<feyActions.twist.level||c.turnActionUsage?.reaction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions)||
    !inRange(source)||!inRange(target)||source.id===target.id||target.id==="self")return c;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}

export function passenger(c:Character,rows:Row[],id:string){
  if(feyLevel(c)<feyActions.mist.level||!id||id==="self"||id===c.linkedMiniId)return;
  return rows.find(t=>t.id===id&&inRange(t)&&t.distance<=feyActions.mist.range);
}

export function recordDread(c:Character,id:string):Character{
  return dread(c,id)?{...c,feyHits:[...(c.feyHits??[]),id]}:c;
}

export function beginTwist(c:Character,source:Row,target:Row,fear:boolean,dc:number):Character{
  const next=twist(c,source,target);
  if(next===c||!Number.isInteger(dc)||dc<1||dc>99||c.feyEffects?.some(e=>e.pending))return c;
  const entry={id:target.id,name:target.name,fear,dc,pending:true,rounds:10};
  return {...next,feyEffects:[...(c.feyEffects??[]),entry]};
}

export function resolveTwist(c:Character,id:string,success:boolean,fear?:boolean,pending?:boolean):Character{
  const effects=c.feyEffects??[];
  const current=effects.find(e=>e.id===id&&(fear===undefined||e.fear===fear)&&(pending===undefined||e.pending===pending));
  if(!current)return c;
  const remaining=effects.filter(e=>e!==current);
  if(success||current.rounds===1)return {...c,feyEffects:remaining};
  const next={...current,pending:false,rounds:current.pending?10:current.rounds-1};
  return {...c,feyEffects:[...remaining.filter(e=>e.id!==id||e.fear!==next.fear),next]};
}
