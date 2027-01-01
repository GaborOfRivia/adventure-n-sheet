import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {cohortMoves,cohortStats,cohorts,adjustCohort,useMove} from "./cohort";

function hero(kind:number,level=17):Character{
 return {...defaultCharacter(),classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:{captain:"lion-banner"},cohort:{kind,name:"Teszt",damage:30}};
}
it("unlocks each cohort's actions at its captain level",()=>{
 for(const [kind] of cohorts.entries()){
  const full=cohortMoves(20,kind,3,6);
  expect(new Set(full.map(m=>m.name)).size).toBe(full.length);
  for(let n=1;n<=20;n++){
   const rows=cohortMoves(n,kind,3,6);
   expect(rows.map(m=>m.name)).toEqual(full.filter(m=>m.level<=n).map(m=>m.name));
  }
 }
});
it("separates martial bonuses from spell attacks and saves",()=>{
 for(const [n,b] of [[4,0],[5,1],[9,2],[13,3],[20,3]]){
  expect(cohortStats(n,0,3,4)).toMatchObject({weapon:7+b,damage:3+b,dc:15});
  expect(cohortStats(n,6,3,4)).toMatchObject({weapon:7,damage:3,spell:7+b,dc:15+b});
 }
 expect(cohortMoves(13,4,3,5)[0]).toMatchObject({attack:"1d20+11",dice:"1d10+3"});
 expect(cohortMoves(2,1,-1,2)[0].dice).toBe("1d8-1");
});
it("restores daily uses after a long rest only and preserves injuries",()=>{
 const a=useMove(hero(1),1,"Új lendület");
 expect(a.cohort?.damage).toBe(13);
 const saved=normalizeCharacter(a,[rules])!;
 const short=applyRest(saved,deriveSheet(saved,rules),"short");
 expect(short.cohort?.used?.["Új lendület"]).toBe(1);
 const long=applyRest(short,deriveSheet(short,rules),"long");
 expect(long.cohort?.used).toBeUndefined();
 expect(long.cohort?.damage).toBe(13);
});
it("keeps daily limits independent and rejects unavailable actions",()=>{
 const c=hero(4);
 const used=useMove(c,4,"Erőfal");
 expect(useMove(used,4,"Erőfal")).toBe(used);
 expect(useMove(used,4,"Fagykúp")).not.toBe(used);
 expect(useMove(c,1,"Új lendület")).toBe(c);
 const young=hero(4,13);
 expect(useMove(young,4,"Erőfal")).toBe(young);
 expect(cohortMoves(17,6,3,6).find(x=>x.name==="Gyógyító kezek")?.limit).toBe(6);
});
it("absorbs hits with temporary hp before wounds and clamps healing",()=>{
 const a=useMove(hero(0,9),0,"Adrenalinlöket").cohort!;
 expect(a.temp).toBe(4);
 expect(adjustCohort(a,9,7)).toMatchObject({temp:0,damage:33});
 expect(adjustCohort(a,9,-40)).toMatchObject({temp:4,damage:0});
 expect(adjustCohort(a,9,200).damage).toBe(70);
});
it("uses the Valda 1.3 Templar block independently of the Scoundrel",()=>{
 for(const [n,limit,dice] of [[2,2,"2d8"],[5,3,"2d8"],[9,4,"3d8"],[13,5,"3d8"],[17,6,"4d8"]] as const){
  const list=cohortMoves(n,8,3,4);
  expect(list.find(m=>m.name==="Sújtás")).toMatchObject({limit,dice,crit:true});
  expect(list.some(m=>m.name==="Hárítás")).toBe(n>=5);
  expect(list.some(m=>m.name==="Mérgezett csapás")).toBe(false);
 }
 expect(cohortMoves(13,8,3,5).slice(0,2).map(m=>m.dice)).toEqual(["2d6+6","1d6+6"]);
 expect(cohortMoves(13,7,3,5).some(m=>m.name==="Mérgezett csapás")).toBe(true);
 const c=hero(8,5);
 expect(useMove(c,8,"Sújtás").cohort?.used?.["Sújtás"]).toBe(1);
});
