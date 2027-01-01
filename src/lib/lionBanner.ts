import type {Attack,Character} from "./character";
import {tier,remaining,count} from "./captain";
import {eligible} from "./dragonBanner";
import {WEAPON_BY_ID} from "./weapons";
import {hasIncapacitatingCondition} from "./engine";

export const lion=(c:Character)=>c.subclasses?.captain==="lion-banner"?tier(c):0;
export const able=(c:Character)=>c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
export function lionHit(a:Attack,natural:number|undefined,limit:number){
 if(natural===1||!eligible(a)||(WEAPON_BY_ID[a.weaponId??""]?.attackType??a.attackType)==="ranged")return;
 return (natural??0)>=limit?"critical" as const:"normal" as const;
}
export function challenge(c:Character,target:string):Character{
 const name=target.trim().slice(0,80);
 if(!name||lion(c)<3||!able(c)||!c.lionHit||!remaining(c)||c.turnActionUsage?.bonusAction||c.combatActive&&!c.fighterChampionTurnStarted)return c;
 return {...c,lionHit:undefined,lionTarget:name,
  turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
  resources:{...c.resources,featureUses:{...c.resources?.featureUses,"captain.battle":remaining(c)-1}}};
}
export function gambit(c:Character,target:string,a:Attack):Character{
 if(!target||target!==c.lionTarget||lion(c)<10||!able(c)||!eligible(a)||c.turnActionUsage?.reaction)return c;
 return {...c,lionGuard:target,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function presence(c:Character,failed:boolean):Character{
 if(lion(c)<3||!c.captainLeader||!c.lionRefund)return c;
 const next={...c,lionRefund:false};
 if(!failed)return next;
 return {...next,resources:{...c.resources,featureUses:{...c.resources?.featureUses,"captain.battle":Math.min(count(tier(c)),remaining(c)+1)}}};
}
export function groupSaves(raw:string){
 const rows=raw.trim().split("\n").filter(s=>s.trim()).map(s=>{
  const m=s.trim().match(/^(.+?)\s+([+-]?\d+)$/);
  return {name:m?.[1].trim()??"",total:Number(m?.[2])};
 });
 return rows.length>=2&&rows.every(r=>r.name&&Number.isSafeInteger(r.total))&&new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length?rows:[];
}
