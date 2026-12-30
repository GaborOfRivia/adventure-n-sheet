import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {contactId,contactPatron,finishRite,pactCapacity,pactLimits,recoverable} from "./warlock";

function make(level:number):Character{
 const c=defaultCharacter();
 return {...c,classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{},
   hp:{current:8,max:8,temp:0},conditions:[],resources:{...c.resources,spellSlots:{"pact-slot":0}}};
}
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
const pact=(c:Character)=>sheet(c).spellSlots.find(s=>s.id==="pact-slot")!;
it("checks all twenty levels against the PHB",()=>{
 for(let n=1;n<=20;n++){
  const c=make(n),slot=pact(c);
  expect(slot.level).toBe(Math.min(5,Math.ceil(n/2)));
  expect(slot.max).toBe(n===1?1:n<11?2:n<17?3:4);
  expect(recoverable(c,slot)).toBe(n===1?0:n<11?1:n<20?2:4);
  expect(pactLimits(c).arcana.length).toBe(Math.min(4,Math.max(0,Math.floor((n-9)/2))));
  expect(pact(applyRest(c,sheet(c),"short")).current).toBe(slot.max);
 }
});
it("persists both daily uses through short rests",()=>{
 const c=make(11);
 const a=normalizeCharacter(contactPatron(finishRite(c,pact(c))),[BUILTIN_CONTENT])!;
 expect(pact(a).current).toBe(2);
 expect(finishRite(a,pact(a))).toBe(a);
 const b=applyRest(a,sheet(a),"short");
 expect(b.pactRiteSpent).toBe(true);
 expect(contactPatron(b)).toBe(b);
 const d=applyRest(b,sheet(b),"long");
 expect(d.pactRiteSpent).toBe(false);
 expect(d.patronContactSpent).toBe(false);
 expect(finishRite(d,pact(d))).toBe(d);
 expect(BUILTIN_CONTENT.spells.filter(s=>s.id===contactId)).toHaveLength(1);
});
it("awards only new capacity at 2, 11 and 17",()=>{
 for(const level of [2,11,17]){
   const c=make(level);
   expect(pact(pactCapacity(c,sheet(make(level-1)),sheet(c))).current).toBe(1);
 }
});
it("separates regular slots and grants light armor when multiclassing",()=>{
 const c=make(3);
 c.classLevels.unshift({classId:"sorcerer",level:2});c.level=5;c.classId="sorcerer";
 c.resources.spellSlots={"spell-slot-1":0,"pact-slot":0};
 const d=sheet(c);
 expect(d.otherProficiencies["Light armor"]).toBe(1);
 expect(recoverable(c,d.spellSlots[0])).toBe(0);
 expect(finishRite(c,pact(c)).resources.spellSlots?.["spell-slot-1"]).toBe(0);
 expect(contactPatron(c)).toBe(c);
});
