import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {applySurge,bend,canTame,rowFor,surgeTable,tickWild} from "./wildMagic";
import {resolveWild} from "./wildFlow";
const mage=(level:number):Character=>({...defaultCharacter(),classId:"sorcerer",level,
  classLevels:[{classId:"sorcerer",level}],subclasses:{sorcerer:"wild-magic-sorcery"},
  conditions:[],hp:{current:10,max:20,temp:0},turnActionUsage:{action:false,bonusAction:false,reaction:false}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
it("covers every percentile and excludes only the last row from Tamed Surge",()=>{
  expect(surgeTable).toHaveLength(25);
  for(let d=1;d<=100;d++){
    expect(rowFor(d)).toBe(Math.ceil(d/4)-1);
    expect(canTame(mage(18),rowFor(d))).toBe(d<=96);
  }
  expect(rowFor(0)).toBe(-1);
  expect(canTame(mage(17),3)).toBe(false);
});
it("uses one reaction and one point",()=>{
  const a=mage(5);
  expect(bend(a)).toBe(a);
  const b=bend(mage(6));
  expect(b.sorcerySpent).toBe(1);
  expect(bend(b)).toBe(b);
});
it("retains the shield through reload and ends it after ten turns",()=>{
  const a=mage(14);
  let b=normalizeCharacter(applySurge(a,12,"Pajzs",20),[BUILTIN_CONTENT])!;
  expect(sheet(b).armorClass).toBe(sheet(a).armorClass+2);
  for(let i=0;i<10;i++)b={...b,...tickWild(b,20)};
  expect(sheet(b).armorClass).toBe(sheet(a).armorClass);
});
it("caps healing and restores only the lowest missing slot",()=>{
  const c=applySurge(mage(18),2,"",20);
  expect(tickWild(c,13).hp?.current).toBe(13);
  const d=applySurge({...c,resources:{spellSlots:{a:1,b:0}}},24,"",20,0,3,
    [{id:"b",level:3,max:3},{id:"a",level:1,max:4}]);
  expect(d.resources?.spellSlots).toEqual({a:2,b:0});
});
it("resolves forced surges even after a check and recharges the daily choice on long rest",()=>{
  let c={...mage(18),tidesSpent:true,wildChecked:true} as Character;
  resolveWild({c,forced:true,repeat:false,choice:12,max:20,slots:[],ask:()=>true,log:()=>{},update:fn=>{c=fn(c)}});
  expect(c.tidesSpent).toBe(false);
  expect(c.wildShield).toBe(10);
  expect(canTame(c,12)).toBe(false);
  expect(canTame(applyRest(c,sheet(c),"short"),12)).toBe(false);
  expect(canTame(applyRest(c,sheet(c),"long"),12)).toBe(true);
});

it("checks once per turn and lets Controlled Chaos select the second result",()=>{
  let c=mage(14);
  const values=[20,51,10];
  const run=()=>resolveWild({c,forced:false,repeat:false,choice:-1,max:20,slots:[],ask:()=>true,
    log:()=>{},update:fn=>{c=fn(c)},roller:()=>values.shift()!});
  run();
  expect(values).toHaveLength(0);
  expect(c.wildHeal).toBe(10);
  expect(c.wildShield).toBeUndefined();
  expect(run()).toBeUndefined();
  expect(c.wildChecked).toBe(true);
});
it("never chains a repeated 01–04 into a new timer",()=>{
  let c=mage(3);
  resolveWild({c,forced:false,repeat:true,choice:-1,max:20,slots:[],ask:()=>true,
    log:()=>{},update:fn=>{c=fn(c)},roller:()=>4});
  expect(c.wildRepeat).toBeUndefined();
});
it("rolls the mandatory spell subtable even for a chosen result",()=>{
  let c=mage(18);
  const dice:number[]=[];
  const message=resolveWild({c,forced:false,repeat:false,choice:14,max:20,slots:[],ask:()=>true,
    log:()=>{},update:fn=>{c=fn(c)},roller:(_,sides)=>{dice.push(sides);return 2}});
  expect(dice).toEqual([10]);
  expect(message).toContain("Tűzgolyó");
});
