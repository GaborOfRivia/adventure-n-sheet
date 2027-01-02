import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,grantsAbilityScoreImprovement,grantsEpicBoon,type Attack} from "./character";
import {BUILTIN_CONTENT as rules} from "./content";
import {craftsman,craft,selectWeapon,bonus} from "./craftsman";
import {startCraft,canFold} from "./craftStart";
import {suitAction,fortify} from "./forge";
import {applyRest,deriveSheet} from "./engine";
import {artisanSpell} from "./opus";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",classLevels:[{classId:"craftsman",level:n}],level:n,attacks:[],equipment:[],coins:{gp:7,sp:5},combatActive:false,hp:{current:10,temp:0,max:10}},[rules])!;
}
const save=(c:ReturnType<typeof hero>)=>normalizeCharacter(c,[rules])!;
it("matches the Valda 1.3 class table and all level gates",()=>{
 const table=[["instant","weapon-mastery","weapon"],["fighting-style","armor"],["guild"],["asi-4"],["extra-attack","steel"],["custom"],["fortify"],["asi-8"],["eye"],[],["enchant"],["asi-12"],["ward"],[],["fabricate"],["asi-16"],["improved"],["spellwrought"],["epic-boon"],["opus"]];
 expect(craftsman.savingThrows).toEqual(["con","int"]);
 expect(craftsman.skillChoices).toBe(2);
 expect(craftsman.skillOptions).toHaveLength(7);
 for(let n=1;n<=20;n++){
  const c=hero(n);
  expect(craftsman.features.filter(f=>f.level===n).map(f=>f.id).sort()).toEqual(table[n-1].sort());
  expect(grantsAbilityScoreImprovement("craftsman",n)).toBe([4,8,12,16].includes(n));
  expect(grantsEpicBoon("craftsman",n)).toBe(n===19);
  for(const id of ["identify","locate-object","fabricate"])expect(!!artisanSpell(c,id)).toBe(n>=(id==="fabricate"?15:9));
  const mail={id:"p",name:"Vért",slot:"armor" as const,armorClass:16,armorType:"heavy" as const,equipped:true,quantity:1,weight:55};
  const base=deriveSheet({...c,equipment:[mail]},rules),master=deriveSheet({...c,equipment:[{...mail,masterwork:true}]},rules);
  expect(master.armorClass-base.armorClass).toBe(n>=2?Math.ceil(bonus(n)/2):0);
  for(const key of ["str","dex","con","int","wis","cha"] as const)expect(master.savingThrows[key].bonus-base.savingThrows[key].bonus).toBe(n>=18?4:0);
 }
});
it.each([["A",18],["B",13],["C",140]] as const)("grants %s once without replacing possessions", (key,gp)=>{
 const c=hero(1),out=save(startCraft(c,key,"start"));
 expect(out.coins).toMatchObject({gp:7+gp,sp:5});
 expect(out.equipment?.filter(x=>x.itemId==="crafting-tools")).toHaveLength(1);
 expect(startCraft(out,"A","again")).toBe(out);
 for(const x of out.equipment!.filter(x=>x.kind==="weapon"))expect(out.attacks.some(w=>w.id===x.attackId)).toBe(true);
 if(key==="A")expect(out.equipment?.find(x=>x.itemId==="light-hammer")?.quantity).toBe(6);
 if(key==="B"){
  expect(out.attacks.filter(x=>x.weaponId==="shortsword")).toHaveLength(2);
  expect(out.equipment?.some(x=>x.quantity===20)).toBe(true);
 }
});
it("only grants tools as a secondary class",()=>{
 const c={...hero(1),classLevels:[{classId:"fighter",level:1},{classId:"craftsman",level:1}]};
 expect(startCraft(c,"A","start")).toBe(c);
 expect(startCraft(c,"tools","start").equipment).toHaveLength(1);
});
it("preserves mastery prerequisites and keeps workshop changes out of combat",()=>{
 const c=hero(11),a:Attack={...startCraft(c,"A","start").attacks[0],masterwork:true,extraMasteries:["crush"]};
 expect(canFold(c,a,"hideg")).toBe(false);
 expect(canFold(c,{...a,extraMasteries:[]},"hideg")).toBe(true);
 expect(canFold(hero(4),{...a,extraMasteries:[]},"hideg")).toBe(false);
 const battle={...c,attacks:[a],combatActive:true,fighterChampionTurnStarted:false};
 expect(craft(battle,"Kötél",1,"item",true)).toBe(battle);
 expect(selectWeapon(battle,0,"dagger")).toBe(battle);
 expect(fortify(battle,"weapon",[a.id])).toBe(battle);
 expect(canFold(battle,{...a,extraMasteries:[]},"hideg")).toBe(false);
});
it("draws the integrated weapon without consuming the shield toggle",()=>{
 const a=startCraft(hero(6),"A","start");
 const id=a.equipment!.find(x=>x.itemId==="warhammer")!.id;
 const c=save({...a,equipment:a.equipment!.map(x=>x.slot==="armor"?{...x,equipped:true,masterwork:true,customization:"integrated" as const,integratedId:id}:x)});
 const d=suitAction(c,"integrated");
 expect(d.equipment?.find(x=>x.id===id)?.equipped).toBe(true);
 expect(d.integratedUsed).toBeFalsy();
});

it("keeps weapon and armor plans inactive through saves and short rests, then applies them once",()=>{
 const c=startCraft(hero(5),"A","plan");
 const a=c.attacks.find(x=>x.weaponId==="warhammer")!;
 const plan=save({...c,attacks:[{...a,pendingMasterwork:true,plannedType:"hideg",plannedMasteries:["numb"]}],equipment:c.equipment!.map(x=>({...x,pendingMasterwork:x.slot==="armor"}))});
 const short=save(applyRest(plan,deriveSheet(plan,rules),"short"));
 expect(short.attacks[0].masterwork).toBeFalsy();
 expect(short.attacks[0].damageType).toBe(a.damageType);
 expect(short.equipment?.some(x=>x.masterwork)).toBe(false);
 const done=save(applyRest(short,deriveSheet(short,rules),"long"));
 expect(done.attacks[0]).toMatchObject({masterwork:true,damageType:"hideg",extraMasteries:["numb"]});
 expect(done.attacks[0].plannedMasteries).toBeUndefined();
 expect(done.equipment?.filter(x=>x.masterwork).map(x=>x.slot)).toEqual(["armor"]);
});
it("rechecks level and mastery prerequisites at the end of a long rest",()=>{
 for(const n of [4,5]){
  const c=startCraft(hero(n),"A","plan");
  const a={...c.attacks[0],masterwork:true,plannedType:"tűz",plannedMasteries:n===4?["slow"]:["numb"]};
  const out=applyRest({...c,attacks:[a]},deriveSheet(c,rules),"long").attacks[0];
  expect(out.damageType).toBe(a.damageType);
  expect(out.plannedType).toBeUndefined();
 }
});
