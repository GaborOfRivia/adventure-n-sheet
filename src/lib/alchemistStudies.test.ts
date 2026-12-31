import {expect,it} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {workshop} from "./brewing";
import {studyOptions,learnStudy,useStudy,canStudyCast,rechargeStudy,createPet,commandPet,infusePet,tickPet} from "./alchemistStudies";

function hero():Character{
 return {...defaultCharacter(),classId:"alchemist",level:9,classLevels:[{classId:"alchemist",level:9}],
 subclasses:{alchemist:"apothecary"},discoveries:["arcane","homunculus"],hp:{current:25,max:25,temp:0}};
}
const byLevel=(n:number)=>studyOptions(rules.spells).filter(s=>s.level===n);
it("limits study selection and preserves spent uses across same-level swaps",()=>{
 const [a,b,x]=byLevel(0),[s,t]=byLevel(1),[u]=byLevel(2);
 const c=[a,b,x,s,t,u].reduce((prev,row)=>learnStudy(prev,rules.spells,row.id),hero());
 expect(c.studyIds).toEqual([a.id,b.id,s.id,u.id]);
 expect(useStudy(c,a)).toBe(c);
 const used=useStudy(c,s);
 expect(canStudyCast(used,s)).toBe(false);
 expect(canStudyCast(used,s,true)).toBe(true);
 expect(canStudyCast(used,u)).toBe(true);
 expect(learnStudy(used,rules.spells,t.id,s.id)).toBe(used);
 const ready={...used,studySwap:true};
 expect(learnStudy(ready,rules.spells,x.id,s.id)).toBe(ready);
 const saved=normalizeCharacter(learnStudy(ready,rules.spells,t.id,s.id),[rules])!;
 expect(saved.studySwap).toBe(false);
 expect(saved.studyIds).toContain(t.id);
 expect(canStudyCast(saved,t)).toBe(false);
 expect(canStudyCast(saved,s,true)).toBe(false);
});
it("recharges each study independently by action or long rest",()=>{
 const [s]=byLevel(1),[t]=byLevel(2);
 const c=useStudy(useStudy({...hero(),studyIds:[s.id,t.id]},s),t);
 const next=rechargeStudy(c,2);
 expect(workshop(next,0).stock).toBe(16);
 expect(next.studySpent).toEqual([1]);
 expect(rechargeStudy(next,1)).toBe(next);
 const sheet=deriveSheet(c,rules);
 expect(applyRest(c,sheet,"short").studySpent).toEqual([1,2]);
 expect(applyRest(c,sheet,"long").studySpent).toEqual([]);
});
it("tracks the companion, command economy, infusion and expiry",()=>{
 const pet=createPet(hero());
 expect(pet.homunculus?.hp).toBe(45);
 expect(workshop(pet,0).stock).toBe(15);
 const infused=infusePet(pet,"hideg");
 expect(workshop(infused,0).stock).toBe(13);
 expect(infusePet(infused,"sav")).toBe(infused);
 const c=normalizeCharacter(commandPet(infused),[rules])!;
 expect(c.turnActionUsage?.bonusAction).toBe(true);
 expect(c.homunculus?.reaction).toBe(true);
 expect(commandPet(c)).toBe(c);
 expect(tickPet(c,6,true)).toMatchObject({seconds:3594,energy:"hideg",reaction:false});
 expect(tickPet(c,3600)?.energy).toBeUndefined();
 expect(applyRest(c,deriveSheet(c,rules),"short").homunculus).toMatchObject({hp:45,seconds:0,reaction:false});
});
it("rejects unavailable options and insufficient resources",()=>{
 const low={...hero(),resources:{featureUses:{"alchemist.reagents":1}},studySpent:[2]};
 expect(createPet(low)).toBe(low);
 expect(rechargeStudy(low,2)).toBe(low);
 const none={...hero(),discoveries:[]};
 expect(learnStudy(none,rules.spells,byLevel(0)[0].id)).toBe(none);
 expect(createPet(none)).toBe(none);
});
