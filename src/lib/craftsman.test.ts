import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,attackBonus,damageFormula,grantsEpicBoon,type Attack,type EquipmentEntry} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {craftsman,level,craft,bonus,slots,instantLeft,selectWeapon,options} from "./craftsman";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],equipment:[],hp:{current:10,max:10,temp:0}},[rules])!;
}
const blade:Attack={id:"a",weaponId:"dagger",attackType:"melee",ability:"dex",bonus:0,proficient:true,name:"Tőr",damage:"1d4",damageType:"szúró",weaponProperties:["light","finesse","thrown"],mastery:"nick"};
it("kaszt és szinthatárok",()=>{
 expect(craftsman.hitDie).toBe(10);
 expect(grantsEpicBoon("craftsman",19)).toBe(true);
 for(let i=1;i<=20;i++){
  const c=hero(i);
  expect(level(c)).toBe(i);
  expect(bonus(i)).toBe(1+Number(i>=5)+Number(i>=11)+Number(i>=17));
  expect(slots(i)).toBe(2+Number(i>=4)+Number(i>=10));
  expect(deriveSheet(c,rules).resources.find(r=>r.id==="craftsman.instant")?.max).toBe(2);
 }
});
it("ideiglenes tárgy, akció és pihenőnkénti visszatöltés",()=>{
 const c=hero(1);
 expect(craft(c,"Kötél",51,"x",true)).toBe(c);
 const a=craft(c,"Kötél",50,"a",true);
 expect(craft(a,"Fáklya",1,"b",true)).toBe(a);
 const b=craft({...a,turnActionUsage:undefined},"Fáklya",1,"b",true);
 expect(instantLeft(b)).toBe(0);
 const s=applyRest(b,deriveSheet(b,rules),"short");
 expect(instantLeft(s)).toBe(1);
 expect(s.equipment).toHaveLength(2);
 const l=applyRest(s,deriveSheet(s,rules),"long");
 expect(l.equipment).toHaveLength(0);
 expect(instantLeft(l)).toBe(2);
});
it("közös éjszakai keret és szüneteltetett munka",()=>{
 const c=craft(craft(hero(2),"A",12,"a",false),"B",21,"b",false);
 const a=applyRest(c,deriveSheet(c,rules),"long");
 expect(a.projects?.[0].left).toBe(1300);
 const b=normalizeCharacter({...a,projects:a.projects?.map(j=>({...j,paused:true}))},[rules])!;
 expect(applyRest(b,deriveSheet(b,rules),"long").projects?.[0].left).toBe(1300);
 expect(applyRest(a,deriveSheet(a,rules),"long").equipment).toHaveLength(2);
});
it("hosszú pihenőnként egy fegyvercsere",()=>{
 const c=selectWeapon(selectWeapon(hero(1),0,"dagger"),1,"club");
 const a=selectWeapon(c,0,"longbow");
 expect(selectWeapon(a,1,"dagger")).toBe(a);
 const b=applyRest(a,deriveSheet(a,rules),"long");
 expect(selectWeapon(b,1,"dagger").craftWeapons).toEqual(["longbow","dagger"]);
});
it("fegyver bónusza nem adódik össze a meglévővel",()=>{
 const c=hero(11),a={...blade,masterwork:true,bonus:2};
 expect(attackBonus(c,a)-attackBonus(c,blade)).toBe(3);
 expect(attackBonus(c,{...a,masterworkActive:false})-attackBonus(c,blade)).toBe(2);
 expect(damageFormula({...c,abilities:{...c.abilities,dex:10}},a)).toBe("1d4+3");
});
it("mesterségek előfeltételei",()=>{
 expect(options(blade,1).map(x=>x[0])).toContain("vex");
 expect(options(blade,10).map(x=>x[0])).not.toContain("puncture");
 expect(options(blade,11).map(x=>x[0])).toContain("puncture");
 expect(options(blade,17).map(x=>x[0])).not.toContain("nick");
});
it("páncél és mentők",()=>{
 const armor:EquipmentEntry={id:"plate",name:"Vért",quantity:1,weight:65,equipped:true,slot:"armor",armorType:"heavy",armorClass:18};
 const c={...hero(18),equipment:[armor]},d=deriveSheet(c,rules);
 const a=deriveSheet({...c,equipment:[{...armor,masterwork:true}]},rules);
 expect(a.armorClass-d.armorClass).toBe(2);
 expect(a.savingThrows.int.bonus-d.savingThrows.int.bonus).toBe(4);
 expect(deriveSheet({...c,equipment:[{...armor,masterwork:true,armorEnchantBonus:2}]},rules).armorClass).toBe(d.armorClass);
});
