import {it,expect} from "vitest";
import {fleetStepReady,handOpportunity,startPalm,palmDay,endPalm,attackBudget,canAttack,eligibleStun,recoverPerfectFocus,survivorSave} from "./monkTurn";
import {defaultCharacter,effectiveAbilities,normalizeCharacter,type Character} from "./character";
import {deriveSheet} from "./engine";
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

it("does not refund points spent after initiative when metabolism is declined", () => {
  const c = monk(15);
  const id = "monk.monks-focus";
  c.resources = {featureUses:{[id]:1}};
  expect(recoverPerfectFocus(c,15,4)).toBe(c);
  expect(recoverPerfectFocus(c,15,3).resources?.featureUses?.[id]).toBe(2);
});
it("keeps a failed save through remote rolls but never reuses a reroll", () => {
  const save = {localRollId:"a",characterName:"A",kind:"save",target:"save.dex",natural:3,total:8,label:"Ügyesség"};
  expect(survivorSave([{...save,localRollId:""},save],"A",9)).toBe(save);
  expect(survivorSave([save],"A",8)).toBeUndefined();
  expect(survivorSave([save],"B",9)).toBeUndefined();
  expect(survivorSave([{...save,label:"Fegyelmezett túlélő · Ügyesség"},save],"A",9)).toBeUndefined();
  expect(survivorSave([{...save,kind:"attack"},save],"A",9)).toBeUndefined();
});
it("retains the Body and Mind cap across reloads only at monk 20", () => {
  for (const level of [19,20]) {
    const c = monk(level);
    c.backgroundBoosts = [];
    c.abilities = {...c.abilities,dex:21,wis:22,str:21};
    const saved = normalizeCharacter(c,[BUILTIN_CONTENT])!;
    const expected = level === 20 ? 25 : 20;
    expect(saved.abilities.str).toBe(20);
    expect(effectiveAbilities(saved)).toMatchObject({dex:expected,wis:expected});
    const sheet = deriveSheet(saved,[BUILTIN_CONTENT]);
    expect(sheet.abilities.dex.score).toBe(expected);
    expect(sheet.abilities.wis.score).toBe(expected);
  }
});

const openHand=(level:number):Character=>({...monk(level),subclasses:{monk:"warrior-of-open-hand"}});
it("offers a technique only for qualifying unarmed flurry attacks",()=>{
  expect(handOpportunity("dagger",20,true)).toBeNull();
  expect(handOpportunity(fistId,1,true)).toBeNull();
  expect(handOpportunity(fistId,14,false)?.technique).toBe(false);
  expect(handOpportunity(fistId,14,true)).toMatchObject({confirmed:false,technique:true});
  expect(handOpportunity(fistId,20,true)?.confirmed).toBe(true);
});
it("offers Fleet Step after a completed bonus action but never chains Step of the Wind",()=>{
  const turn={action:false,bonusAction:true,reaction:false};
  const c={...openHand(11),turnActionUsage:turn};
  expect(fleetStepReady(openHand(11))).toBe(false);
  expect(fleetStepReady({...openHand(10),turnActionUsage:turn})).toBe(false);
  expect(fleetStepReady({...c,monkFlurryRemaining:1})).toBe(false);
  expect(fleetStepReady(c)).toBe(true);
  expect(fleetStepReady({...c,monkFleetClosed:true})).toBe(false);
});
it("stores one confirmed palm for monk level days and charges four focus once",()=>{
  const c=openHand(17);
  expect(startPalm(c,"A",false)).toBe(c);
  expect(startPalm(openHand(16),"A",true).monkPalm).toBeUndefined();
  expect(startPalm({...c,resources:{featureUses:{"monk.monks-focus":3}}},"A",true).monkPalm).toBeUndefined();
  const marked=startPalm(c," A ",true);
  expect(marked.resources?.featureUses?.["monk.monks-focus"]).toBe(13);
  expect(startPalm(marked,"B",true)).toBe(marked);
  let saved=normalizeCharacter(marked,[BUILTIN_CONTENT])!;
  expect(saved.monkPalm).toEqual({target:"A",days:17});
  for(let i=0;i<17;i++)saved=palmDay(saved);
  expect(saved.monkPalm).toBeUndefined();
});
it("spends only one attack or a full action and respects planar restrictions",()=>{
  const c=startPalm(openHand(17),"A",true);
  expect(endPalm(c,"action",false)).toBe(c);
  expect(endPalm(c,"attack",false)).toBe(c);
  const a=endPalm(c,"attack",true);
  expect(attackBudget(a).remaining).toBe(1);
  expect(a.monkPalm).toBeUndefined();
  expect(attackBudget(endPalm(c,"action",true)).remaining).toBe(0);
  expect(attackBudget(endPalm(c,"dismiss",false)).remaining).toBe(2);
  expect(endPalm({...c,monkAttacksUsed:2},"attack",true).monkPalm).toBeDefined();
});
