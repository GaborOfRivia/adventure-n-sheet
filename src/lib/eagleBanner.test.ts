import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character,type Attack} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining} from "./captain";

function hero(level=14):Character{
 return {...defaultCharacter(),classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:{captain:"eagle-banner"},hp:{current:20,max:20,temp:0},conditions:[]};
}
import {highGround,eagleMove,volley,rangedWeapon,reach} from "./eagleBanner";
const bow:Attack={id:"test",weaponId:"longbow",attackType:"ranged",name:"Íj",ability:"dex",bonus:0,proficient:true,damage:"1d8",damageType:"szúró"};
it("Sasszem egy kockát használ körönként",()=>{
 const c=hero(3),u=eagleMove(c,"eye");
 expect(remaining(u)).toBe(remaining(c)-1);
 expect(u.turnActionUsage?.reaction).toBe(false);
 expect(normalizeCharacter(u).eagleEyeUsed).toBe(true);
 expect(eagleMove(u,"eye")).toBe(u);
 expect(applyRest(u,deriveSheet(u,rules),"short").eagleEyeUsed).toBeFalsy();
 const empty={...c,resources:{...c.resources,featureUses:{"captain.battle":0}}};
 expect(eagleMove(empty,"eye")).toBe(empty);
});
it("Ellenlövés csak hatótávon belül, reakcióval",()=>{
 const c=hero(10),low=hero(9);
 expect(eagleMove(low,"counter",bow)).toBe(low);
 expect(reach(bow)).toEqual({normal:150,max:600});
 expect(rangedWeapon({...bow,weaponId:"javelin"})).toBe(false);
 expect(eagleMove(c,"counter",bow,601)).toBe(c);
 const u=eagleMove(c,"counter",bow,600);
 expect(u.turnActionUsage?.reaction).toBe(true);
 expect(remaining(u)).toBe(remaining(c)-1);
 expect(eagleMove(u,"counter",bow)).toBe(u);
});
it("Magaslat 15 lábtól",()=>{
 expect(highGround(hero(5),15)).toBe(false);
 expect(highGround(hero(6),14)).toBe(false);
 expect(highGround(hero(6),15)).toBe(true);
 expect(deriveSheet(hero(6),rules).climbSpeed).toBeGreaterThan(0);
});
const p=(x:number,y=0,z=0)=>({x,y,z,id:String(x),name:"Cél"});
it("kúp széle és iránya",()=>{
 expect(volley([p(20,10),p(21),p(-1),p(10,6)],p(2),"cone")).toEqual([p(20,10)]);
 expect(volley([p(1)],p(0),"cone")).toEqual([]);
});
it("henger sugara és magassága",()=>{
 expect(volley([p(30,0,40),p(31),p(20,0,-1),p(20,0,41)],p(20),"rain")).toEqual([p(30,0,40)]);
});
