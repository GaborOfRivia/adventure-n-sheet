import type {Attack,Character} from "./character";
import {tier,remaining} from "./captain";
import {WEAPON_CATALOG} from "./weapons";
import {hasIncapacitatingCondition} from "./engine";

export const eagleLevel=(c:Character)=>c.subclasses?.captain==="eagle-banner"?tier(c):0;
export function rangedWeapon(a:Attack){
 const w=WEAPON_CATALOG.find(x=>x.id===a.weaponId);
 return a.attackType==="ranged"&&(w?w.attackType==="ranged":!!(a.weaponId||a.weaponType));
}
export function reach(a:Attack){
 const w=WEAPON_CATALOG.find(x=>x.id===a.weaponId);
 return {normal:a.weaponNormalRange??w?.normalRange,max:a.weaponLongRange??w?.longRange??a.weaponNormalRange??w?.normalRange};
}
export function highGround(c:Character,height:number){
 return eagleLevel(c)>=6&&Number.isFinite(height)&&height>=15;
}
export function eagleMove(c:Character,choice:"eye"|"counter",weapon?:Attack,distance?:number):Character{
 const n=eagleLevel(c),left=remaining(c);
 if(n<3||!left||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(choice==="eye"){
  if(c.eagleEyeUsed)return c;
 }else{
  if(n<10||usage.reaction||!weapon||!rangedWeapon(weapon))return c;
  const max=reach(weapon).max;
  if(distance!==undefined&&(!Number.isFinite(distance)||distance<0||max!==undefined&&distance>max))return c;
  usage.reaction=true;
 }
 return {...c,eagleEyeUsed:choice==="eye"||c.eagleEyeUsed,turnActionUsage:usage,
  resources:{...c.resources,featureUses:{...c.resources?.featureUses,"captain.battle":left-1}}};
}
export type Aim={id:string;name:string;x:number;y:number;z:number};
export function volley(rows:Aim[],point:Aim,shape:"rain"|"cone"){
 const length=Math.hypot(point.x,point.y,point.z);
 return rows.filter(t=>{
  if(shape==="rain")return Math.hypot(t.x-point.x,t.y-point.y)<=10&&t.z>=point.z&&t.z<=point.z+40;
  if(!length)return false;
  const along=(t.x*point.x+t.y*point.y+t.z*point.z)/length;
  return along>0&&along<=20+1e-8&&t.x*t.x+t.y*t.y+t.z*t.z<=1.25*along*along+1e-8;
 });
}
