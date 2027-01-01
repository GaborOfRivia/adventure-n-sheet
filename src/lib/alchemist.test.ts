import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,grantsEpicBoon} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";

const classId="alchemist";
it("loads all eight Valda specialties at their correct class levels",()=>{
 const subs=rules.subclasses.filter(s=>s.classId===classId);
 expect(new Set(subs.map(s=>s.id)).size).toBe(8);
 expect(grantsEpicBoon(classId,19)).toBe(true);
 for(const sub of subs){
  expect([...new Set(sub.features.map(f=>f.level))]).toEqual([3,6,10,14]);
  for(let level=1;level<=20;level++){
   const hero=normalizeCharacter({...defaultCharacter(),classId,level,classLevels:[{classId,level}],subclasses:level>=3?{alchemist:sub.id}:{}},[rules])!;
   const sheet=deriveSheet(hero,rules);
   expect(sheet.resources.find(r=>r.id==="alchemist.reagents")?.max).toBe(level*2);
   for(const f of sub.features)expect(sheet.features.some(x=>x.ownerId===sub.id&&x.feature.id===f.id)).toBe(level>=f.level);
  }
 }
});
it("separates short rest recovery from synthesis and long rest recovery",()=>{
 const key="alchemist.reagents",synth="alchemist.synthesis";
 const hero={...defaultCharacter(),classId,level:5,classLevels:[{classId,level:5}],resources:{...defaultCharacter().resources,featureUses:{[key]:2,[synth]:0}}};
 const sheet=deriveSheet(hero,rules);
 expect(sheet.otherProficiencies["Light armor"]).toBe(1);
 expect(applyRest(hero,sheet,"short").resources?.featureUses).toMatchObject({[key]:3,[synth]:0});
 expect(applyRest(hero,sheet,"long").resources?.featureUses).toMatchObject({[key]:10,[synth]:1});
});

import {alchemistDamage,regenerateReagents,stoneAction,hasStone} from "./alchemistDefense";
import {capacity} from "./bombRolls";
import {discoveryLimit} from "./discoveries";
import {workshop} from "./brewing";

function master(stock:number,level=20){
 const c=defaultCharacter();
 return {...c,classId,level,classLevels:[{classId,level}],resources:{...c.resources,featureUses:{"alchemist.reagents":stock}}};
}
it("matches the Valda progression for all 20 levels",()=>{
 const levels=Array.from({length:20},(_,i)=>i+1);
 expect(levels.map(capacity)).toEqual([0,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,7,7,8,8]);
 expect(levels.map(discoveryLimit)).toEqual([0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4]);
});
it("distinguishes evasion from blast coating even while incapacitated",()=>{
 expect(alchemistDamage(6,13,"success",false)).toBe(13);
 expect(alchemistDamage(7,13,"success",false)).toBe(0);
 expect(alchemistDamage(7,13,"fail",false)).toBe(6);
 expect(alchemistDamage(7,13,"fail",true)).toBe(13);
 expect(alchemistDamage(10,13,"own",false)).toBe(13);
 expect(alchemistDamage(11,13,"own",true)).toBe(0);
});
it("restores to six only with the stone and never reduces stock",()=>{
 for(const n of [0,1,5,6,9,40])expect(workshop(regenerateReagents(master(n)),0).stock).toBe(Math.max(6,n));
 expect(workshop(regenerateReagents(master(3,19)),0).stock).toBe(3);
});
it("persists destruction across reload and long rest",()=>{
 const c=stoneAction(master(3),{type:"bomb"});
 expect(c.turnActionUsage?.action).toBe(true);
 const saved=normalizeCharacter(c,[rules])!;
 const next=applyRest(saved,deriveSheet(saved,rules),"long");
 expect(hasStone(next)).toBe(false);
 expect(regenerateReagents(c)).toBe(c);
 expect(stoneAction(next,{type:"bomb"})).toBe(next);
});
it("uses the action only when quick brewing succeeds",()=>{
 const order={type:"brew",id:"heal",int:3} as const;
 const empty=master(0);
 expect(stoneAction(empty,order)).toBe(empty);
 const c=stoneAction(master(5),order);
 expect(c.alchemistPotions).toContain("heal");
 expect(workshop(c,3).stock).toBe(4);
 expect(stoneAction(c,{type:"bomb"})).toBe(c);
});
