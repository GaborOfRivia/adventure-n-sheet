import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character,type Attack} from "./character";
import {SPELLS} from "./rules";
import {spellDamageFormulaAtLevel,spellRollOptionFormulaAtLevel} from "./engine";
import {arrowImpact,firesQuiver,remainingShots,fireShot,resetShots} from "./rangerShots";
const spell=(id:string)=>SPELLS.find(s=>s.id===id)!;
const bow:Attack={id:"bow",name:"Íj",ability:"dex",weaponId:"longbow",attackType:"ranged",proficient:true,bonus:0,damage:"1d8",damageType:"szúró"};
function hero():Character{
 const c=defaultCharacter();
 return {...c,hp:{...c.hp,current:1},combatActive:true,fighterChampionTurnStarted:true,
   turnActionUsage:{action:false,bonusAction:true,reaction:false},
   concentrationSpell:{spellId:"swift-quiver",name:"Gyors tegez",quiverShots:2,remainingSeconds:60}};
}
it("keeps the area spells separate and halves force damage on Dex saves",()=>{
 for(const id of ["conjure-barrage","conjure-volley"]){
   expect(spell(id)).toMatchObject({damageType:"erő",saveOrAttack:{ability:"dex"},saveSuccess:"half"});
 }
 expect(spellDamageFormulaAtLevel(spell("conjure-barrage"),5)).toBe("5d8+1d8+1d8");
 expect(spellDamageFormulaAtLevel(spell("conjure-volley"),5)).toBe("8d8");
});
it("scales both lightning rolls independently, halving only the initial roll on a miss",()=>{
 const a=spell("lightning-arrow");
 expect(arrowImpact(17,true)).toBe(8);
 expect(arrowImpact(17,false)).toBe(17);
 expect(a.secondaryDamage).toMatchObject({saveAbility:"dex",saveSuccess:"half",damageType:"villám"});
 for(let n=3;n<=5;n++){
   expect(spellDamageFormulaAtLevel(a,n)).toBe("4d8"+"+1d8".repeat(n-3));
   expect(spellRollOptionFormulaAtLevel({...a.secondaryDamage!,id:"burst",label:"burst"},n)).toBe("2d8"+"+1d8".repeat(n-3));
 }
});
it("allows bolts and arrows only",()=>{
 expect(firesQuiver(bow)).toBe(true);
 expect(firesQuiver({...bow,weaponId:"light-crossbow"})).toBe(true);
 expect(firesQuiver({...bow,weaponId:"sling"})).toBe(false);
});
it("shares two shots across weapons and reloads without spending the Attack action",()=>{
 const c=hero();
 expect(remainingShots(c)).toBe(2);
 const first=normalizeCharacter({...c,...fireShot(c,bow)})!;
 expect(first.concentrationSpell?.quiverShots).toBe(1);
 const second={...first,...fireShot(first,{...bow,weaponId:"light-crossbow"})};
 expect(second.concentrationSpell?.quiverShots).toBe(0);
 expect(second.turnActionUsage?.action).toBe(false);
 expect(fireShot(second,bow)).toEqual({});
});
it("requires a fresh bonus action on later turns and stops at loss of concentration",()=>{
 const c=hero();
 const next={...c,...resetShots(c)};
 expect(remainingShots(next)).toBe(0);
 next.turnActionUsage={action:true,bonusAction:false,reaction:false};
 expect(remainingShots(next)).toBe(2);
 expect(fireShot(next,bow).turnActionUsage).toMatchObject({action:true,bonusAction:true});
 expect(remainingShots({...next,concentrationSpell:undefined})).toBe(0);
 expect(remainingShots({...next,fighterChampionTurnStarted:false})).toBe(0);
});
