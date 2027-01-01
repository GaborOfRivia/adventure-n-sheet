import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,grantsEpicBoon,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {banners,remaining,recover,tactic,die,cohorts,loadCompanion} from "./captain";

function hero(level:number,banner="holy-icon"):Character{
 return normalizeCharacter({...defaultCharacter(),classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:level>=3?{captain:banner}:{}},[rules])!;
}
it("loads all seven banners and their unlocks",()=>{
 expect(rules.subclasses.filter(s=>s.classId==="captain")).toHaveLength(7);
 expect(grantsEpicBoon("captain",19)).toBe(true);
 for(const b of banners){
  expect([...new Set(b.features.map(f=>f.level))]).toEqual([3,6,10,14]);
  for(let n=1;n<=20;n++){
   const c=hero(n,b.id),d=deriveSheet(c,rules);
   expect(d.resources.find(r=>r.id==="captain.battle")?.max).toBe(n>=17?5:n>=13?4:n>=5?3:2);
   expect(d.otherProficiencies["Heavy armor"]).toBe(1);
   for(const f of b.features)expect(d.features.some(x=>x.ownerId===b.id&&x.feature.id===f.id)).toBe(n>=f.level);
  }
 }
});
it("spends one die per maneuver and respects action limits",()=>{
 const c=tactic(hero(1),"bolster",2)!.next;
 expect(tactic(c,"rally",2)).toBeUndefined();
 expect(remaining(c)).toBe(1);
 const empty=tactic(c,"morale",2)!.next;
 expect(tactic(empty,"leader",2)).toBeUndefined();
 expect(remaining(recover(empty,true))).toBe(2);
 expect(recover(empty)).toBe(empty);
 for(const kind of ["short","long"] as const)expect(remaining(applyRest(empty,deriveSheet(empty,rules),kind))).toBe(2);
});
it("rolls the correct rally dice and restores one on a qualifying hit",()=>{
 expect(die(8)).toBe(6);
 expect(tactic(hero(2),"rally",-1)?.formula).toBe("1d6-1");
 expect(tactic(hero(3),"rally",2)?.formula).toBe("2d6+2");
 expect(tactic(hero(9),"rally",2)?.formula).toBe("2d8+2");
 const a=tactic(hero(10),"rally",2)!;
 expect(a.formula).toBe("4d8+2");
 expect(remaining(a.next)).toBe(2);
 expect(remaining(recover(a.next))).toBe(3);
 expect(tactic(tactic(hero(10),"leader",2)!.next,"leader",2)).toBeUndefined();
});
it("validates all nine cohorts and retains their wounds",()=>{
 expect(cohorts).toHaveLength(9);
 expect(loadCompanion({kind:0,name:"",damage:0},1)).toBeUndefined();
 for(const [kind,row] of cohorts.entries()){
  const cohort={kind,name:"Teszt",damage:2};
  expect(normalizeCharacter({...hero(5),cohort},[rules])?.cohort).toEqual(cohort);
  expect(loadCompanion({...cohort,damage:999},5)?.damage).toBe(6*row[2]);
 }
});
