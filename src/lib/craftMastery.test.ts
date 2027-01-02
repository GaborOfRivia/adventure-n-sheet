import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,afterLightAttack,lightFollowUp,type Attack} from "./character";
import {options} from "./craftsman";
import {rules,masteries,step,useMastery,sightedRoll} from "./craftMastery";
import {deriveSheet,applyRest} from "./engine";
import {attackBudget,spendAttack} from "./attackBudget";
import {BUILTIN_CONTENT as content} from "./content";
const knife:Attack={id:"knife",weaponId:"dagger",name:"Tőr",damage:"1d4",attackType:"melee",weaponProperties:["light","finesse"],masterwork:true,ability:"dex",bonus:0,proficient:true,damageType:"szúró",extraMasteries:["nick","parry"]};
function hero(){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",classLevels:[{classId:"craftsman",level:17}],level:17,craftWeapons:["dagger"],attacks:[knife],fighterChampionTurnStarted:true,combatActive:true,hp:{current:10,temp:0,max:10},equipment:[]},[content])!;
}
it("covers every selectable property and its minimum level",()=>{
 const all=new Set<string>();
 for(const attackType of ["melee","ranged"] as const)for(const damageType of ["szúró","zúzó","vágó","hideg","villám","tűz"]){
  const w:Attack={...knife,attackType,damageType,weaponProperties:["ammunition","two-handed","heavy","versatile","light","finesse","reach"]};
  const ids=(n:number)=>options(w,n).map(x=>x[0]);
  for(const id of ids(17)){
   all.add(id);
   const min=["crush","daze","finisher","puncture","rake"].includes(id)?11:["numb","explode","flurry","follow-through","jolt"].includes(id)?5:1;
   expect(ids(min)).toContain(id);
   if(min>1)expect(ids(min-1)).not.toContain(id);
  }
 }
 expect(all.size).toBe(26);
 expect([...all].sort()).toEqual(Object.keys(rules).sort());
});
it("Nick works without the fighting style and cannot be repeated",()=>{
 const c=hero(),a={...c,...afterLightAttack(c,{...knife,id:"other"},false)};
 expect(masteries(a,knife)).toContain("nick");
 expect(lightFollowUp(a,knife)).toBe("nick");
 expect(lightFollowUp({...a,...afterLightAttack(a,knife,true)},knife)).toBeUndefined();
});
it("parry cannot stack or work with a shield and clears on rest",()=>{
 const c=hero(),before=deriveSheet(c,content),a=useMastery(c,knife,"parry");
 expect(deriveSheet(a,content).armorClass).toBe(before.armorClass+2);
 expect(useMastery(a,knife,"parry")).toBe(a);
 const b={...c,usingShield:true};
 expect(useMastery(b,knife,"parry")).toBe(b);
 expect(applyRest(a,deriveSheet(a,content),"short").craftUsed).toEqual([]);
});
it("spends a remaining attack for follow-through",()=>{
 const c=hero(),a:Attack={...knife,weaponProperties:["heavy"],extraMasteries:["follow-through"]};
 expect(useMastery(c,a,"follow-through")).toBe(c);
 const b=useMastery(spendAttack(c),a,"follow-through");
 expect(attackBudget(b).remaining).toBe(0);
});
it("steps mounted dice and accepts a worse sighted reroll without changing riders",()=>{
 expect(step("2d10+3")).toBe("2d12+3");
 expect(step("1d12")).toBe("1d12");
 const r=sightedRoll({total:14,label:"hit",dice:[{sides:8,values:[8]},{sides:6,values:[6]}]},1,()=>true,()=>1);
 expect(r.total).toBe(7);
 expect(r.dice[1].values).toEqual([6]);
});
