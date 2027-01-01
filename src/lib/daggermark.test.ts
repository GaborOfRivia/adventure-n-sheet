import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest,resolveRollMode} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {daggerAction,endDagger,startDagger,flank,ready,evade} from "./daggermark";
import {remaining} from "./captain";
import {adjustCohort} from "./cohort";

function hero(level=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:{captain:"daggermark"},hp:{current:20,max:20,temp:0},conditions:[],equipment:[],wearingHeavyArmor:false};
}
it("grants both skills and adds at least one to initiative",()=>{
 const c=hero(3);
 for(const cha of [6,18]){
  const h={...c,abilities:{...c.abilities,cha}};
  const d=deriveSheet(h,rules);
  expect(d.skills.stealth.proficiency).toBeGreaterThan(0);
  expect(d.skills["sleight-of-hand"].proficiency).toBeGreaterThan(0);
  expect(d.initiative-deriveSheet({...h,subclasses:{}},rules).initiative).toBe(Math.max(1,d.abilities.cha.modifier));
 }
});
it("restricts bonus maneuvers by armor, available dice and actions",()=>{
 for(const armorType of ["medium","heavy"] as const){
  const c:Character={...hero(3),equipment:[{id:"mail",name:"Mail",equipped:true,quantity:1,weight:1,slot:"armor",armorType}]};
  expect(daggerAction(c,"dodge")).toBe(c);
  expect(daggerAction(c,"leave")).toBe(c);
  const hidden=daggerAction(c,"hide");
  expect(hidden.turnActionUsage?.bonusAction).toBe(true);
  expect(remaining(hidden)).toBe(2);
 }
 const c=daggerAction(hero(3),"leave");
 expect(remaining(c)).toBe(1);
 expect(daggerAction(c,"hide")).toBe(c);
 expect(endDagger(c).daggerDisengage).toBe(false);
 const empty=daggerAction({...c,turnActionUsage:undefined},"leave");
 const next={...empty,turnActionUsage:undefined};
 expect(daggerAction(next,"dodge")).toBe(next);
});
it("grants dexterity save advantage until the next turn",()=>{
 const c=daggerAction(hero(),"dodge");
 const mode=(x:Character)=>resolveRollMode(deriveSheet(x,rules).rollAdjustments,"save.dex","normal");
 expect(mode(c)).toBe("advantage");
 expect(mode({...c,...startDagger(c)})).toBe("normal");
 expect(mode({...c,conditions:["grappled"]})).not.toBe("advantage");
});
it("tracks separate targets through the end of the next turn and consumes only one",()=>{
 const low=hero(5);
 expect(flank(low,"A")).toBe(low);
 const c=normalizeCharacter(flank(flank(hero(6),"A"),"B"),[rules])!;
 const next={...c,...endDagger(c)};
 const started={...next,...startDagger(next)};
 expect(flank(started,"A",true).flanking?.map(x=>x.name)).toEqual(["B"]);
 expect(endDagger(flank(started,"B")).flanking).toEqual([{name:"B",expires:false}]);
});
it("applies evasion before temporary cohort HP",()=>{
 expect(evade(13,"success",false)).toBe(0);
 expect(evade(13,"fail",true)).toBe(13);
 expect(adjustCohort({kind:1,name:"B",damage:0,temp:2},10,evade(13,"fail",false)).damage).toBe(4);
});
it("recharges without restoring the reaction and respects rests",()=>{
 const low=hero(13);
 expect(daggerAction(low,"preempt")).toBe(low);
 const c=daggerAction(hero(),"preempt");
 expect(ready(c)).toBe(false);
 expect(deriveSheet(c,rules).resources.find(r=>r.id==="daggermark.preempt")?.current).toBe(0);
 const restored=daggerAction(c,"restore");
 expect(ready(restored)).toBe(true);
 expect(remaining(restored)).toBe(remaining(c)-1);
 expect(daggerAction(restored,"preempt")).toBe(restored);
 for(const rest of ["short","long"] as const)expect(ready(applyRest(c,deriveSheet(c,rules),rest))).toBe(true);
});
