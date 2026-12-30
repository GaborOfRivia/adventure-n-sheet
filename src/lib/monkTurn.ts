import type {Attack,Character} from "./character";
import {fistId,monkWeapon} from "./monkStrikes";
import {hasIncapacitatingCondition} from "./engine";

export function attackBudget(c:Character,pact=false){
  const level=(id:string)=>c.classLevels.find(x=>x.classId===id)?.level??(c.classId===id?c.level:0);
  const fighter=level("fighter");
  const extra=["monk","fighter","barbarian","paladin","ranger"].some(id=>level(id)>=5)
    ||level("bard")>=6&&c.subclasses?.bard==="college-of-valor";
  const pactCount=pact&&!c.ordinaryWeaponUsed&&c.bond&&c.prayers?.includes("thirst")?(c.prayers.includes("devour")?3:2):1;
  const perAction=Math.max(pactCount,fighter>=20?4:fighter>=11?3:extra?2:1);
  const used=c.monkAttacksUsed??0;
  const occupied=!!c.monkOtherAction||c.turnActionUsage?.action===true&&used===0;
  const capacity=(Number(!occupied)+Number(fighter>=2&&c.fighterActionSurgeUsedThisTurn===true))*perAction;
  const total=capacity;
  return {used,total,remaining:Math.max(0,total-used)};
}

export function eligibleStun(a:Attack,natural?:number){
  return natural!==1&&(a.id===fistId||monkWeapon(a.weaponId));
}

export function recoverPerfectFocus(c:Character,level:number, atInitiative?:number){
  const id="monk.monks-focus";
  const left=c.resources?.featureUses?.[id]??level;
  const gain = Math.max(0, 4 - (atInitiative ?? left));
  if(level<15||left>=4||gain===0)return c;
  return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[id]:Math.min(4,left+gain)}}};
}
export function canAttack(c:Character,pact=false){
  return !hasIncapacitatingCondition(c.conditions)&&attackBudget(c,pact).remaining>0;
}

type SaveEntry = {
  localRollId?: string;
  characterName?: string;
  kind: string;
  target?: string;
  natural?: number;
  label: string;
  total: number;
};

export function survivorSave<T extends SaveEntry>(log: readonly T[], name: string, dc: number): T | undefined {
  if (!Number.isInteger(dc) || dc < 1 || dc > 100) return;
  const last = log.find(entry => entry.localRollId);
  if (last?.characterName !== name || last.kind !== "save" || !last.target?.startsWith("save.")) return;
  if (last.natural === undefined || last.label.startsWith("Fegyelmezett túlélő ·") || last.total >= dc) return;
  return last;
}

function openHandLevel(c: Character) {
  return c.subclasses?.monk === "warrior-of-open-hand"
    ? c.classLevels.find(x=>x.classId==="monk")?.level ?? (c.classId==="monk"?c.level:0) : 0;
}

export function fleetStepReady(c: Character) {
  return openHandLevel(c)>=11 && !!c.turnActionUsage?.bonusAction && !c.monkFleetClosed &&
    !(c.monkFlurryRemaining ?? 0) && !hasIncapacitatingCondition(c.conditions);
}

export function handOpportunity(id:string, natural:number|undefined, flurry:boolean) {
  if(id!==fistId || natural===undefined || natural<=1) return null;
  return {technique:flurry, confirmed:natural===20, palm:true};
}

export function startPalm(c: Character, name:string, confirmed:boolean): Character {
  const level=openHandLevel(c);
  const target=name.trim().slice(0,100);
  const focus="monk.monks-focus";
  const uses=c.resources?.featureUses??{};
  const left=uses[focus]??level;
  if(level<17 || !confirmed || !target || c.monkPalm || left<4 || hasIncapacitatingCondition(c.conditions))return c;
  return {...c,monkPalm:{target,days:level},resources:{...c.resources,featureUses:{...uses,[focus]:left-4}}};
}

export function palmDay(c:Character):Character {
  const mark=c.monkPalm;
  return !mark?c:{...c,monkPalm:mark.days>1?{...mark,days:mark.days-1}:undefined};
}

export function endPalm(c:Character, mode:"action"|"attack"|"dismiss", samePlane:boolean):Character {
  if(!c.monkPalm)return c;
  if(mode==="dismiss")return {...c,monkPalm:undefined};
  if(!samePlane || openHandLevel(c)<17 || hasIncapacitatingCondition(c.conditions) ||
    (c.combatActive && !c.fighterChampionTurnStarted))return c;
  const turn=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
  if(mode==="attack" ? !c.fighterChampionTurnStarted || !canAttack(c) : turn.action || !!c.monkAttacksUsed)return c;
  return {...c,monkPalm:undefined,turnActionUsage:{...turn,action:true},
    monkFleetClosed:c.monkFleetClosed || turn.bonusAction,
    ...(mode==="action"?{monkOtherAction:true}:{monkAttacksUsed:(c.monkAttacksUsed??0)+1})};
}
