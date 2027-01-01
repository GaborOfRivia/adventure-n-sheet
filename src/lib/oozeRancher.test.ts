import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {options} from "./bombRolls";
import {incoming} from "./madBomber";
import {craft,workshop} from "./brewing";
import {restoreIntercept,advanceRanch,bottleOoze,empathy,harmOoze,intercept,kinds,releaseOoze,remaining,species} from "./oozeRancher";
function hero(n=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],subclasses:{alchemist:"ooze-rancher"},
 abilities:{...c.abilities,int:16},hp:{current:40,max:40,temp:0}};
}
const rest=(c:Character,long=false)=>applyRest(c,deriveSheet(c,rules),long?"long":"short");
it("tracks acid resistance, the free formula and per-attacker empathy",()=>{
 const c=hero(3);
 expect(deriveSheet(c,rules).damageResistances).toContain("acid");
 expect(incoming(c,"acid",9)).toBe(4);
 expect(options(c).find(x=>x.id==="acid")).toMatchObject({die:8,type:"sav"});
 expect(options({...c,bombFormulas:["acid"]}).filter(x=>x.id==="acid")).toHaveLength(1);
 const saved=normalizeCharacter(empathy(c,"A"),[rules])!;
 expect(empathy(saved,"A")).toBe(saved);
 expect(advanceRanch(saved,86400)?.immune).toEqual([]);
});
it("unlocks each bottle at its own level and charges its listed cost",()=>{
 for(const id of kinds){
  const s=species[id],low=hero(s.level-1);
  expect(bottleOoze(low,id)).toBe(low);
  const c=bottleOoze(hero(s.level),id);
  expect(workshop(c,0).stock).toBe(2*s.level-s.cost);
  expect(rest(c).ranch?.bottles).toHaveLength(1);
  expect(rest(c,true).ranch?.bottles).toHaveLength(0);
 }
 const c=hero();
 expect(bottleOoze(c,"gray")).toBe(c);
});
it("allows only one active companion for up to an hour",()=>{
 const c=bottleOoze(bottleOoze(hero(13),"gray"),"cube");
 const a=releaseOoze(c,0);
 expect(releaseOoze(a,0)).toBe(a);
 const b=normalizeCharacter(releaseOoze({...a,turnActionUsage:undefined},0),[rules])!;
 expect(b.ranch?.active?.kind).toBe("cube");
 expect(b.ranch?.bottles).toHaveLength(0);
 expect(advanceRanch(b,6)?.active?.seconds).toBe(3594);
 expect(rest(b).ranch?.active).toBeUndefined();
});
it("prioritizes elemental healing over immunity, caps HP and handles ordinary resistances",()=>{
 const c=releaseOoze(bottleOoze(hero(),"black","sav"),0);
 const hurt=harmOoze(c,20,"egyéb");
 expect(harmOoze(hurt,11,"sav").ranch?.active?.hp).toBe(53);
 expect(harmOoze(hurt,100,"sav").ranch?.active?.hp).toBe(68);
 expect(harmOoze(hurt,100,"villám").ranch?.active?.hp).toBe(48);
 const gray=releaseOoze(bottleOoze(hero(6),"gray"),0);
 expect(harmOoze(gray,9,"tűz").ranch?.active?.hp).toBe(18);
 expect(harmOoze(gray,22,"egyéb").ranch?.active).toBeUndefined();
});
it("spends a reaction and restores the daily counter only after long rest",()=>{
 const c=hero(10),d=deriveSheet(c,rules),int=d.abilities.int.modifier;
 const used=intercept(c,int);
 expect(intercept(used,int)).toBe(used);
 expect(remaining(rest(used),int)).toBe(int-1);
 expect(remaining(rest(used,true),int)).toBe(int);
});
it("shares slots between potions and bottles in either crafting order",()=>{
 const brew=(c:Character)=>craft(c,1,{type:"brew",id:"heal"});
 const full=brew(hero(8));
 expect(bottleOoze(full,"cube",undefined,1)).toBe(full);
 const bottled=bottleOoze(hero(8),"cube",undefined,1);
 expect(brew(bottled)).toBe(bottled);
 expect(brew(releaseOoze(bottled,0)).alchemistPotions).toEqual(["heal"]);
});
it("restores one interception for two reagents without resetting reaction",()=>{
 const c=intercept(hero(10),3),next=restoreIntercept(c,3);
 expect(remaining(next,3)).toBe(3);
 expect(workshop(next,3).stock).toBe(18);
 expect(next.turnActionUsage?.reaction).toBe(true);
 expect(restoreIntercept(next,3)).toBe(next);
});
