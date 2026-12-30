import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {bind,command,pactAttacks} from "./bonds";
import {attackBudget} from "./monkTurn";
import {reconcilePrayers} from "./invocations";
const make=():Character=>({...defaultCharacter(),classId:"warlock",level:12,classLevels:[{classId:"warlock",level:12}],prayers:["blade","thirst","devour","chain","invest"],fighterChampionTurnStarted:true});
it("summons a single melee weapon, preserving the original attack list",()=>{
 const c=make();
 expect(bind(c,"longbow")).toBe(c);
 const b=bind(c,"club");
 expect(bind(b,"dagger")).toBe(b);
 expect(normalizeCharacter(b)?.bond?.weapon).toBe("club");
 expect(pactAttacks(b,[])).toMatchObject([{ability:"cha",proficient:true,weaponId:"club"}]);
 expect(attackBudget(b,true).total).toBe(3);
 expect(attackBudget(b).total).toBe(1);
 expect(reconcilePrayers({...b,prayers:[]}).bond).toBeUndefined();
 expect(b.attacks).toEqual(c.attacks);
});
it("uses separate familiar and character reactions",()=>{
 const c:Character={...make(),familiar:{form:"Imp",reaction:false,movement:"fly"}};
 const next=command(c,"attack",true);
 expect(next.monkAttacksUsed).toBe(1);
 expect(command(next,"attack",true)).toBe(next);
 const ward=command(next,"reaction",false);
 expect(ward.turnActionUsage?.reaction).toBe(true);
 expect(command(ward,"reaction",false)).toBe(ward);
 expect(command(ward,"bonusAction",false).turnActionUsage?.bonusAction).toBe(true);
});