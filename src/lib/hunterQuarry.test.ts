import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character,type Attack} from "./character";
import {wounded,hunterReach,spread,loreFor} from "./hunter";
function hunter():Character{
 return {...defaultCharacter(),classId:"ranger",level:11,classLevels:[{classId:"ranger",level:11}],
 subclasses:{ranger:"hunter"},hunterLore:{token:"a",name:"Goblin",notes:["méreg","tűz","hideg"]},
 concentrationSpell:{spellId:"hunters-mark",name:"Vadász jele",quarryId:"a",targetNames:["Goblin"]}};
}
it("does not mistake unknown or invalid HP for a wound",()=>{
 expect(wounded()).toBeUndefined();
 expect(wounded({current:1})).toBeUndefined();
 expect(wounded({current:11,max:10})).toBeUndefined();
 expect(wounded({current:0,max:0})).toBeUndefined();
 expect(wounded({current:10,max:10})).toBe(false);
 expect(wounded({current:9,max:10})).toBe(true);
});
it("prefers mapped defenses and keeps private notes scoped to the marked ID",()=>{
 const c=normalizeCharacter(hunter())!;
 expect(loreFor(c,{resist:"sav"})).toEqual(["méreg","sav","hideg"]);
 expect(loreFor({...c,concentrationSpell:{...c.concentrationSpell!,quarryId:"b"}})).toEqual(["","",""]);
 expect(loreFor({...c,concentrationSpell:undefined},{weak:"hideg"})).toEqual([]);
});
it("allows spillover to a different creature of the same name within 30 feet",()=>{
 const c=hunter();
 expect(spread(c,"Goblin",30,"b")).toBe(true);
 expect(spread(c,"Goblin",31,"b")).toBe(false);
 expect(spread(c,"Other",1,"a")).toBe(false);
 expect(spread(c,"Goblin",1)).toBe(false);
});
it("checks reach and ranged weapons separately",()=>{
 const a:Attack={...hunter().attacks[0],weaponId:"spear",attackType:"melee",weaponProperties:["thrown"],weaponLongRange:60};
 expect(hunterReach(a,6,false)).toBe(false);
 expect(hunterReach(a,60,true)).toBe(true);
 expect(hunterReach(a,61,true)).toBe(false);
 expect(hunterReach({...a,weaponProperties:["reach"]},10,false)).toBe(true);
 expect(hunterReach({...a,attackType:"ranged"},60,false)).toBe(true);
 expect(hunterReach(a,NaN,true)).toBe(false);
});
