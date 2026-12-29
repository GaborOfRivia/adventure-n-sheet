import {it,expect} from "vitest";
import {SPELLS,SRD_CONTENT} from "./rules";
import {rangerList} from "./rangerBook";
import {defaultCharacter,normalizeCharacter} from "./character";
import {deriveSheet} from "./engine";
import {triggerCordon,messengerHours} from "./spell-effects";
const ids=["aid","animal-messenger","barkskin","beast-sense","cordon-of-arrows","darkvision","enhance-ability","find-traps","gust-of-wind","lesser-restoration","locate-animals-or-plants","locate-object","magic-weapon","pass-without-trace","protection-from-poison","silence","spike-growth","summon-beast"];
const spell=(id:string)=>SPELLS.find(s=>s.id===id)!;
it("resolves all level two ranger spells and their flags",()=>{
  expect(rangerList[1]).toEqual(ids);
  for(const id of ids){
    const s=spell(id);
    expect(s.level).toBe(2);
    expect(s.classes).toContain("ranger");
    expect(!!s.ritual,id).toBe(["animal-messenger","beast-sense","locate-animals-or-plants","silence"].includes(id));
    expect(!!s.concentration,id).toBe(["beast-sense","enhance-ability","gust-of-wind","locate-object","pass-without-trace","silence","spike-growth","summon-beast"].includes(id));
  }
  expect(spell("silence").components).toMatchObject({verbal:true,somatic:true,material:false});
  expect(spell("lesser-restoration").castingTime).toContain("bónuszakció");
});
it("applies only self-targeted timed spells without concentration",()=>{
  const c=defaultCharacter();
  const base=deriveSheet(c,SRD_CONTENT);
  c.activeSpellEffects=["barkskin","darkvision"].map(spellId=>({spellId,name:spellId,remainingSeconds:3600,targetIsSelf:true}));
  const d=deriveSheet(c,SRD_CONTENT);
  expect(d.armorClass).toBe(Math.max(17,base.armorClass));
  expect(d.darkvisionFeet).toBe(150);
  c.activeSpellEffects.forEach(e=>e.targetIsSelf=false);
  expect(deriveSheet(c,SRD_CONTENT).darkvisionFeet).toBe(base.darkvisionFeet);
});
it("preserves multi-day travel and expires the last arrow",()=>{
  const c=defaultCharacter();
  expect(messengerHours(2)).toBe(24);
  expect(messengerHours(5)).toBe(168);
  c.activeSpellEffects=[{spellId:"cordon-of-arrows",name:"Cordon",remainingSeconds:90,arrowsLeft:2},{spellId:"animal-messenger",name:"Messenger",remainingSeconds:168*3600}];
  const next=triggerCordon(normalizeCharacter(c)!.activeSpellEffects!);
  expect(next[0].arrowsLeft).toBe(1);
  expect(triggerCordon(next)).toEqual([expect.objectContaining({remainingSeconds:168*3600})]);
});
