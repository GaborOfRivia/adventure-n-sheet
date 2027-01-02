import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,DAMAGE_TYPES} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {plate,opening,usePlate,slamDamage} from "./armiger";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"armiger"},hp:{current:10,max:10,temp:0},
 equipment:[{id:"mail",name:"Vért",slot:"armor",armorClass:16,armorType:"heavy",weight:1,quantity:1,equipped:true},{id:"shield",name:"Pajzs",slot:"shield",weight:1,quantity:1,equipped:true,shieldBonus:2}]},[rules])!;
}
it("adds one to shield AC and fortifies for a bonus action",()=>{
 const c=hero(10),base=deriveSheet(c,rules);
 expect(base.armorClass).toBe(deriveSheet({...c,subclasses:{}},rules).armorClass+1);
 const a=normalizeCharacter(usePlate(c,-1),[rules])!,sheet=deriveSheet(a,rules);
 expect(sheet.armorClass).toBe(base.armorClass+1);
 expect(sheet.damageResistances).toEqual(expect.arrayContaining([...DAMAGE_TYPES]));
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(usePlate(a,3)).toBe(a);
 expect(applyRest(a,sheet,"short").plate).toMatchObject({guard:0,blocks:1});
 expect(applyRest(a,sheet,"long").plate?.blocks).toBe(0);
});
it("limits slam and recovers one on short rest or level 14 initiative",()=>{
 const c=hero(14),a=usePlate(c);
 expect(a.plate?.spent).toBe(1);
 expect(usePlate(a)).toBe(a);
 const b={...c,plate:{...plate(),spent:2}};
 expect(usePlate(b)).toBe(b);
 expect(opening(b).plate).toMatchObject({spent:1,challenge:true});
 expect(opening({...hero(13),plate:b.plate}).plate?.spent).toBe(2);
 expect(applyRest(b,deriveSheet(b,rules),"short").plate?.spent).toBe(1);
 expect(applyRest(b,deriveSheet(b,rules),"long").plate?.spent).toBe(0);
 expect(slamDamage(19,12,true)).toEqual({blunt:9,force:12,prone:false});
 expect(slamDamage(19,12,false)).toEqual({blunt:19,force:12,prone:true});
});
