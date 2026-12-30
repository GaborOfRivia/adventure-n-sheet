import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {archSpells,archWard,bewitch,restoreWard,stepAllowed,stepsLeft} from "./archfey";
import {chooseSpell} from "./pactBook";
const make=(level:number):Character=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{warlock:"archfey-patron"},conditions:[],hp:{current:8,max:8,temp:0}});
it("always prepares all eleven patron spells outside the selection",()=>{
 for(const [n,count] of [[2,0],[3,5],[5,7],[7,9],[9,11]]){
   const c=make(n);
   expect(archSpells(c)).toHaveLength(count);
   for(const id of archSpells(c)){
     expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
     expect(chooseSpell(c,id)).toBe(c);
   }
 }
});
it("allows a paid escape when out of free steps, but never a second reaction",()=>{
 expect(stepsLeft(make(3),-2)).toBe(1);
 expect(stepAllowed(make(5),3,"escape")).toBe(false);
 const c={...make(10),archSpent:3};
 expect(stepAllowed(c,3,"escape")).toBe(false);
 expect(stepAllowed(c,3,"paidEscape")).toBe(true);
 const ward=archWard(c);
 expect(stepAllowed(ward,3,"paidEscape")).toBe(false);
 expect(archWard(ward)).toBe(ward);
 const d=deriveSheet(ward,[BUILTIN_CONTENT]);
 const slot=d.spellSlots.find(s=>s.id==="pact-slot")!;
 const next=restoreWard(ward,slot);
 expect(next.resources?.spellSlots?.["pact-slot"]).toBe(slot.current-1);
 expect(next.archWardSpent).toBe(false);
 expect(next.turnActionUsage?.reaction).toBe(true);
 expect(applyRest(ward,d,"short").archSpent).toBe(3);
 expect(applyRest(ward,d,"long").archSpent).toBe(0);
 expect(applyRest(ward,d,"long").archWardSpent).toBe(false);
});
it("removes charm and gates the woven cast by level, school, slot and action",()=>{
 expect(normalizeCharacter({...make(10),conditions:["charmed"]})?.conditions).toEqual([]);
 const c=make(14);
 expect(bewitch(make(13),"Illúzió",true,true)).toBe(false);
 expect(bewitch(c,"Illúzió",true,true)).toBe(true);
 expect(bewitch(c,"Enchantment",true,true)).toBe(true);
 expect(bewitch(c,"Bűbáj",false,true)).toBe(false);
 expect(bewitch(c,"Bűbáj",true,false)).toBe(false);
 expect(bewitch(c,"Evokáció",true,true)).toBe(false);
});