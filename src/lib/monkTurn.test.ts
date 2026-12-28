import {it,expect} from "vitest";
import {attackBudget,canAttack,eligibleStun,recoverPerfectFocus} from "./monkTurn";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {BUILTIN_CONTENT} from "./content";
import {fistId} from "./monkStrikes";
import {mapTargets} from "@/components/monkTargets";
import {monkCanRedirectDeflectedAttack,monkResolveEvasion,monkResolveSlowFall} from "./monk";

const monk=(level:number):Character=>({...defaultCharacter(),classId:"monk",level,classLevels:[{classId:"monk",level}],fighterChampionTurnStarted:true});
it("counts attacks, not bonus actions or reactions, including across reloads",()=>{
  expect(attackBudget(monk(4)).remaining).toBe(1);
  const c=monk(5);
  c.turnActionUsage={action:false,bonusAction:true,reaction:true};
  expect(attackBudget(c).remaining).toBe(2);
  c.turnActionUsage.action=true;
  expect(canAttack(c)).toBe(false);
  c.monkAttacksUsed=1;
  const restored=normalizeCharacter(c,[BUILTIN_CONTENT])!;
  expect(restored.fighterChampionTurnStarted).toBe(true);
  expect(attackBudget(restored).remaining).toBe(1);
  expect(canAttack({...c,monkAttacksUsed:2})).toBe(false);
});
it("does not stack Extra Attack, but allows a separate surged Attack action",()=>{
  const c=monk(5);
  c.classLevels.push({classId:"fighter",level:5});
  expect(attackBudget(c).total).toBe(2);
  expect(attackBudget({...c,fighterActionSurgeUsedThisTurn:true}).total).toBe(4);
  expect(attackBudget({...c,fighterActionSurgeUsedThisTurn:true,monkOtherAction:true,monkAttacksUsed:1}).remaining).toBe(1);
});
it("requires a qualifying attack and excludes natural ones",()=>{
  const a=monk(5).attacks[0];
  expect(eligibleStun({...a,id:fistId},1)).toBe(false);
  expect(eligibleStun({...a,id:fistId},18)).toBe(true);
  expect(eligibleStun({...a,weaponId:"longbow"},20)).toBe(false);
  expect(eligibleStun({...a,weaponId:"quarterstaff"},12)).toBe(true);
});
it("uses spatial distance, ignores hidden tokens and respects cover",()=>{
  const t={id:"a",name:"A",x:0,y:0,style:"topdown" as const,scale:1,rotation:0};
  const rows=mapTargets([t,{...t,id:"b",x:60},{...t,id:"c",x:60,elevation:5,movementMode:"flying"},{...t,id:"d",invisible:true}],"a",60);
  expect(rows.map(r=>r.id)).toEqual(["b","c"]);
  expect(monkCanRedirectDeflectedAttack("melee",rows[0].distance,true,false)).toBe(true);
  expect(monkCanRedirectDeflectedAttack("melee",rows[1].distance,true,false)).toBe(false);
  expect(monkCanRedirectDeflectedAttack("ranged",rows[1].distance,true,true)).toBe(false);
});
it("preserves focus above four and restores only from level fifteen",()=>{
  for(const level of [14,15])for(const amount of [0,3,4,5,9]){
    const c=monk(level);c.resources={featureUses:{"monk.monks-focus":amount}};
    expect(recoverPerfectFocus(c,level).resources?.featureUses?.["monk.monks-focus"]).toBe(level===15?Math.max(4,amount):amount);
  }
});
it("rounds down odd damage and respects reaction availability",()=>{
  expect(monkResolveEvasion(7,15,false,false,true)?.damageTaken).toBe(7);
  expect(monkResolveEvasion(7,15,true,true,true)?.damageTaken).toBe(7);
  expect(monkResolveSlowFall(4,29,true,false)?.damageTaken).toBe(9);
  expect(monkResolveSlowFall(4,29,false,false)).toBeNull();
});
