import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining} from "./captain";

function hero(level:number,banner="tower-banner"):Character{
 return normalizeCharacter({...defaultCharacter(),hp:{current:10,max:10,temp:0},classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:level>=3?{captain:banner}:{}},[rules])!;
}
import {towerMove,ready,tickWall,shield,siege,cover,intercept} from "./towerBanner";
import {evade} from "./daggermark";
import type {Attack,EquipmentEntry} from "./character";
const armor:EquipmentEntry={id:"plate",name:"Vért",quantity:1,weight:65,equipped:true,slot:"armor",armorType:"heavy",armorClass:18};
const blade:Attack={id:"test",weaponId:"dagger",attackType:"melee",name:"Tőr",ability:"dex",bonus:0,proficient:true,damage:"1d4",damageType:"szúró",weaponProperties:["thrown"],mastery:"nick"};
it("Vasfal csak viselt nehéz páncélban, tíz körig",()=>{
 const c={...hero(3),equipment:[{...armor,equipped:false}]};
 expect(towerMove(c,"wall")).toBe(c);
 const a=towerMove({...c,equipment:[armor]},"wall");
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(remaining(a)).toBe(remaining(c)-1);
 expect(normalizeCharacter(a,[rules])?.wallRounds).toBe(10);
 expect(tickWall(a)).toBe(9);
 expect(tickWall({...a,conditions:["stunned"]})).toBe(0);
 expect(tickWall({...a,wallRounds:1})).toBe(0);
 expect(applyRest(a,deriveSheet(a,rules),"short").wallRounds).toBe(0);
});
it("közbelépéshez reakció kell, visszatöltéshez csak kocka",()=>{
 const c=hero(6),a=towerMove(c,"redirect");
 expect(ready(a)).toBe(false);
 expect(a.turnActionUsage?.reaction).toBe(true);
 expect(ready(applyRest(a,deriveSheet(a,rules),"short"))).toBe(true);
 const b=towerMove(a,"restore");
 expect(remaining(b)).toBe(remaining(c)-1);
 expect(ready(b)).toBe(true);
 expect(towerMove(b,"redirect")).toBe(b);
 expect(towerMove(b,"restore")).toBe(b);
});
it("AC egyezés találat, Vasfal csak nem kritikus találatot véd ki",()=>{
 expect(intercept(18,18)).toBe(true);
 expect(intercept(18,18,1)).toBe(false);
 expect(intercept(18,18,8,true)).toBe(true);
});
it("fedezék csak távolsági támadásra, csere csak ismert közelharci fegyvernél",()=>{
 const c={...hero(3),captainWeapons:["dagger","longbow"]};
 expect(siege(c,blade)).toBe(true);
 expect(siege({...c,captainWeapons:[]},blade)).toBe(false);
 expect(siege(c,{...blade,weaponId:"longbow"})).toBe(false);
 expect(cover(c,blade,false,true)).toBe(0);
 expect(cover(c,blade,true,true)).toBe(2);
 expect(cover(c,blade,true,false)).toBe(0);
});
it("Szívósság a teljes sebzésből számol",()=>{
 expect(evade(17,"success",false)).toBe(0);
 expect(evade(17,"fail",false)).toBe(8);
 expect(evade(17,"success",true)).toBe(17);
});
it("Vasválasz 14. szinttől pajzzsal",()=>{
 const item:EquipmentEntry={...armor,slot:"shield"};
 expect(shield({...hero(13),equipment:[item]})).toBe(false);
 expect(shield({...hero(14),equipment:[armor]})).toBe(false);
 expect(shield({...hero(14),equipment:[item]})).toBe(true);
});
