import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "./character";
import {BUILTIN_CONTENT} from "./content";
import {deriveSheet,applyRest} from "./engine";
import {rangerBook} from "./rangerBook";
import {initiativeGloom,fearGroup,suddenTarget,ambushId,beginGloom,gloomStrike,shadowDodge} from "./gloom";

const stalker=(level:number):Character=>({...defaultCharacter(),classId:"ranger",level,classLevels:[{classId:"ranger",level}],
  subclasses:{ranger:"gloom-stalker"},hp:{current:10,temp:0,max:10},conditions:[]});
const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
it("unlocks the five Gloom spells and six class features without reducing preparation",()=>{
  const spells=["disguise-self","rope-trick","fear","greater-invisibility","seeming"];
  spells.forEach((id,i)=>expect(BUILTIN_CONTENT.spells.find(s=>s.id===id)?.level,id).toBe(i+1));
  for(let n=1;n<=20;n++){
    const c=stalker(n),book=rangerBook(c);
    expect(book.automatic).toEqual(spells.slice(0,[3,5,9,13,17].filter(l=>n>=l).length));
    expect(book.limit).toBe(rangerBook({...c,subclasses:{}}).limit);
    if(n>=3)expect(sheet(c).features.filter(f=>f.ownerId==="gloom-stalker").map(f=>f.feature.level)).toEqual([3,3,3,7,11,15].filter(l=>n>=l));
  }
});
it("adds darkvision, permits declining Wisdom and limits movement to one turn",()=>{
  const c=stalker(6);c.abilities={...c.abilities,wis:18};
  const d=sheet(c),base=sheet({...c,subclasses:{}});
  expect(d.darkvisionFeet).toBe(base.darkvisionFeet+60);
  expect(d.initiative).toBe(base.initiative+d.abilities.wis.modifier);
  expect(sheet({...c,gloomSkipWis:true}).initiative).toBe(base.initiative);
  const first={...c,...beginGloom({...c,gloomOpening:true})};
  expect(sheet(first).speed).toBe(d.speed+10);
  expect(sheet({...first,...beginGloom(first)}).speed).toBe(d.speed);
});
it("only grants the alternate save when Wisdom is already proficient",()=>{
  const c=stalker(7);
  const plain=sheet({...c,saves:{...c.saves,wis:0},gloomSave:"cha"});
  expect(plain.ironMindChoice).toBe(false);
  expect(plain.savingThrows.wis.proficiency).toBe(1);
  const alt=sheet({...c,saves:{...c.saves,wis:1},gloomSave:"int"});
  expect(alt.ironMindChoice).toBe(true);
  expect(alt.savingThrows.int.proficiency).toBe(1);
});
it("requires a weapon, charges once per turn and gates Flurry at eleven",()=>{
  expect(gloomStrike(stalker(10),"bow",1)?.die).toBe("2d6");
  expect(gloomStrike(stalker(10),"bow",1,"attack")).toBeNull();
  const c=stalker(11),d=sheet(c);
  const max=d.resources.find(r=>r.id===ambushId)!.max;
  expect(max).toBe(Math.max(1,d.abilities.wis.modifier));
  expect(gloomStrike(c,"",max)).toBeNull();
  expect(gloomStrike(c,"bow",0)).toBeNull();
  const hit=gloomStrike(c,"bow",max,"attack")!;
  expect(hit.die).toBe("2d8");
  expect(hit.next.gloomExtra).toBe("bow");
  expect(normalizeCharacter(hit.next,[BUILTIN_CONTENT])?.gloomExtra).toBe("bow");
  expect(gloomStrike(hit.next,"bow",max)).toBeNull();
  expect(gloomStrike(c,"bow",max,"fear")?.next.gloomExtra).toBeUndefined();
  expect(applyRest(hit.next,sheet(hit.next),"short").resources.featureUses?.[ambushId]).toBe(max-1);
  expect(applyRest(hit.next,sheet(hit.next),"long").resources.featureUses?.[ambushId]).toBe(max);
});
it("reserves the reaction only at level fifteen and while able to act",()=>{
  const early=stalker(14),c=stalker(15);
  expect(shadowDodge(early)).toBe(early);
  const used=shadowDodge(c);
  expect(used.turnActionUsage?.reaction).toBe(true);
  expect(shadowDodge(used)).toBe(used);
  const down:Character={...c,conditions:["stunned"]};
  expect(shadowDodge(down)).toBe(down);
});

it("does not grant a second leap on a repeated initiative roll",()=>{
 const c={...stalker(3),combatActive:true};
 const first={...c,...beginGloom(c)};
 expect(first.gloomLeap).toBe(true);
 const saved=normalizeCharacter({...first,gloomLeap:false},[BUILTIN_CONTENT])!;
 expect(initiativeGloom(saved)).toBe(saved);
 expect(beginGloom(saved).gloomLeap).toBe(false);
});
it("checks both distances and the original weapon independently",()=>{
 const c={...stalker(11),gloomExtra:"a",gloomOrigin:"1"};
 const a={...c.attacks[0],id:"a",weaponId:"longbow",attackType:"ranged" as const,weaponLongRange:600};
 const row={id:"2",name:"Goblin",distance:600};
 expect(suddenTarget(c,a,row,5,false)).toBe(true);
 expect(suddenTarget(c,a,row,5.1,false)).toBe(false);
 expect(suddenTarget(c,a,{...row,distance:601},4,false)).toBe(false);
 expect(suddenTarget(c,a,{...row,id:"1"},1,false)).toBe(false);
 expect(suddenTarget(c,{...a,id:"b"},row,1,false)).toBe(false);
 expect(suddenTarget(c,a,row,undefined,false)).toBe(false);
});
it("honors reach instead of applying bow distances to melee weapons",()=>{
 const c={...stalker(11),gloomExtra:"a",gloomOrigin:"1"};
 const a={...c.attacks[0],id:"a",weaponId:"glaive",attackType:"melee" as const};
 const row={id:"2",name:"Goblin",distance:10};
 expect(suddenTarget(c,{...a,weaponProperties:["reach"]},row,5,false)).toBe(true);
 expect(suddenTarget(c,{...a,weaponProperties:[]},row,5,false)).toBe(false);
});
it("includes the original target once, preserves saves and expires on the ranger turn",()=>{
 const rows=["a","b","c","self"].map(id=>({id,name:"Goblin",distance:30}));
 const fear=fearGroup(rows[0],rows,id=>id==="c"?10.1:10,16);
 expect(fear.map(e=>e.id)).toEqual(["a","b","self"]);
 const saved=normalizeCharacter({...stalker(11),gloomFear: fear.map(e=>({...e,result:"afraid"}))},[BUILTIN_CONTENT])!;
 expect(saved.gloomFear?.[0]).toMatchObject({result:"afraid",dc:16});
 expect(beginGloom(saved).gloomFear).toEqual([]);
});
