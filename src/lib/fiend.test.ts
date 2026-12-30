import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {BUILTIN_CONTENT} from "./content";
import {applyRest,deriveSheet} from "./engine";
import {blessing,fiendSpells,chooseWard,hurl,restoreHurl,darkLuck,luckyRoll} from "./fiend";
import {chooseSpell} from "./pactBook";
const make=(level:number):Character=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{warlock:"fiend-patron"},conditions:[],hp:{current:8,max:8,temp:0}});
it("always prepares ten patron spells",()=>{
 for(const [level,count] of [[2,0],[3,4],[5,6],[7,8],[9,10]]){
   const c=make(level);
   expect(fiendSpells(c)).toHaveLength(count);
   for(const id of fiendSpells(c)){
     expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
     expect(chooseSpell(c,id)).toBe(c);
   }
 }
});
it("checks range only for another creature's kill and keeps higher temp HP",()=>{
 const c=make(3);
 expect(blessing(c,-4,true,90).hp.temp).toBe(1);
 expect(blessing(c,3,false,11)).toBe(c);
 const b=blessing(c,3,false,10);
 expect(b.hp.temp).toBe(6);
 expect(blessing(b,1,true,90).hp.temp).toBe(6);
});
it("limits luck to checks and saves",()=>{
 expect(darkLuck(make(5),3)).toBe(0);
 expect(darkLuck(make(6),-1)).toBe(1);
 expect(luckyRoll("attack",10)).toBe(false);
 expect(luckyRoll("check")).toBe(false);
 for(const k of ["save","initiative","check","skill"])expect(luckyRoll(k,10)).toBe(true);
});
it("locks resistance until rest and keeps once-per-turn limit after recharging",()=>{
 const c=make(14);
 expect(chooseWard(c,"force")).toBe(c);
 const ward=chooseWard(c,"fire");
 expect(chooseWard(ward,"cold")).toBe(ward);
 expect(normalizeCharacter(ward)?.fiendWard).toBe("fire");
 const d=deriveSheet(ward,[BUILTIN_CONTENT]);
 expect(d.damageResistances).toContain("fire");
 const used={...hurl(ward),darkSpent:2};
 const slot=d.spellSlots.find(x=>x.id==="pact-slot")!;
 const next=restoreHurl(used,slot);
 expect(next.resources?.spellSlots?.["pact-slot"]).toBe(slot.max-1);
 expect(next.hurlSpent).toBe(false);
 expect(hurl(next)).toBe(next);
 const short=applyRest(used,d,"short"),long=applyRest(used,d,"long");
 expect(chooseWard(short,"cold").fiendWard).toBe("cold");
 expect(short.darkSpent).toBe(2);
 expect(short.hurlSpent).toBe(true);
 expect(long.darkSpent).toBe(0);
 expect(long.hurlSpent).toBe(false);
});