import type {Attack,Character} from "./character";
import {tier,remaining} from "./captain";
import {WEAPON_BY_ID} from "./weapons";
import {hasIncapacitatingCondition} from "./engine";

export const pirate=(c:Character)=>c.subclasses?.captain==="jolly-roger"?tier(c):0;
export const hands=(c:Character,cha:number)=>Math.max(0,Math.min(cha,c.resources?.featureUses?.["jolly-roger.hands"]??cha));
const able=(c:Character)=>c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
export function recordAttack(c:Character,a:Attack,thrown:boolean,natural?:number):Character{
 if(pirate(c)<3||!a.attackType||!(a.weaponId||a.weaponType))return c;
 const type=thrown?"ranged":a.attackType;
 const melee=(WEAPON_BY_ID[a.weaponId??""]?.attackType??a.attackType)==="melee";
 return {...c,raidFrom:type,raidNext:c.raidNext===type?undefined:c.raidNext,
  pirateHit:melee&&natural!==1&&pirate(c)>=6,footUsed:false};
}
export function order(c:Character,action:"raid"|"hands",cha:number):Character{
 if(!able(c)||c.turnActionUsage?.bonusAction||c.combatActive&&!c.fighterChampionTurnStarted)return c;
 const uses={...c.resources?.featureUses};
 let next={...c};
 if(action==="raid"){
  if(pirate(c)<3||!c.raidFrom||!remaining(c)||c.raidNext)return c;
  next.raidNext=c.raidFrom==="melee"?"ranged":"melee";
  uses["captain.battle"]=remaining(c)-1;
 }else{
  if(pirate(c)<14||!hands(c,cha))return c;
  uses["jolly-roger.hands"]=hands(c,cha)-1;
  next.deckActive=true;
 }
 return {...next,resources:{...c.resources,featureUses:uses},turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function trick(c:Character,id:"foot"|"trip"|"sand"|"flank",target:string,largeOrLess:boolean):Character{
 const name=target.trim().slice(0,80);
 if(!able(c)||!c.pirateHit||!name||pirate(c)<6)return c;
 if(id==="foot")return !largeOrLess||c.footUsed?c:{...c,footUsed:true};
 if(pirate(c)<10||c.dirtyUsed||id==="trip"&&!largeOrLess)return c;
 const next={...c,dirtyUsed:true};
 if(id!=="trip"){
  const key=id==="sand"?"sandMarks":"pirateFlanks";
  next[key]=[...(c[key]??[]).filter(m=>m.name!==name),{name,expires:false}];
 }
 return next;
}
export function pirateTurn(c:Character,start:boolean){
 const tick=(marks:Character["sandMarks"])=>marks?.filter(m=>!m.expires).map(m=>({...m,expires:start}));
 return {raidFrom:undefined,raidNext:undefined,pirateHit:false,footUsed:false,dirtyUsed:false,
  deckActive:start?false:c.deckActive,sandMarks:tick(c.sandMarks),pirateFlanks:tick(c.pirateFlanks)};
}
