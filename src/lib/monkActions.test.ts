import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest,resolveFormula,formulaContextFor} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {monkAction,mercyHeal,mercyPool,bodyPool} from "./monkActions";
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
