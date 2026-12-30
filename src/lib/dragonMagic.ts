import type { Character } from "./character";

export const elements = {acid:"sav", cold:"hideg", fire:"tűz", lightning:"villám", poison:"méreg"} as const;
export type DragonElement = keyof typeof elements;
export function isElement(value:unknown):value is DragonElement {
  return typeof value==="string" && Object.prototype.hasOwnProperty.call(elements,value);
}
export function dragonLevel(c:Character){
  const n=c.classLevels.find(row=>row.classId==="sorcerer")?.level??0;
  return n>=3 && c.subclasses?.sorcerer==="draconic-sorcery"?n:0;
}
export function dragonIds(c:Character){
  const n=dragonLevel(c);
  return ["alter-self","chromatic-orb","command","dragons-breath","fear","fly","arcane-eye","charm-monster","legend-lore","summon-dragon"]
    .slice(0,!n?0:n<5?4:n<7?6:n<9?8:10);
}
export function affinity(c:Character,type:string){
  const key=c.dragonElement;
  return dragonLevel(c)>=6 && isElement(key) && [key,elements[key]].includes(type.toLowerCase().trim());
}
export function wings(c:Character,move:"activate"|"restore"|"dismiss"):Character {
  const level=dragonLevel(c);
  if(level<14)return c;
  if(move==="dismiss")return {...c,wingRounds:0};
  if(move==="restore"){
    const spent=c.sorcerySpent??0;
    return c.wingsSpent && level-spent>=3 ? {...c,wingsSpent:false,sorcerySpent:spent+3}:c;
  }
  if(c.wingsSpent||c.wingRounds||c.turnActionUsage?.bonusAction||c.hp.current<=0)return c;
  return {...c,wingsSpent:true,wingRounds:600,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function companion(c:Character,id:string,free:boolean,brief:boolean){
  if(id!=="summon-dragon"||dragonLevel(c)<18||(free&&c.dragonSummonSpent))return null;
  return {free,concentration:!brief,duration:brief?"1 perc":"1 óra"};
}
