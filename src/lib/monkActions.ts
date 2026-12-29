import {monkShadowStepAllowed} from "./monk";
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
  if(kind==="attune" && !elementStart(c))return c;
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
  return {...c,...(kind==="cloak"?{monkCloakRounds:10,monkShadowDarknessMoveAvailable:false,monkShadowStrikePending:false}:kind==="attune"?{monkElementRounds:100}:{}),
    turnActionUsage:{...turn,action:action||turn.action},
    resources:{...c.resources,featureUses:{...resources,"monk.monks-focus":left-cost}}};
}

export function shadowStep(c: Character, distance: number, startDim: boolean, endDim: boolean,
  visible: boolean, unoccupied: boolean, improved: boolean): Character {
  const level = c.classLevels.find(entry => entry.classId === "monk")?.level ?? (c.classId === "monk" ? c.level : 0);
  const uses = c.resources?.featureUses ?? {};
  const focus = "monk.monks-focus";
  const remaining = uses[focus] ?? level;
  const turn = c.turnActionUsage ?? {action:false, bonusAction:false, reaction:false};
  if (c.subclasses?.monk !== "warrior-of-shadow" ||
      !monkShadowStepAllowed(level, turn.bonusAction, hasIncapacitatingCondition(c.conditions),
        startDim, endDim, distance, visible, unoccupied, improved, remaining)) return c;
  return {...c, monkShadowStepMeleeAdvantage:true, monkShadowStrikePending:improved,
    monkShadowDarknessMoveAvailable:false,
    turnActionUsage:{...turn, bonusAction:true},
    resources:{...c.resources, featureUses:{...uses, [focus]:remaining - Number(improved)}}};
}

export function canShadowStrike(c: Character) {
  return c.monkShadowStrikePending === true && c.monkShadowStepMeleeAdvantage === true &&
    c.turnActionUsage?.bonusAction === true && c.subclasses?.monk === "warrior-of-shadow" &&
    (c.classLevels.find(entry => entry.classId === "monk")?.level ?? (c.classId === "monk" ? c.level : 0)) >= 11 &&
    !hasIncapacitatingCondition(c.conditions);
}

export function closeShadowStrike(c: Character, melee: boolean): Character {
  if (!c.monkShadowStrikePending && !(melee && c.monkShadowStepMeleeAdvantage)) return c;
  return {...c, monkShadowStrikePending:false, monkShadowStepMeleeAdvantage: !melee && !!c.monkShadowStepMeleeAdvantage};
}

export function elementStart(c: Character) {
  const turn = c.turnActionUsage;
  return !hasIncapacitatingCondition(c.conditions) && (!c.combatActive || c.fighterChampionTurnStarted === true)
    && !turn?.action && !turn?.bonusAction && !c.monkAttacksUsed;
}

export function epitomeActive(c: Character) {
  const level=c.classLevels.find(x=>x.classId==="monk")?.level??(c.classId==="monk"?c.level:0);
  return level>=17 && c.subclasses?.monk==="warrior-of-elements" && (c.monkElementRounds??0)>0 &&
    !hasIncapacitatingCondition(c.conditions);
}

export function strideHit(c: Character, id: string, distance: number) {
  const targets=c.monkStrideTargets;
  if (!epitomeActive(c) || !targets || !id.trim() || targets.includes(id) ||
    !Number.isFinite(distance) || distance<0 || distance>5) return c;
  return {...c, monkStrideTargets:[...targets,id]};
}

export function empoweredHit(c: Character) {
  if (!epitomeActive(c) || c.monkEpitomeUsed || (c.combatActive && !c.fighterChampionTurnStarted)) return c;
  return {...c, monkEpitomeUsed:true};
}
