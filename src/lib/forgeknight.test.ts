import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Attack} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {flare,blastFormula,useHeat} from "./forgeknight";
const sword:Attack={id:"one",name:"Kard",weaponId:"longsword",attackType:"melee",masterwork:true,explosive:true,ability:"str",proficient:true,bonus:0,damage:"1d8",damageType:"vágó"};
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"forgeknight"},hp:{current:10,max:10,temp:0},attacks:[sword],equipment:[{id:"mail",name:"Vért",slot:"armor",masterwork:true,armorClass:16,armorType:"heavy",weight:1,quantity:1,equipped:true}]},[rules])!;
}
it("grants fire resistance and both cantrips only with a working forge",()=>{
 const c=hero(3),sheet=deriveSheet(c,rules);
 expect(sheet.damageResistances).toContain("fire");
 expect(sheet.spells.map(x=>x.id)).toEqual(expect.arrayContaining(["mending","produce-flame"]));
 const lost={...c,furnace:"broken" as const,repairForge:true};
 expect(deriveSheet(lost,rules).damageResistances).not.toContain("fire");
 expect(applyRest(lost,sheet,"short").furnace).toBe("broken");
 expect(applyRest(lost,sheet,"long").furnace).toBe("carried");
});
it("chains maximum dice within the intelligence limit",async()=>{
 const r={label:"Tűz",formula:"1d6",kind:"damage" as const,dice:[{qty:1,sides:6,values:[6]}],modifier:0,total:6,mode:"normal" as const,critical:false,time:1};
 expect((await flare(r,2,async n=>n)).total).toBe(18);
 expect((await flare(r,-1,async n=>n)).total).toBe(12);
 expect((await flare(r,5,async()=>2)).total).toBe(8);
});
it("excludes positive attack modifiers, limits blast and checks armor",()=>{
 const c=hero(6);
 expect(blastFormula(c,sword,4)).toBe("1d8+2");
 expect(blastFormula(c,sword,-1)).toBe("1d8+1");
 const a=useHeat(c,"blast","one");
 expect(a.exploded).toBe(true);
 expect(useHeat(a,"blast","one")).toBe(a);
 expect(useHeat(c,"scorch")).toBe(c);
 const b=hero(10);
 expect(useHeat(b,"scorch").turnActionUsage?.reaction).toBe(true);
 const unarmored={...b,equipment:[]};
 expect(useHeat(unarmored,"scorch")).toBe(unarmored);
});
it("requires a held forge for burst and restores one use on a short rest",()=>{
 const c=hero(14);
 expect(useHeat(c,"burst")).toBe(c);
 const a=useHeat({...c,furnace:"held",burstSpent:2},"burst");
 expect(a.burstSpent).toBe(3);
 expect(a.turnActionUsage?.action).toBe(true);
 const sheet=deriveSheet(a,rules);
 expect(applyRest(a,sheet,"short").burstSpent).toBe(2);
 expect(applyRest(a,sheet,"long").burstSpent).toBe(0);
});
