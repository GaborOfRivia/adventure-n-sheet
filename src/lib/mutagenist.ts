import type {Character} from "./character";
import {alchemistLevel,workshop} from "./brewing";

export const physical=["str","dex","con"] as const;
export type Physical=typeof physical[number];
export const adaptations=["elastic","climb","arms"] as const;
export type Adaptation=typeof adaptations[number];
type Effect={ability:Physical;rounds:number};
export type MutationState={
 skill?:"athletics"|"acrobatics";blood?:Physical;reselect?:boolean;
 self?:Effect&{extra?:Adaptation;temp?:number};
 shared?:Effect&{name:string};
};
export function mutagenist(c:Character){
 const n=alchemistLevel(c);
 return n>=3&&c.subclasses?.alchemist==="mutagenist"?n:0;
}
function valid(x?:Effect):x is Effect{
 return !!x&&physical.includes(x.ability)&&Number.isInteger(x.rounds)&&x.rounds>0&&x.rounds<=10;
}
export function cleanMutation(m:MutationState|undefined,n:number):MutationState|undefined{
 if(!m||n<3)return;
 const {self,shared,skill,blood}=m;
 return {
  skill:skill==="athletics"||skill==="acrobatics"?skill:undefined,
  blood:n>=14&&blood&&physical.includes(blood)?blood:undefined,reselect:n>=14&&m.reselect===true,
  self:valid(self)?{ability:self.ability,rounds:self.rounds,
   extra:n>=10&&self.extra&&adaptations.includes(self.extra)?self.extra:undefined,
   temp:self.ability==="con"&&Number.isInteger(self.temp)&&(self.temp??0)>0&&(self.temp??0)<=40?self.temp:undefined}:undefined,
  shared:n>=6&&valid(shared)&&typeof shared.name==="string"&&shared.name.trim()?{name:shared.name.trim().slice(0,60),ability:shared.ability,rounds:shared.rounds}:undefined,
 };
}
export function scoreAfter(score:number,blood:boolean){
 const value=Math.max(score,Math.min(blood?25:23,score+3));
 return {score:value,modifier:Math.floor((value-10)/2)};
}
export function chooseBlood(c:Character,id:Physical):Character{
 if(mutagenist(c)<14||!physical.includes(id)||c.mutation?.blood&&!c.mutation.reselect||c.mutation?.self)return c;
 return {...c,mutation:{...c.mutation,blood:id,reselect:false}};
}
function withoutSelf(c:Character):Character{
 const self=c.mutation?.self;
 if(!self)return c;
 return {...c,mutation:{...c.mutation,self:undefined},
  hp:self.temp&&self.temp===c.hp.temp?{...c.hp,temp:0}:c.hp};
}
export function tickMutation(c:Character,rounds=1):Character{
 const {self,shared}=c.mutation??{};
 if(!self&&!shared)return c;
 const next=self&&self.rounds<=rounds?withoutSelf(c):c;
 return {...next,mutation:{...next.mutation,
  self:self&&self.rounds>rounds?{...self,rounds:self.rounds-rounds}:undefined,
  shared:shared&&shared.rounds>rounds?{...shared,rounds:shared.rounds-rounds}:undefined}};
}
export function mutate(c:Character,ability:Physical,conScore:number,extra?:Adaptation,ally?:string):Character{
 const n=mutagenist(c);
 if(!n||!physical.includes(ability)||c.turnActionUsage?.bonusAction||c.hp.current<=0||
  extra&&(n<10||!adaptations.includes(extra)))return c;
 const turnActionUsage={action:false,reaction:false,...c.turnActionUsage,bonusAction:true};
 if(ally!==undefined){
  const stock=workshop(c,0).stock;
  if(n<6||extra||!ally.trim()||c.mutation?.shared||stock<1)return c;
  return {...c,turnActionUsage,mutation:{...c.mutation,shared:{ability,name:ally.trim().slice(0,60),rounds:10}},
   resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-1}}};
 }
 const next=withoutSelf(c);
 const gain=ability==="con"?c.level*(scoreAfter(conScore,c.mutation?.blood==="con").modifier-Math.floor((conScore-10)/2)):0;
 const temp=gain>next.hp.temp?gain:undefined;
 return {...next,turnActionUsage,hp:temp?{...next.hp,temp}:next.hp,
  mutation:{...next.mutation,self:{ability,extra,rounds:10,temp}}};
}
