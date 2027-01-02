import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Attack} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {supply,fire,fit,capacity,stopping,canFit} from "./calibaron";
const bow:Attack={id:"cross",name:"Nehéz számszeríj",weaponId:"heavy-crossbow",attackType:"ranged",weaponProperties:["ammunition","loading"],masterwork:true,ability:"dex",proficient:true,bonus:0,damage:"1d10",damageType:"szúró",ammunitionType:"számszeríjvessző"};
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"calibaron"},hp:{current:10,max:10,temp:0},attacks:[bow]},[rules])!;
}
it("caps mixed batches, spends compatible shots and discards leftovers only on long rest",()=>{
 const a=normalizeCharacter(supply(hero(3),[{type:"nyílvessző",effect:"dart",count:2},{type:"számszeríjvessző",effect:"flame",count:6}]),[rules])!;
 expect(a.stock?.map(x=>x.count)).toEqual([2,4]);
 expect(fire(a,bow,"dart")).toBe(a);
 const b=fire(a,bow,"flame");
 expect(b.stock?.[1].count).toBe(3);
 expect(supply(b,a.stock!)).toBe(b);
 const sheet=deriveSheet(b,rules);
 expect(applyRest(b,sheet,"short").stock).toEqual(b.stock);
 expect(applyRest(b,sheet,"long").stock).toEqual([]);
});
it("fits a magazine once and keeps the conversion across rests",()=>{
 expect(canFit(hero(5),bow)).toBeFalsy();
 const c=fit(hero(6),bow.id);
 expect(c.attacks[0].weaponProperties).not.toContain("loading");
 expect(normalizeCharacter(c,[rules])!.attacks[0].weaponProperties).toContain("reload");
 expect(capacity(bow)).toBe(2);
 expect(canFit(c,bow)).toBeFalsy();
 const a=applyRest(c,deriveSheet(c,rules),"long");
 expect(a.attacks[0].magazine).toBe(true);
 expect(canFit(a,bow)).toBeTruthy();
});
it("raises each low damage die independently without changing the modifier",()=>{
 const r=stopping({label:"Próba",formula:"2d10+1d6+3",kind:"damage",dice:[{qty:2,sides:10,values:[1,9]},{qty:1,sides:6,values:[2]}],modifier:3,total:15,mode:"normal",critical:false,time:1});
 expect(r.total).toBe(20);
 expect(r.dice[0].values).toEqual([5,9]);
 expect(r.dice[1].values).toEqual([3]);
});
