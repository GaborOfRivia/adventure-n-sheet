import type {Character} from "./character";

export function attackBudget(c:Character,pact=false){
  const level=(id:string)=>c.classLevels.find(x=>x.classId===id)?.level??(c.classId===id?c.level:0);
  const fighter=level("fighter");
  const extra=["monk","fighter","barbarian","paladin","ranger","craftsman"].some(id=>level(id)>=5)
    ||level("bard")>=6&&c.subclasses?.bard==="college-of-valor";
  const pactCount=pact&&!c.ordinaryWeaponUsed&&c.bond&&c.prayers?.includes("thirst")?(c.prayers.includes("devour")?3:2):1;
  const perAction=Math.max(pactCount,fighter>=20?4:fighter>=11?3:extra?2:1);
  const used=c.monkAttacksUsed??0;
  const occupied=!!c.monkOtherAction||c.turnActionUsage?.action===true&&used===0;
  const capacity=(Number(!occupied)+Number(fighter>=2&&c.fighterActionSurgeUsedThisTurn===true))*perAction;
  const total=capacity;
  return {used,total,remaining:Math.max(0,total-used)};
}

export function canReplaceAttack(c:Character){
 return (!c.combatActive||c.fighterChampionTurnStarted===true)&&attackBudget(c).remaining>0;
}

export function spendAttack(c:Character):Character{
 if(!canReplaceAttack(c))return c;
 return {...c,monkAttacksUsed:(c.monkAttacksUsed??0)+1,
  monkOtherAction:!!c.monkOtherAction||(!c.monkAttacksUsed&&!!c.turnActionUsage?.action),
  turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
}
