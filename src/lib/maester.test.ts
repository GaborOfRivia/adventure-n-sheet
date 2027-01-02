import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {commission,craft,overnight,recipes,maester} from "./craftsman";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:maester.id},equipment:[]},[rules])!;
}
it("restores guild projects and shares time with mundane work",()=>{
 const c=craft(hero(3),"Kötél",10,"rope",false);
 const a=overnight(commission(c,recipes[0].names[0],"bag"));
 expect(a.projects?.[0].left).toBe(5000);
 const b=overnight(normalizeCharacter(a,[rules])!);
 expect(b.equipment?.find(x=>x.id==="guild-3-bag")?.magic).toBe(true);
});
it("checks guild, tier and queued plus finished items",()=>{
 const name=recipes[1].names[0],low=hero(5),other={...hero(10),subclasses:{}};
 expect(commission(low,name,"x")).toBe(low);
 expect(commission(other,name,"x")).toBe(other);
 let c=hero(10);
 for(let i=0;i<5;i++)c=commission(c,name,String(i));
 c=overnight(c);
 expect(c.projects).toHaveLength(4);
 expect(commission(c,name,"extra")).toBe(c);
});
