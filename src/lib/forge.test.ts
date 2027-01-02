import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Attack,type EquipmentEntry} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],equipment:[],hp:{current:10,max:10,temp:0}},[rules])!;
}
const blade:Attack={id:"a",weaponId:"dagger",attackType:"melee",ability:"dex",bonus:0,proficient:true,name:"Tőr",damage:"1d4",damageType:"szúró",weaponProperties:["light","finesse","thrown"],mastery:"nick"};
import {enchant,worn,mitigate,fortify,suitAction} from "./forge";
const suit:EquipmentEntry={id:"p",name:"Vért",quantity:1,weight:65,equipped:true,slot:"armor",armorType:"heavy",armorClass:18,masterwork:true};
function dressed(extra:Partial<EquipmentEntry>,n=13){
 return {...hero(n),equipment:[{...suit,...extra}]};
}
it("mozgás a viselt páncél szerint",()=>{
 const a=deriveSheet(dressed({customization:"climb"}),rules);
 expect(a.climbSpeed).toBe(a.speed);
 const b=deriveSheet(dressed({customization:"dive"}),rules);
 expect(b.swimSpeed).toBe(b.speed);
 expect(worn(dressed({customization:"dive",equipped:false})).mod).toBeUndefined();
 expect(worn(dressed({customization:"dive"},5)).mod).toBeUndefined();
});
it("szárnyas és rejtőző bűvölés bónuszakciót igényel",()=>{
 const a=suitAction(dressed({ward:"wing"}),"wing");
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(deriveSheet(a,rules).flySpeed).toBe(deriveSheet(a,rules).speed);
 expect(applyRest(a,deriveSheet(a,rules),"short").craftFlight).toBe(false);
 const b=suitAction(dressed({ward:"cloak"}),"cloak");
 expect(suitAction(b,"cloak")).toBe(b);
});
it("beépített pajzs egyszer kapcsolható, a gyors levétel akció",()=>{
 const a=dressed({customization:"integrated",integratedId:"s"});
 const b=suitAction({...a,equipment:[...a.equipment,{...suit,id:"s",slot:"shield",equipped:false}]},"integrated");
 expect(b.equipment?.[1].equipped).toBe(true);
 expect(suitAction(b,"integrated")).toBe(b);
 const d=suitAction(dressed({customization:"cast"}),"cast");
 expect(d.turnActionUsage?.action).toBe(true);
 expect(worn(d).suit).toBeUndefined();
});
it("fizikai sebzés egyszeri felezése, tartós elemi ellenállás",()=>{
 const c=fortify(dressed({ward:"fire"}),"armor",["p"]);
 expect(mitigate(c,"fire",13)).toEqual({damage:6,consume:false});
 expect(mitigate(c,"cold",13)).toEqual({damage:13,consume:false});
 expect(mitigate(c,"piercing",13)).toEqual({damage:6,consume:true});
 expect(deriveSheet(c,rules).damageResistances).toContain("fire");
});
it("egyszerre legfeljebb öt fegyver",()=>{
 const c={...hero(7),attacks:Array.from({length:6},(_,i)=>({...blade,id:String(i)}))};
 const ids=c.attacks.map(a=>a.id);
 expect(fortify(c,"weapon",ids)).toBe(c);
 const a=fortify(c,"weapon",ids.slice(0,5));
 expect(normalizeCharacter(a,[rules])?.attacks.filter(w=>w.honed)).toHaveLength(5);
});
it("bűvölés sebzése és 17. szint",()=>{
 const w:Attack={...blade,masterwork:true,rune:"blessed"};
 expect(enchant(hero(10),w)).toBeUndefined();
 expect(enchant(hero(11),w)?.formula).toBe("1d4");
 expect(enchant(hero(17),w,true)?.formula).toBe("2d10");
 expect(enchant(hero(17),{...w,rune:"venom"})?.formula).toBe("2d8");
 expect(enchant(hero(17),{...w,rune:"vampire"})?.vampire).toBe(true);
 expect(enchant(hero(17),{...w,rune:"fire"})?.formula).toBe("2d6");
});
it("páncél mentése és hibás bűvölés kiszűrése",()=>{
 const a=normalizeCharacter(dressed({customization:"sleek",ward:"poison"}),[rules])!;
 expect(worn(a).mod).toBe("sleek");
 expect(worn(a).resistance).toBe("poison");
 expect(worn(normalizeCharacter({...a,equipment:[{...suit,ward:"invalid"}]},[rules])!).ward).toBeUndefined();
});

it("keeps the active effects until a long rest, then replaces them",()=>{
 const c=normalizeCharacter({...dressed({customization:"climb",plannedCustomization:"dive",ward:"fire",plannedWard:"cold"}),
  attacks:[{...blade,masterwork:true,rune:"fire",plannedRune:"venom"}]},[rules])!;
 const short=normalizeCharacter(applyRest(c,deriveSheet(c,rules),"short"),[rules])!;
 expect(worn(short)).toMatchObject({mod:"climb",resistance:"fire"});
 expect(short.attacks[0].rune).toBe("fire");
 const done=applyRest(short,deriveSheet(short,rules),"long");
 expect(worn(done)).toMatchObject({mod:"dive",resistance:"cold"});
 expect(done.attacks[0].rune).toBe("venom");
 expect(done.attacks[0].plannedRune).toBeUndefined();
 expect(worn(done).suit?.plannedWard).toBeUndefined();
 expect(deriveSheet(done,rules).swimSpeed).toBe(deriveSheet(done,rules).speed);
});
it("retains the old customization when the selected shield disappeared",()=>{
 const c=dressed({customization:"sleek",plannedCustomization:"integrated",plannedIntegration:"missing",plannedWard:"wing"});
 expect(worn(applyRest(c,deriveSheet(c,rules),"long"))).toMatchObject({mod:"sleek",ward:"wing"});
});
it("rechecks class level separately for integrations, wards and runes",()=>{
 const c=dressed({plannedCustomization:"integrated",plannedIntegration:"shield",plannedWard:"wing"},6);
 const x={...c,equipment:[...c.equipment,{...suit,id:"shield",slot:"shield" as const,equipped:false}],attacks:[{...blade,masterwork:true,plannedRune:"cold" as const}]};
 const done=applyRest(x,deriveSheet(x,rules),"long");
 expect(done.equipment?.[0].integratedId).toBe("shield");
 expect(done.equipment?.[0].ward).toBeUndefined();
 expect(done.attacks[0].rune).toBeUndefined();
});
