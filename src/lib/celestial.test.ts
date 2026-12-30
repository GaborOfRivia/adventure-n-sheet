import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {finishRite} from "./warlock";
import {canRescue,lightPool,payLight,radiantSoul,resilience,skySpells} from "./celestial";
import {learnPrayer} from "./invocations";
const make=(level:number):Character=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{warlock:"celestial-patron"},conditions:[],hp:{current:8,max:8,temp:0}});
it("grants the patron spells and allows Sacred Flame as an invocation target",()=>{
 for(const [level,count] of [[2,0],[3,6],[5,8],[7,10],[9,12]]){
  const spells=skySpells(make(level));
  expect(spells).toHaveLength(count);
  for(const id of spells)expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
 }
 expect(learnPrayer(make(3),"agonizing:sacred-flame").prayers).toContain("agonizing:sacred-flame");
});
it("limits healing by level, charisma and bonus action",()=>{
 const c=make(3);
 expect(lightPool(c,-1)).toEqual({max:4,left:4,limit:1});
 expect(payLight(c,2,3)).toBe(c);
 const next=payLight(c,2,2);
 expect(payLight(next,2,1)).toBe(next);
 expect(normalizeCharacter(next)?.lightSpent).toBe(2);
});
it("grants resilience on either rest and magical cunning and resets resources only on long rest",()=>{
 const c={...make(11),lightSpent:4,searingSpent:true,resources:{spellSlots:{"pact-slot":0}}};
 const d=deriveSheet(c,[BUILTIN_CONTENT]);
 expect(d.damageResistances).toContain("radiant");
 expect(resilience(c,3)).toEqual({self:14,other:8});
 expect(finishRite(c,d.spellSlots.find(s=>s.id==="pact-slot")!,3).hp.temp).toBe(14);
 const short=applyRest(c,d,"short"),long=applyRest(c,d,"long");
 expect(short.hp.temp).toBe(11+d.abilities.cha.modifier);
 expect(short.lightSpent).toBe(4);
 expect(long.lightSpent).toBe(0);
 expect(long.hp.temp).toBe(short.hp.temp);
});
it("guards the turn bonus and death save trigger",()=>{
 expect(radiantSoul(make(6),"tűz")).toBe(true);
 expect(radiantSoul({...make(6),radiantUsed:true},"radiant")).toBe(false);
 expect(radiantSoul(make(6),"cold")).toBe(false);
 const c=make(14);
 expect(canRescue(c,true)).toBe(false);
 expect(canRescue(c,false)).toBe(true);
 expect(canRescue({...c,hp:{...c.hp,current:0}},true)).toBe(true);
 expect(canRescue({...c,searingSpent:true},false)).toBe(false);
});