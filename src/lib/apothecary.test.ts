import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest,resolveRollMode} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {concentrated,quickHealer,healDose,painBomb,painKey,raiseDead,reviveWithPotion} from "./apothecary";
function hero(n=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],subclasses:{alchemist:"apothecary"},
 abilities:{...c.abilities,int:16},hp:{current:40,max:40,temp:0},alchemistPotions:["heal","superior"]};
}
it("adds physician training, grants temp HP and restores uses on long rest",()=>{
 const c=hero(3),d=deriveSheet(c,rules),int=d.abilities.int.modifier;
 expect(d.skills.medicine.proficiency).toBe(1);
 expect(d.skills.medicine.bonus).toBe(d.abilities.wis.modifier+d.proficiencyBonus+Math.max(1,int));
 const next=painBomb(c,int,2,1,7,true);
 expect(next.hp.temp).toBe(10);
 expect(next.resources?.featureUses?.["alchemist.reagents"]).toBe(5);
 expect(painBomb(next,int,2,1,7,true)).toBe(next);
 const sheet=deriveSheet(next,rules);
 expect(applyRest(next,sheet,"short").resources?.featureUses?.[painKey]).toBe(int-1);
 expect(applyRest(next,sheet,"long").resources?.featureUses?.[painKey]).toBe(int);
 expect(painBomb(c,0,2,3,15,true)).toBe(c);
 expect(painBomb({...c,hp:{...c.hp,temp:19}},0,2,0,0,true).hp.temp).toBe(19);
});
it("grants Miracle Serum only for actual healing from level 14",()=>{
 expect(concentrated([4,1,3,2])).toBe(5);
 const hurt=(n:number)=>({...hero(n),hp:{current:31,max:40,temp:0}});
 const c=healDose(hurt(14),0,"heal","drink",9,40);
 expect(c.hp.current).toBe(40);
 expect(c.miracleSerum).toBe(true);
 for(const target of ["attack","skill.medicine","save.wis","initiative"])
  expect(resolveRollMode(deriveSheet(c,rules).rollAdjustments,target,"normal")).toBe("advantage");
 expect(healDose(hurt(13),0,"heal","drink",9,40).miracleSerum).toBeFalsy();
 expect(healDose(hero(),0,"heal","drink",9,40).miracleSerum).toBeFalsy();
 expect(healDose(hurt(14),0,"heal","give",9,40).miracleSerum).toBeFalsy();
 expect(quickHealer(c)).toBe(c);
 expect(quickHealer(hero(3)).turnActionUsage?.bonusAction).toBe(true);
});
it("consumes one dose and heals from zero on reaction",()=>{
 const c:Character={...hero(),discoveries:["toss","restore"],hp:{current:0,max:40,temp:0},conditions:["unconscious"],alchemistPotions:["heal:0:double"]};
 const next=healDose(c,0,"heal:0:double","reaction",8,40);
 expect(next.hp.current).toBe(8);
 expect(next.conditions).not.toContain("unconscious");
 expect(next.alchemistPotions).toEqual(["heal:0:partial"]);
 expect(next.turnActionUsage?.reaction).toBe(true);
});
it("revives directly from one dose starting at level ten",()=>{
 const low=hero(9);
 expect(reviveWithPotion(low,1,"superior")).toBe(low);
 const c=hero(10);
 expect(reviveWithPotion(c,0,"heal")).toBe(c);
 const next=reviveWithPotion({...c,alchemistPotions:["superior:0:double"]},0,"superior:0:double");
 expect(next.alchemistPotions).toEqual(["superior:0:partial"]);
 expect(next.turnActionUsage?.bonusAction).toBe(true);
 expect(next.resurrectionPotions).toBeFalsy();
});
it("keeps previously created resurrection potions through long rests",()=>{
 const c=normalizeCharacter({...hero(),resurrectionPotions:1},[rules])!;
 const rested=applyRest(c,deriveSheet(c,rules),"long");
 expect(rested.resurrectionPotions).toBe(1);
 expect(raiseDead(rested).resurrectionPotions).toBe(0);
});
