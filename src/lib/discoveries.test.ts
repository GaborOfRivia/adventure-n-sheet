import {expect,it} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {activeDiscoveries,discover,discoveryLimit,discoveries} from "./discoveries";
import {craft,workshop} from "./brewing";
import {plan} from "./bombRolls";
function hero(level=9,sub="apothecary"):Character{
 return {...defaultCharacter(),classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],subclasses:{alchemist:sub}};
}
it("keeps the fixed discovery outside the cap and validates swaps",()=>{
 expect(new Set(discoveries.map(x=>x[0])).size).toBe(12);
 expect([4,5,9,13,17].map(discoveryLimit)).toEqual([0,1,2,3,4]);
 const v=hero(3,"venomsmith");
 expect(activeDiscoveries(v)).toEqual(["poison"]);
 expect(workshop(v,1).options.filter(r=>r.id==="snake")).toHaveLength(1);
 expect(discover(v,"combat")).toBe(v);
 const c=discover(hero(5,"venomsmith"),"combat");
 expect(deriveSheet(c,rules).otherProficiencies.Shields).toBe(1);
 expect(discover(c,"alter","combat")).toBe(c);
 const ready={...c,discoverySwap:true};
 expect(discover(ready,"alter","poison")).toBe(ready);
 const swapped=discover(ready,"alter","combat");
 expect(activeDiscoveries(swapped)).toEqual(["alter","poison"]);
 expect(swapped.discoverySwap).toBe(false);
});
it("separates brewing ingredients, persists double doses and prevents refund after drinking",()=>{
 const c=discover(discover(hero(),"alter"),"restore");
 expect(workshop(c,2).limit).toBe(6);
 const brewed=normalizeCharacter(craft(c,2,{type:"brew",id:"superior"}),[rules])!;
 expect(workshop(brewed,2)).toMatchObject({bonus:1,stock:18,items:["superior:3:double"]});
 const first=craft(brewed,2,{type:"use",index:0,id:"superior:3:double"});
 expect(craft(first,2,{type:"distill",index:0,id:"superior:0:partial"})).toBe(first);
 expect(craft(first,2,{type:"use",index:0,id:"superior:0:partial"}).alchemistPotions).toEqual([]);
 expect(craft(brewed,2,{type:"distill",index:0,id:"superior:3:double"}).brewingBonus).toBe(4);
 expect(applyRest(first,deriveSheet(first,rules),"long").brewingBonus).toBe(4);
});
it("applies guided attacks, precision DC and late rest swaps",()=>{
 for(const level of [9,11,18]){
  const c=discover(discover(hero(level),"guided"),"precision");
  expect(plan(c,"base",4,3,4,false,0)).toMatchObject({attack:level>=11?"1d20+9":"1d20+8",dc:level>=11?18:17,guided:true});
  expect(!!applyRest(c,deriveSheet(c,rules),"long").discoverySwap).toBe(level>=18);
 }
});
