import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {wizardLimits,wizardBook,recoverWizard} from "./wizard";
const make=(level:number):Character=>({...defaultCharacter(),classId:"wizard",level,classLevels:[{classId:"wizard",level}],subclasses:{}});
const spells=BUILTIN_CONTENT.spells;
it("uses wizard levels for the book, prepared spells and cantrips",()=>{
 const counts=[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25];
 counts.forEach((prepared,i)=>expect(wizardLimits(make(i+1))).toMatchObject({prepared,book:6+2*i,tricks:i<3?3:i<9?4:5}));
 expect(wizardLimits({...make(1),classLevels:[{classId:"wizard",level:1},{classId:"cleric",level:8}]}).rank).toBe(1);
 expect(deriveSheet(make(1),[BUILTIN_CONTENT]).spells.some(s=>s.id==="fire-bolt")).toBe(false);
});
it("separates copied rituals, level-up picks and prepared spells",()=>{
 const c={...make(3),wizardLearned:["misty-step","web"],wizardCopied:["detect-magic"],wizardPrepared:["web","fireball"],wizardTricks:["fire-bolt"]};
 const w=wizardBook(normalizeCharacter(c)!,spells);
 expect(w.tricks).toEqual(["fire-bolt"]);
 expect(w.rituals).toContain("detect-magic");
 expect(w.prepared).toEqual(["web"]);
 expect(w.canLearn(spells.find(s=>s.id==="invisibility")!)).toBe(false);
 expect(w.canLearn(spells.find(s=>s.id==="shield")!)).toBe(true);
});
it("gates Scholar expertise by proficiency and wizard level",()=>{
 const c:Character={...make(2),skills:{arcana:1},wizardStudy:"arcana"};
 expect(deriveSheet(c,[BUILTIN_CONTENT]).skills.arcana.proficiency).toBe(2);
 expect(deriveSheet({...c,wizardStudy:"insight",skills:{insight:1}},[BUILTIN_CONTENT]).skills.insight.proficiency).toBe(1);
});
it("recovers multiple slots once after a short rest, never pact or rank six",()=>{
 const c=make(5);
 const spent={...c,resources:{...c.resources,spellSlots:{"spell-slot-1":0,"spell-slot-2":0}}};
 const d=deriveSheet(spent,[BUILTIN_CONTENT]);
 const short=applyRest(spent,d,"short");
 expect(short.wizardSwap).toBe(true);
 expect(recoverWizard(spent,d.spellSlots,[1])).toBe(spent);
 expect(recoverWizard(short,d.spellSlots,[2,2])).toBe(short);
 const used=recoverWizard(short,d.spellSlots,[2,1]);
 expect(used.resources?.spellSlots?.["spell-slot-2"]).toBe(1);
 expect(applyRest(used,d,"short").wizardRecoverOpen).toBe(false);
 expect(applyRest(used,d,"long").wizardRecovered).toBe(false);
 const high={...make(20),wizardRecoverOpen:true};
 expect(recoverWizard(high,[{id:"pact-slot",level:1,max:2,current:0,casterType:"pact",recharge:"short"}],[1])).toBe(high);
 expect(recoverWizard(high,[{id:"spell-slot-6",level:6,max:1,current:0,casterType:"spell",recharge:"long"}],[6])).toBe(high);
});
