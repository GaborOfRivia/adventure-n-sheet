import {soul,blade,useSoul} from "./soulknife";
import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,grantsAbilityScoreImprovement,type Character} from "./character";
import {applyRest,deriveSheet} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {takeRogueKit} from "./rogueKit";
import {thiefEnd,scrollDC,resetRogue,assassination,takeAssassinTools,sneak,rogueBonus,rogueDamage,luckId} from "./rogue";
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

const knife=(level:number):Character=>({...hero(level),subclasses:{rogue:"soulknife"},turnActionUsage:{action:false,bonusAction:false,reaction:false}});
it("scales only with Soulknife levels",()=>{
 for(const [n,die,max] of [[3,6,4],[5,8,6],[9,8,8],[11,10,8],[13,10,10],[17,12,12]])
   expect(soul(knife(n))).toEqual({n,die,max,left:max});
 expect(soul(assassin(20)).left).toBe(0);
});
it("only consumes dice for successful corrections",()=>{
 for(const p of ["home","knack"] as const){
  const c=knife(9);
  expect(useSoul(c,p,false)).toBe(c);
  expect(soul(useSoul(c,p)).left).toBe(7);
  const empty={...c,soulSpent:8};
  expect(useSoul(empty,p)).toBe(empty);
 }
});
it("tracks free whispers, action use and rest recovery",()=>{
 const c=useSoul(knife(5),"link",true,"A · 3 óra");
 expect(c.soulSpent).toBe(0);
 expect(useSoul(c,"link")).toBe(c);
 const b=useSoul({...c,turnActionUsage:undefined},"link");
 expect(b.soulSpent).toBe(1);
 const short=applyRest({...b,soulSpent:3},sheet(b),"short");
 expect(short.soulSpent).toBe(2);
 expect(short.soulWhispered).toBe(true);
 const long=applyRest(short,sheet(short),"long");
 expect(long.soulSpent).toBe(0);
 expect(long.soulWhispered).toBe(false);
});
it("grants Sneak Attack with either blade and keeps opportunity attacks melee",()=>{
 expect(blade("reaction",true,false).attackType).toBe("melee");
 expect(blade("action",false,false).damage).toBe("1d6");
 expect(blade("bonusAction",true,false).damage).toBe("1d4");
 for(const k of ["action","bonusAction","reaction"] as const)
  expect(sneak(knife(5),blade(k,false,false),"advantage",false,[],false)?.dice).toBe(3);
});
it("charges teleportation once per bonus action and gates level nine",()=>{
 const low=knife(8);
 expect(useSoul(low,"jump")).toBe(low);
 const c=useSoul(knife(9),"jump");
 expect(c.soulSpent).toBe(1);
 expect(c.turnActionUsage?.bonusAction).toBe(true);
 expect(useSoul(c,"jump")).toBe(c);
});
it("preserves the veil and restores powers at distinct costs",()=>{
 const c=normalizeCharacter(useSoul(knife(17),"veil"),[BUILTIN_CONTENT])!;
 expect(c.soulVeil).toBe(true);
 const b=useSoul(c,"rend");
 expect(b.soulVeil).toBe(false);
 expect(useSoul(b,"rend")).toBe(b);
 expect(useSoul(useSoul(b,"restoreRend"),"restoreVeil").soulSpent).toBe(4);
 expect(useSoul({...b,soulSpent:10},"restoreRend").soulRendUsed).toBe(true);
});

const thief=(level:number):Character=>({...hero(level),subclasses:{rogue:"thief"}});
it("grants climbing and Fast Hands only to a Thief from level three",()=>{
 const c=thief(3);
 expect(sheet(c).climbSpeed).toBe(sheet(c).speed);
 expect(sheet(hero(2)).climbSpeed).toBeUndefined();
 expect(()=>sheet(thief(2))).toThrow(/3\. szint/);
 expect(rogueBonus(c,"Gyors kezek").turnActionUsage?.bonusAction).toBe(true);
 const other=assassin(17);
 expect(rogueBonus(other,"Gyors kezek")).toBe(other);
});
it("charges one die for Stealth Attack only on a level nine or higher Thief",()=>{
 const use=(c:Character)=>sneak(c,dagger,"advantage",false,["stealth-attack"],false);
 expect(use(thief(8))).toBeUndefined();
 expect(use(knife(17))).toBeUndefined();
 expect(use(thief(9))?.dice).toBe(4);
});
it("preserves the fourth attunement only for a qualifying Thief",()=>{
 const count=(c:Character)=>normalizeCharacter({...c,equipment:Array.from({length:5},(_,i)=>({
 id:"ring-"+i,name:"Gyűrű",quantity:1,weight:0,magic:true,attuned:true,slot:"ring",equipped:true,kind:"gear"
 }))},[BUILTIN_CONTENT])?.equipment?.filter(e=>e.attuned).length;
 expect(count(thief(12))).toBe(3);
 expect(count(thief(13))).toBe(4);
 expect(count(knife(17))).toBe(3);
});
it("requires Arcana for scrolls above first level",()=>{
 expect([0,1,2,5,9].map(scrollDC)).toEqual([0,0,12,15,19]);
});
it("offers the extra turn once, resetting Sneak Attack",()=>{
 const c={...thief(17),rogueUsed:true,thiefInitiative:7};
 const second={...c,...thiefEnd(c),...resetRogue};
 expect(second.thiefFirstDone).toBe(true);
 expect(sneak(second,dagger,"advantage",false,[],false)?.dice).toBe(9);
 expect(thiefEnd(second).thiefInitiative).toBeUndefined();
 expect(thiefEnd({...thief(16),thiefInitiative:8}).thiefFirstDone).toBe(false);
});
it("loads every Rogue subclass at the correct feature levels",()=>{
 for(const id of ["arcane-trickster","assassin","soulknife","thief"]){
  const features=BUILTIN_CONTENT.subclasses.find(x=>x.id===id&&x.classId==="rogue")!.features;
  expect(features.map(f=>f.level)).toEqual([3,3,9,13,17]);
  expect(new Set(features.map(f=>f.id)).size).toBe(5);
 }
});
