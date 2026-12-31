import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet,type DerivedSpellSlot} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {absorbWard,wardCast,resolveBreaker,fuelWard,abjuration} from "./abjurer";
import {adjustHitPoints} from "./adjust-hit-points";
import {wizardBook} from "./wizard";
const make=(level:number):Character=>({...defaultCharacter(),classId:"wizard",level,classLevels:[{classId:"wizard",level}],subclasses:{wizard:"abjurer"},hp:{current:20,temp:3,max:20}});
const spells=BUILTIN_CONTENT.spells;
const slot:DerivedSpellSlot={id:"spell-slot-3",casterType:"spell",level:3,current:1,max:3,recharge:"long"};
it("tracks free abjurations by newly unlocked slot ranks",()=>{
 const c=make(3);
 const w=wizardBook(c,spells);
 expect(w.bonusLimit).toBe(2);
 expect(w.canStudy(spells.find(s=>s.id==="shield")!)).toBe(true);
 expect(w.canStudy(spells.find(s=>s.id==="magic-missile")!)).toBe(false);
 const later=wizardBook({...make(5),abjurerSpells:["counterspell"]},spells);
 expect(later.bonusLimit).toBe(3);
 expect(later.canStudy(spells.find(s=>s.id==="dispel-magic")!)).toBe(false);
 expect(later.learned).toHaveLength(0);
 expect(wizardBook(make(20),spells).bonusLimit).toBe(9);
});
it("absorbs damage before temporary HP and preserves a depleted ward",()=>{
 const c=wardCast(make(3),1,3);
 expect(c.arcaneWard).toBe(9);
 const hit=adjustHitPoints(c,20,"damage",14);
 expect(hit.hp.current).toBe(18);
 expect(hit.hp.temp).toBe(0);
 const saved=normalizeCharacter(hit)!;
 expect(saved.arcaneWard).toBe(0);
 expect(wardCast(saved,1,3).arcaneWard).toBe(2);
 expect(wardCast(saved,5,3).arcaneWard).toBe(9);
 const d=deriveSheet(saved,[BUILTIN_CONTENT]);
 expect(applyRest(saved,d,"short").arcaneWard).toBe(0);
 expect(applyRest(saved,d,"long").arcaneWard).toBeUndefined();
});
it("spends one slot and bonus action only on an existing damaged ward",()=>{
 const c=make(6);
 expect(fuelWard(c,slot,4)).toBe(c);
 const next=fuelWard({...c,arcaneWard:1,resources:{...c.resources,spellSlots:{[slot.id]:1}}},slot,4);
 expect(next.arcaneWard).toBe(7);
 expect(next.turnActionUsage?.bonusAction).toBe(true);
 expect(next.resources?.spellSlots?.[slot.id]).toBe(0);
 expect(fuelWard(next,slot,4)).toBe(next);
});
it("requires level six, range and a reaction for projected damage",()=>{
 const c=wardCast(make(6),1,4);
 expect(absorbWard(c,6,31).next).toBe(c);
 expect(absorbWard(wardCast(make(5),1,4),6,30).remaining).toBe(6);
 const {next}=absorbWard(c,5,30);
 expect(next.arcaneWard).toBe(11);
 expect(next.turnActionUsage?.reaction).toBe(true);
 expect(absorbWard(next,4,10).next).toBe(next);
 expect(absorbWard(c,21,30).remaining).toBe(5);
});
it("prepares both breakers outside the book and refunds only a failed cast once",()=>{
 const c=make(10);
 const w=wizardBook(c,spells);
 for(const id of ["counterspell","dispel-magic"]){
   expect(w.always).toContain(id);
   expect(abjuration(spells.find(s=>s.id===id)!)).toBe(true);
 }
 const pending={...c,breakerSlot:slot.id,resources:{...c.resources,spellSlots:{[slot.id]:1}}};
 expect(resolveBreaker(pending,[slot],false).resources?.spellSlots?.[slot.id]).toBe(1);
 const refund=resolveBreaker(pending,[slot],true);
 expect(refund.resources?.spellSlots?.[slot.id]).toBe(2);
 expect(resolveBreaker(refund,[slot],true)).toBe(refund);
});
