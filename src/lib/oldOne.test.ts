import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {BUILTIN_CONTENT} from "./content";
import {applyRest,deriveSheet} from "./engine";
import {silentPact,psychicCast,thoughtShield,oldSpells,bond,sightTarget,rechargeSight,tickBond} from "./oldOne";
import {chooseSpell} from "./pactBook";
const make=(level:number):Character=>({...defaultCharacter(),classId:"warlock",level,classLevels:[{classId:"warlock",level}],subclasses:{warlock:"great-old-one-patron"}});
it("prepares patron spells and Hex at the correct levels",()=>{
 for(const [level,count] of [[2,0],[3,4],[5,6],[7,8],[9,10],[10,11]]){
  const c=make(level);
  expect(oldSpells(c)).toHaveLength(count);
  for(const id of oldSpells(c)){
   expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
   expect(chooseSpell(c,id)).toBe(c);
  }
 }
});
it("tracks the bond, resistance and combat use independently",()=>{
 const low=make(5);
 expect(bond(low,"A",true)).toBe(low);
 const c=bond(make(10),"A",true);
 expect(normalizeCharacter(c)?.awakenedRounds).toBe(100);
 expect(bond(c,"B",false)).toBe(c);
 const later={...c,turnActionUsage:undefined};
 expect(bond(later,"B",false)).toBe(later);
 expect(bond(later,"B").mindEdge).toBe(false);
 expect(tickBond({...c,awakenedRounds:1}).mindEdge).toBe(false);
 const d=deriveSheet(c,[BUILTIN_CONTENT]);
 expect(d.damageResistances).toContain("psychic");
 const slot=d.spellSlots.find(s=>s.id==="pact-slot")!;
 const next=rechargeSight(c,slot);
 expect(next.resources?.spellSlots?.["pact-slot"]).toBe(slot.max-1);
 expect(bond(next,"B",false)).toBe(next);
 const again=bond({...next,turnActionUsage:undefined},"B",false);
 expect(again.sightSpent).toBe(true);
 expect(again.mindEdge).toBe(false);
 expect(applyRest(c,d,"short").sightSpent).toBe(false);
 expect(applyRest(c,d,"long").awakenedRounds).toBe(0);
});

it("spends a bonus action only on a valid bond and gates attack advantage",()=>{
 const c={...make(6),turnActionUsage:{action:true,reaction:true,bonusAction:false}};
 for(const distance of [-1,30.01,NaN])expect(bond(c,"A",true,distance)).toBe(c);
 expect(bond(c,"  ",true)).toBe(c);
 const linked=bond(c," A ",true,30);
 expect(linked.turnActionUsage).toEqual({action:true,reaction:true,bonusAction:true});
 expect(bond(linked,"B")).toBe(linked);
 expect(sightTarget(linked,"attack")).toBe("A");
 expect(sightTarget(linked,"save")).toBe("");
 expect(sightTarget({...linked,awakenedRounds:0},"attack")).toBe("");
 expect(sightTarget(bond(c,"B",false),"attack")).toBe("");
 expect(sightTarget(bond(c,"B"),"attack")).toBe("");
 expect(sightTarget({...linked,subclasses:{}},"attack")).toBe("");
});

it("changes only this Warlock cast and preserves materials and healing",()=>{
 const c=make(3);
 const base=BUILTIN_CONTENT.spells.find(s=>s.id==="eldritch-blast")!;
 expect(base).toBeDefined();
 const spell={...base,school:"Illúzió",damageType:"erő",components:{verbal:true,somatic:true,material:true,materialDescription:"kristály"},
  rollOptions:[{id:"a",label:"A",damageType:"tűz",formula:"1d6"},{id:"b",label:"B",damageType:"gyógyítás",formula:"1d4"}],
  secondaryDamage:{damageType:"hideg",formula:"1d6",saveAbility:"dex" as const,saveSuccess:"half" as const}};
 const silent=silentPact(c,spell,true);
 expect(silent.components).toEqual({...spell.components,verbal:false,somatic:false});
 expect(silentPact(c,{...spell,school:"Enchantment"},true).components.somatic).toBe(false);
 expect(silentPact(c,spell,false)).toBe(spell);
 expect(psychicCast(c,spell,false)).toBe(spell);
 expect(psychicCast(make(2),spell,true)).toBe(spell);
 const cast=psychicCast(c,silent,true);
 expect(cast.damageType).toBe("pszichikai");
 expect(cast.secondaryDamage?.damageType).toBe("pszichikai");
 expect(cast.rollOptions?.map(o=>o.damageType)).toEqual(["pszichikai","gyógyítás"]);
 expect(spell.components.verbal).toBe(true);
 expect(spell.damageType).toBe("erő");
 expect(psychicCast(c,cast,true)).toBe(cast);
});
it("reflects psychic damage after resistance once, including damage absorbed by temporary HP",()=>{
 const c=make(10);
 const defense={id:"ward",damageType:"psychic" as const,kind:"resistance" as const,source:"manual" as const,active:true};
 expect(thoughtShield(make(9),11,true)).toBeUndefined();
 expect(thoughtShield(c,1,true)).toEqual({taken:0,reflected:0});
 expect(thoughtShield(c,11,false)).toEqual({taken:5,reflected:0});
 expect(thoughtShield({...c,hp:{...c.hp,temp:10},activeDefenses:[defense]},11,true)).toEqual({taken:5,reflected:5});
 expect(thoughtShield({...c,activeDefenses:[{...defense,kind:"immunity"}]},11,true)).toEqual({taken:0,reflected:0});
 expect(thoughtShield({...c,activeDefenses:[{...defense,kind:"vulnerability"}]},11,true)).toEqual({taken:10,reflected:10});
});

import {hexHours,thrallHp,markThrallHit,thrallReady} from "./oldOne";
it("tracks the servant separately from Hex across saves",()=>{
 expect([1,2,3,4,5].map(hexHours)).toEqual([1,4,8,8,24]);
 expect(thrallHp(make(13),"summon-aberration",4)).toBeUndefined();
 expect(thrallHp(make(14),"summon-aberration",4)).toBe(18);
 const c:Character={...make(14),concentrationSpell:{spellId:"hex",name:"Hex",hexAbility:"Erő",remainingSeconds:3600},
 activeSpellEffects:[{spellId:"summon-aberration",name:"Szolga",remainingSeconds:60,thrallTemp:18}]};
 expect(thrallReady(c)).toBe(true);
 expect(thrallReady({...c,activeSpellEffects:[]})).toBe(false);
 expect(thrallReady({...c,concentrationSpell:undefined})).toBe(false);
 const saved=normalizeCharacter(markThrallHit(c))!;
 expect(saved.activeSpellEffects?.[0].thrallTemp).toBe(18);
 expect(saved.concentrationSpell?.hexAbility).toBe("Erő");
 expect(thrallReady(saved)).toBe(false);
});

import {assignHex} from "./oldOne";
it("records Hex after casting and transfers it without refreshing concentration or thrall damage",()=>{
 const c:Character={...make(14),turnActionUsage:{action:true,bonusAction:true,reaction:false},
   concentrationSpell:{spellId:"hex",name:"Hex",remainingSeconds:123,hexAbility:"Erő",thrallHit:true}};
 const first=assignHex(c," Goblin ",false,"a");
 expect(first.concentrationSpell?.targetNames).toEqual(["Goblin"]);
 expect(assignHex(first,"B",true)).toBe(first);
 const later={...first,turnActionUsage:undefined};
 expect(assignHex(later,"B",false)).toBe(later);
 expect(assignHex(later,"Goblin",true,"a")).toBe(later);
 const next=assignHex(later,"Goblin",true,"b");
 expect(next.turnActionUsage?.bonusAction).toBe(true);
 expect(normalizeCharacter(next)?.concentrationSpell).toMatchObject({...c.concentrationSpell,hexTokenId:"b",targetNames:["Goblin"]});
 expect(assignHex(c," ",false)).toBe(c);
});

it("tracks ordinary Hex before a patron is chosen and rejects expired or replaced spells",()=>{
 const c={...make(1),subclasses:{},concentrationSpell:{spellId:"hex",name:"Rontás",remainingSeconds:60}};
 expect(assignHex(c,"A",false).concentrationSpell?.targetNames).toEqual(["A"]);
 for(const spell of [{...c.concentrationSpell,remainingSeconds:0},{...c.concentrationSpell,spellId:"bless"}]){
   const inactive={...c,concentrationSpell:spell};
   expect(assignHex(inactive,"A",false)).toBe(inactive);
 }
});
