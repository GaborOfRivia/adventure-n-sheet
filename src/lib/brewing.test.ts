import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {availableRecipes,workshop,craft,loadPotions} from "./brewing";

function hero(level=5):Character{
 return {...defaultCharacter(),classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],subclasses:{alchemist:"apothecary"}};
}
const brew=(c:Character,id:string,int=3)=>craft(c,int,{type:"brew",id});
it("unlocks recipes by class level and specialty",()=>{
 expect([1,5,9,13,17].map(n=>availableRecipes(n).length)).toEqual([6,10,13,17,19]);
 expect(loadPotions(["heal","love","speed",{},null],3,"amorist")).toEqual(["heal","love"]);
 expect(loadPotions(["love"],3,"apothecary")).toEqual([]);
 const c=hero(1);
 expect(brew(c,"speed")).toBe(c);
 const empty=brew(c,"grow");
 expect(brew(empty,"heal")).toBe(empty);
});
it("limits capacity and distinguishes consumption from distillation",()=>{
 const c=brew(hero(),"greater",-1);
 expect(brew(c,"heal",-1)).toBe(c);
 expect(workshop(c,3).stock).toBe(8);
 expect(workshop(craft(c,3,{type:"use",id:"greater",index:0}),3).stock).toBe(8);
 expect(craft(c,3,{type:"use",id:"heal",index:0})).toBe(c);
 const short=applyRest(c,deriveSheet(c,rules),"short");
 expect(workshop(short,3).stock).toBe(9);
 expect(workshop(craft(short,3,{type:"distill",id:"greater",index:0}),3)).toMatchObject({items:[],stock:10});
});
it("persists duplicate potions and expires them on long rest",()=>{
 const c=normalizeCharacter(brew(brew(hero(),"heal"),"heal"),[rules])!;
 expect(workshop(c,3)).toMatchObject({items:["heal","heal"],stock:8});
 const d=deriveSheet(c,rules);
 expect(applyRest(c,d,"short").alchemistPotions).toEqual(["heal","heal"]);
 expect(workshop(applyRest(c,d,"long"),3)).toMatchObject({items:[],stock:10});
});
it("unlocks Valda 1.3 recipes on their boundaries and persists them",()=>{
 for(const [id,n,group] of [["greater",4,""],["superior",8,""],["fly",12,""],["speed",16,""],["health",5,"restore"],["long",8,"restore"],["supreme",12,"restore"],["ether",8,"alter"],["slip",12,"alter"],["malice",8,"poison"],["wyvern",12,"poison"]] as const){
  const has=(level:number)=>availableRecipes(level,undefined,[group]).some(r=>r.id===id);
  expect(has(n-1)).toBe(false);
  expect(has(n)).toBe(true);
  expect(loadPotions([id],n)).toEqual([id]);
 }
});
