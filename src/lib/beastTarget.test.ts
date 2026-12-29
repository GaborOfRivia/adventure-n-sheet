import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {inReach,beastMark,companionStats,beastTick} from "./primalBeast";
import {share,summon} from "./beastActions";
import {mark} from "../components/RangerPowers";

function hero():Character{
 const c=defaultCharacter();
 return {...c,classId:"ranger",level:15,classLevels:[{classId:"ranger",level:15}],subclasses:{ranger:"beast-master"},
 hp:{...c.hp,current:10},companion:{name:"Farkas",form:"land",damage:"szúró",lost:0,token:"wolf",pending:true,victimId:"b",victimName:"Goblin"}};
}
it("rejects unknown and out of reach positions",()=>{
 expect([0,5,5.01,NaN,undefined,-1,Infinity].map(inReach)).toEqual([true,true,false,false,false,false,false]);
});
it("distinguishes two goblins, including after reload and moving the mark",()=>{
 const a=mark(hero(),{id:"a",name:"Goblin",distance:20},"free");
 expect(beastMark(a)).toBe(false);
 const b=mark({...a,turnActionUsage:undefined},{id:"b",name:"Goblin",distance:15},"move");
 expect(beastMark(normalizeCharacter(b)!)).toBe(true);
 expect(beastMark({...b,companion:{...b.companion!,marked:true}})).toBe(false);
 expect(beastTick(b).companion?.victimId).toBeUndefined();
});
it("retains manual confirmation when no token identity is available",()=>{
 const a=mark(hero(),{id:"manual",name:"Goblin",distance:5},"free");
 expect(beastMark(a)).toBeUndefined();
});
it("shares only with living companions within 30 feet",()=>{
 const c=hero();
 expect(share(c,30,"Test")).not.toBe(c);
 expect(share(c,31,"Test")).toBe(c);
 c.companion!.lost=80;
 expect(share(c,0,"Test")).toBe(c);
});
it("limits shared buffs to their own duration and the original companion",()=>{
 const c=hero();
 c.activeSpellEffects=["barkskin","darkvision"].map(spellId=>({spellId,name:spellId,remainingSeconds:60,sharedWithBeast:true}));
 const saved=normalizeCharacter(c)!;
 expect(companionStats(saved,2,5)).toMatchObject({ac:17,darkvision:150});
 expect(companionStats(saved,5,5).ac).toBe(18);
 saved.activeSpellEffects![0].remainingSeconds=0;
 expect(companionStats(saved,2,5)).toMatchObject({ac:15,darkvision:150});
 const replaced=summon({...saved,beastSwap:true},"sea","Hal","szúró");
 expect(companionStats(replaced,2,5).darkvision).toBe(90);
});
