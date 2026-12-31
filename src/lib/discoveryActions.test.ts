import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {convertDice,payForRoll,rechargeRevive,revive} from "./discoveryActions";
import {workshop} from "./brewing";

function hero(stock=5):Character{
 return {...defaultCharacter(),classId:"alchemist",level:15,hp:{current:60,max:60,temp:0},
  classLevels:[{classId:"alchemist",level:13},{classId:"fighter",level:2}],
  subclasses:{alchemist:"apothecary"},discoveries:["necro","combat","guided"],
  resources:{hitDice:{alchemist:6,fighter:2},featureUses:{"alchemist.reagents":stock,other:2}}};
}
it("pools selected hit dice across classes once per bonus action",()=>{
 const c=hero(),paid=convertDice(c,{alchemist:3,fighter:2});
 expect(paid.resources?.hitDice).toEqual({alchemist:3,fighter:0});
 expect(workshop(paid,0).stock).toBe(7);
 expect(paid.turnActionUsage?.bonusAction).toBe(true);
 expect(convertDice(paid,{alchemist:2})).toBe(paid);
 for(const count of [-2,1.5,7,NaN])expect(convertDice(c,{alchemist:count})).toBe(c);
 expect(convertDice(c,{wizard:2})).toBe(c);
 expect(workshop(convertDice(hero(25),{alchemist:4}),0).stock).toBe(26);
});
it("persists Lazarus usage until long rest or a five reagent recharge",()=>{
 const used=normalizeCharacter(revive(hero()),[rules])!;
 expect(used.lazarusUsed).toBe(true);
 expect(used.turnActionUsage?.action).toBe(true);
 expect(revive(used)).toBe(used);
 const sheet=deriveSheet(used,rules);
 expect(applyRest(used,sheet,"short").lazarusUsed).toBe(true);
 expect(applyRest(used,sheet,"long").lazarusUsed).toBe(false);
 const ready=rechargeRevive(used);
 expect(ready.lazarusUsed).toBe(false);
 expect(workshop(ready,0).stock).toBe(0);
 expect(rechargeRevive(ready)).toBe(ready);
 const low=revive(hero(4));
 expect(rechargeRevive(low)).toBe(low);
});
it("requires the selected discovery, consciousness and a reagent for roll bonuses",()=>{
 for(const id of ["guided","combat"] as const){
  const c=hero(1),empty=payForRoll(c,id);
  expect(empty.resources?.featureUses).toEqual({"alchemist.reagents":0,other:2});
  expect(payForRoll(empty,id)).toBe(empty);
  const none={...c,discoveries:[]},down={...c,hp:{...c.hp,current:0}};
  expect(payForRoll(none,id)).toBe(none);
  expect(payForRoll(down,id)).toBe(down);
  expect(revive(none)).toBe(none);
  expect(convertDice(down,{alchemist:2})).toBe(down);
 }
});
