import type {Character,Attack} from "./character";
import {tier,remaining,count} from "./captain";
import {isChampionCriticalEligibleAttack} from "./champion-critical";

export type DragonState={chain:number;rounds:number;rampage?:boolean;melee?:boolean;trigger?:boolean;extra?:1|2;refund?:boolean};
export const dragonLevel=(c:Character)=>c.subclasses?.captain==="dragon-banner"?tier(c):0;
export function cleanDragon(x:DragonState|undefined,n:number):DragonState|undefined{
 if(!x||n<3)return;
 const rounds=Number.isInteger(x.rounds)&&x.rounds>0&&x.rounds<=10?x.rounds:0;
 const chain=rounds&&Number.isInteger(x.chain)?Math.max(0,Math.min(3,x.chain)):0;
 return {chain,rounds:chain?rounds:0,rampage:x.rampage===true,melee:x.melee===true,trigger:x.trigger===true,
 extra:x.rampage&&(x.extra===1||x.extra===2)?x.extra:undefined,refund:n>=14&&x.refund===true};
}
const state=(c:Character):DragonState=>c.dragonBanner??{chain:0,rounds:0};
export const eligible=(w:Attack)=>isChampionCriticalEligibleAttack(w)||w.id==="monk:unarmed"||/^pusztakezes csapás/i.test(w.name);
export function threshold(c:Character,w:Attack){
 return dragonLevel(c)>=3&&eligible(w)?19-state(c).chain:20;
}
export function trigger(c:Character,melee:boolean):Character{
 if(dragonLevel(c)<3)return c;
 const s=state(c);
 return {...c,dragonBanner:{...s,chain:Math.min(3,s.chain+1),rounds:s.rounds||10,trigger:true,melee}};
}
export function tickDragon(c:Character){
 const s=c.dragonBanner;
 if(!s||s.rounds<=1)return;
 return {chain:s.chain,rounds:s.rounds-1};
}
export function endDragon(c:Character){
 if(!c.dragonBanner)return;
 return {...c.dragonBanner,trigger:false,melee:false,extra:undefined,refund:false};
}
const battle="captain.battle",recover="dragon-banner.recover",fear="dragon-banner.spectacle";
export const available=(c:Character,id:"recover"|"spectacle")=>(c.resources?.featureUses?.["dragon-banner."+id]??1)>0;
export function dragonMove(c:Character,id:"recover"|"spectacle"|"restore"|"rampage"|"finish"|"refund"|"resolve"|"clear",crit=false):Character{
 const n=dragonLevel(c),left=remaining(c),s={...state(c)};
 if(n<3||c.hp.current<=0)return c;
 const uses={...c.resources?.featureUses};
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 switch(id){
 case "recover":
  if(n<6||!available(c,"recover")||usage.bonusAction||left>=count(n))return c;
  uses[recover]=0;uses[battle]=count(n);usage.bonusAction=true;break;
 case "spectacle":
  if(n<10||!s.trigger||!available(c,"spectacle"))return c;
  uses[fear]=0;s.trigger=false;break;
 case "restore":
  if(n<10||available(c,"spectacle")||!left)return c;
  uses[fear]=1;uses[battle]=left-1;break;
 case "rampage":
  if(!s.melee||s.rampage||!left)return c;
  uses[battle]=left-1;s.rampage=true;s.melee=false;s.extra=crit?2:1;break;
 case "resolve":
  if(!s.extra)return c;
  s.extra=undefined;break;
 case "finish":
  if(n<14||usage.bonusAction||left<2||s.refund)return c;
  usage.bonusAction=true;uses[battle]=left-2;s.refund=true;break;
 case "refund":
  if(n<14||!s.refund)return c;
  uses[battle]=Math.min(count(n),left+2);s.refund=false;break;
 case "clear":
  if(!s.refund)return c;
  s.refund=false;break;
 }
 return {...c,dragonBanner:s,resources:{...c.resources,featureUses:uses},turnActionUsage:usage};
}
