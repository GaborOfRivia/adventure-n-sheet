import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {BUILTIN_CONTENT} from "./content";
import {applyRest,deriveSheet} from "./engine";
import {oldSpells,bond,sightTarget,rechargeSight,tickBond} from "./oldOne";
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
