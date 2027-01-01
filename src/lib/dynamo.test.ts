import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {deriveSheet,applyRest} from "./engine";
import {BUILTIN_CONTENT as rules} from "./content";
import {isWizardSpell} from "./eldritch-knight-spellbook";
import {bank,limits,prepareDynamo,configure,castDynamo,castRank,dynamoKey,expend,discharge,recycle} from "./dynamo";
import {plan} from "./bombRolls";
function hero(level=14):Character{
 return {...defaultCharacter(),classId:"alchemist",level,classLevels:[{classId:"alchemist",level}],subclasses:{alchemist:"dynamo-engineer"}};
}
const [first,second,third,fourth]=rules.spells.filter(s=>s.level===1&&isWizardSpell(s));
const other=rules.spells.find(s=>s.level===1&&!isWizardSpell(s))!;
const rest=(c:Character,long=false)=>applyRest(c,deriveSheet(c,rules),long?"long":"short");
it("tracks the Valda table at every level",()=>{
 const levels=Array.from({length:18},(_,i)=>limits(i+3));
 expect(levels.map(x=>x.prepared)).toEqual([3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]);
 expect(levels.map(x=>x.rank).join("")).toBe("111122222233333344");
 levels.forEach((x,i)=>expect(deriveSheet(hero(i+3),rules).resources.find(r=>r.id===dynamoKey)?.max).toBe(x.count));
});
it("separates preparation, configuration and slot use across rests",()=>{
 const c=[first,second,third,fourth].reduce((a,s)=>prepareDynamo(a,s),hero(3));
 expect(bank(c)?.prepared).toHaveLength(3);
 expect(prepareDynamo(c,other)).toBe(c);
 const loaded=configure(configure(c,0,first.id),1,first.id);
 expect(configure(loaded,0,second.id)).toBe(loaded);
 expect(castDynamo(loaded,0,second.id)).toBe(loaded);
 const used=normalizeCharacter(castDynamo(loaded,0,first.id),[rules])!;
 expect(castRank(used,0,first.id)).toBeUndefined();
 expect(castRank(used,1,first.id)).toBe(1);
 const short=rest(used);
 expect(configure(short,0,second.id)).toBe(short);
 expect(castRank(configure(short,1,second.id),1,second.id)).toBe(1);
 expect(castRank(rest(short,true),0,first.id)).toBe(1);
 const swap=prepareDynamo({...used,dynamo:{...bank(used)!,swap:true}},fourth,first.id);
 expect(bank(swap)?.swap).toBe(false);
 expect(bank(swap)?.cells[0].spent).toBe(true);
});
it("keeps Spectrum Analyzer independent and resets reactions",()=>{
 const c=castDynamo(hero(),-1,"detect-magic");
 expect(castRank(c,-1,"detect-magic")).toBeUndefined();
 expect(bank(c)?.cells.every(x=>!x.spent)).toBe(true);
 const counter=discharge(c,0);
 expect(counter.dynamo?.counter).toBe(true);
 expect(discharge(counter,1)).toBe(counter);
 const short=rest(counter);
 expect(short.turnActionUsage?.reaction).toBe(false);
 expect(short.dynamo?.counter).toBe(false);
 expect(castRank(short,-1,"detect-magic")).toBe(1);
 expect(short.dynamo?.cells[0].spent).toBe(true);
});
it("captures a non-Wizard spell at its original rank in a spent cell first",()=>{
 const c=expend(hero(),1);
 expect(recycle(c,0,other,7)).toBe(c);
 const next=normalizeCharacter(recycle(c,1,other,7),[rules])!;
 expect(castRank(next,1,other.id)).toBe(7);
 expect(recycle({...next,turnActionUsage:undefined},0,other,7)).toEqual({...next,turnActionUsage:undefined});
 expect(castRank(rest(next,true),1,other.id)).toBeUndefined();
 expect(castRank(recycle(hero(),0,other,5),0,other.id)).toBe(5);
});
it("uses d12s and an extra die starting at sixth level",()=>{
 expect(plan(hero(5),"arcano",3,2,3,true,1)).toBeNull();
 expect(plan(hero(6),"arcano",3,2,3,true,1)?.damage).toBe("3d12+1d10+3");
});
it("keeps the short rest configuration window for every unspent device after reload",()=>{
 const c=prepareDynamo(prepareDynamo(hero(4),first),second);
 const loaded=[0,1,2].reduce((a,i)=>configure(a,i,first.id),c);
 const saved=normalizeCharacter(rest(expend(loaded,1)),[rules])!;
 const changed=configure(configure(saved,0,second.id),2,second.id);
 expect(configure(changed,1,second.id)).toBe(changed);
 expect(bank(changed)?.cells.map(x=>[x.id,x.spent])).toEqual([[second.id,false],[first.id,true],[second.id,false]]);
});
