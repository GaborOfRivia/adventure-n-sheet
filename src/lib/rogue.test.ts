import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,grantsAbilityScoreImprovement,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {takeRogueKit} from "./rogueKit";
import {assassination,takeAssassinTools,sneak,rogueBonus,rogueDamage,luckId} from "./rogue";
const hero=(level:number):Character=>({...defaultCharacter(),classId:"rogue",level,classLevels:[{classId:"rogue",level}],subclasses:{},conditions:[],hp:{current:20,max:20,temp:0},equipment:[],attacks:[],skills:{stealth:1,acrobatics:1}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
const [dagger,,,bow]=takeRogueKit(hero(1),"A").attacks;
it("scales all 20 levels with the extra feat at 10",()=>{
 for(let n=1;n<=20;n++){
  expect(sneak(hero(n),dagger,"advantage",false,[],false)?.dice).toBe(Math.ceil(n/2));
  expect(grantsAbilityScoreImprovement("rogue",n)).toBe([4,8,10,12,16].includes(n));
 }
});
it("requires a qualifying hit and respects the per-turn lock",()=>{
 const c=hero(5);
 expect(sneak(c,bow,"normal",true,[],false)?.dice).toBe(3);
 expect(sneak(c,bow,"normal",false,[],false)).toBeUndefined();
 expect(sneak(c,dagger,"disadvantage",true,[],false)).toBeUndefined();
 expect(sneak({...c,rogueUsed:true},bow,"advantage",true,[],true)).toBeUndefined();
 expect(sneak(c,{...dagger,weaponProperties:[]},"advantage",false,[],false)).toBeUndefined();
});
it("pays strike costs before doubling and checks kit and tier",()=>{
 const use=(n:number,ids:string[],kit=false)=>sneak(hero(n),dagger,"advantage",false,ids,kit);
 expect(use(4,["trip"])).toBeUndefined();
 expect(use(5,["poison"])).toBeUndefined();
 expect(use(5,["poison"],true)?.dice).toBe(2);
 expect(use(10,["trip","withdraw"])).toBeUndefined();
 expect(use(11,["trip","withdraw"])?.dice).toBe(4);
 expect(use(13,["daze"])).toBeUndefined();
 expect(use(14,["knockout","obscure"])).toBeUndefined();
 expect(use(20,["knockout","obscure"])?.dice).toBe(1);
});
it("provides unique attacks, kit persistence and no duplicate gold",()=>{
 const a=takeRogueKit(hero(1),"A");
 expect(new Set(a.attacks.map(x=>x.id)).size).toBe(4);
 const saved=normalizeCharacter(a,[BUILTIN_CONTENT])!;
 expect(takeRogueKit(saved,"B")).toBe(saved);
 expect(takeRogueKit(hero(1),"B").coins?.gp).toBe((hero(1).coins?.gp??0)+100);
});
it("derives chosen expertise and adds mental saves only at 15",()=>{
 expect(sheet(hero(1)).skills.stealth.proficiency).toBe(1);
 expect(sheet({...hero(1),rogueExpertise:["stealth"]}).skills.stealth.proficiency).toBe(2);
 for(const id of ["wis","cha"] as const)expect(sheet(hero(15)).savingThrows[id].proficiency).toBe(1);
});
it("spends the bonus and stops movement through the end of the turn",()=>{
 const c=rogueBonus(hero(3),"Biztos célzás");
 expect(c.rogueAim).toBe(true);
 expect(sheet(c).speed).toBe(0);
 expect(rogueBonus(c,"Rohanás")).toBe(c);
});
it("halves odd damage, consumes one reaction and suppresses evasion while stunned",()=>{
 const c=rogueDamage(hero(5),20,9,"dodge");
 expect(c.hp.current).toBe(16);
 expect(rogueDamage(c,20,9,"dodge").hp.current).toBe(7);
 expect(rogueDamage(hero(7),20,9,"success").hp.current).toBe(20);
 expect(rogueDamage(hero(7),20,9,"fail").hp.current).toBe(16);
 expect(rogueDamage({...hero(7),conditions:["stunned"]},20,9,"success").hp.current).toBe(11);
});
it("recharges luck on either rest but mastery only on long rest",()=>{
 const c=hero(20);c.rogueLocks=[true,true];c.resources.featureUses={[luckId]:0};
 for(const rest of ["short","long"] as const){
  const next=applyRest(c,sheet(c),rest);
  expect(next.resources.featureUses?.[luckId]).toBe(1);
  expect(next.rogueLocks).toEqual(rest==="short"?[true,true]:[]);
 }
});

const assassin=(level:number):Character=>({...hero(level),subclasses:{rogue:"assassin"}});
it("only gives first-round advantage before the target's turn",()=>{
 expect(assassination(assassin(3),true,true).advantage).toBe(true);
 expect(assassination(assassin(3),true,false)).toEqual({initiative:true,advantage:false,sneakBonus:3,deathStrike:false});
 expect(assassination(assassin(17),false,true)).toEqual({initiative:true,advantage:false,sneakBonus:0,deathStrike:false});
});
it("requires the subclass and the right level",()=>{
 expect(assassination(hero(20),true,true).sneakBonus).toBe(0);
 expect(assassination(assassin(2),true,true).initiative).toBe(false);
 expect(assassination(assassin(16),true,true).deathStrike).toBe(false);
 expect(assassination(assassin(17),true,false).deathStrike).toBe(true);
});
it("grants both tools once even after reloading",()=>{
 const c=normalizeCharacter(takeAssassinTools(assassin(3)),[BUILTIN_CONTENT])!;
 expect(c.equipment?.length).toBe(2);
 expect(takeAssassinTools(c)).toBe(c);
 expect(takeAssassinTools(hero(20)).assassinTools).toBeFalsy();
});
it("keeps speed from level nine but spends the bonus action",()=>{
 const c=assassin(9);
 const aimed=rogueBonus(c,"Biztos célzás");
 expect(aimed.turnActionUsage?.bonusAction).toBe(true);
 expect(sheet(aimed).speed).toBe(sheet(c).speed);
 expect(sheet(rogueBonus(assassin(8),"Biztos célzás")).speed).toBe(0);
});
