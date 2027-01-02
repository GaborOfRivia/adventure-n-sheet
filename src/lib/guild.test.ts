import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {learn,sever,strikeItem} from "./guild";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],subclasses:{craftsman:"arcane-maester"},equipment:[{id:"ring",magic:true,attuned:true,name:"Gyűrű",quantity:1,slot:"ring",weight:0,equipped:false}],hp:{current:10,max:10,temp:0}},[rules])!;
}
it("grants True Strike, two different choices and one swap per level",()=>{
 const [a,b,d,t]=["light","fire-bolt","mage-hand","true-strike"].map(id=>rules.spells.find(x=>x.id===id)!);
 const c=learn(learn(hero(3),0,a),1,b);
 expect(deriveSheet(c,rules).spells.map(x=>x.id)).toEqual(expect.arrayContaining([a.id,b.id,t.id]));
 expect(learn(c,0,d)).toBe(c);
 const next={...hero(4),guildChoices:c.guildChoices,guildChoiceLevel:3};
 expect(learn(next,0,b)).toBe(next);
 expect(learn(next,0,t)).toBe(next);
 const swapped=learn(next,0,d);
 expect(swapped.guildChoices).toEqual([d.id,b.id]);
 expect(learn(swapped,1,a)).toBe(swapped);
});
it("severs once per reaction and recovers slots on either rest",()=>{
 const low=hero(9);
 expect(sever(low,"ring")).toBe(low);
 const c=hero(10),before=deriveSheet(c,rules);
 const a=normalizeCharacter(sever(c,"ring"),[rules])!;
 expect(a.equipment?.[0].attuned).toBe(false);
 expect(a.turnActionUsage?.reaction).toBe(true);
 expect(a.severedSlots).toBe(1);
 const sheet=deriveSheet(a,rules);
 expect(sheet.armorClass).toBe(before.armorClass+before.abilities.int.modifier);
 expect(deriveSheet({...a,guildShield:false},rules).armorClass).toBe(before.armorClass);
 for(const rest of ["short","long"] as const)expect(applyRest(a,sheet,rest).severedSlots).toBe(0);
});

it("only recharges selected dawn items on one short rest per long rest",()=>{
 const c=hero(14);
 const ready=normalizeCharacter({...c,abilities:{...c.abilities,int:12},equipment:["a","b"].map(id=>({...c.equipment![0],id,dawn:{max:5,left:3,gain:3,selected:true}}))},[rules])!;
 const first=applyRest(ready,deriveSheet(ready,rules),"short");
 expect(first.equipment?.map(x=>x.dawn?.left)).toEqual([5,3]);
 expect(first.guildRechargeUsed).toBe(true);
 const second=applyRest({...ready,guildRechargeUsed:true},deriveSheet(ready,rules),"short");
 expect(second.equipment?.[0].dawn?.left).toBe(3);
 const reset=applyRest(second,deriveSheet(second,rules),"long");
 expect(reset.guildRechargeUsed).toBe(false);
 expect(reset.equipment?.[0].dawn?.left).toBe(3);
});

it("replaces a single attack with a magic item and accounts for charges",()=>{
 const c=hero(6),a={...c,equipment:c.equipment!.map(x=>({...x,dawn:{max:4,left:2,gain:1,selected:false}}))};
 expect(strikeItem(a,"ring",3)).toBe(a);
 const b=strikeItem(a,"ring",1);
 expect(b.equipment?.[0].dawn?.left).toBe(1);
 expect(b.turnActionUsage?.action).toBe(true);
 expect(strikeItem(b,"ring",1)).toBe(b);
});
