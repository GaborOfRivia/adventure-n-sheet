import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {choose,selection,steal,trickIds} from "./arcane-trickster";

const hero=(level:number):Character=>({...defaultCharacter(),classId:"rogue",level,classLevels:[{classId:"rogue",level}],subclasses:{rogue:"arcane-trickster"},turnActionUsage:{action:false,bonusAction:false,reaction:false}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
const spells=BUILTIN_CONTENT.spells;
it("grants the hand separately and caps choices",()=>{
 const c=hero(3);
 expect(trickIds(hero(2),spells,0).size).toBe(0);
 expect([...trickIds(c,spells,1)]).toEqual(["mage-hand"]);
 expect(choose(c,spells,true,"mage-hand")).toBe(c);
 expect(selection(c,spells,true).limit).toBe(2);
 expect(selection(hero(10),spells,true).limit).toBe(3);
 expect(selection(hero(20),spells,false).limit).toBe(13);
});
it("uses the third caster slot table",()=>{
 for(const [n,slots] of [[3,[2]],[7,[4,2]],[13,[4,3,2]],[20,[4,3,3,1]]] as const)
   expect(sheet(hero(n)).spellSlots.map(s=>s.max)).toEqual(slots);
});
it("persists one replacement per kind per rogue level",()=>{
 let c=hero(4);
 for(const kind of [true,false]){
  const [a,b]=selection(c,spells,kind).options;
  c=choose(c,spells,kind,a.id);
  c=choose(c,spells,kind,b.id,a.id);
  c=normalizeCharacter(c,[BUILTIN_CONTENT])!;
  expect(selection(c,spells,kind).chosen).toEqual([b.id]);
  expect(choose(c,spells,kind,a.id,b.id)).toBe(c);
 }
});
it("uses only the reaction against a cantrip, high spell or successful save",()=>{
 for(const [level,failed] of [[0,true],[4,true],[1,false]] as const){
  const c=steal(hero(17),{...spells[0],level},3,failed);
  expect(c.turnActionUsage?.reaction).toBe(true);
  expect(c.trickSpent).toBe(false);
 }
});
it("steals non-Wizard spells and refreshes on a long rest",()=>{
 const spell=spells.find(s=>s.id==="cure-wounds")!;
 const c=steal(hero(17),spell,3,true);
 expect(trickIds(c,spells,3).has(spell.id)).toBe(true);
 expect(applyRest(c,sheet(c),"short").trickSpent).toBe(true);
 const rested=applyRest(c,sheet(c),"long");
 expect(rested.trickSpent).toBe(false);
 expect(rested.trickStolen).toBeUndefined();
});
