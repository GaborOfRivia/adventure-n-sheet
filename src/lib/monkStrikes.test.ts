import {it,expect} from "vitest";
import {attackBonus,damageFormula,defaultCharacter,type Attack,type Character,type EquipmentEntry} from "./character";
import {monkWeapon,monkStrikes,spendFlurry,mercyStrike,recordMonkAttack,fistId} from "./monkStrikes";
import {deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
const build=(level:number):Character=>({...defaultCharacter(),classId:"monk",level,classLevels:[{classId:"monk",level}],backgroundBoosts:[],abilities:{...defaultCharacter().abilities,str:12,dex:18,wis:16}});
const choice={ability:"auto",dice:"best",type:"force"} as const;
const staff:Attack={id:"staff",weaponId:"quarterstaff",ability:"str",name:"Bot",damage:"1d6",damageType:"zúzó",attackType:"melee",weaponProperties:["versatile"],versatileDamage:"1d8",usingTwoHands:true,bonus:0,proficient:false};
it.each([[1,6],[4,6],[5,8],[6,8],[10,8],[11,10],[16,10],[17,12],[20,12]])("applies the monk die and empowered strikes at %i",(level,sides)=>{
  const c=build(level),d=deriveSheet(c,[BUILTIN_CONTENT]);
  const [fist,weapon]=monkStrikes(c,[staff],level,1,4,choice);
  expect(fist.damageType).toBe(level>=6?"erő":"zúzó");
  expect(weapon.damageType).toBe("zúzó");
  expect(attackBonus(c,fist)).toBe(d.abilities.dex.modifier+d.proficiencyBonus);
  expect(damageFormula(c,fist)).toBe("1d"+sides+"+"+d.abilities.dex.modifier);
  expect(damageFormula(c,weapon)).toBe("1d"+Math.max(8,sides)+"+"+d.abilities.dex.modifier);
  expect(staff.ability).toBe("str");
});
it("distinguishes light martial melee weapons from bows and non-light martial weapons",()=>{
  expect(["shortsword","scimitar","dagger","quarterstaff"].every(monkWeapon)).toBe(true);
  expect(["longsword","shortbow","longbow","unknown"].some(monkWeapon)).toBe(false);
});
it("checks actual equipment, retaining the level six force option",()=>{
  const c=build(6);
  const sword={kind:"weapon",attackId:c.attacks[0].id,name:"Kard",equipped:true} as EquipmentEntry;
  for(const entry of [sword,{...sword,slot:"shield" as const},{...sword,slot:"armor" as const}]){
    const [fist]=monkStrikes({...c,equipment:[entry]},[],6,1,4,choice);
    expect(fist).toMatchObject({damage:"1",ability:"str",damageType:"erő"});
  }
  expect(monkStrikes({...c,equipment:[{...sword,equipped:false}]},[],6,1,4,choice)[0].damage).toBe("1d8");
});
it("uses class level and preserves other classes and custom weapon formulas",()=>{
  const c=build(5);
  expect(monkStrikes(c,[staff],0,1,4,choice)).toEqual([staff]);
  const special={...staff,usingTwoHands:false,damage:"1d6+1d4"};
  expect(monkStrikes(c,[special],5,1,4,choice)[1].damage).toBe(special.damage);
  expect(monkStrikes(c,[],5,1,4,{...choice,ability:"str",dice:"normal"})[0]).toMatchObject({ability:"str",damage:"1"});
});
it("shares flurry slots across harm and healing without allowing an extra replacement",()=>{
  const c={...build(11),monkFlurryRemaining:3,monkMercyFlurryHealingRemaining:3};
  const first=spendFlurry(c);
  expect(first.monkMercyFlurryHealingRemaining).toBe(2);
  const last=spendFlurry(spendFlurry(first,true));
  expect(last.monkFlurryRemaining).toBe(0);
  expect(spendFlurry(last,true)).toBe(last);
});

it("counts two attacks separately from bonus flurry and healing",()=>{
  const c={...build(11),monkAttacksUsed:0,monkFlurryRemaining:3,monkMercyFlurryHealingRemaining:3};
  const first=recordMonkAttack(c,true,false);
  const bonus=recordMonkAttack(first,false,true);
  const second=recordMonkAttack(spendFlurry(bonus,true),true,false);
  expect(second).toMatchObject({monkAttacksUsed:2,monkFlurryRemaining:1,monkMercyFlurryHealingRemaining:1});
});
it("limits free harm to a qualifying enhanced flurry strike",()=>{
  expect(mercyStrike(fistId,1,true,true)).toBeNull();
  expect(mercyStrike("sword",20,true,true)).toBeNull();
  expect(mercyStrike(fistId,12,false,true)?.free).toBe(false);
  expect(mercyStrike(fistId,12,true,false)?.free).toBe(false);
  expect(mercyStrike(fistId,20,true,true)).toEqual({free:true,critical:true});
});
