import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {options,plan,spend} from "./bombRolls";
import {clearTimer,delay,endTimers,incoming,powder,resultText,shield,uses} from "./madBomber";

function hero(n=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],subclasses:{alchemist:"mad-bomber"},
 abilities:{...c.abilities,int:16},fighterChampionTurnStarted:true};
}
const rest=(c:Character,long=false)=>applyRest(c,deriveSheet(c,rules),long?"long":"short");
it("keeps the specialty formula outside the known count and tracks long-rest uses",()=>{
 const c=hero(3);
 expect(options(c).map(x=>x.id)).toEqual(["base","powder"]);
 expect(plan(c,"powder",3,2,2,false,1)?.damage).toBe("2d12+5");
 expect(uses(c,-2)).toBe(1);
 const spent=powder(powder(powder(c,3),3),3);
 expect(powder(spent,3)).toBe(spent);
 expect(uses(rest(spent),3)).toBe(0);
 expect(uses(rest(spent,true),3)).toBe(3);
 expect(resultText(13,true,true)).toContain("tárgy/építmény 26");
 expect(resultText(13,true,true)).toContain("tűzimmunitással 6 (mentővel 3)");
});
it("persists timed effects, skips the priming turn and charges the formula once",()=>{
 const c=hero(6);
 for(const rounds of [0,1.5,101])expect(delay(c,"base",3,rounds,"")).toBe(c);
 const delayed=delay(c,"powder",3,1,"Híd");
 expect(uses(delayed,3)).toBe(2);
 expect(delay(delayed,"base",3,1,"")).toBe(delayed);
 const saved=normalizeCharacter({...delayed,timedBombs:endTimers(delayed)},[rules])!;
 expect(saved.timedBombs?.[0]).toMatchObject({formula:"powder",rounds:1,label:"Híd"});
 expect(clearTimer(saved,0)).toBe(saved);
 const due={...saved,timedBombs:endTimers(saved)};
 expect(due.timedBombs?.[0].rounds).toBe(0);
 expect(clearTimer(due,0).timedBombs).toEqual([]);
 expect(uses(clearTimer(due,0),3)).toBe(2);
 expect(delay(c,"base",3,100,"").timedBombs?.[0].rounds).toBe(100);
});
it("locks resistance until the next rest and halves only matching damage",()=>{
 const low=rest(hero(9));
 expect(shield(low,"cold")).toBe(low);
 const ready=rest(hero(10));
 expect(shield(ready,"poison")).toBe(ready);
 const c=shield(ready,"fire");
 expect(deriveSheet(c,rules).damageResistances).toContain("fire");
 expect(shield(c,"cold")).toBe(c);
 expect(incoming(c,"fire",13)).toBe(6);
 expect(incoming(c,"cold",13)).toBe(13);
 expect(shield(rest(c,true),"cold").blastShield).toBe("cold");
});
it("allows up to two free dice only at full cost",()=>{
 const c=hero();
 expect(plan(c,"powder",3,2,5,true,5,false,0)?.damage).toBe("8d12+3");
 expect(plan(c,"powder",3,2,5,true,5,false,1)?.damage).toBe("9d12+3");
 expect(plan(c,"powder",3,2,5,true,5,false,2)?.damage).toBe("10d12+3");
 expect(plan(c,"powder",3,2,5,true,4)?.damage).toBe("7d12+3");
 expect(spend(c,5).resources?.featureUses?.["alchemist.reagents"]).toBe(23);
});
