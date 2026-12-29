import type {Attack,Character} from "./character";
import {WEAPON_BY_ID} from "./weapons";

export const arrowImpact=(total:number,miss:boolean)=>miss?Math.floor(total/2):total;

export function firesQuiver(a:Attack){
  const ammo=(a.weaponId?WEAPON_BY_ID[a.weaponId]?.ammunitionType:undefined)??a.ammunitionType;
  return a.attackType==="ranged"&&(ammo==="nyílvessző"||ammo==="számszeríjvessző");
}

export function remainingShots(c:Character){
  const effect=c.concentrationSpell;
  if(effect?.spellId!=="swift-quiver"||c.hp.current<=0||
    (c.combatActive&&!c.fighterChampionTurnStarted)||effect.remainingSeconds===0)return 0;
  return effect.quiverShots??(c.turnActionUsage?.bonusAction?0:2);
}

export function fireShot(c:Character,a:Attack):Partial<Character>{
  const left=remainingShots(c);
  if(!left||!firesQuiver(a)||!c.concentrationSpell)return {};
  return {concentrationSpell:{...c.concentrationSpell,quiverShots:left-1},
    turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}

export function resetShots(c:Character):Partial<Character>{
  return c.concentrationSpell?.spellId==="swift-quiver"
    ? {concentrationSpell:{...c.concentrationSpell,quiverShots:undefined}}:{};
}
