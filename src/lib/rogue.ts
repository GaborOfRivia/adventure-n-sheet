import type {Attack,Character} from "./character";
import {hasIncapacitatingCondition} from "./engine";
import {adjustHitPoints} from "./adjust-hit-points";
export const rogueLevel=(c:Character)=>c.classLevels.find(x=>x.classId==="rogue")?.level??0;
export const luckId="rogue.stroke-of-luck";
export const thiefLevel=(c:Character)=>c.subclasses?.rogue==="thief"&&rogueLevel(c)>=3?rogueLevel(c):0;
export const scrollDC=(level:number)=>level>=2?10+level:0;
export function thiefEnd(c:Character){
 return thiefLevel(c)>=17&&c.thiefInitiative!==undefined&&!c.thiefFirstDone?
  {thiefFirstDone:true}:{thiefFirstDone:false,thiefInitiative:undefined};
}
export const strikeOptions=[
 {id:"stealth-attack",name:"Rejtett támadás",level:9,cost:1,rule:"Rejtőzésből láthatatlan maradsz, ha a kör végén legalább háromnegyedes fedezékben vagy."},
 {id:"poison",name:"Mérgezés",cost:1,level:5,rule:"Méregkeverő készlet szükséges. Állóképesség-mentő, kudarcra Mérgezett 1 percig. Minden saját kör végén új mentő."},
 {id:"trip",name:"Buktatás",cost:1,level:5,rule:"Nagy vagy kisebb célpont, Ügyesség-mentő. Kudarcra Fekvő."},
 {id:"withdraw",name:"Visszavonulás",cost:1,level:5,rule:"Azonnal mozoghatsz a sebességed feléig alkalmi támadás nélkül."},
 {id:"daze",name:"Kábítás",cost:2,level:14,rule:"Állóképesség-mentő. Kudarcra a következő körében csak egyet választhat a mozgás, akció és bónuszakció közül."},
 {id:"knockout",name:"Kiütés",cost:6,level:14,rule:"Állóképesség-mentő. Kudarcra Eszméletlen 1 percig vagy sebzésig. Saját körei végén új mentő."},
 {id:"obscure",name:"Elvakítás",cost:3,level:14,rule:"Ügyesség-mentő. Kudarcra Vak a következő saját köre végéig."}
];
export function sneak(c:Character,a:Attack,mode:string|undefined,ally:boolean,choices:string[],kit:boolean){
 const n=rogueLevel(c);
 if(!n||c.rogueUsed||!a.weaponId||!(a.attackType==="ranged"||a.weaponProperties?.includes("finesse"))||
   !(mode==="advantage"||mode==="normal"&&ally))return;
 const effects=strikeOptions.filter(o=>choices.includes(o.id)&&o.level<=n&&(o.id!=="stealth-attack"||thiefLevel(c)>=9));
 if(effects.length!==choices.length||effects.length>(n>=11?2:1)||(!kit&&choices.includes("poison")))return;
 const dice=Math.ceil(n/2)-effects.reduce((sum,o)=>sum+o.cost,0);
 if(dice<0)return;
 return {dice,effects};
}
export function rogueBonus(c:Character,action:string):Character{
 const n=rogueLevel(c),aim=action==="Biztos célzás";
 if(n<(aim?3:2)||!["Biztos célzás","Rohanás","Kivonulás","Rejtőzés",...(thiefLevel(c)?["Gyors kezek"]:[])].includes(action)||
   c.turnActionUsage?.bonusAction||c.hp.current<=0||hasIncapacitatingCondition(c.conditions)||
   (c.combatActive&&!c.fighterChampionTurnStarted))return c;
 return {...c,rogueBonus:action,rogueAim:aim,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export const resetRogue={rogueAim:false,rogueBonus:undefined,rogueUsed:false};
export function rogueDamage(c:Character,max:number,amount:number,choice:string){
 const able=rogueLevel(c)>=5&&c.hp.current>0&&!hasIncapacitatingCondition(c.conditions);
 const dodge=able&&choice==="dodge"&&!c.turnActionUsage?.reaction;
 const evade=able&&rogueLevel(c)>=7&&(choice==="success"||choice==="fail");
 const next=dodge?{...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}}:c;
 const damage=evade&&choice==="success"?0:dodge||evade?Math.floor(amount/2):amount;
 return damage?adjustHitPoints(next,max,"damage",damage):next;
}

export function assassinLevel(c:Character){
 const n=rogueLevel(c);
 return n>=3&&c.subclasses?.rogue==="assassin"?n:0;
}

export function takeAssassinTools(c:Character):Character{
 if(!assassinLevel(c)||c.assassinTools||(c.equipment?.length??0)>198)return c;
 const equipment=[...(c.equipment??[])];
 for(const [itemId,name,weight] of [["disguise-kit","Álcázókészlet",3],["poisoners-kit","Méregkeverő készlet",2]] as const){
   equipment.push({id:"assassin-"+itemId,itemId,name,weight,quantity:1,slot:"other",kind:"gear",equipped:false});
 }
 return {...c,equipment,assassinTools:true};
}

export function assassination(c:Character,firstRound:boolean,beforeTurn:boolean){
 const level=assassinLevel(c);
 return {
   initiative:level>0,
   advantage:level>0&&firstRound&&beforeTurn,
   sneakBonus:firstRound?level:0,
   deathStrike:firstRound&&level>=17,
 };
}
