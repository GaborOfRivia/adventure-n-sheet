import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Attack} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {available,spend,renew,etch,flex,disarm,vicious} from "./blades";
const sword:Attack={id:"one",name:"Kard",weaponId:"longsword",attackType:"melee",masterwork:true,ability:"str",proficient:true,bonus:0,damage:"1d8",damageType:"vágó"};
const other={...sword,id:"two",name:"Másik kard"};
const bow:Attack={...sword,id:"bow",weaponId:"longbow",attackType:"ranged"};
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"bladeworker"},hp:{current:10,max:10,temp:0},attacks:[sword,other,bow]},[rules])!;
}
it("limits advantage by turn and weapon kind until initiative or rest",()=>{
 const a=spend(hero(3),sword);
 expect(a.bladeUsed).toBe(true);
 expect(available(a,bow)).toBe(false);
 const b=normalizeCharacter({...a,bladeUsed:false},[rules])!;
 expect(available(b,other)).toBe(false);
 expect(available(b,bow)).toBe(true);
 expect(available(renew(b),other)).toBe(true);
 expect(available(applyRest(b,deriveSheet(b,rules),"short"),other)).toBe(true);
});
it("persists one rune per long rest and replaces at capacity",()=>{
 const a=normalizeCharacter(etch(hero(3),"one","dragon",""),[rules])!;
 expect(a.attacks[0].bane).toBe("dragon");
 expect(etch(a,"two","fey","one")).toBe(a);
 expect(applyRest(a,deriveSheet(a,rules),"short").etched).toBe(true);
 const b=applyRest(a,deriveSheet(a,rules),"long");
 expect(etch(b,"two","fey","")).toBe(b);
 expect(etch(b,"two","fey","one").attacks.map(x=>x.bane)).toEqual([undefined,"fey",undefined]);
});
it("checks reach, reaction and advantage requirements",()=>{
 expect(flex(hero(6),sword)).toBe(true);
 expect(flex(hero(5),sword)).toBeFalsy();
 expect(flex(hero(6),bow)).toBeFalsy();
 const low=hero(9);
 expect(disarm(low)).toBe(low);
 const a=disarm(hero(10));
 expect(a.turnActionUsage?.reaction).toBe(true);
 expect(disarm(a)).toBe(a);
 expect(vicious(hero(14),sword,"advantage")).toBe(true);
 expect(vicious(hero(14),sword,"normal")).toBe(false);
 expect(vicious(hero(14),bow,"advantage")).toBe(false);
 expect(vicious(hero(13),sword,"advantage")).toBe(false);
});
