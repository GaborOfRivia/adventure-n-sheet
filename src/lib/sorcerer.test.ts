import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {sorcererList} from "./sorcerer-list";
import {mageTargets,book,learn,points,convert,restore,awaken,quote,innateId,mageKit,meta} from "./sorcerer";

const mage=(level:number):Character=>({...defaultCharacter(),classId:"sorcerer",level,classLevels:[{classId:"sorcerer",level}],subclasses:{},conditions:[],hp:{current:20,max:20,temp:0},equipment:[],attacks:[],turnActionUsage:{action:false,bonusAction:false,reaction:false}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
it("resolves all 150 PHB Sorcerer spells exactly once",()=>{
 expect(new Set(sorcererList.flat()).size).toBe(150);
 sorcererList.forEach((list,level)=>list.forEach(id=>{
  const matches=BUILTIN_CONTENT.spells.filter(s=>s.id===id&&s.level===level&&s.classIds?.includes("sorcerer"));
  expect(matches,id).toHaveLength(1);
 }));
});
it("scales all twenty levels, including the two preparation plateaus",()=>{
 const limits=[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
 for(let n=1;n<=20;n++){
  const c=mage(n);
  expect(book(c,"prepared").limit).toBe(limits[n-1]);
  expect(book(c,"meta").limit).toBe(n<2?0:n<10?2:n<17?4:6);
  expect(book(c,"cantrip").limit).toBe(n<4?4:n<10?5:6);
  expect(points(c)).toBe(n===1?0:n);
  expect(sheet(c).spellSlots.at(-1)?.level).toBe(Math.min(9,Math.ceil(n/2)));
 }
});
it("keeps slot creation above base capacity until long rest",()=>{
 const c=mage(5),slot=sheet(c).spellSlots[2];
 const a=convert(c,slot,true);
 expect(points(a)).toBe(0);
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(sheet(a).spellSlots[2].current).toBe(3);
 const b=normalizeCharacter(a,[BUILTIN_CONTENT])!;
 const short=applyRest(b,sheet(b),"short");
 expect(sheet(short).spellSlots[2].max).toBe(3);
 const long=applyRest(short,sheet(short),"long");
 expect(sheet(long).spellSlots[2].current).toBe(2);
 expect(points(long)).toBe(5);
});
it("exchanges slots without a bonus action and caps restoration",()=>{
 const c={...mage(5),sorcerySpent:4};
 const a=convert(c,sheet(c).spellSlots[1],false);
 expect(points(a)).toBe(3);
 expect(a.turnActionUsage?.bonusAction).toBe(false);
 expect(sheet(a).spellSlots[1].current).toBe(2);
 const b=restore(c);
 expect(points(b)).toBe(3);
 expect(restore(b)).toBe(b);
});
it("spends two points for exhausted Innate Sorcery only from level seven",()=>{
 expect(sheet(mage(1)).resources.find(x=>x.id===innateId)?.current).toBe(2);
 const c={...mage(6),resources:{featureUses:{[innateId]:0}}};
 expect(awaken(c)).toBe(c);
 const high=awaken({...mage(7),resources:c.resources});
 expect(high.innateRounds).toBe(10);
 expect(points(high)).toBe(5);
});
it("limits replacements by group and level",()=>{
 const c=learn(mage(3),"prepared","shield");
 expect(learn(c,"prepared","wish")).toBe(c);
 const b=learn(c,"prepared","misty-step","shield");
 expect(learn(b,"prepared","shield","misty-step")).toBe(b);
 expect(book(b,"prepared").chosen).toEqual(["misty-step"]);
});
it("budgets the two-option and free Metamagic upgrades separately",()=>{
 expect(meta.length).toBe(10);
 const c={...mage(20),sorceryChoices:["meta:quick","meta:subtle"],fighterChampionTurnStarted:true};
 expect(quote(c,["quick","subtle"]).valid).toBe(false);
 const active={...c,innateRounds:10};
 expect(quote(active,["quick","subtle"])).toEqual({cost:1,free:true,valid:true});
 expect(quote({...active,sorceryFree:true},["quick","subtle"]).cost).toBe(3);
});
it("persists one starting package",()=>{
 const a=mageKit(mage(1),"A");
 expect(a.attacks.length).toBe(3);
 expect(a.equipment?.length).toBe(5);
 expect(mageKit(a,"B")).toBe(a);
});

it("retains the additional Twinned Spell target on concentration spells",()=>{
 expect(mageTargets("hold-person",2,3)).toBe(2);
 expect(mageTargets("banishment",4,6)).toBe(3);
 expect(mageTargets("chain-lightning",6,7)).toBe(5);
 expect(mageTargets("fireball",3,4)).toBeUndefined();
});
