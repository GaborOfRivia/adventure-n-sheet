import {it,expect} from "vitest";
import {defaultCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {tickDivineSense,deriveSheet,applyRest} from "@/lib/engine";
import {paladinPower,nearby,channelPool,smitePayment,smitePool,useHands} from "./PaladinHands";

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

it("matches all 20 levels of the 2024 Paladin spell slot table",()=>{
  const rows=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
  for(let n=1;n<=20;n++){
    expect(deriveSheet(paladin(n),[BUILTIN_CONTENT]).spellSlots.map(s=>s.max)).toEqual(rows[Math.floor((n-1)/2)]);
  }
});
it("shares the bonus action between healing and smiting and rejects incapacitation",()=>{
  const c=paladin(2);
  const healed=useHands(c,10,1,[],true);
  expect(healed.turnActionUsage?.bonusAction).toBe(true);
  expect(smitePayment(healed,undefined,false)).toBeNull();
  const hit=smitePayment(c,undefined,false)!;
  expect(hit.formula).toBe("2d8");
  expect(useHands(hit.next,10,1,[],true)).toBe(hit.next);
  c.conditions=["stunned"];
  expect(useHands(c,10,1,[],true)).toBe(c);
  expect(smitePayment(c,undefined,false)).toBeNull();
  expect(smitePayment(paladin(1),undefined,true)).toBeNull();
});
it("spends one free use per long rest and tracks upcasting separately",()=>{
  const c=paladin(5);
  const hit=smitePayment(c,undefined,true)!;
  expect(hit.formula).toBe("3d8");
  const short=applyRest(hit.next,deriveSheet(hit.next,[BUILTIN_CONTENT]),"short");
  expect(smitePayment(short,undefined,false)).toBeNull();
  const slot=deriveSheet(short,[BUILTIN_CONTENT]).spellSlots[1]!;
  const paid=smitePayment(short,slot,true)!;
  expect(paid.formula).toBe("4d8");
  expect(paid.next.resources?.spellSlots?.[slot.id]).toBe(1);
  expect(paid.next.resources?.featureUses?.[smitePool]).toBe(0);
  expect(smitePayment(short,{...slot,current:0},false)).toBeNull();
  const long=applyRest(paid.next,deriveSheet(paid.next,[BUILTIN_CONTENT]),"long");
  expect(smitePayment(long,undefined,false)?.formula).toBe("2d8");
  expect(long.resources?.spellSlots?.[slot.id]).toBe(2);
});

const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
it("protects all saves at 6, including a minimum bonus and a wider aura at 18",()=>{
  expect(sheet(paladin(5)).paladinAura.active).toBe(false);
  const c=paladin(6);
  c.backgroundBoosts=[];
  c.abilities.cha=16;
  const active=sheet(c);
  const stunned=sheet({...c,conditions:["stunned"]});
  expect(active.paladinAura).toMatchObject({bonus:3,radius:10,courage:false});
  expect(stunned.paladinAura.active).toBe(false);
  for(const key of ["str","dex","con","int","wis","cha"] as const){
    expect(active.savingThrows[key].bonus-stunned.savingThrows[key].bonus).toBe(3);
  }
  c.abilities.cha=8;
  expect(sheet(c).paladinAura.bonus).toBe(1);
  expect(sheet(paladin(17)).paladinAura.radius).toBe(10);
  expect(sheet(paladin(18)).paladinAura.radius).toBe(30);
  expect(nearby([10,10.1,30,31,NaN].map(distance=>({id:String(distance),name:"A",distance})),30)).toHaveLength(3);
});
it("suppresses existing fear without deleting it",()=>{
  const c=paladin(10);
  c.conditions=["frightened"];
  const fear=(x:Character)=>sheet(x).rollAdjustments.some(r=>r.source==="frightened");
  expect(fear(c)).toBe(false);
  expect(c.conditions).toContain("frightened");
  expect(fear({...c,conditions:["frightened","incapacitated"]})).toBe(true);
  expect(fear({...paladin(9),conditions:["frightened"]})).toBe(true);
});
it("shares Channel Divinity between sense and abjure, but not with cleric",()=>{
  const c=paladin(9);
  c.resources={featureUses:{"cleric.channel-divinity":1}};
  const sense=paladinPower(c,"divine-sense");
  expect(sense.turnActionUsage?.bonusAction).toBe(true);
  expect(tickDivineSense(sense)).toBe(99);
  expect(tickDivineSense({...sense,conditions:["unconscious"]})).toBe(0);
  expect(paladinPower(sense,"divine-sense")).toBe(sense);
  expect(paladinPower(sense,"abjure-foes",3,2)).toBe(sense);
  const used=paladinPower(sense,"abjure-foes",2,2);
  expect(used.turnActionUsage?.action).toBe(true);
  expect(used.resources?.featureUses).toMatchObject({[channelPool]:0,"cleric.channel-divinity":1});
  const short=applyRest(used,sheet(used),"short");
  expect(short.paladinSenseRounds).toBe(0);
  expect(short.resources?.featureUses?.[channelPool]).toBe(1);
  expect(paladinPower({...short,resources:used.resources},"abjure-foes",1,0).turnActionUsage?.action).toBe(false);
});
it("charges only the action and free steed use, restoring it after a long rest",()=>{
  const c=paladin(5);
  const used=paladinPower(c,"faithful-steed");
  expect(used.turnActionUsage?.action).toBe(true);
  expect(used.resources?.spellSlots).toEqual(c.resources?.spellSlots);
  const short=applyRest(used,sheet(used),"short");
  expect(paladinPower(short,"faithful-steed")).toBe(short);
  const long=applyRest(short,sheet(short),"long");
  expect(paladinPower(long,"faithful-steed")).not.toBe(long);
});
