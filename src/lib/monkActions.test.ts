import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest,resolveFormula,formulaContextFor} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {elementStart,empoweredHit,strideHit,shadowStep,canShadowStrike,closeShadowStrike,monkAction,mercyHeal,mercyPool,bodyPool} from "./monkActions";
const build=(sub:string,level:number):Character=>({...defaultCharacter(),classId:"monk",level,classLevels:[{classId:"monk",level}],subclasses:{monk:"warrior-of-"+sub},abilities:{...defaultCharacter().abilities,wis:18},hp:{current:4,max:10,temp:3}});
const derive=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
const focus="monk.monks-focus";
it("Mercy heals instead of spending temporary HP and removes only the chosen condition",()=>{
  const c=build("mercy",6);c.conditions=["poisoned","deafened"];
  expect(mercyHeal(c,10,9,6,"Süket")).toMatchObject({hp:{current:10,temp:3},conditions:["poisoned"]});
  expect(mercyHeal(c,10,3,5,"Mérgezett").conditions).toEqual(c.conditions);
});
it.each([["mercy",mercyPool,11],["open-hand",bodyPool,6]] as const)("limits %s uses to Wisdom and restores only on long rests",(sub,id,n)=>{
  const c=build(sub,n);c.resources={featureUses:{[id]:0}};
  const d=derive(c);
  expect(d.resources.find(r=>r.id===id)).toMatchObject({current:0,max:4});
  expect(applyRest(c,d,"short").resources?.featureUses?.[id]).toBe(0);
  expect(applyRest(c,d,"long").resources?.featureUses?.[id]).toBe(4);
  c.abilities.wis=8;
  expect(derive(c).resources.find(r=>r.id===id)?.max).toBe(1);
});
it("Open Hand uses a bonus action and heals at least one",()=>{
  const c=monkAction(build("open-hand",6),"body",10,-2,4);
  expect(c.hp.current).toBe(5);
  expect(c.resources?.featureUses?.[bodyPool]).toBe(3);
  expect(monkAction(c,"body",10,3,4)).toBe(c);
});
it("Shadow cloak uses three points, survives reload and ends on rest",()=>{
  const c=monkAction(build("shadow",17),"cloak");
  expect(c.resources?.featureUses?.[focus]).toBe(14);
  expect(normalizeCharacter(c,[BUILTIN_CONTENT])?.monkCloakRounds).toBe(10);
  expect(applyRest(c,derive(c),"short").monkCloakRounds).toBe(0);
  expect(monkAction(build("shadow",16),"cloak").monkCloakRounds).toBeFalsy();
});
it("Elements grants movement from 11, resistance from 17 and a separate burst",()=>{
  const c=monkAction(build("elements",17),"attune");
  const d=derive(c);
  expect(d.flySpeed).toBe(d.speed);expect(d.swimSpeed).toBe(d.speed);
  expect(d.damageResistances).toContain("fire");
  const b=monkAction(c,"burst");
  expect(b.resources?.featureUses?.[focus]).toBe(14);
  expect(monkAction(b,"burst")).toBe(b);
  expect(derive(monkAction(build("elements",10),"attune")).flySpeed).toBeUndefined();
  expect(derive(monkAction(build("elements",11),"attune")).damageResistances).not.toContain("fire");
});

it("resolves every granted monk roll without leaving unknown variables",()=>{
  for(const sub of ["mercy","open-hand","elements","shadow"]){
    const c=build(sub,20),sheet=derive(c);
    for(const entry of sheet.features)for(const effect of entry.feature.effects){
      if(effect.type==="roll")expect(resolveFormula(effect.formula,formulaContextFor(c,sheet))).not.toContain("@");
    }
  }
});

it("clears Hand of Harm on rest but only restores Ultimate Mercy on a long rest",()=>{
  const c={...build("mercy",17),monkMercyHandOfHarmUsedThisTurn:true,monkMercyUltimateUsedSinceLongRest:true};
  const short=applyRest(c,derive(c),"short");
  expect(short.monkMercyHandOfHarmUsedThisTurn).toBe(false);
  expect(short.monkMercyUltimateUsedSinceLongRest).toBe(true);
  expect(applyRest(short,derive(short),"long").monkMercyUltimateUsedSinceLongRest).toBe(false);
});
it("removes exactly one eligible condition even at full health",()=>{
  const c=build("mercy",6);
  c.conditions=["deafened","blinded","poisoned","paralyzed","stunned"];
  for(const [i,name] of ["Süket","Vak","Mérgezett","Bénult","Kábult"].entries()){
    expect(mercyHeal(c,4,8,6,name).conditions).toEqual(c.conditions.filter((_,index)=>index!==i));
  }
});

it("normal Shadow Step needs shade at both ends and only grants advantage",()=>{
  const c=build("shadow",6);
  expect(shadowStep(c,60,true,false,true,true,false)).toBe(c);
  const next=shadowStep(c,60,true,true,true,true,false);
  expect(next.monkShadowStepMeleeAdvantage).toBe(true);
  expect(canShadowStrike(next)).toBe(false);
  expect(next.resources?.featureUses?.[focus]).toBe(6);
});
it("Improved Shadow Step uses one bonus action and one point even with no attacks left",()=>{
  const c={...build("shadow",11),monkAttacksUsed:2,monkShadowDarknessMoveAvailable:true,
    turnActionUsage:{action:true,bonusAction:false,reaction:false}};
  const next=shadowStep(c,60,false,false,true,true,true);
  expect(next.resources?.featureUses?.[focus]).toBe(10);
  expect(next.turnActionUsage).toEqual({action:true,bonusAction:true,reaction:false});
  expect(next.monkShadowDarknessMoveAvailable).toBe(false);
  expect(canShadowStrike(next)).toBe(true);
  expect(shadowStep(next,5,true,true,true,true,true)).toBe(next);
  const hit=closeShadowStrike(next,true);
  expect(canShadowStrike(hit)).toBe(false);
  expect(hit.monkAttacksUsed).toBe(2);
  expect(hit.monkShadowStepMeleeAdvantage).toBe(false);
  expect(hit.resources?.featureUses?.[focus]).toBe(10);
  const skip=closeShadowStrike(next,false);
  expect(canShadowStrike(skip)).toBe(false);
  expect(skip.monkShadowStepMeleeAdvantage).toBe(true);
  expect(applyRest(next,derive(next),"short").monkShadowStepMeleeAdvantage).toBe(false);
});
it("only waives lighting, never sight, vacancy, level, distance or focus",()=>{
  const c=build("shadow",11);
  expect(shadowStep(c,61,false,false,true,true,true)).toBe(c);
  expect(shadowStep(c,5,false,false,false,true,true)).toBe(c);
  expect(shadowStep(c,5,false,false,true,false,true)).toBe(c);
  for(const other of [build("shadow",10),build("mercy",11),{...c,resources:{featureUses:{[focus]:0}}}]){
    expect(shadowStep(other,5,false,false,true,true,true)).toBe(other);
  }
  c.conditions=["stunned"];
  expect(shadowStep(c,5,false,false,true,true,true)).toBe(c);
});

it("allows attunement at turn start, not after actions, while stunned or outside the active combat turn",()=>{
  const c=build("elements",3);
  c.combatActive=true;
  c.fighterChampionTurnStarted=false;
  expect(monkAction(c,"attune")).toBe(c);
  c.fighterChampionTurnStarted=true;
  expect(monkAction(c,"attune").monkElementRounds).toBe(100);
  c.conditions=["stunned"];
  expect(elementStart(c)).toBe(false);
  c.conditions=[];
  c.turnActionUsage={action:false,bonusAction:true,reaction:false};
  expect(monkAction(c,"attune")).toBe(c);
});
it("adds twenty feet to all three speeds and tracks each nearby creature until rest",()=>{
  const c=monkAction(build("elements",17),"attune");
  const speed=derive(c).speed+20;
  const stride={...c,monkStrideTargets:[] as string[]};
  expect(derive(stride)).toMatchObject({speed,flySpeed:speed,swimSpeed:speed});
  expect(strideHit(stride,"a",5.1)).toBe(stride);
  expect(strideHit(stride,"a",NaN)).toBe(stride);
  const a=strideHit(stride,"a",5);
  const saved=normalizeCharacter(a,[BUILTIN_CONTENT])!;
  expect(strideHit(saved,"a",4)).toBe(saved);
  expect(strideHit(saved,"b",3).monkStrideTargets).toEqual(["a","b"]);
  expect(applyRest(saved,derive(saved),"short").monkStrideTargets).toBeUndefined();
  expect(derive({...stride,monkElementRounds:0}).speed).toBe(speed-20);
});
it("limits empowered damage to one use on an attuned monk's own turn",()=>{
  const c=monkAction(build("elements",17),"attune");
  const once=empoweredHit(c);
  expect(once.monkEpitomeUsed).toBe(true);
  expect(empoweredHit(once)).toBe(once);
  expect(normalizeCharacter(once,[BUILTIN_CONTENT])?.monkEpitomeUsed).toBe(true);
  for(const other of [monkAction(build("elements",16),"attune"),build("elements",17),
    {...c,combatActive:true,fighterChampionTurnStarted:false}]){
    expect(empoweredHit(other)).toBe(other);
  }
});
