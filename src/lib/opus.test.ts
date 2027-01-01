import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type EquipmentEntry} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
function hero(n:number){
 return normalizeCharacter({...defaultCharacter(),classId:"craftsman",level:n,classLevels:[{classId:"craftsman",level:n}],equipment:[],hp:{current:10,max:10,temp:0}},[rules])!;
}
import {artisanSpell,artisanSpells,createOpus,recall,recordWork,type Opus} from "./opus";
import {spellSchema} from "@/types/rules";
import {spellDurationSeconds} from "./spell-duration";
const item:EquipmentEntry={id:"opus",name:"Korona",quantity:1,weight:1,slot:"head",equipped:false};
const info:Opus={id:"opus",rarity:"legendary",requires:true};
it("csak a három elérhető varázslat, komponensek nélkül",()=>{
 for(const s of artisanSpells){
  const n=s.level===4?15:9;
  expect(spellSchema.safeParse(s).success).toBe(true);
  expect(artisanSpell(hero(n-1),s.id)).toBeUndefined();
  expect(artisanSpell(hero(n),s.id)?.components).toMatchObject({verbal:false,somatic:false,material:false});
 }
 expect(artisanSpell(hero(20),"wish")).toBeUndefined();
 const locate=artisanSpell(hero(9),"locate-object")!;
 expect(locate.concentration).toBe(true);
 expect(spellDurationSeconds(locate.duration)).toBe(600);
});
it("a műhelynapló menthető és nem von le erőforrást",()=>{
 const c=hero(15),a=recordWork(c,"identify","Korona","500 arany");
 expect(a.resources).toBe(c.resources);
 expect(normalizeCharacter(a,[rules])?.craftNotes?.[0]).toContain("500 arany");
 expect(recordWork(c,"fabricate","","fa")).toBe(c);
});
it("a Főmű egyszeri és nem töltődik újra",()=>{
 const low=hero(19);
 expect(createOpus(low,info,item)).toBe(low);
 const a=createOpus(hero(20),info,item);
 const b=applyRest(a,deriveSheet(a,rules),"long");
 expect(b.opus).toEqual(info);
 expect(createOpus(b,{...info,id:"x"},{...item,id:"x"})).toBe(b);
});
it("három foglalt hely mellett is ráhangolódik, negyedik normál tárgyat nem enged",()=>{
 const normal=[1,2,3,4].map(i=>({...item,id:String(i),magic:true,attuned:true}));
 const a=createOpus({...hero(20),equipment:normal},info,item);
 const b=normalizeCharacter(a,[rules])!;
 expect(b.equipment?.filter(e=>e.attuned).map(e=>e.id)).toEqual(["1","2","3","opus"]);
});
it("egy síkon, bónuszakcióval hívható vissza",()=>{
 const c=createOpus(hero(20),{...info,requires:false},item);
 expect(recall(c,false)).toBe(c);
 const a=recall(c,true);
 expect(a.equipment?.[0]).toMatchObject({equipped:true,attuned:false,magic:true});
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(recall(a,true)).toBe(a);
});
it("meglévő páncél adatai megmaradnak, az előző páncél lekerül",()=>{
 const armor:EquipmentEntry={...item,slot:"armor",armorClass:18};
 const a=createOpus({...hero(20),equipment:[{...armor,id:"old",equipped:true},armor]},info);
 const b=recall(a,true);
 expect(b.equipment?.[0].equipped).toBe(false);
 expect(b.equipment?.[1]).toMatchObject({armorClass:18,equipped:true,magic:true});
});
it("ideiglenes felszerelésből nem lehet Főmű",()=>{
 const c={...hero(20),equipment:[{...item,temporaryCraft:true}]};
 expect(createOpus(c,info)).toBe(c);
});
