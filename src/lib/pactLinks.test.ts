import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {editPage,gaze,endGazeTurn,pactRange} from "./pactLinks";
const make=():Character=>({...defaultCharacter(),classId:"warlock",level:9,classLevels:[{classId:"warlock",level:9}],prayers:["tome","guard","gaze"]});

it("expires shared senses at the end of the next turn unless maintained",()=>{
 const c=gaze(make(),"A");
 expect(gaze(c,"B")).toBe(c);
 const next={...c,...endGazeTurn(c),turnActionUsage:undefined};
 expect(normalizeCharacter(next)?.gazeTarget).toBe("A");
 expect(endGazeTurn(next).gazeTurns).toBe(0);
 expect(gaze(next,"A").gazeTurns).toBe(2);
 expect(applyRest(c,deriveSheet(c,[BUILTIN_CONTENT]),"short").gazeTurns).toBe(0);
});
it("shares protection across names and restores it only on a long rest",()=>{
 const a=editPage(make()," A ",0,"add");
 expect(editPage(a,"B",0,"add")).toBe(a);
 expect(editPage(a,"a",2,"add")).toBe(a);
 const b=editPage(a,"B",2,"add");
 const used=editPage(b,"A",2,"protect");
 expect(editPage(used,"B",2,"protect")).toBe(used);
 expect(normalizeCharacter(used)?.pageNames).toEqual(["A","B"]);
 const d=deriveSheet(used,[BUILTIN_CONTENT]);
 expect(applyRest(used,d,"short").pageSpent).toBe(true);
 expect(applyRest(used,d,"long").pageSpent).toBe(false);
 const erased=editPage(used,"B",2,"erase");
 expect(erased.pageNames).toEqual(["A"]);
 expect(editPage(erased,"A",2,"erase")).toBe(erased);
});

it("extends only the selected cantrip by 30 feet per warlock level",()=>{
 const c={...make(),prayers:["spear:fire-bolt"]};
 expect(pactRange(c,{id:"fire-bolt",range:"120 láb"})).toBe("390 láb");
 expect(pactRange(c,{id:"eldritch-blast",range:"120 láb"})).toBe("120 láb");
});
