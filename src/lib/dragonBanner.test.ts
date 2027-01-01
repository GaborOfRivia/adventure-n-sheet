import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character,type Attack} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining} from "./captain";
import {available,dragonMove as move,threshold,trigger,tickDragon,endDragon} from "./dragonBanner";

function hero(level=14):Character{
 return {...defaultCharacter(),classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:{captain:"dragon-banner"},hp:{current:20,max:20,temp:0},conditions:[]};
}
const sword:Attack={id:"test",weaponId:"longsword",attackType:"melee",name:"Kard",ability:"str",bonus:0,proficient:true,damage:"1d8",damageType:"vágó"};
const fist={...sword,weaponId:undefined,id:"monk:unarmed",name:"Pusztakezes csapás"};
const spell={...sword,weaponId:undefined,name:"Varázslat"};
it("chains weapon and unarmed criticals only, down to sixteen",()=>{
 let c=hero(3);
 for(const min of [19,18,17,16,16]){
  expect(threshold(c,sword)).toBe(min);
  expect(threshold(c,fist)).toBe(min);
  expect(threshold(c,spell)).toBe(20);
  c=trigger(c,true);
 }
 expect(threshold(hero(2),sword)).toBe(20);
 expect(threshold({...c,subclasses:{captain:"daggermark"}},sword)).toBe(20);
});
it("persists the chain and resets ten turns after the first event",()=>{
 let c=normalizeCharacter(trigger(hero(),true),[rules])!;
 for(let i=1;i<=10;i++){
  c={...c,dragonBanner:tickDragon(c)};
  if(i===5)c=trigger(c,false);
  expect(threshold(c,sword)).toBe(i===10?19:i>=5?17:18);
 }
});
it("charges rampage on attack even on a miss and limits it to once per turn",()=>{
 const c=trigger(hero(3),false);
 expect(move(c,"rampage")).toBe(c);
 const a=move(trigger(c,true),"rampage",true);
 expect(remaining(a)).toBe(1);
 expect(a.dragonBanner?.extra).toBe(2);
 expect(a.turnActionUsage?.action).toBe(false);
 const b=trigger(move(a,"resolve"),true);
 expect(move(b,"rampage")).toBe(b);
 expect(endDragon(b)?.melee).toBe(false);
 const next=trigger({...b,dragonBanner:tickDragon(b)},true);
 expect(remaining(move(next,"rampage"))).toBe(0);
});
it("recovers all dice once per long rest and uses the bonus action",()=>{
 const c=move(trigger(hero(6),true),"rampage");
 const r=move(c,"recover");
 expect(remaining(r)).toBe(3);
 expect(r.turnActionUsage?.bonusAction).toBe(true);
 expect(available(applyRest(r,deriveSheet(r,rules),"short"),"recover")).toBe(false);
 expect(available(applyRest(r,deriveSheet(r,rules),"long"),"recover")).toBe(true);
});
it("requires a fresh event for each spectacle even after buying a recharge",()=>{
 const c=hero(10);
 expect(move(c,"spectacle")).toBe(c);
 const used=move(trigger(c,false),"spectacle");
 expect(available(used,"spectacle")).toBe(false);
 const restored=move(used,"restore");
 expect(remaining(restored)).toBe(2);
 expect(move(restored,"spectacle")).toBe(restored);
 expect(available(applyRest(used,deriveSheet(used,rules),"short"),"spectacle")).toBe(true);
});
it("refunds both dice once without refunding the bonus action",()=>{
 const low=hero(13);
 expect(move(low,"finish")).toBe(low);
 const paid=move(hero(),"finish");
 expect(remaining(paid)).toBe(2);
 const refunded=move(paid,"refund");
 expect(remaining(refunded)).toBe(4);
 expect(move(refunded,"refund")).toBe(refunded);
 expect(move(refunded,"finish")).toBe(refunded);
 expect(remaining(move(move(paid,"clear"),"refund"))).toBe(2);
});
