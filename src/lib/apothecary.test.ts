import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest,resolveRollMode} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {concentrated,endMedication,healDose,painBomb,painKey,raiseDead,transmute} from "./apothecary";
function hero(n=14):Character{
 const c=defaultCharacter();
 return {...c,classId:"alchemist",level:n,classLevels:[{classId:"alchemist",level:n}],subclasses:{alchemist:"apothecary"},
 abilities:{...c.abilities,int:16},hp:{current:40,max:40,temp:0},alchemistPotions:["heal","superior"]};
}
it("adds physician training, grants temp HP and restores uses on long rest",()=>{
 const c=hero(3),d=deriveSheet(c,rules),int=d.abilities.int.modifier;
 expect(d.skills.medicine.proficiency).toBe(1);
 expect(d.skills.medicine.bonus).toBe(d.abilities.wis.modifier+d.proficiencyBonus+Math.max(1,int));
 const next=painBomb(c,int,2,2,12,true);
 expect(next.hp.temp).toBe(15);
 expect(next.resources?.featureUses?.["alchemist.reagents"]).toBe(4);
 expect(painBomb(next,int,2,1,7,true)).toBe(next);
 const sheet=deriveSheet(next,rules);
 expect(applyRest(next,sheet,"short").resources?.featureUses?.[painKey]).toBe(int-1);
 expect(applyRest(next,sheet,"long").resources?.featureUses?.[painKey]).toBe(int);
 expect(painBomb(c,0,2,3,15,true)).toBe(c);
 expect(painBomb({...c,hp:{...c.hp,temp:19}},0,2,0,0,true).hp.temp).toBe(19);
});
it("maximizes only the lowest half and allows self-medication at full health",()=>{
 expect(concentrated([4,1,3,2])).toBe(5);
 const c=healDose({...hero(10),fighterChampionTurnStarted:true},0,"heal","drink",9,40);
 expect(c.hp.current).toBe(40);
 expect(c.medicationEnds).toBe(2);
 expect(endMedication(c)).toBe(1);
 expect(endMedication({...c,medicationEnds:1})).toBe(0);
 expect(resolveRollMode(deriveSheet(c,rules).rollAdjustments,"save.wis","normal")).toBe("advantage");
 expect(healDose(hero(9),0,"heal","drink",9,40).medicationEnds).toBeFalsy();
 expect(healDose(hero(),0,"heal","give",9,40).medicationEnds).toBeFalsy();
});
it("consumes one dose and heals from zero on reaction",()=>{
 const c:Character={...hero(),discoveries:["toss","restore"],hp:{current:0,max:40,temp:0},conditions:["unconscious"],alchemistPotions:["heal:0:double"]};
 const next=healDose(c,0,"heal:0:double","reaction",8,40);
 expect(next.hp.current).toBe(8);
 expect(next.conditions).not.toContain("unconscious");
 expect(next.alchemistPotions).toEqual(["heal:0:partial"]);
 expect(next.turnActionUsage?.reaction).toBe(true);
});
it("keeps the resurrection potion across saves and long rests",()=>{
 const low=hero(13);
 expect(transmute(low,1,"superior")).toBe(low);
 const c=normalizeCharacter(transmute(hero(),1,"superior"),[rules])!;
 expect(c.alchemistPotions).toEqual(["heal"]);
 const rested=applyRest(c,deriveSheet(c,rules),"long");
 expect(rested.resurrectionPotions).toBe(1);
 expect(rested.alchemistPotions).toEqual([]);
 const used=raiseDead(rested);
 expect(used.resurrectionPotions).toBe(0);
 expect(used.turnActionUsage?.bonusAction).toBe(true);
 expect(raiseDead(used)).toBe(used);
});
