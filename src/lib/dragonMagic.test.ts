import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {book} from "./sorcerer";
import {dragonIds,companion,affinity,wings} from "./dragonMagic";

const mage=(level:number):Character=>({...defaultCharacter(),classId:"sorcerer",level,
  classLevels:[{classId:"sorcerer",level}],subclasses:{sorcerer:"draconic-sorcery"},
  abilities:{str:10,dex:14,con:12,int:10,wis:10,cha:18},equipment:[],wearingArmor:false,
  conditions:[],hp:{current:20,max:20,temp:0},turnActionUsage:{action:false,bonusAction:false,reaction:false}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
it("unlocks ten unique spells outside the selection budget",()=>{
  expect([2,3,5,7,9].map(n=>dragonIds(mage(n)).length)).toEqual([0,4,6,8,10]);
  for(const id of dragonIds(mage(9)))expect(BUILTIN_CONTENT.spells.filter(s=>s.id===id),id).toHaveLength(1);
  expect(book({...mage(5),sorceryChoices:["fly","shield"]},"prepared").chosen).toEqual(["shield"]);
});
it("adds only Sorcerer levels to HP and excludes armor",()=>{
  const c:Character={...mage(6),level:8,classLevels:[{classId:"sorcerer",level:6},{classId:"fighter",level:2}]};
  const base={...c,subclasses:{}};
  expect(sheet(c).hitPoints.max-sheet(base).hitPoints.max).toBe(6);
  expect(sheet(c).armorClass).toBe(16);
  expect(sheet({...c,wearingArmor:true}).armorClass).toBe(sheet({...base,wearingArmor:true}).armorClass);
  expect(()=>sheet(mage(2))).toThrow(/3\. szinttől/);
  expect(sheet({...mage(2),subclasses:{}}).armorClass).toBe(12);
});
it("checks element and level for resistance and damage",()=>{
  const c:Character={...mage(6),dragonElement:"fire"};
  expect(sheet(c).damageResistances).toContain("fire");
  expect(affinity(c,"tűz")).toBe(true);
  expect(affinity(c,"hideg")).toBe(false);
  expect(affinity({...mage(5),dragonElement:"fire"},"fire")).toBe(false);
});
it("persists flight and spends three points only to restore a use",()=>{
  const c=wings(mage(14),"activate");
  expect(c.turnActionUsage?.bonusAction).toBe(true);
  const a=normalizeCharacter(c,[BUILTIN_CONTENT])!;
  expect(sheet(a).flySpeed).toBe(60);
  const b=wings(a,"dismiss");
  expect(sheet(b).flySpeed).toBeUndefined();
  expect(wings(b,"activate")).toBe(b);
  expect(wings(b,"restore").sorcerySpent).toBe(3);
  const low={...b,sorcerySpent:12};
  expect(wings(low,"restore")).toBe(low);
  const short=applyRest(a,sheet(a),"short");
  expect(short.wingsSpent).toBe(true);
  expect(short.wingRounds).toBe(0);
  expect(applyRest(short,sheet(short),"long").wingsSpent).toBe(false);
});
it("keeps brief summoning independent of the daily free use",()=>{
  const id="summon-dragon";
  expect(companion(mage(17),id,true,true)).toBeNull();
  const c={...mage(18),dragonSummonSpent:true};
  expect(companion(c,id,true,false)).toBeNull();
  expect(companion(c,id,false,true)?.concentration).toBe(false);
  const rested=applyRest(c,sheet(c),"long");
  expect(companion(rested,id,true,false)?.duration).toBe("1 óra");
  expect(companion(rested,id,true,true)?.duration).toBe("1 perc");
});
