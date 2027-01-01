import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {remaining,tactic} from "./captain";

function hero(level:number,banner="lion-banner"):Character{
 return normalizeCharacter({...defaultCharacter(),hp:{current:10,max:10,temp:0},classId:"captain",level,classLevels:[{classId:"captain",level}],subclasses:level>=3?{captain:banner}:{}},[rules])!;
}
import {challenge,gambit,lionHit,presence,groupSaves} from "./lionBanner";
import type {Attack} from "./character";
const sword:Attack={id:"test",weaponId:"longsword",attackType:"melee",name:"Kard",ability:"str",bonus:0,proficient:true,damage:"1d8",damageType:"vágó"};
it("sikertelen javítás után egyetlen visszatérítés, a kör korlátja megmarad",()=>{
 const c=hero(3),used=tactic(c,"leader",1)!.next;
 const a=presence(used,true);
 expect(remaining(a)).toBe(remaining(c));
 expect(presence(a,true)).toBe(a);
 expect(tactic(a,"leader",1)).toBeUndefined();
 expect(remaining(presence(used,false))).toBe(remaining(c)-1);
 const other=tactic(hero(3,"tower-banner"),"leader",1)!.next;
 expect(presence(other,true)).toBe(other);
});
it("Kihívás támadástípus és kritikus küszöb alapján",()=>{
 expect(lionHit(sword,1,20)).toBeUndefined();
 expect(lionHit({...sword,weaponId:"longbow",attackType:"ranged"},18,20)).toBeUndefined();
 expect(lionHit({...sword,weaponId:undefined,name:"Varázslat"},18,20)).toBeUndefined();
 expect(lionHit({...sword,weaponId:undefined,name:"Pusztakezes csapás"},19,19)).toBe("critical");
 expect(lionHit({...sword,weaponId:"dagger",attackType:"ranged"},16,20)).toBe("normal");
});
it("bónuszakció és kocka, célpont mentése",()=>{
 const c=hero(3);
 expect(challenge(c,"A")).toBe(c);
 const a=challenge({...c,lionHit:"normal"},"  Ork ");
 expect(remaining(a)).toBe(remaining(c)-1);
 expect(a.turnActionUsage?.bonusAction).toBe(true);
 expect(normalizeCharacter(a,[rules])?.lionTarget).toBe("Ork");
 expect(applyRest(a,deriveSheet(a,rules),"short").lionTarget).toBeUndefined();
});
it("Bosszúálló csel csak a kihívott ellenfélre, egyszer",()=>{
 const a=challenge({...hero(10),lionHit:"critical"},"A");
 expect(gambit(a,"B",sword)).toBe(a);
 const b=gambit(a,"A",sword);
 expect(b.lionGuard).toBe("A");
 expect(b.turnActionUsage?.reaction).toBe(true);
 expect(gambit(b,"A",sword)).toBe(b);
 expect(remaining(b)).toBe(remaining(a));
 const low={...hero(9),lionTarget:"A"};
 expect(gambit(low,"A",sword)).toBe(low);
});
it("csoportos mentő különböző résztvevőkkel, egy reakcióval",()=>{
 expect(groupSaves("A 9")).toEqual([]);
 expect(groupSaves("A 9\na 8")).toEqual([]);
 expect(groupSaves("Kapitány 10\nVörös Pál -1").map(r=>r.total)).toEqual([10,-1]);
 const c=hero(6),a=tactic(c,"morale",1)!.next;
 expect(remaining(a)).toBe(remaining(c)-1);
 expect(tactic(a,"morale",1)).toBeUndefined();
});
