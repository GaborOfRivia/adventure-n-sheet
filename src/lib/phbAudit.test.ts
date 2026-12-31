import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,abilityScoreImprovementLevels,grantsEpicBoon,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";

const core=[
 ["barbarian",12,"str con",2,"", "3 6 10 14"],
 ["bard",8,"dex cha",3,"cha","3 6 14"],
 ["cleric",8,"wis cha",2,"wis","3 6 17"],
 ["druid",8,"int wis",2,"wis","3 6 10 14"],
 ["fighter",10,"str con",2,"","3 7 10 15 18"],
 ["monk",8,"str dex",2,"","3 6 11 17"],
 ["paladin",10,"wis cha",2,"cha","3 7 15 20"],
 ["ranger",10,"str dex",3,"wis","3 7 11 15"],
 ["rogue",8,"dex int",4,"","3 9 13 17"],
 ["sorcerer",6,"con cha",2,"cha","3 6 14 18"],
 ["warlock",8,"wis cha",2,"cha","3 6 10 14"],
 ["wizard",6,"int wis",2,"int","3 6 10 14"]
] as const;
const full=["",..."2 3 42 43 432 433 4331 4332 43331 43332 433321 433321 4333211 4333211 43332111 43332111 433321111 433331111 433332111 433332211".split(" ")];
function hero(id:string,n:number,sub:string):Character{
 return {...defaultCharacter(),classId:id,classLevels:[{classId:id,level:n}],level:n,subclasses:n>=3?{[id]:sub}:{},conditions:[],equipment:[]};
}
for(const [id,die,saves,skills,ability,levels] of core){
 it("checks PHB progression, persistence and rests for "+id,()=>{
   const rule=rules.classes.find(c=>c.id===id)!;
   expect(rule.hitDie).toBe(die);
   expect([...rule.savingThrows].sort()).toEqual(saves.split(" ").sort());
   expect(rule.skillChoices).toBe(skills);
   expect(rule.spellcasting?.ability??"").toBe(ability);
   expect(abilityScoreImprovementLevels(id)).toEqual(id==="fighter"?[4,6,8,12,14,16]:id==="rogue"?[4,8,10,12,16]:[4,8,12,16]);
   expect(grantsEpicBoon(id,19)).toBe(true);
   const subs=rules.subclasses.filter(s=>s.classId===id);
   expect(new Set(subs.map(s=>s.id)).size).toBe(4);
   for(const sub of subs){
     expect(sub.selectionLevel,sub.id).toBe(3);
     expect([...new Set(sub.features.map(f=>f.level))].sort((a,b)=>a-b).join(" "),sub.id).toBe(levels);
     for(const f of [...rule.features,...sub.features])expect(f.description.trim(),sub.id+" "+f.id).toBeTruthy();
     for(let n=1;n<=20;n++){
       const c=normalizeCharacter(hero(id,n,sub.id),[rules])!;
       const d=deriveSheet(c,rules),key=sub.id+" "+n;
       expect(c.subclasses?.[id],key).toBe(n>=3?sub.id:undefined);
       expect(d.proficiencyBonus,key).toBe(2+Math.floor((n-1)/4));
       expect(d.otherProficiencies["Simple weapons"],key).toBe(1);
       for(const f of sub.features)expect(d.features.some(x=>x.ownerType==="subclass"&&x.ownerId===sub.id&&x.feature.id===f.id),key+" "+f.id).toBe(n>=f.level);
       const third=["eldritch-knight","arcane-trickster"].includes(sub.id);
       const rank=third?n<3?0:Math.ceil(n/3):["paladin","ranger"].includes(id)?Math.ceil(n/2):ability&&id!=="warlock"?n:0;
       expect(d.spellSlots.filter(s=>s.casterType==="spell").map(s=>s.max).join(""),key).toBe(full[rank]);
       const empty={...c,resources:{...c.resources,spellSlots:Object.fromEntries(d.spellSlots.map(s=>[s.id,0]))}};
       const short=applyRest(empty,d,"short"),long=applyRest(empty,d,"long");
       for(const slot of d.spellSlots){
         expect(short.resources?.spellSlots?.[slot.id],key).toBe(slot.casterType==="pact"?slot.max:0);
         expect(long.resources?.spellSlots?.[slot.id],key).toBe(slot.max);
       }
     }
   }
 },20000);
}
it("keeps a sole spellcasting subclass table when adding a martial class or Pact Magic",()=>{
 for(const [id,sub] of [["fighter","eldritch-knight"],["rogue","arcane-trickster"]]){
   for(const other of ["barbarian","warlock","wizard"]){
     const c=hero(id,7,sub);
     c.classLevels.push({classId:other,level:2});c.level=9;
     const d=deriveSheet(c,rules);
     expect(d.spellSlots.filter(s=>s.casterType==="spell").map(s=>s.max)).toEqual(other==="wizard"?[4,3]:[4,2]);
     expect(d.spellSlots.some(s=>s.casterType==="pact")).toBe(other==="warlock");
   }
 }
});
it("distinguishes starting training from multiclass training",()=>{
 for(const id of ["fighter","paladin"]){
   const initial=deriveSheet(hero(id,1,""),rules);
   const c=hero("wizard",1,"");c.level=2;c.classLevels.push({classId:id,level:1});
   const later=deriveSheet(c,rules);
   for(const key of ["Martial weapons","Shields","Light armor","Medium armor"]){
     expect(initial.otherProficiencies[key]).toBe(1);
     expect(later.otherProficiencies[key]).toBe(1);
   }
   expect(initial.otherProficiencies["Heavy armor"]).toBe(1);
   expect(later.otherProficiencies["Heavy armor"]).toBeUndefined();
 }
});
