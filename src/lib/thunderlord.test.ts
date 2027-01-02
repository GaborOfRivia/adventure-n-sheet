import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {storm,modify,activate,stormTurn} from "./thunderlord";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"thunderlord"},combatActive:false,hp:{current:10,max:10,temp:0},
 equipment:[{id:"mail",name:"Vért",slot:"armor",masterwork:true,armorClass:16,armorType:"heavy",weight:1,quantity:1,equipped:true}]},[rules])!;
}
it("limits shock by proficiency, remaining charges and own turn",()=>{
 const c=hero(3);
 expect(deriveSheet(c,rules).damageResistances).toContain("lightning");
 expect(activate(c,"shock",3)).toBe(c);
 const b=normalizeCharacter(activate(c,"shock",2),[rules])!;
 expect(storm(b).spent).toBe(2);
 expect(activate(b,"shock")).toBe(b);
 const next={...b,...stormTurn(b,true)};
 expect(activate(next,"shock",2)).toBe(next);
 expect(storm(activate(next,"shock")).spent).toBe(3);
 const lost=modify(b,{cell:"broken",repair:true});
 expect(deriveSheet(lost,rules).damageResistances).not.toContain("lightning");
 const sheet=deriveSheet(lost,rules);
 expect(storm(applyRest(lost,sheet,"short"))).toMatchObject({spent:2,cell:"broken"});
 expect(storm(applyRest(lost,sheet,"long"))).toMatchObject({spent:0,cell:"carried"});
});
it("charges one point per arc and permits no second arc on the same turn",()=>{
 const a=activate(modify(hero(6),{last:15}),"arc");
 expect(storm(a)).toMatchObject({arc:true,spent:1});
 const b=modify(a,{last:9});
 expect(activate(b,"arc")).toBe(b);
});
it("keeps the armor charged until the next end of turn or discharge",()=>{
 const a=activate(hero(10),"static");
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 const b={...a,...stormTurn(a,false)};
 const c={...b,...stormTurn(b,true)};
 expect(storm(c).duration).toBe(1);
 expect(storm(activate(c,"release")).duration).toBe(0);
 expect(storm({...c,...stormTurn(c,false)}).duration).toBe(0);
});
it("costs three points and one bonus action for ten rounds",()=>{
 let c=activate(hero(14),"ball");
 expect(storm(c)).toMatchObject({spent:3,ball:10});
 expect(activate(c,"static")).toBe(c);
 for(let i=0;i<10;i++)c={...c,...stormTurn(c,true)};
 expect(storm(c).ball).toBe(0);
});
