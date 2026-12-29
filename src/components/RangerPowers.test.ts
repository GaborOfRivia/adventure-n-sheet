import {it,expect} from "vitest";
import {defaultCharacter,normalizeCharacter,type Character} from "@/lib/character";
import {deriveSheet,applyRest} from "@/lib/engine";
import {BUILTIN_CONTENT} from "@/lib/content";
import {attackBudget} from "@/lib/monkTurn";
import {favored,mark,markDie,markedName,relentless,rangerPower} from "./RangerPowers";

const ranger=(level:number):Character=>({...defaultCharacter(),classId:"ranger",level,classLevels:[{classId:"ranger",level}],hp:{current:10,max:10,temp:0},conditions:[]});
const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
const target={id:"a",name:"A",distance:90};
it("checks Ranger progression for all 20 levels",()=>{
  const slots=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
  for(let n=1;n<=20;n++){
    const c=ranger(n),d=sheet(c);
    expect(d.spellSlots.map(x=>x.max)).toEqual(slots[Math.floor((n-1)/2)]);
    expect(d.resources.find(r=>r.id===favored)?.max).toBe(2+Math.floor((n-1)/4));
    expect(d.rangerBlindsight).toBe(n>=18?30:0);
    expect(attackBudget(c).total).toBe(n>=5?2:1);
    expect(markDie(c)).toBe(n===20?"1d10":"1d6");
    for(const [id,min] of [["tireless",10],["natures-veil",14]] as const)
      expect(d.resources.find(r=>r.id==="ranger."+id)?.max).toBe(n<min?undefined:Math.max(1,d.abilities.wis.modifier));
  }
});
it("applies Roving once and respects heavy armor",()=>{
  const c=ranger(6),d=sheet(c);
  expect(d.speed).toBe(sheet(ranger(5)).speed+10);
  expect(d.swimSpeed).toBe(d.speed);
  expect(d.climbSpeed).toBe(d.speed);
  expect(sheet({...c,wearingHeavyArmor:true,wearingArmor:true}).speed).toBe(d.speed-10);
});
it("shares bonus action, caps free casts and retains payment and duration on transfer",()=>{
  const c=ranger(1);
  expect(mark(c,{...target,distance:91},"free")).toBe(c);
  const a=mark(c,target,"free");
  expect(a.resources.featureUses?.[favored]).toBe(1);
  expect(mark(a,target,"free")).toBe(a);
  const moved=mark({...a,turnActionUsage:undefined},{...target,name:"B"},"move");
  expect(markedName(moved)).toBe("B");
  expect(moved.resources).toBe(a.resources);
  expect(moved.concentrationSpell?.remainingSeconds).toBe(3600);
  const short=applyRest(moved,sheet(moved),"short");
  expect(short.resources.featureUses?.[favored]).toBe(1);
  expect(markedName(short)).toBeUndefined();
  expect(applyRest(short,sheet(short),"long").resources.featureUses?.[favored]).toBe(2);
});
it("handles higher-level slots, retention on reload and Relentless Hunter",()=>{
  for(const n of [12,13,20]){
    const c=ranger(n);
    for(const slot of sheet(c).spellSlots){
      const a=mark(c,target,slot);
      expect(a.resources.spellSlots?.[slot.id]).toBe(slot.current-1);
      expect(a.concentrationSpell?.remainingSeconds).toBe(3600*(slot.level>=5?24:slot.level>=3?8:1));
      expect(relentless(a)).toBe(n>=13);
      expect(normalizeCharacter(a,[BUILTIN_CONTENT])?.concentrationSpell?.targetNames).toEqual(["A"]);
    }
  }
});
it("separates Tireless and Veil uses, preserves larger temporary HP and resets on rest",()=>{
  const c=ranger(14);
  const a=rangerPower(c,"tireless",2,8);
  expect(a.hp.temp).toBe(10);
  expect(rangerPower(a,"tireless",2,8)).toBe(a);
  expect(rangerPower({...a,turnActionUsage:undefined},"tireless",2,1).hp.temp).toBe(10);
  const b=rangerPower(a,"natures-veil",2);
  expect(b.rangerVeil).toBe(2);
  expect(b.turnActionUsage?.bonusAction).toBe(true);
  expect(applyRest(b,sheet(b),"long").rangerVeil).toBe(0);
});
