import type {Attack,Character} from "./character";
import {rogueLevel} from "./rogue";
import {hasIncapacitatingCondition} from "./engine";

export function soul(c:Character){
 const level=rogueLevel(c);
 const n=c.subclasses?.rogue==="soulknife"&&level>=3?level:0;
 const max=!n?0:n<5?4:n<9?6:n<13?8:n<17?10:12;
 return {n,max,die:n<5?6:n<11?8:n<17?10:12,left:Math.max(0,max-(c.soulSpent??0))};
}

export type Power="knack"|"home"|"link"|"jump"|"veil"|"rend"|"restoreVeil"|"restoreRend";
export function useSoul(c:Character,p:Power,success=true,link=""):Character{
 const {n,left}=soul(c);
 const required={knack:3,home:9,link:3,jump:9,veil:13,rend:17,restoreVeil:13,restoreRend:17};
 if(n<required[p]||c.hp.current<=0||hasIncapacitatingCondition(c.conditions))return c;
 const action=p==="jump"?"bonusAction":p==="link"||p==="veil"?"action":undefined;
 if(action&&c.turnActionUsage?.[action])return c;
 if(p==="veil"&&c.soulVeilUsed||p==="rend"&&c.soulRendUsed||
    p==="restoreVeil"&&!c.soulVeilUsed||p==="restoreRend"&&!c.soulRendUsed)return c;
 if((p==="knack"||p==="home")&&!success)return c;
 const cost=p==="restoreRend"?3:p==="link"&&!c.soulWhispered||p==="veil"||p==="rend"?0:1;
 if(left<cost)return c;
 const next={...c,soulSpent:(c.soulSpent??0)+cost};
 if(action) next.turnActionUsage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage,[action]:true};
 if(p==="link"){next.soulWhispered=true;next.soulLink=link;}
 if(p==="veil"){next.soulVeil=true;next.soulVeilUsed=true;}
 if(p==="rend"){next.soulRendUsed=true;next.soulVeil=false;}
 if(p==="restoreVeil")next.soulVeilUsed=false;
 if(p==="restoreRend")next.soulRendUsed=false;
 return next;
}

export type BladeKind="action"|"bonusAction"|"reaction";
export function blade(kind:BladeKind,ranged:boolean,strength:boolean):Attack{
 const bonus=kind==="bonusAction";
 return {id:"soul-"+kind,weaponId:"psychic-blade",name:bonus?"Második penge":kind==="reaction"?"Pszichikus penge · alkalmi":"Pszichikus penge",
   ability:strength?"str":"dex",proficient:true,bonus:0,damage:bonus?"1d4":"1d6",damageType:"pszichikai",
   attackType:ranged&&kind!=="reaction"?"ranged":"melee",weaponProperties:["finesse","thrown"],weaponType:"vex"};
}
