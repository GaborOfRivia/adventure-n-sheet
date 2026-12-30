import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {book,canTwin,meta,points,reconcileMage,quote,convert} from "./sorcerer";
import {sorcererList} from "./sorcerer-list";
import {rangerCapacity} from "./rangerState";

const subs=["aberrant-sorcery","clockwork-sorcery","draconic-sorcery","wild-magic-sorcery"];
function mage(level:number,sub:string):Character {
 return {...defaultCharacter(),classId:"sorcerer",level,classLevels:[{classId:"sorcerer",level}],
   subclasses:level<3?{}:{sorcerer:sub},equipment:[],conditions:[],hp:{current:10,max:20,temp:0},
   turnActionUsage:{action:false,bonusAction:false,reaction:false}};
}
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
const slots="2 3 42 43 432 433 4331 4332 43331 43332 433321 433321 4333211 4333211 43332111 43332111 433321111 433331111 433332111 433332211".split(" ");
it.each(subs)("checks all levels, spell slot counts, rests and reloads for %s",sub=>{
 for(let n=1;n<=20;n++){
   const c=mage(n,sub);
   c.sorcerySpent=n>=2?1:0;
   const loaded=normalizeCharacter(c,[BUILTIN_CONTENT])!;
   const d=sheet(loaded);
   expect(d.spellSlots.map(x=>x.max).join("")).toBe(slots[n-1]);
   expect(points(applyRest(loaded,d,"short"))).toBe(n===1?0:n-1);
   expect(points(applyRest(loaded,d,"long"))).toBe(n===1?0:n);
   expect(loaded.subclasses?.sorcerer).toBe(n>=3?sub:undefined);
 }
});
it("does not truncate the last choice when a legacy selection became automatic",()=>{
 const c=mage(20,subs[2]);
 const choices=[...sorcererList[0].slice(0,6),"fly",...book(c,"prepared").ids.slice(0,22),...meta.slice(0,6).map(m=>"meta:"+m[0])];
 const saved=normalizeCharacter({...c,sorceryChoices:choices},[BUILTIN_CONTENT])!;
 expect(saved.sorceryChoices).toHaveLength(34);
 expect(saved.sorceryChoices).not.toContain("fly");
 expect(book(saved,"meta").chosen).toHaveLength(6);
});
it("adds only new slots on level-up",()=>{
 const a=mage(2,subs[0]),b=mage(3,subs[0]);
 a.resources={...a.resources,spellSlots:{"spell-slot-1":1}};
 b.resources=a.resources;
 const next=rangerCapacity(a,b,sheet(a),sheet(b));
 expect(sheet(next).spellSlots.map(s=>s.current)).toEqual([2,2]);
});
it("clears foreign powers on all twelve switches without refunding points",()=>{
 for(const from of subs)for(const to of subs)if(from!==to){
   const initial=reconcileMage({...mage(18,from),wingRounds:12,mindRounds:10,orderRounds:4,wildShield:5,sorcerySpent:7});
   const next=reconcileMage({...initial,subclasses:{sorcerer:to}});
   expect([next.wingRounds,next.mindRounds,next.orderRounds,next.wildShield].some(Boolean)).toBe(false);
   expect(points(next)).toBe(11);
 }
});
it("checks creation costs, bonus actions and minimum levels",()=>{
 for(const [i,cost] of [2,3,5,6,7].entries()){
   const n=Math.max(2,2*i+1),c=mage(n,subs[1]),slot=sheet(c).spellSlots[i];
   const before=mage(n-1,subs[1]);
   expect(convert(before,slot,true)).toBe(before);
   const next=convert(c,slot,true);
   expect(next.sorcerySpent).toBe(cost);
   expect(convert(next,slot,true)).toBe(next);
 }
});
it("checks every Metamagic price, exception and twin eligibility",()=>{
 const c={...mage(6,subs[0]),sorceryChoices:["meta:quick","meta:empowered"]};
 for(const [id,,price] of meta)expect(quote({...c,sorceryChoices:["meta:"+id]},[id])).toMatchObject({valid:true,cost:price});
 expect(quote(c,["quick","empowered"]).valid).toBe(true);
 expect(quote(c,["quick","quick"]).valid).toBe(false);
 expect(canTwin("fly",undefined)).toBe(true);
 expect(canTwin("fireball",undefined)).toBe(false);
});
