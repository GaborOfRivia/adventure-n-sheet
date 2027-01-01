import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {craft,workshop} from "./brewing";
import {options} from "./bombRolls";
import {mixVials,useVial,specialBonus,enhanceCharm,deliver,romance} from "./alchemistTechniques";

function hero(level=14):Character{
 return {...defaultCharacter(),classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],
 subclasses:{alchemist:"amorist"},discoveries:["basic","toss","unusual"],hp:{current:40,max:40,temp:0}};
}
it("keeps a mixed batch in one slot, charges once and expires on rest",()=>{
 const c=hero();
 expect(mixVials(c,1,"0024")).toBe(c);
 const mixed=normalizeCharacter(mixVials(c,1,"0123"),[rules])!;
 expect(workshop(mixed,1).stock).toBe(27);
 expect(craft(mixed,1,{type:"brew",id:"heal"})).toBe(mixed);
 const used=useVial(mixed,"0123",0,2,true);
 expect(used.vialGroups).toEqual(["013"]);
 expect(useVial(used,"013",0,1,true)).toBe(used);
 expect(specialBonus(used,"cone")).toBe(used);
 const d=deriveSheet(used,rules);
 expect(applyRest(used,d,"long").vialGroups).toEqual([]);
 expect(applyRest(used,d,"short").vialGroups).toEqual(["013"]);
});
it("allows only healing as a reaction when reduced to zero",()=>{
 const c={...hero(),hp:{current:0,max:40,temp:0},alchemistPotions:["heal","grow"]};
 expect(deliver(c,3,1,"grow","reaction")).toBe(c);
 expect(deliver(c,3,0,"heal","bonusAction")).toBe(c);
 const next=deliver(c,3,0,"heal","reaction");
 expect(next.alchemistPotions).toEqual(["grow"]);
 expect(next.turnActionUsage?.reaction).toBe(true);
 const tossed=deliver({...hero(),alchemistPotions:["grow"]},3,0,"grow","bonusAction");
 expect(tossed.turnActionUsage?.bonusAction).toBe(true);
 expect(tossed.alchemistPotions).toEqual([]);
});
it("shares the bonus action and gates specialty options",()=>{
 const c=hero(),d=deriveSheet(c,rules);
 expect(d.skills.deception.proficiency).toBeGreaterThan(0);
 expect(d.skills.persuasion.proficiency).toBeGreaterThan(0);
 expect(options(c).some(x=>x.id==="pheromone")).toBe(true);
 const shot=specialBonus(c,"bow");
 expect(shot.turnActionUsage?.bonusAction).toBe(true);
 expect(specialBonus(shot,"influence")).toBe(shot);
 expect(workshop(enhanceCharm(c,romance),0).stock).toBe(24);
 expect(enhanceCharm(c,[romance[0],romance[0]])).toBe(c);
 const early=hero(13);
 expect(enhanceCharm(early,romance)).toBe(early);
 const low=hero(3);
 expect(specialBonus(low,"influence")).toBe(low);
 expect(specialBonus(low,"bow")).toBe(low);
});
it("adds Intelligence to Charisma checks with a minimum bonus of one",()=>{
 for(const int of [8,16]){
  const c=hero(3);
  const d=deriveSheet({...c,abilities:{...c.abilities,int,cha:14}},rules);
  for(const key of ["persuasion","deception"]){
   const skill=d.skills[key];
   expect(skill.bonus).toBe(d.abilities.cha.modifier+skill.proficiency*d.proficiencyBonus+Math.max(1,d.abilities.int.modifier));
  }
 }
});
