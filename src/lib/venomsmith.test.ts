import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {incoming} from "./madBomber";
import {activeDiscoveries} from "./discoveries";
import {options,known,plan} from "./bombRolls";
import {advanceReprisal,retaliate,coatRing,ringStrike,purgePoison} from "./venomsmith";
function hero(n=14):Character{
 return {...defaultCharacter(),classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],
  subclasses:{alchemist:"venomsmith"},hp:{current:30,max:30,temp:0},conditions:[],alchemistPotions:["snake","heal","crawler"]};
}
it("keeps the fixed discovery and improved formula outside both quotas",()=>{
 const c=hero(3);
 expect(activeDiscoveries(c)).toEqual(["poison"]);
 expect(known(["laugh","acid","holy","seek"],3,"venomsmith")).toEqual(["acid","holy","seek"]);
 expect(options(c).filter(x=>x.id==="laugh")).toHaveLength(1);
 expect(plan(c,"laugh",3,2,2,true,1)?.damage).toBe("2d10+3");
});
it("loads one eligible dose and requires another turn before striking",()=>{
 const low=hero(5),c=hero(6);
 expect(coatRing(low,0,"snake")).toBe(low);
 expect(coatRing(c,1,"heal")).toBe(c);
 expect(coatRing(c,2,"snake")).toBe(c);
 expect(ringStrike(c)).toBe(c);
 const coated=coatRing(c,0,"snake");
 expect(coated.alchemistPotions).toEqual(["heal","crawler"]);
 expect(coated.turnActionUsage?.bonusAction).toBe(true);
 expect(ringStrike(coated)).toBe(coated);
 const next=normalizeCharacter({...coated,turnActionUsage:undefined},[rules])!;
 expect(next.ringPoison).toBe("snake");
 expect(coatRing(next,1,"crawler")).toBe(next);
 const hit=ringStrike(next);
 expect(hit.ringPoison).toBeUndefined();
 expect(hit.turnActionUsage?.bonusAction).toBe(true);
 expect(hit.alchemistPotions).toEqual(next.alchemistPotions);
});
it("expires brewed ring poison at long rest and rejects invalid saves",()=>{
 const c=coatRing(hero(6),2,"crawler"),d=deriveSheet(c,rules);
 expect(applyRest(c,d,"short").ringPoison).toBe("crawler");
 expect(applyRest(c,d,"long").ringPoison).toBeUndefined();
 expect(normalizeCharacter({...c,ringPoison:"heal"},[rules])?.ringPoison).toBeUndefined();
});
it("blocks poison damage and removes only poisoned from level ten",()=>{
 const c:Character={...hero(10),conditions:["poisoned","prone"]};
 expect(incoming(hero(9),"poison",13)).toBe(13);
 expect(incoming(c,"poison",13)).toBe(0);
 expect(incoming(c,"acid",13)).toBe(13);
 expect(purgePoison(c).conditions).toEqual(["prone"]);
 expect(normalizeCharacter(c,[rules])?.conditions).toEqual(["prone"]);
 expect(deriveSheet(c,rules).rollAdjustments.some(x=>x.source==="poisoned")).toBe(false);
});
it("separates enemy turns, requires the initial save and prevents duplicate damage",()=>{
 const low=hero(13);
 expect(retaliate(low,"A")).toBe(low);
 const a=retaliate(hero(),"A");
 expect(retaliate(a,"B")).toBe(a);
 expect(advanceReprisal(a,"A","rolled")).toBe(a);
 const b=retaliate({...a,turnActionUsage:undefined},"B");
 const active=normalizeCharacter(advanceReprisal(b,"A","fail"),[rules])!;
 const tick=advanceReprisal(active,"A","rolled");
 expect(advanceReprisal(tick,"A","rolled")).toBe(tick);
 expect(advanceReprisal(tick,"B","success").reprisals).toEqual([{name:"A",phase:"end",rounds:10}]);
 expect(applyRest(tick,deriveSheet(tick,rules),"short").reprisals).toEqual([]);
});
it("expires after exactly ten target turns",()=>{
 let c=advanceReprisal(retaliate(hero(),"A"),"A","fail");
 for(let i=10;i>0;i--){
  expect(c.reprisals?.[0].rounds).toBe(i);
  c=advanceReprisal(advanceReprisal(c,"A","rolled"),"A","fail");
 }
 expect(c.reprisals).toEqual([]);
});
