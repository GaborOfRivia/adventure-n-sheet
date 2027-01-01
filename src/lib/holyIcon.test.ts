import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining,cohorts} from "./captain";

function hero(level:number,banner="holy-icon"):Character{
 return normalizeCharacter({...defaultCharacter(),hp:{current:10,max:10,temp:0},classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:level>=3?{captain:banner}:{}},[rules])!;
}
import {holyStart,holyMove,ready,benefit} from "./holyIcon";
const start=(c:Character)=>({...c,...holyStart(c)});
it("aura akció, újratöltés két kockáért akció nélkül",()=>{
 const a=holyMove(hero(10),"activate");
 expect(a.turnActionUsage?.action).toBe(true);
 expect(a.auraChoice).toBe(false);
 const b=holyMove(a,"restore");
 expect(remaining(b)).toBe(remaining(a)-2);
 expect(holyMove(b,"restore")).toBe(b);
 expect(ready(applyRest(a,deriveSheet(a,rules),"short"),"aura")).toBe(true);
});
it("egyszeri választás és ellenállás",()=>{
 const a=start(holyMove(hero(10),"activate"));
 expect(benefit(a,"piercing")).toBe(a);
 const b=benefit(a,"fire");
 expect(deriveSheet(b,rules).damageResistances).toContain("fire");
 expect(benefit(b,12)).toBe(b);
 expect(start(b).holyWard).toBeUndefined();
 expect(start({...a,conditions:["paralyzed"]}).auraRounds).toBe(0);
 expect(start({...a,auraRounds:1}).auraChoice).toBe(false);
});
it("állapot megszüntetése és nagyobb ideiglenes ÉP megtartása",()=>{
 const a=start(holyMove(hero(10),"activate"));
 expect(benefit({...a,conditions:["poisoned","prone"]},"poisoned").conditions).toEqual(["prone"]);
 expect(benefit({...a,hp:{...a.hp,temp:14}},9).hp.temp).toBe(14);
});
it("hadsegéd 1 ÉP-vel tér vissza, napi közös keret",()=>{
 const max=cohorts[0][2]*15;
 const a=holyMove({...hero(14),cohort:{kind:0,name:"A",damage:max}},"cohort");
 expect(a.cohort?.damage).toBe(max-1);
 expect(holyMove(a,"raise")).toBe(a);
 expect(ready(applyRest(a,deriveSheet(a,rules),"short"),"raise")).toBe(false);
 expect(ready(applyRest(a,deriveSheet(a,rules),"long"),"raise")).toBe(true);
});
it("Vallási hév csak parancs után egyszer",()=>{
 const c=hero(6);
 expect(holyMove(c,"radiant")).toBe(c);
 const a=holyMove({...c,captainBlitz:true},"radiant");
 expect(a.radiantUsed).toBe(true);
 expect(holyMove(a,"radiant")).toBe(a);
});
it("két különböző varázstrükk mentése",()=>{
 const c={...hero(3),holyCantrips:["light","light","guidance","mending"]};
 expect(normalizeCharacter(c,[rules])?.holyCantrips).toEqual(["light","guidance"]);
});
