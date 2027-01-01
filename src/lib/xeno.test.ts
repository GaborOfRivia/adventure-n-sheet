import {it,expect} from "vitest";
import {defaultCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {adjustHitPoints} from "./adjust-hit-points";
import {advanceXeno,build,charges,cleanGrafts,command,examine,golemHp,preventZero,restore,useXeno} from "./xeno";

function hero(level=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],subclasses:{alchemist:"xenoalchemist"},hp:{current:10,max:40,temp:0},conditions:[],equipment:[],abilities:{...c.abilities,int:16}};
}
const rest=(c:Character,r:"short"|"long")=>applyRest(c,deriveSheet(c,rules),r);
it("allows only two compatible grafts including paired replacements",()=>{
 expect(cleanGrafts(["bad","eyes","bite","climb","hide"])).toEqual(["eyes","climb"]);
 expect(cleanGrafts(["replaceKar","replaceKar"])).toHaveLength(2);
 const d=deriveSheet({...hero(),xeno:{grafts:["eyes","climb"]}},rules);
 expect(d.darkvisionFeet).toBeGreaterThanOrEqual(60);
 expect(d.climbSpeed).toBe(d.speed);
});
it("records attempts regardless of outcome and resets on rest",()=>{
 const c=examine(hero(),"  Troll ");
 expect(c.turnActionUsage?.bonusAction).toBe(true);
 const next={...c,turnActionUsage:undefined};
 expect(examine(next,"troll")).toBe(next);
 expect(rest(c,"short").xeno?.studied).toEqual([]);
});
it("restores both daily resources only after long rest",()=>{
 const c=useXeno(useXeno(hero(),"sleep",3),"organs");
 expect(charges(rest(c,"short"),"sleep",3)).toBe(2);
 expect(charges(rest(c,"short"),"organs")).toBe(0);
 expect(charges(rest(c,"long"),"organs")).toBe(1);
 expect(charges(rest(c,"long"),"sleep",3)).toBe(3);
});
it("prevents zero only for nonfatal damage",()=>{
 const c=hero(),hit=(n:number)=>preventZero(c,adjustHitPoints(c,40,"damage",n),40);
 expect(hit(10).hp.current).toBe(28);
 expect(charges(hit(10),"organs")).toBe(0);
 expect(hit(50).hp.current).toBe(0);
});
it("commands, expires and revives the golem with one reagent",()=>{
 expect(build(hero(13)).xeno?.golem).toBeUndefined();
 const c=build(hero());
 expect(c.xeno?.golem?.hp).toBe(75);
 expect(command(c).turnActionUsage?.bonusAction).toBe(true);
 expect(advanceXeno(command(c))?.golem?.command).toBe(false);
 const dead=golemHp(c,0);
 expect(advanceXeno(dead)?.golem?.deadSeconds).toBe(3594);
 expect(restore(dead,7).resources?.featureUses?.["alchemist.reagents"]).toBe(27);
 expect(restore(rest(dead,"short"),7).xeno?.golem?.hp).toBe(0);
});
