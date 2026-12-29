import {deriveSheet} from "./engine";
import {SRD_CONTENT} from "./rules";
import {expect,it} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {languages2024,takeRangerKit} from "./rangerKit";

const ranger=():Character=>({...defaultCharacter(),classId:"ranger",classLevels:[{classId:"ranger",level:1}],coins:{gp:5,sp:2},attacks:[],equipment:[]});
it("links all three weapons and preserves the kit after reload",()=>{
  const a=takeRangerKit(ranger(),"A");
  expect(a.coins).toEqual({gp:12,sp:2});
  const saved=normalizeCharacter(a)!;
  expect(saved.equipment).toHaveLength(8);
  expect(saved.equipment?.find(e=>e.name==="Nyílvessző")?.quantity).toBe(20);
  expect(saved.attacks.map(a=>a.weaponId)).toEqual(["scimitar","shortsword","longbow"]);
  for(const a of saved.attacks)expect(saved.equipment?.some(e=>e.attackId===a.id)).toBe(true);
  expect(takeRangerKit(saved,"B")).toBe(saved);
});
it("adds only gold once",()=>{
  const b=takeRangerKit(ranger(),"B");
  expect(b.coins).toEqual({gp:155,sp:2});
  expect(b.equipment).toEqual([]);
  expect(takeRangerKit(b,"A")).toBe(b);
});
it("does not grant a secondary class kit",()=>{
  const c=ranger();
  c.classLevels.unshift({classId:"fighter",level:1});
  expect(takeRangerKit(c,"A")).toBe(c);
  expect(takeRangerKit(c,"B")).toBe(c);
});
it("offers the standard and rare languages",()=>expect(new Set(languages2024).size).toBe(19));

it("grants armor and weapon training and a single secondary class skill",()=>{
  const c=ranger();
  const first=deriveSheet(c,SRD_CONTENT);
  for(const key of ["Simple weapons","Martial weapons","Light armor","Medium armor","Shields"])
    expect(first.otherProficiencies[key]).toBe(1);
  c.classId="fighter";
  c.classLevels.unshift({classId:"fighter",level:1});
  c.level=2;
  c.skills={};
  c.rangerTraining="animal-handling";
  const saved=normalizeCharacter(c)!;
  expect(saved.rangerTraining).toBe("animal-handling");
  expect(deriveSheet(saved,SRD_CONTENT).skills["animal-handling"].proficiency).toBe(1);
  expect(normalizeCharacter({...c,rangerTraining:"arcana"})?.rangerTraining).toBeUndefined();
});
