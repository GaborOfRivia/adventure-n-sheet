import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {adjustHitPoints} from "./adjust-hit-points";
import {BUILTIN_CONTENT as rules} from "./content";
import {chooseBlood,mutate,tickMutation} from "./mutagenist";
import {workshop} from "./brewing";

function hero(n=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],
  subclasses:{alchemist:"mutagenist"},hp:{current:20,max:40,temp:0},
  abilities:{...c.abilities,str:20,dex:15,con:15},backgroundBoosts:[],equipment:[],conditions:[]};
}
const sheet=(c:Character)=>deriveSheet(c,rules);
const next=(c:Character)=>({...c,turnActionUsage:undefined});
it("raises Dexterity, initiative and speed for ten rounds and grants training",()=>{
 const c:Character={...hero(10),mutation:{skill:"acrobatics"}};
 const d=sheet(c),used=mutate(c,"dex",15,"climb");
 const saved=normalizeCharacter(used,[rules])!;
 expect(saved.mutation?.self?.rounds).toBe(10);
 expect(sheet(used).abilities.dex.score).toBe(18);
 expect(sheet(used).initiative).toBe(d.initiative+2);
 expect(sheet(used).speed).toBe(d.speed+10);
 expect(sheet(used).climbSpeed).toBe(d.speed+10);
 expect(sheet(used).skills.acrobatics.proficiency).toBeGreaterThan(0);
 expect(mutate(used,"str",15)).toBe(used);
 expect(tickMutation(saved,9).mutation?.self?.rounds).toBe(1);
 expect(sheet(tickMutation(used,10)).speed).toBe(d.speed);
});
it("expires only the remaining temporary HP, without changing ordinary HP",()=>{
 const c=hero(7),used=mutate(c,"con",15);
 expect(used.hp.temp).toBe(14);
 expect(sheet(used).hitPoints.max).toBe(sheet(c).hitPoints.max);
 const hurt=adjustHitPoints(used,40,"damage",5);
 expect(hurt.hp.temp).toBe(9);
 expect(tickMutation(hurt,10).hp).toEqual(c.hp);
 expect(mutate(next(hurt),"str",15).hp.temp).toBe(0);
 const replaced={...hurt,hp:{...hurt.hp,temp:19}};
 expect(tickMutation(replaced,10).hp.temp).toBe(19);
 expect(applyRest(hurt,sheet(hurt),"short").hp.temp).toBe(0);
});
it("spends one reagent per ally, preserving independent durations",()=>{
 const low=hero(5);
 expect(mutate(low,"str",15,undefined,"Társ")).toBe(low);
 const c=hero(6);
 expect(mutate(c,"str",15,"arms")).toBe(c);
 const self=mutate(c,"str",15);
 const shared=mutate(next(tickMutation(self,3)),"dex",15,undefined,"Társ");
 expect(workshop(shared,0).stock).toBe(11);
 const again=next(shared);
 expect(mutate(again,"str",15,undefined,"Másik")).toBe(again);
 const later=tickMutation(again,7);
 expect(later.mutation?.self).toBeUndefined();
 expect(later.mutation?.shared?.rounds).toBe(3);
 expect(tickMutation(later,3).mutation?.shared).toBeUndefined();
});
it("caps normal and enhanced mutagens and permits blood changes after long rest only",()=>{
 const c=hero();
 expect(sheet(mutate(c,"str",15)).abilities.str.score).toBe(23);
 const blood=chooseBlood(c,"str");
 expect(sheet(blood).abilities.str.score).toBe(22);
 expect(sheet(mutate(blood,"str",15,"elastic")).abilities.str.score).toBe(25);
 const short=applyRest(blood,sheet(blood),"short");
 expect(chooseBlood(short,"con")).toBe(short);
 const rested=applyRest(blood,sheet(blood),"long");
 const con=chooseBlood(rested,"con");
 expect(sheet(con).abilities.str.score).toBe(20);
 expect(sheet(con).abilities.con.score).toBe(17);
 expect(sheet(con).hitPoints.max).toBe(sheet(c).hitPoints.max+14);
});
it("grants both physical skills even for a legacy single selection",()=>{
 for(const skill of [undefined,"acrobatics","athletics"] as const){
  const d=sheet({...hero(3),mutation:{skill}});
  expect(d.skills.athletics.proficiency).toBeGreaterThan(0);
  expect(d.skills.acrobatics.proficiency).toBeGreaterThan(0);
 }
});
