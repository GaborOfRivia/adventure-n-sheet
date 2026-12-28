import {adjustHitPoints} from "./adjust-hit-points";
import type {Character,ConditionId} from "./character";
import {hasIncapacitatingCondition} from "./engine";

export const mercyPool="warrior-of-mercy.flurry-of-healing-and-harm";
export const bodyPool="warrior-of-open-hand.wholeness-of-body";
const cures:Record<string,ConditionId>={"Vak":"blinded","Süket":"deafened","Bénult":"paralyzed","Mérgezett":"poisoned","Kábult":"stunned"};
export function mercyHeal(c:Character,max:number,roll:number,level:number,cure:string){
  const next=adjustHitPoints(c,max,"healing",Math.max(0,roll));
  return level>=6&&cures[cure]?{...next,conditions:next.conditions.filter(k=>k!==cures[cure])}:next;
}
export function monkAction(c:Character,kind:"cloak"|"attune"|"burst"|"body",maxHp=0,roll=0,uses=1){
  const level=c.classLevels.find(x=>x.classId==="monk")?.level??(c.classId==="monk"?c.level:0);
  const subclass=c.subclasses?.monk;
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  const action=kind==="cloak"||kind==="burst";
  if(hasIncapacitatingCondition(c.conditions)||action&&turn.action)return c;
  const resources=c.resources?.featureUses??{};
  if(kind==="body"){
    const left=Math.min(uses,resources[bodyPool]??uses);
    if(subclass!=="warrior-of-open-hand"||level<6||turn.bonusAction||left<1||c.hp.current>=maxHp)return c;
    const next=adjustHitPoints(c,maxHp,"healing",Math.max(1,roll));
    return {...next,turnActionUsage:{...turn,bonusAction:true},resources:{...next.resources,featureUses:{...resources,[bodyPool]:left-1}}};
  }
  if(kind==="cloak"?subclass!=="warrior-of-shadow"||level<17||(c.monkCloakRounds??0)>0:
    subclass!=="warrior-of-elements"||level<(kind==="burst"?6:3)||kind==="attune"&&(c.monkElementRounds??0)>0)return c;
  const cost=kind==="cloak"?3:kind==="burst"?2:1;
  const left=Math.min(level,resources["monk.monks-focus"]??level);
  if(left<cost)return c;
  return {...c,...(kind==="cloak"?{monkCloakRounds:10}:kind==="attune"?{monkElementRounds:100}:{}),
    turnActionUsage:{...turn,action:action||turn.action},
    resources:{...c.resources,featureUses:{...resources,"monk.monks-focus":left-cost}}};
}
