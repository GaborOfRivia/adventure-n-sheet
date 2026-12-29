import type {Character,Attack} from "./character";
import {hasIncapacitatingCondition} from "./engine";

export const ambushId="gloom-stalker.dread-ambusher";
export const gloomLevel=(c:Character)=>c.subclasses?.ranger==="gloom-stalker"?(c.classLevels.find(row=>row.classId==="ranger")?.level??0):0;
export function beginGloom(c:Character):Partial<Character>{
  const first=gloomLevel(c)>=3&&!c.gloomStarted&&(!!c.gloomOpening||!!c.combatActive);
  return {gloomFear:[],gloomOrigin:undefined,gloomStarted:!!c.combatActive&&gloomLevel(c)>=3,gloomLeap:first,gloomOpening:false,gloomUsed:false,gloomExtra:undefined};
}
export function gloomStrike(c:Character,weapon:string,remaining:number,option:"none"|"fear"|"attack"="none"){
  const n=gloomLevel(c);
  const uses=c.resources.featureUses??{};
  const left=Math.min(remaining,uses[ambushId]??remaining);
  if(n<3||!weapon||c.gloomUsed||!Number.isInteger(left)||left<1||c.hp.current<=0||
    hasIncapacitatingCondition(c.conditions)||(n<11&&option!=="none"))return null;
  const next:Character={...c,gloomUsed:true,gloomExtra:option==="attack"?weapon:undefined,
    resources:{...c.resources,featureUses:{...uses,[ambushId]:left-1}}};
  return {next,die:n>=11?"2d8":"2d6"};
}
export function shadowDodge(c:Character):Character{
  if(gloomLevel(c)<15||c.turnActionUsage?.reaction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
  return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}

export const gloomActions={
  strike:{id:"dread-ambusher",activation:"weapon-hit",level:3,icon:"swords"},
  sudden:{id:"sudden-strike",activation:"extra-attack",level:11,icon:"crosshair",range:5},
  fear:{id:"mass-fear",activation:"weapon-hit",level:11,icon:"skull",range:10},
  dodge:{id:"shadowy-dodge",activation:"reaction",level:15,icon:"wind",range:30}
} as const;
export type GloomTarget={id:string;name:string;distance:number};
const inside=(d:number|undefined,r:number)=>d!==undefined&&Number.isFinite(d)&&d>=0&&d<=r;
export function suddenTarget(c:Character,a:Attack,row:GloomTarget,separation:number|undefined,thrown:boolean){
  if(gloomLevel(c)<11||!a.weaponId||c.gloomExtra!==a.id||!c.gloomOrigin||row.id===c.gloomOrigin||
    !inside(separation,gloomActions.sudden.range))return false;
  const ranged=a.attackType==="ranged"||thrown&&a.weaponProperties?.includes("thrown");
  return inside(row.distance,ranged?a.weaponLongRange??a.weaponNormalRange??0:a.weaponProperties?.includes("reach")?10:5);
}
export function fearGroup(origin:GloomTarget,rows:GloomTarget[],separation:(id:string)=>number|undefined,dc:number){
  const group=[origin,...rows.filter(t=>t.id!==origin.id&&inside(separation(t.id),gloomActions.fear.range))];
  return group.map(t=>({id:t.id,name:t.name,dc,result:"pending" as const}));
}
export function initiativeGloom(c:Character):Character{
  if(gloomLevel(c)<3||c.gloomStarted||c.gloomLeap)return c;
  return {...c,gloomOpening:true};
}
