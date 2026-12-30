import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {pactBook,chooseSpell,useArcanum} from "./pactBook";
const make=(level:number):Character=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{},conditions:[],hp:{current:8,max:8,temp:0}});
it("resolves the complete PHB pact list by id and rank",()=>{
 expect(new Set(pactBook.flat()).size).toBe(91);
 const missing=pactBook.flatMap((row,level)=>row.filter(id=>!BUILTIN_CONTENT.spells.some(s=>s.id===id&&s.level===level&&s.classes?.includes("warlock"))));
 expect(missing).toEqual([]);
});
it("restricts preparation, contact, and exchanges",()=>{
 const c=make(2);
 expect(chooseSpell(c,"misty-step")).toBe(c);
 expect(chooseSpell(make(10),"contact-other-plane").pactPrepared??[]).toEqual([]);
 const next=chooseSpell(chooseSpell(c,"hex"),"bane","hex");
 expect(next.pactPrepared).toEqual(["bane"]);
 expect(chooseSpell(next,"hex","bane")).toBe(next);
 const locked={...make(5),prayers:["agonizing:eldritch-blast"],pactTricks:["eldritch-blast"]};
 expect(chooseSpell(locked,"friends","eldritch-blast")).toBe(locked);
});
it("unlocks each arcanum at its own level and preserves spent uses across swaps",()=>{
 for(const level of [11,13,15,17]){
   const row=pactBook[(level+1)/2];
   const before=make(level-1);
   expect(chooseSpell(before,row[0])).toBe(before);
   const c=chooseSpell(make(level),row[0]);
   const spent=useArcanum(c,row[0]);
   expect(spent.arcanaSpent).toEqual([(level+1)/2]);
   expect(useArcanum(spent,row[0])).toBe(spent);
 }
 const used=useArcanum(chooseSpell(make(13),"eyebite"),"eyebite");
 expect(chooseSpell(used,"plane-shift","eyebite")).toBe(used);
 const swapped=chooseSpell(used,"true-seeing","eyebite");
 expect(normalizeCharacter(swapped)?.arcana).toEqual(["true-seeing"]);
 expect(useArcanum(swapped,"true-seeing")).toBe(swapped);
 const d=deriveSheet(swapped,[BUILTIN_CONTENT]);
 expect(applyRest(swapped,d,"short").arcanaSpent).toEqual([6]);
 expect(applyRest(swapped,d,"long").arcanaSpent).toEqual([]);
});