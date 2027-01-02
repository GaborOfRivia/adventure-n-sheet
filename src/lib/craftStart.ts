import type {Attack,Character,EquipmentEntry} from "./character";
import {WEAPON_CATALOG} from "./weapons";
import {level,options} from "./craftsman";

export const packages={
 A:"Láncing, pajzs, harci pöröly, 6 könnyű pöröly, felfedezőcsomag és 18 arany",
 B:"Szegecselt bőrpáncél, 2 rövidkard, nehéz számszeríj, 20 vessző, számszeríjvessző-tok, felfedezőcsomag és 13 arany",
 C:"140 arany"
};
export type Package=keyof typeof packages;
export function startCraft(c:Character,key:Package|"tools",prefix:string):Character{
 if(!level(c)||c.craftStart||!prefix||c.combatActive)return c;
 const primary=c.classLevels[0]?.classId==="craftsman";
 if(key!=="tools"&&(!primary||!Object.hasOwn(packages,key)))return c;
 const items:EquipmentEntry[]=[...c.equipment??[]],attacks=[...c.attacks];
 let count=0;
 function add(name:string,weight:number,fields:Partial<EquipmentEntry>={}){
  items.push({id:prefix+"-"+count++,name,slot:"other",quantity:1,weight,equipped:false,kind:"gear",...fields});
 }
 function weapon(id:string,quantity=1){
  const w=WEAPON_CATALOG.find(x=>x.id===id)!;
  const attackId=prefix+"-attack-"+count;
  attacks.push({id:attackId,name:w.name,weaponId:id,weaponType:id,weaponProperties:[...w.properties],attackType:w.attackType,
   ability:w.attackType==="ranged"||w.properties.includes("finesse")&&c.abilities.dex>c.abilities.str?"dex":"str",
   bonus:0,proficient:true,damage:w.damage,damageType:w.damageType,mastery:w.mastery,versatileDamage:w.versatileDamage,
   weaponNormalRange:w.normalRange,weaponLongRange:w.longRange,ammunitionType:w.ammunitionType});
  add(w.name,parseFloat(w.weight),{kind:"weapon",itemId:id,attackId,quantity});
 }
 if(!items.some(x=>x.itemId==="crafting-tools"))add("Univerzális szerszámkészlet",0,{itemId:"crafting-tools",description:"Minden kézművesszerszámot helyettesít. Értéke 75 arany. A súlya nincs megadva."});
 if(key==="A"){
  add("Láncing",55,{slot:"armor",armorClass:16,armorType:"heavy",stealthDisadvantage:true,strengthRequirement:13});
  add("Pajzs",6,{slot:"shield",shieldBonus:2});
  weapon("warhammer");weapon("light-hammer",6);
 }
 if(key==="B"){
  add("Szegecselt bőrpáncél",13,{slot:"armor",armorClass:12,armorType:"light"});
  weapon("shortsword");weapon("shortsword");weapon("heavy-crossbow");
  add("Számszeríjvessző",1.5/20,{quantity:20});
  add("Számszeríjvessző-tok",1);
 }
 if(key==="A"||key==="B")add("Felfedezőcsomag",55);
 const gp=(c.coins?.gp??0)+({A:18,B:13,C:140,tools:0}[key]);
 if(items.length>200||!Number.isSafeInteger(gp)||new Set(items.map(x=>x.id)).size!==items.length||new Set(attacks.map(x=>x.id)).size!==attacks.length)return c;
 return {...c,craftStart:key,equipment:items,attacks,coins:{...c.coins,gp}};
}

export const steelTypes=["zúzó","hideg","tűz","villám","szúró","vágó"];
export function canFold(c:Character,a:Attack,type:string){
 const n=level(c);
 if(n<5||!a.masterwork||!a.weaponId||c.combatActive||!steelTypes.includes(type))return false;
 const allowed=options({...a,damageType:type},n);
 return !a.extraMasteries?.some(id=>id&&!allowed.some(([key])=>key===id));
}
