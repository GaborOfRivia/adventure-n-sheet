import {book} from "./sorcerer";
import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {clockMove,clockIds,spendWard,tranceTotal} from "./clockwork";

const mage=(level:number):Character=>({...defaultCharacter(),classId:"sorcerer",level,
  classLevels:[{classId:"sorcerer",level}],subclasses:{sorcerer:"clockwork-sorcery"},
  conditions:[],hp:{current:20,max:20,temp:0},turnActionUsage:{action:false,bonusAction:false,reaction:false}});
it("resolves all ten spells at their unlock levels",()=>{
  expect([2,3,5,7,9].map(n=>clockIds(mage(n)).length)).toEqual([0,4,6,8,10]);
  for(const id of clockIds(mage(9)))expect(BUILTIN_CONTENT.spells.filter(s=>s.id===id),id).toHaveLength(1);
  expect(clockIds({...mage(9),subclasses:{}})).toEqual([]);
});
it("limits reactions even with negative Charisma",()=>{
  const a=clockMove(mage(3),"balance",-1);
  expect(a.turnActionUsage?.reaction).toBe(true);
  expect(clockMove(a,"balance",4)).toBe(a);
  const b={...a,turnActionUsage:mage(3).turnActionUsage};
  expect(clockMove(b,"balance",-1)).toBe(b);
});
it("persists one ward through a short rest only",()=>{
  const a=mage(6);
  expect(clockMove(a,"ward",3,6)).toBe(a);
  const b=clockMove(a,"ward",3,5,"Pajzs");
  expect(b.sorcerySpent).toBe(5);
  expect(spendWard(b,6)).toBe(b);
  const c=normalizeCharacter(spendWard(b,2),[BUILTIN_CONTENT])!;
  const short=applyRest(c,deriveSheet(c,BUILTIN_CONTENT),"short");
  expect(short.orderWard).toEqual({target:"Pajzs",dice:3});
  expect(applyRest(short,deriveSheet(short,BUILTIN_CONTENT),"long").orderWard).toBeUndefined();
});
it("charges restoration separately from activation",()=>{
  const a=clockMove(mage(18),"trance",2);
  expect(a.orderRounds).toBe(10);
  expect(tranceTotal(6,2)).toBe(14);
  expect(tranceTotal(18,14)).toBe(18);
  const b=clockMove(a,"restoreTrance",2);
  expect(b.sorcerySpent).toBe(5);
  expect(clockMove(b,"trance",2)).toBe(b);
  const d=clockMove(b,"cavalcade",2);
  expect(clockMove(d,"restoreCavalcade",2).sorcerySpent).toBe(12);
  expect(clockMove({...d,sorcerySpent:12},"restoreCavalcade",2).cavalcadeSpent).toBe(true);
});

it("frees a manual selection when the subclass grants it",()=>{
  const c={...mage(5),sorceryChoices:["dispel-magic","shield"]};
  expect(book(c,"prepared").chosen).toEqual(["shield"]);
  expect(book(c,"prepared").ids).not.toContain("dispel-magic");
  expect(book(c,"prepared").limit).toBe(9);
});
