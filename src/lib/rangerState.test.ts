import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT} from "./content";
import {rangerBook} from "./rangerBook";
import {reconcileRanger,rangerCapacity} from "./rangerState";

const subclasses=["hunter","gloom-stalker","beast-master","fey-wanderer"];
const ranger=(level:number,sub="hunter"):Character=>({...defaultCharacter(),classId:"ranger",level,
  classLevels:[{classId:"ranger",level}],subclasses:level>=3?{ranger:sub}:{},conditions:[],hp:{current:10,temp:0,max:10}});
const sheet=(c:Character)=>deriveSheet(c,BUILTIN_CONTENT);
const reload=(c:Character)=>normalizeCharacter(JSON.parse(JSON.stringify(c)),[BUILTIN_CONTENT])!;
const fav="ranger.favored-enemy";
for(const sub of subclasses)it(sub+" round trips levels 1–20 and retains the correct slot and spell limits",()=>{
 const limits=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
 const slots=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
 for(let n=1;n<=20;n++){
   const c=reload(ranger(n,sub)),d=sheet(c);
   expect(c.subclasses?.ranger).toBe(n>=3?sub:undefined);
   expect(d.spellSlots.map(s=>s.max)).toEqual(slots[Math.floor((n-1)/2)]);
   expect(rangerBook(c).limit).toBe(limits[n-1]);
   expect(d.resources.find(r=>r.id===fav)?.max).toBe(2+Math.floor((n-1)/4));
   expect(d.rangerBlindsight).toBe(n>=18?30:0);
 }
});
it("adds unlocked slots and uses without refunding spent ones",()=>{
 const c=ranger(4);
 c.resources={...c.resources,featureUses:{[fav]:1},spellSlots:{"spell-slot-1":0}};
 const next={...ranger(5),resources:c.resources};
 const updated=reload(rangerCapacity(c,next,sheet(c),sheet(next)));
 expect(sheet(updated).spellSlots.map(s=>s.current)).toEqual([1,2]);
 expect(updated.resources.featureUses?.[fav]).toBe(2);
 expect(rangerCapacity(updated,updated,sheet(updated),sheet(updated))).toBe(updated);
});
it("keeps unrelated equipment and clears inactive subclass benefits across all transitions",()=>{
 for(const from of subclasses)for(const to of subclasses.filter(s=>s!==from)){
   const c=ranger(15,from);
   const edited:Character={...c,subclasses:{ranger:to},rangerKit:"B",hunterWard:"fire",hunterUsed:true,
     gloomSave:"int",gloomLeap:true,feySkill:"deception",feyHits:["a"],beastSwap:true,
     companion:{form:"land",name:"Wolf",damage:"szúró",lost:0},
     activeSpellEffects:[{spellId:"barkskin",name:"Bark",targetIsSelf:true,sharedWithBeast:true,remainingSeconds:60}]};
   for(const next of [reconcileRanger(edited),reload(edited)]){
     expect(next.rangerKit).toBe("B");
     expect(next.activeSpellEffects?.[0].targetIsSelf).toBe(true);
     if(to!=="beast-master"){expect(next.companion).toBeUndefined();expect(next.activeSpellEffects?.[0].sharedWithBeast).toBeFalsy();}
     if(to!=="hunter"){expect(next.hunterWard).toBeUndefined();expect(next.hunterUsed).toBeFalsy();}
     if(to!=="gloom-stalker"){expect(next.gloomSave).toBeUndefined();expect(next.gloomLeap).toBeFalsy();}
     if(to!=="fey-wanderer"){expect(next.feySkill).toBeUndefined();expect(next.feyHits).toEqual([]);}
   }
 }
});
it("short and long rests restore only eligible abilities",()=>{
 const c=ranger(15);
 c.exhaustion=2;c.hunterPrey="slayer";c.hunterTactic="multi";c.hunterWard="fire";c.rangerVeil=2;
 c.resources={...c.resources,featureUses:{[fav]:0,"ranger.tireless":0,"ranger.natures-veil":0}};
 const short=reload(applyRest(c,sheet(c),"short"));
 expect(short.exhaustion).toBe(1);
 expect(short.hunterWard).toBeUndefined();
 expect(short.rangerVeil).toBe(0);
 expect(short.hunterTacticSwap&&short.hunterPreySwap).toBe(true);
 const long=reload(applyRest(short,sheet(short),"long"));
 for(const id of [fav,"ranger.tireless","ranger.natures-veil"]){
   expect(sheet(short).resources.find(r=>r.id===id)?.current).toBe(0);
   const resource=sheet(long).resources.find(r=>r.id===id)!;
   expect(resource.current).toBe(resource.max);
   expect(resource.max).toBeGreaterThan(0);
 }
});
