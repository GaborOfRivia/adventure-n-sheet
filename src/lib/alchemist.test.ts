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
