import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {machine,update,impact,harm,install,operate} from "./mech";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"mechanaut"},hp:{current:10,max:10,temp:0}},[rules])!;
}
it("splits resisted damage, ejects and permits only temporary movement at zero",()=>{
 const c=update(hero(3),{mode:"pilot",hp:5});
 expect(impact(machine(c),11,"poison")).toBe(0);
 const b=harm(c,11,"normal",(p,v)=>{expect(v).toBe(5);return p});
 expect(b.conditions).toContain("prone");
 expect(machine(b)).toMatchObject({hp:0,mode:"wait"});
 const d=update(operate(b,"repair"),{mode:"pilot"});
 expect(machine(d).patched).toBe(true);
 expect(operate(d,"attack")).toBe(d);
});
it("persists one ranged arm and respects upgrade levels",()=>{
 const a=install(hero(6),"left","longbow");
 expect(install(a,"right","shortbow")).toBe(a);
 const b=normalizeCharacter(update(a,{tech:"Balliszta",frame:"Póklábak"}),[rules])!;
 expect(machine(b)).toMatchObject({left:"longbow",tech:"",frame:"Póklábak"});
});
it("allows three attacks with rockets and restores charges on rests",()=>{
 const c=update(hero(14),{mode:"pilot",tech:"Rakétahajtómű",spent:1,hp:3});
 let b=operate(c,"tech");
 for(let i=0;i<3;i++)b=operate(b,"attack");
 expect(machine(b)).toMatchObject({hits:3,spent:2});
 expect(operate(b,"attack")).toBe(b);
 const sheet=deriveSheet(b,rules);
 expect(machine(applyRest(b,sheet,"short"))).toMatchObject({spent:1,hp:3,rocket:false});
 expect(machine(applyRest(b,sheet,"long"))).toMatchObject({spent:0,hp:70});
});
