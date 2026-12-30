import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {learnPrayer,prayers,reconcilePrayers} from "./invocations";
const make=(level:number)=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],pactTricks:["eldritch-blast","chill-touch"]});
it("checks level, capacity and prerequisite chains",()=>{
 expect(new Set(prayers.map(p=>p.id)).size).toBe(28);
 const one=learnPrayer(make(1),"blade");
 expect(learnPrayer(one,"chain")).toBe(one);
 expect(learnPrayer(make(5),"thirst").prayers??[]).toEqual([]);
 const high=learnPrayer(learnPrayer(learnPrayer(make(12),"blade"),"thirst"),"devour");
 expect(normalizeCharacter(high)?.prayers).toEqual(["blade","thirst","devour"]);
 expect(learnPrayer(high,"mind","blade")).toBe(high);
 expect(reconcilePrayers({...make(5),prayers:high.prayers}).prayers).toEqual(["blade","thirst"]);
});
it("requires distinct targets and limits exchanges",()=>{
 const a=learnPrayer(make(2),"agonizing:eldritch-blast");
 expect(learnPrayer(a,"agonizing:eldritch-blast")).toBe(a);
 const b=learnPrayer(a,"agonizing:chill-touch");
 expect(b.prayers).toHaveLength(2);
 const d=learnPrayer(b,"chain","agonizing:chill-touch");
 expect(d.prayers).toContain("chain");
 expect(learnPrayer(d,"mind","chain")).toBe(d);
});