import type {Attack,Character} from "./character";
import {fistId,monkWeapon} from "./monkStrikes";
import {hasIncapacitatingCondition} from "./engine";

export function attackBudget(c:Character){
  const level=(id:string)=>c.classLevels.find(x=>x.classId===id)?.level??(c.classId===id?c.level:0);
  const fighter=level("fighter");
  const extra=["monk","fighter","barbarian","paladin","ranger"].some(id=>level(id)>=5)
    ||level("bard")>=6&&c.subclasses?.bard==="college-of-valor";
  const perAction=fighter>=20?4:fighter>=11?3:extra?2:1;
  const used=c.monkAttacksUsed??0;
  const occupied=!!c.monkOtherAction||c.turnActionUsage?.action===true&&used===0;
  const capacity=(Number(!occupied)+Number(fighter>=2&&c.fighterActionSurgeUsedThisTurn===true))*perAction;
  const total=capacity;
  return {used,total,remaining:Math.max(0,total-used)};
}

export function eligibleStun(a:Attack,natural?:number){
  return natural!==1&&(a.id===fistId||monkWeapon(a.weaponId));
}

export function recoverPerfectFocus(c:Character,level:number){
  const id="monk.monks-focus";
  const left=c.resources?.featureUses?.[id]??level;
  if(level<15||left>=4)return c;
  return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[id]:4}}};
}
export function canAttack(c:Character){
  return !hasIncapacitatingCondition(c.conditions)&&attackBudget(c).remaining>0;
}
