import {expect,it} from "vitest";
import {capacity,choose,formulas,known,options,plan,prism,spend} from "./bombRolls";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
function hero(level=3,sub="apothecary"):Character{
 return {...defaultCharacter(),classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],subclasses:{alchemist:sub}};
}
it("limits, persists and swaps known formulae after rest",()=>{
 expect([1,2,4,8,12,16,19].map(capacity)).toEqual([0,3,4,5,6,7,8]);
 const c=normalizeCharacter({...hero(),bombFormulas:["acid","acid","bad","impact","quiet","holy"]},[rules])!;
 expect(c.bombFormulas).toEqual(["acid","impact","quiet"]);
 expect(choose(c,"holy","acid")).toBe(c);
 const d=deriveSheet(c,rules);
 const updated=choose(applyRest(c,d,"long"),"holy","acid");
 expect(updated.bombFormulas).toEqual(["impact","quiet","holy"]);
 expect(choose(updated,"seek","holy")).toBe(updated);
 expect(known(["laugh"],3,"venomsmith")).toEqual([]);
 expect(options(hero(3,"venomsmith")).find(x=>x.id==="laugh")?.die).toBe(10);
});
it("supports all 18 formulae without inventing damage for utility effects",()=>{
 expect(new Set(formulas.map(f=>f.id)).size).toBe(18);
 for(const f of formulas){
  const c=choose(hero(),f.id);
  const p=plan(c,f.id,3,2,2,true,0)!;
  expect(p.damage).toBe(f.die?"1d"+f.die+"+3":"");
  if(!f.die)expect(plan(c,f.id,3,2,2,true,1)).toBeNull();
 }
 expect(prism(()=>0)).toMatchObject({type:"sav",save:"Ügyesség"});
 expect(prism(()=>0.999)).toMatchObject({type:"sugárzó",save:"Bölcsesség"});
});
it("uses class scaling, ability modifiers, reagent limits and overload",()=>{
 for(const [level,dice] of [[1,1],[5,2],[11,3],[17,4]]){
  expect(plan(hero(level),"base",3,2,2,false,0)?.damage).toBe(dice+"d10+5");
 }
 const c=choose(hero(14,"mad-bomber"),"holy");
 expect(plan(c,"holy",4,-1,5,true,5,true)).toMatchObject({damage:"10d12+3",radius:40,dc:17});
 expect(plan(c,"holy",4,2,5,true,6)).toBeNull();
 expect(spend(c,5).resources?.featureUses?.["alchemist.reagents"]).toBe(23);
 const empty=spend(hero(1),2);
 expect(spend(empty,1)).toBe(empty);
 expect(plan(empty,"base",2,3,2,false,1)).toBeNull();
});
