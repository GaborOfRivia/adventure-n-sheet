import {it,expect} from "vitest";
import {defaultCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet,applyRest} from "@/lib/engine";
import {useHands} from "./PaladinHands";

function paladin(level:number):Character{
  return {...defaultCharacter(),classId:"paladin",level,classLevels:[{classId:"paladin",level}],hp:{current:2,max:10,temp:1},conditions:["poisoned","deafened"]};
}
it("pays separately for HP and cleansing and rejects overspending",()=>{
  const one=paladin(1);
  expect(useHands(one,10,1,["poisoned"],true)).toBe(one);
  expect(useHands(one,10,0,["deafened"],true)).toBe(one);
  const c=useHands(paladin(14),10,3,["poisoned","deafened"],true);
  expect(c.hp.current).toBe(5);
  expect(c.conditions).toEqual([]);
  expect(c.resources?.featureUses?.["paladin.lay-on-hands"]).toBe(57);
  const other=useHands(one,10,5,[],false);
  expect(other.hp.current).toBe(2);
  expect(other.resources?.featureUses?.["paladin.lay-on-hands"]).toBe(0);
});
it.each([1,3,10,11,14,20])("scales pools and recovers at paladin level %i",level=>{
  const c=paladin(level);
  const hands="paladin.lay-on-hands",channel="paladin.channel-divinity";
  c.resources={featureUses:{[hands]:0,[channel]:0}};
  const sheet=deriveSheet(c,[BUILTIN_CONTENT]);
  expect(sheet.resources.find(r=>r.id===hands)?.max).toBe(level*5);
  expect(sheet.resources.find(r=>r.id===channel)?.max).toBe(level<3?undefined:level<11?2:3);
  const short=applyRest(c,sheet,"short");
  expect(short.resources?.featureUses?.[hands]).toBe(0);
  if(level>=3)expect(short.resources?.featureUses?.[channel]).toBe(1);
  expect(applyRest(c,sheet,"long").resources?.featureUses?.[hands]).toBe(level*5);
});
