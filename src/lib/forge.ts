import type {Attack,Character,DamageType} from "./character";
import {level} from "./craftsman";

export const custom={cast:"Gyors levétel",climb:"Mászás",dive:"Merülés",integrated:"Beépített tárgy",sleek:"Halk mozgás"};
const elements={acid:"Sav",cold:"Hideg",fire:"Tűz",lightning:"Villám",thunder:"Mennydörgés"};
export const wards={adamantine:"Adamantin",cloak:"Rejtőző",wing:"Szárnyas",...elements,poison:"Méreg"};
export const runes={blessed:"Áldott",vampire:"Vámpíri",venom:"Mérgező",...elements};
export function validKey<T extends object>(list:T,value:unknown):keyof T|undefined{
 return typeof value==="string"&&Object.hasOwn(list,value)?value as keyof T:undefined;
}
export function worn(c:Character){
 const suit=c.equipment?.find(e=>e.equipped&&e.slot==="armor");
 const n=level(c);
 const mod=suit?.masterwork&&n>=6?suit.customization:undefined;
 const ward=suit?.masterwork&&n>=13?suit.ward:undefined;
 const resistance=ward&&(ward in elements||ward==="poison")?ward as DamageType:undefined;
 return {suit,mod,ward,resistance,reinforced:n>=7&&!!suit?.reinforced};
}
export function mitigate(c:Character,type:DamageType|undefined,amount:number){
 const {resistance,reinforced}=worn(c);
 const physical=!!type&&reinforced&&["bludgeoning","piercing","slashing"].includes(type);
 const damage=physical||type&&type===resistance?Math.floor(amount/2):amount;
 return {damage,consume:physical&&damage>0};
}
export function fortify(c:Character,kind:"armor"|"weapon",ids:string[]):Character{
 if(c.combatActive||level(c)<7||!ids.length||ids.length>5||new Set(ids).size!==ids.length)return c;
 if(kind==="weapon"){
  if(!ids.every(id=>c.attacks.some(w=>w.id===id&&w.weaponId)))return c;
  return {...c,attacks:c.attacks.map(w=>ids.includes(w.id)?{...w,honed:true}:w)};
 }
 if(!ids.every(id=>c.equipment?.some(e=>e.slot==="armor"&&e.id===id)))return c;
 return {...c,equipment:c.equipment?.map(e=>ids.includes(e.id)?{...e,reinforced:true}:e)};
}
export function enchant(c:Character,a:Attack,unholy=false){
 const n=level(c),r=a.rune;
 if(n<11||!a.masterwork||!a.weaponId||!r)return;
 const sides=r==="blessed"?unholy?10:4:r==="vampire"?4:r==="venom"?8:6;
 const type=r==="blessed"?"sugárzó":r==="vampire"?"nekrotikus":r==="venom"?"méreg":elements[r].toLowerCase();
 return {formula:(n>=17?"2d":"1d")+sides,type,vampire:r==="vampire"};
}
export function suitAction(c:Character,id:"cast"|"wing"|"cloak"|"integrated"):Character{
 const {suit,mod,ward}=worn(c);
 if(!suit||c.hp.current<=0||c.conditions.some(t=>["incapacitated","paralyzed","stunned","unconscious","petrified"].includes(t))||c.combatActive&&!c.fighterChampionTurnStarted)return c;
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(id==="integrated"){
  const item=c.equipment?.find(e=>e.id===suit.integratedId);
  if(mod!==id||!item)return c;
  if(item.kind==="weapon"){
   if(item.equipped)return c;
   return {...c,equipment:c.equipment?.map(e=>e.id===item.id?{...e,equipped:true}:e)};
  }
  if(item.slot!=="shield"||c.integratedUsed)return c;
  return {...c,integratedUsed:true,equipment:c.equipment?.map(e=>e.slot==="shield"?{...e,equipped:e.id===item.id&&!item.equipped}:e)};
 }
 if(id==="cast"){
  if(mod!==id||usage.action)return c;
  return {...c,turnActionUsage:{...usage,action:true},equipment:c.equipment?.map(e=>e.id===suit.id?{...e,equipped:false}:e)};
 }
 if(ward!==id||usage.bonusAction)return c;
 return {...c,turnActionUsage:{...usage,bonusAction:true},craftFlight:id==="wing"};
}

export function finishForge(c:Character):Character{
 const n=level(c);
 const attacks=c.attacks.map(a=>{
  if(!a.plannedRune)return a;
  const rune=n>=11&&a.masterwork&&a.weaponId?validKey(runes,a.plannedRune):undefined;
  return {...a,plannedRune:undefined,rune:rune??a.rune};
 });
 const equipment=c.equipment?.map(e=>{
  if(!e.plannedCustomization&&!e.plannedWard&&!e.plannedIntegration)return e;
  const next={...e,plannedCustomization:undefined,plannedWard:undefined,plannedIntegration:undefined};
  if(n<6||e.slot!=="armor"||!e.masterwork)return next;
  if(n>=13)next.ward=validKey(wards,e.plannedWard)??e.ward;
  const mod=validKey(custom,e.plannedCustomization);
  if(!mod)return next;
  if(mod==="integrated"&&!c.equipment?.some(x=>x.id===e.plannedIntegration&&x.id!==e.id&&(x.kind==="weapon"||x.slot==="shield")))return next;
  return {...next,customization:mod,integratedId:mod==="integrated"?e.plannedIntegration:undefined};
 });
 return {...c,attacks,equipment};
}
