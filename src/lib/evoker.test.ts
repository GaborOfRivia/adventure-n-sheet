import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {backlash,empower,maximum,potent,shape} from "./evoker";
import {wizardBook} from "./wizard";
const make=(level:number):Character=>({...defaultCharacter(),classId:"wizard",level,classLevels:[{classId:"wizard",level}],subclasses:{wizard:"evoker"}});
const spells=BUILTIN_CONTENT.spells;
const spell=(id:string)=>spells.find(s=>s.id===id)!;
const fireball=spell("fireball");
it("keeps savant picks separate from normal learning and other schools",()=>{
 const c=normalizeCharacter({...make(5),evokerSpells:["fireball","shield"],divinerSpells:["detect-magic"]})!;
 const w=wizardBook(c,spells);
 expect(w.bonus).toEqual(["fireball"]);
 expect(w.learned).toHaveLength(0);
 expect(w.bonusLimit).toBe(3);
 expect(w.canStudy(spell("burning-hands"))).toBe(true);
 expect(w.canStudy(spell("shield"))).toBe(false);
});
it("covers attack and save cantrips without applying to leveled spells",()=>{
 expect(potent(make(2),spell("fire-bolt"))).toBe(false);
 expect(potent(make(3),spell("fire-bolt"))).toBe(true);
 expect(potent(make(3),spell("toll-the-dead"))).toBe(true);
 expect(potent(make(3),fireball)).toBe(false);
});
it("limits protected creatures by effective spell level",()=>{
 const names=["A","A"," B ","C","D","E"];
 expect(shape(make(5),fireball,3,names)).toEqual([]);
 expect(shape(make(6),fireball,3,names)).toEqual(["A","B","C","D"]);
 expect(shape(make(6),fireball,4,names)).toHaveLength(5);
 expect(shape(make(6),spell("shield"),1,names)).toEqual([]);
});
it("adds Intelligence only to wizard evocations at level ten",()=>{
 expect(empower(make(9),fireball,true,5)).toBe(0);
 expect(empower(make(10),fireball,true,5)).toBe(5);
 expect(empower(make(10),fireball,false,5)).toBe(0);
 expect(empower(make(10),spell("shield"),true,5)).toBe(0);
});
it("maximizes dice without multiplying modifiers on critical hits",()=>{
 expect(maximum("8d6+5")).toBe(53);
 expect(maximum("2d8+1d6-2",true)).toBe(42);
});
it("requires a spent slot of rank one through five and escalates until a long rest",()=>{
 const c=make(14);
 expect(backlash(make(13),true,1)).toBeUndefined();
 expect(backlash(c,false,1)).toBeUndefined();
 expect(backlash(c,true)).toBeUndefined();
 expect(backlash(c,true,6)).toBeUndefined();
 expect(backlash(c,true,5)).toBe(0);
 expect(backlash({...c,overchannelUses:1},true,5)).toBe(10);
 const used=normalizeCharacter({...c,overchannelUses:2})!;
 const d=deriveSheet(used,[BUILTIN_CONTENT]);
 expect(backlash(applyRest(used,d,"short"),true,3)).toBe(9);
 expect(backlash(applyRest(used,d,"long"),true,3)).toBe(0);
});
