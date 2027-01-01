import type {Attack,Character} from "./character";
import {tier,remaining} from "./captain";
import {equipmentArmorState,hasIncapacitatingCondition} from "./engine";
import {WEAPON_BY_ID} from "./weapons";

export const tower=(c:Character)=>c.subclasses?.captain==="tower-banner"?tier(c):0;
export const conscious=(c:Character)=>c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
export const ready=(c:Character)=>(c.resources?.featureUses?.["tower-banner.redirect"]??1)>0;
export const shield=(c:Character)=>tower(c)>=14&&conscious(c)&&equipmentArmorState(c.equipment,0).usingShield;
export const tickWall=(c:Character)=>tower(c)>=3&&conscious(c)?Math.max(0,(c.wallRounds??0)-1):0;
export function towerMove(c:Character,id:"wall"|"restore"|"redirect"):Character{
 const level=tower(c),left=remaining(c);
 if(!conscious(c)||level<3)return c;
 const uses={...c.resources?.featureUses};
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(id==="wall"){
  if(!left||c.wallRounds||usage.bonusAction||!equipmentArmorState(c.equipment,0).wearingHeavyArmor||c.combatActive&&!c.fighterChampionTurnStarted)return c;
  uses["captain.battle"]=left-1;
  usage.bonusAction=true;
 }else if(level<6)return c;
 else if(id==="restore"){
  if(!left||ready(c))return c;
  uses["captain.battle"]=left-1;
  uses["tower-banner.redirect"]=1;
 }else{
  if(!ready(c)||usage.reaction)return c;
  usage.reaction=true;
  uses["tower-banner.redirect"]=0;
 }
 return {...c,wallRounds:id==="wall"?10:c.wallRounds,turnActionUsage:usage,resources:{...c.resources,featureUses:uses}};
}
export function siege(c:Character,a:Attack){
 const id=a.weaponId;
 return tower(c)>=3&&!!id&&!!a.mastery&&(WEAPON_BY_ID[id]?.attackType??a.attackType)==="melee"&&
  !!(c.captainWeapons?.includes(id)||c.fighterWeaponMasteryChoices?.includes(id)||c.rogueMastery?.includes(id)||
  c.rangerWeapons?.includes(id)||c.paladinWeapons?.includes(id)||c.barbarianWeaponMasteryChoices?.includes(a.weaponType??""));
}
export function cover(c:Character,a:Attack,thrown:boolean,covered:boolean){
 return tower(c)>=3&&covered&&(a.attackType==="ranged"||thrown&&a.weaponProperties?.includes("thrown"))?2:0;
}
export function intercept(total:number,ac:number,bonus=0,critical=false){
 return critical||total>=ac+bonus;
}
