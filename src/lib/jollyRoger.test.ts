import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining,cohorts} from "./captain";

function hero(level:number,banner="jolly-roger"):Character{
 return normalizeCharacter({...defaultCharacter(),hp:{current:10,max:10,temp:0},classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:level>=3?{captain:banner}:{}},[rules])!;
}
import {order,pirateTurn,recordAttack,trick,hands} from "./jollyRoger";
import type {Attack} from "./character";
const dagger:Attack={id:"test",weaponId:"dagger",attackType:"melee",name:"Tőr",ability:"dex",bonus:0,proficient:true,damage:"1d4",damageType:"szúró"};
it("Portya elhibázott szúrás után is enged hajítást",()=>{
 const c=recordAttack(hero(3),dagger,false,1),a=order(c,"raid",2);
 expect(a.raidNext).toBe("ranged");
 expect(remaining(a)).toBe(remaining(c)-1);
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(recordAttack(a,dagger,false).raidNext).toBe("ranged");
 expect(recordAttack(a,dagger,true).raidNext).toBeUndefined();
 expect(order(a,"raid",2)).toBe(a);
});
it("hajított tőr után közelharc, puszta kézzel nincs Portya",()=>{
 const c=hero(6);
 expect(order(recordAttack(c,dagger,true),"raid",1).raidNext).toBe("melee");
 expect(recordAttack(c,{...dagger,weaponId:undefined},false)).toBe(c);
 expect(deriveSheet(c,rules).swimSpeed).toBe(deriveSheet(c,rules).speed);
});
it("lábmunka találatonként, trükk körönként",()=>{
 const c=recordAttack(hero(10),dagger,true,15);
 expect(trick(c,"foot","A",false)).toBe(c);
 expect(trick(c,"trip","A",false)).toBe(c);
 const a=trick(trick(c,"foot","A",true),"trip","A",true);
 expect(a.footUsed&&a.dirtyUsed).toBe(true);
 const b=recordAttack(a,dagger,false,14);
 expect(b.footUsed).toBe(false);
 expect(trick(b,"sand","B",true)).toBe(b);
});
it("megjelölt célpontok a következő kör végéig",()=>{
 for(const id of ["flank","sand"] as const){
  const c=trick(recordAttack(hero(10),dagger,false,16),id,"A",false);
  const key=id==="flank"?"pirateFlanks":"sandMarks";
  const a=normalizeCharacter({...c,...pirateTurn(c,false)},[rules])!;
  expect(a[key]?.[0].name).toBe("A");
  expect(pirateTurn({...a,...pirateTurn(a,true)},false)[key]).toEqual([]);
 }
});
it("fedélzeti parancs Karizma szerint, hosszú pihenővel",()=>{
 const c=hero(14);
 expect(order(c,"hands",0)).toBe(c);
 const cha=deriveSheet(c,rules).abilities.cha.modifier;
 const a=order(c,"hands",3);
 expect(hands(a,3)).toBe(2);
 expect(pirateTurn(a,true).deckActive).toBe(false);
 expect(hands(applyRest(a,deriveSheet(a,rules),"long"),cha)).toBe(Math.max(0,cha));
});
