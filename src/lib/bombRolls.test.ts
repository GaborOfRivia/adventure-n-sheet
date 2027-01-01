import {expect,it} from "vitest";
import {bombTurn,primeLimit,capacity,choose,formulas,known,options,plan,prism,spend} from "./bombRolls";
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
  expect(plan(hero(level),"base",3,2,2,false,0)?.damage).toBe(dice+"d10+2");
 }
 const c=choose(hero(14,"mad-bomber"),"holy");
 expect(plan(c,"holy",4,-1,5,true,4,true)).toMatchObject({damage:"3d12+6d10+3",radius:35,dc:17});
 expect(plan(c,"holy",4,2,5,true,5)).toBeNull();
 expect(spend(c,4).resources?.featureUses?.["alchemist.reagents"]).toBe(24);
 const empty=spend(hero(1),2);
 expect(spend(empty,1)).toBe(empty);
 expect(plan(empty,"base",2,3,2,false,1)).toBeNull();
});
it("uses the 1.3 prime column even for multiclass characters",()=>{
 expect(Array.from({length:20},(_,i)=>primeLimit(i+1))).toEqual([0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5]);
 const c={...hero(3),level:20,classLevels:[{classId:"alchemist",level:3},{classId:"fighter",level:17}]};
 expect(spend(c,2)).toBe(c);
 expect(plan(c,"base",-1,3,6,true,1)?.damage).toBe("2d10+1");
 expect(plan(c,"base",4,3,6,false,1)?.damage).toBe("2d10+3");
});
it("separates formula dice, extra d10s and once-per-turn benefits",()=>{
 const c=choose(hero(5),"acid");
 expect(plan(c,"acid",3,2,3,true,2)?.damage).toBe("2d8+2d10+3");
 const hit=bombTurn(c,"acid",true);
 expect(hit.bombTurn?.pending).toBe("acid");
 const done=bombTurn(spend(hit,2),"acid",false,false,2,true);
 expect(done.bombTurn?.pending).toBeUndefined();
 expect(spend(done,1)).toBe(done);
 expect(plan(done,"base",3,2,3,false,0)?.damage).toBe("1d10+2");
 const saved=normalizeCharacter(done,[rules])!;
 expect(saved.bombTurn?.improved).toBe(true);
 expect(applyRest(saved,deriveSheet(saved,rules),"short").bombTurn).toBeUndefined();
});
