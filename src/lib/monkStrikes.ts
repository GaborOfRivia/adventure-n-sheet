import type {Attack,Character} from "./character";
import {WEAPON_CATALOG} from "./weapons";
import {monkMartialArtsDieSides} from "./monk";

export const fistId="monk:unarmed";
export const elements={acid:"sav",cold:"hideg",fire:"tűz",lightning:"villám",thunder:"mennydörgés"};
export function monkWeapon(id?:string){
  const w=WEAPON_CATALOG.find(x=>x.id===id);
  return !!w&&w.attackType==="melee"&&(w.category==="simple"||w.properties.includes("light"));
}
export function artsBlock(c:Character){
  const items=c.equipment?.filter(e=>e.equipped)??[];
  if(c.wearingArmor||c.wearingHeavyArmor||items.some(e=>e.slot==="armor"))return "Páncél";
  if(c.usingShield||items.some(e=>e.slot==="shield"))return "Pajzs";
  const other=items.find(e=>e.kind==="weapon"&&!monkWeapon(c.attacks.find(a=>a.id===e.attackId)?.weaponId??e.itemId));
  return other?"Nem szerzetesfegyver vagy azonosítatlan fegyver · "+other.name:"";
}
type Choice={ability:"auto"|"str"|"dex";dice:"best"|"normal"|"arts";type:string};
export function monkStrikes(c:Character,attacks:Attack[],level:number,str:number,dex:number,choice:Choice){
  if(level<1||c.activeWildShapeFormId)return attacks;
  const arts=!artsBlock(c);
  const sides=monkMartialArtsDieSides(level);
  const ability=choice.ability==="auto"?(dex>str?"dex":"str"):choice.ability;
  const elemental=level>=3&&c.subclasses?.monk==="warrior-of-elements"&&(c.monkElementRounds??0)>0;
  const damageType=level>=6&&choice.type==="force"?"erő":elemental&&Object.hasOwn(elements,choice.type)?elements[choice.type as keyof typeof elements]:"zúzó";
  const fist:Attack={id:fistId,name:"Pusztakezes csapás",ability:arts?ability:"str",attackType:"melee",proficient:true,bonus:0,damage:arts&&choice.dice!=="normal"?"1d"+sides:"1",damageType};
  return [fist,...attacks.map(a=>{
    if(!arts||!monkWeapon(a.weaponId))return a;
    const two=a.weaponProperties?.includes("versatile")&&a.usingTwoHands&&a.versatileDamage;
    const base=two||a.damage;
    const match=/^1d(\d+)([+-]\d+)?$/i.exec(base.trim());
    const upgrade=match&&(choice.dice==="arts"||choice.dice==="best"&&sides>Number(match[1]));
    const damage=upgrade?"1d"+sides+(match[2]??""):base;
    return {...a,ability:a.ability==="dex"||a.ability==="str"?ability:a.ability,proficient:true,...(two?{versatileDamage:damage}:{damage})};
  })];
}
export function spendFlurry(c:Character,healing=false){
  const left=c.monkFlurryRemaining??0;
  const heals=c.monkMercyFlurryHealingRemaining??0;
  if(left<=0||healing&&heals<=0)return c;
  const remaining=Math.min(left-1,heals-(healing?1:0));
  return {...c,monkFlurryRemaining:left-1,monkMercyFlurryHealingRemaining:remaining,monkMercyFlurryHealingAvailable:remaining>0};
}

export function recordMonkAttack(c: Character, counted: boolean, flurry: boolean) {
  const next = flurry ? spendFlurry(c) : c;
  if (!counted) return next;
  return {...next, monkAttacksUsed: (c.monkAttacksUsed ?? 0) + 1,
    monkOtherAction: !!c.monkOtherAction || (!c.monkAttacksUsed && c.turnActionUsage?.action === true)};
}

export function mercyStrike(id: string, natural: number | undefined, flurry: boolean, enhanced: boolean) {
  if (id !== fistId || natural === 1 || natural === undefined) return null;
  return { free: flurry && enhanced, critical: natural === 20 };
}
