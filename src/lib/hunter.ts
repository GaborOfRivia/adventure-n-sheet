import type {Character,DamageType,Attack} from "./character";
import {hasIncapacitatingCondition} from "./engine";
import {adjustHitPoints} from "./adjust-hit-points";
export const hunterLevel=(c:Character)=>c.subclasses?.ranger==="hunter"?(c.classLevels.find(row=>row.classId==="ranger")?.level??0):0;
export const clearHunter={hunterUsed:false,hunterSpread:false,hunterWard:undefined,hunterOpening:undefined,hunterTargets:[]};
export function chooseHunter(c:Character,id:string):Character{
  const n=hunterLevel(c);
  if(n>=3&&(id==="slayer"||id==="horde")&&(!c.hunterPrey||c.hunterPreySwap)&&c.hunterPrey!==id)
    return {...c,hunterPrey:id,hunterPreySwap:false};
  if(n>=7&&(id==="escape"||id==="multi")&&(!c.hunterTactic||c.hunterTacticSwap)&&c.hunterTactic!==id)
    return {...c,hunterTactic:id,hunterTacticSwap:false};
  return c;
}
export function horde(c:Character,weapon:string,other:string,feet:number){
  return hunterLevel(c)>=3&&c.hunterPrey==="horde"&&!!c.fighterChampionTurnStarted&&!c.hunterUsed&&!!weapon&&
    c.hunterOpening?.weapon===weapon&&!!other.trim()&&c.hunterOpening.target!==other&&!c.hunterTargets?.includes(other)&&
    feet>=0&&feet<=5&&c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
}
export function hunterAttack(c:Character,weapon:string,target:string,extra:boolean):Partial<Character>{
  if(hunterLevel(c)<3||!c.fighterChampionTurnStarted||!target||!weapon||c.hunterPrey!=="horde")return {};
  return {hunterTargets:[...new Set([...(c.hunterTargets??[]),target])],
    hunterOpening:extra?undefined:{weapon,target},hunterUsed:extra||c.hunterUsed};
}
export function spread(c:Character,other:string,distance:number,otherId?:string){
  const mark=c.concentrationSpell;
  return hunterLevel(c)>=11&&!c.hunterSpread&&mark?.spellId==="hunters-mark"&&!!mark.targetNames?.[0]&&
    !!other.trim()&&(mark.quarryId&&otherId?mark.quarryId!==otherId:other.trim().toLowerCase()!==mark.targetNames[0].trim().toLowerCase())&&distance>=0&&distance<=30;
}
export function hunterDamage(c:Character,max:number,amount:number,type:DamageType|undefined,react:boolean){
  if(!Number.isSafeInteger(amount)||amount<=0)return c;
  const use=!!type&&react&&hunterLevel(c)>=15&&!c.hunterWard&&!c.turnActionUsage?.reaction&&c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
  const next:Character=use?{...c,hunterWard:type,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}}:c;
  return adjustHitPoints(next,max,"damage",type&&next.hunterWard===type?Math.floor(amount/2):amount);
}

export type EncounterFacts={current?:number;max?:number;immune?:string;resist?:string;weak?:string};
export function wounded(f?:EncounterFacts){
  const hp=f?.current,max=f?.max;
  if(hp===undefined||max===undefined||!Number.isSafeInteger(hp)||!Number.isSafeInteger(max)||hp<0||max<1||hp>max)return undefined;
  return hp<max;
}
export function hunterReach(a:Attack,feet:number,thrown:boolean){
  if(!a.weaponId||!Number.isFinite(feet)||feet<0)return false;
  const ranged=a.attackType==="ranged"||(thrown&&a.weaponProperties?.includes("thrown"));
  return feet<=(ranged?a.weaponLongRange??a.weaponNormalRange??0:a.weaponProperties?.includes("reach")?10:5);
}
export function loreFor(c:Character,f?:EncounterFacts){
  const m=c.concentrationSpell;
  if(hunterLevel(c)<3||m?.spellId!=="hunters-mark"||!m.targetNames?.[0])return [];
  const own=c.hunterLore;
  const fallback=own&&(m.quarryId?own.token===m.quarryId:!own.token&&own.name===m.targetNames[0])?own.notes:[];
  return [f?.immune,f?.resist,f?.weak].map((v,i)=>v?.trim()||fallback[i]||"");
}
