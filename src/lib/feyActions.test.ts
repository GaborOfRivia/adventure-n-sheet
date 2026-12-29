import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {beginTwist,resolveTwist,recordDread,dread,passenger,feySpell} from "./feyActions";
import {SPELLS} from "./rules";

function hero(level=15):Character{
 const c=defaultCharacter();
 return {...c,classId:"ranger",level,classLevels:[{classId:"ranger",level}],subclasses:{ranger:"fey-wanderer"},
 hp:{...c.hp,current:10,max:10},conditions:[],linkedMiniId:"hero"};
}
const a={id:"a",name:"Goblin",distance:5},b={...a,id:"b",distance:120};
it("consumes the reaction and keeps the original DC on reload",()=>{
 const c=beginTwist(hero(),a,b,true,17);
 expect(c.turnActionUsage?.reaction).toBe(true);
 expect(beginTwist(c,b,a,false,15)).toBe(c);
 const saved=normalizeCharacter(c)!;
 expect(saved.feyEffects?.[0]).toMatchObject({pending:true,id:"b",dc:17,fear:true});
 expect(resolveTwist(saved,"b",true).feyEffects).toEqual([]);
});
it("counts ten target turns after the initial failure",()=>{
 let c=resolveTwist(beginTwist(hero(),a,b,false,16),"b",false);
 for(let i=10;i>0;i--){
   expect(c.feyEffects?.[0].rounds).toBe(i);
   c=resolveTwist(c,"b",false);
 }
 expect(c.feyEffects).toEqual([]);
});
it("keeps other targets active when a repeated save succeeds",()=>{
 const c=resolveTwist(beginTwist(hero(),a,b,false,14),"b",false);
 const next=beginTwist({...c,turnActionUsage:undefined},b,a,true,14);
 expect(resolveTwist(next,"b",true).feyEffects?.map(e=>e.id)).toEqual(["a"]);
});
it("checks source, victim, and passenger independently",()=>{
 const c=hero();
 expect(beginTwist(c,a,a,true,14)).toBe(c);
 expect(beginTwist(c,{...a,distance:121},b,true,14)).toBe(c);
 expect(passenger(c,[a,b],"a")).toBe(a);
 expect(passenger(c,[{...a,distance:5.1}],"a")).toBeUndefined();
 expect(passenger(hero(14),[a],"a")).toBeUndefined();
});
it("tracks psychic hits per token and scales at 11",()=>{
 const c=recordDread(hero(10),a.id);
 expect(dread(c,b.id)).toBe("1d4");
 expect(dread(c,a.id)).toBe("");
 expect(dread(hero(11),a.id)).toBe("1d6");
});
it("keeps both summon modes independent of payment",()=>{
 const s=SPELLS.find(x=>x.id==="summon-fey")!;
 expect(feySpell(hero(10),s,true)).toBe(s);
 expect(feySpell(hero(),s,true)).toMatchObject({duration:"1 perc",concentration:false,components:{material:false}});
 expect(feySpell(hero(),s,false).concentration).toBe(true);
});
