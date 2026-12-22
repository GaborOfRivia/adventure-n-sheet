import { it, expect } from "vitest";
import { defaultCharacter, normalizeCharacter, type EquipmentEntry } from "@/lib/character";
import { equipmentArmorState } from "@/lib/engine";
import { equip, activeAttacks, inventoryWeight } from "./Inventory";

const gear: EquipmentEntry = {id:"a", name:"Vért",quantity:1,weight:10,slot:"armor",equipped:true,armorClass:12};
it("replaces armor while retaining the shield",()=>{
  const items= equip([gear,{...gear,id:"b",armorClass:16,armorType:"heavy"},{...gear,id:"c",slot:"shield"}],1,true);
  expect(items[0].equipped).toBe(false);
  expect(equipmentArmorState(items,3)).toMatchObject({armorClass:16,shieldBonus:2});
});
it("counts stacks and coin weight",()=>{
  expect(inventoryWeight({...defaultCharacter(),equipment:[{...gear,quantity:3}],coins:{cp:25,gp:25}})).toBe(31);
});
it("limits attunement and normalizes currency",()=>{
  const hero=normalizeCharacter({...defaultCharacter(),coins:{gp:-1},equipment:[1,2,3,4].map(id=>({...gear,id:String(id),magic:true,attuned:true}))});
  expect(hero?.equipment?.filter(i=>i.attuned)).toHaveLength(3);
  expect(hero?.coins?.gp).toBe(0);
});
it("hides only attacks linked to stowed weapons",()=>{
  const hero=defaultCharacter();
  hero.attacks=[{id:"sword"},{id:"other"}] as typeof hero.attacks;
  hero.equipment=[{...gear,kind:"weapon",slot:"other",attackId:"sword",equipped:false}];
  expect(activeAttacks(hero).map(a=>a.id)).toEqual(["other"]);
  hero.equipment[0].equipped=true;
  expect(activeAttacks(hero)).toHaveLength(2);
});
