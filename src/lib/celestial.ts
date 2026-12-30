import type {Character} from "./character";

export const skyLevel=(c:Character)=>c.subclasses?.warlock==="celestial-patron"?(c.classLevels.find(row=>row.classId==="warlock")?.level??0):0;
export const gifts=[
 ["aid","cure-wounds","guiding-bolt","lesser-restoration","light","sacred-flame"],
 ["daylight","revivify"],["guardian-of-faith","wall-of-fire"],["greater-restoration","summon-celestial"]
];
export const skySpells=(c:Character)=>gifts.flatMap((row,i)=>skyLevel(c)>=3+2*i?row:[]);
export function lightPool(c:Character,cha:number){
 const n=skyLevel(c),max=n>=3?n+1:0,left=Math.max(0,max-(c.lightSpent??0));
 return {max,left,limit:Math.min(left,Math.max(1,cha))};
}
export function payLight(c:Character,cha:number,dice:number):Character{
 if(!Number.isInteger(dice)||dice<1||dice>lightPool(c,cha).limit||c.hp.current<=0||c.turnActionUsage?.bonusAction)return c;
 return {...c,lightSpent:(c.lightSpent??0)+dice,turnActionUsage:{action:!!c.turnActionUsage?.action,reaction:!!c.turnActionUsage?.reaction,bonusAction:true}};
}
export function resilience(c:Character,cha:number){
 const n=skyLevel(c);
 return n>=10?{self:Math.max(0,n+cha),other:Math.max(0,Math.floor(n/2)+cha)}:{self:0,other:0};
}
export function radiantSoul(c:Character,type:string){
 return skyLevel(c)>=6&&!c.radiantUsed&&/(sugárzó|tűz|radiant|fire)/i.test(type);
}
export function canRescue(c:Character,self:boolean){
 const saves=c.resources?.deathSaves;
 if(skyLevel(c)<14||c.searingSpent||saves?.instantDeath||(saves?.failures??0)>=3)return false;
 return self?c.hp.current===0&&(saves?.successes??0)<3:c.hp.current>0;
}
