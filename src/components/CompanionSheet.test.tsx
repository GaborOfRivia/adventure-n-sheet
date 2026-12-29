import {it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {defaultCharacter,normalizeCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet,applyRest} from "@/lib/engine";
import {attackBudget} from "@/lib/monkTurn";
import {stats,beastTick,type Form} from "@/lib/primalBeast";
import {command,summon,share,revive} from "@/lib/beastActions";
import {CompanionSheet} from "./CompanionSheet";

const hero=(level:number):Character=>({...defaultCharacter(),classId:"ranger",level,classLevels:[{classId:"ranger",level}],
  subclasses:{ranger:"beast-master"},fighterChampionTurnStarted:true,hp:{current:10,temp:0,max:10},conditions:[]});
const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
const master=(n:number)=>summon(hero(n),"land","Farkas","szúró");
it("scales all companion forms and grants subclass features at the right levels",()=>{
  for(let n=3;n<=20;n++){
    const d=sheet(master(n));
    expect(d.features.filter(f=>f.ownerId==="beast-master").map(x=>x.feature.level)).toEqual([3,7,11,15].filter(l=>n>=l));
    for(const f of ["land","sky","sea"] as Form[]){
      const s=stats(f,n,3,d.proficiencyBonus);
      expect(s.max).toBe((n+1)*(f==="sky"?4:5));
      expect(s.attack).toBe(3+d.proficiencyBonus);
      expect(s.ac).toBe(16);
      expect(s.checks[0]).toBe((f==="sky"?-2:2)+d.proficiencyBonus);
      expect(s.dc).toBe(s.attack+8);
    }
  }
});
it("spends exactly one attack or a bonus action and gates training and fury",()=>{
  const early=master(3);
  const a=command(early,"attack","Csapás");
  expect(attackBudget(a).remaining).toBe(0);
  expect(a.turnActionUsage?.bonusAction).toBe(false);
  expect(command(early,"bonus","Csapás","Segítés")).toBe(early);
  const c=master(7);
  expect(attackBudget(command(c,"attack","Csapás")).remaining).toBe(1);
  expect(command(c,"attack","Csapás","Segítés")).toBe(c);
  const b=command(c,"bonus","Csapás","Segítés");
  expect(b.turnActionUsage?.bonusAction).toBe(true);
  expect(b.companion).toMatchObject({strikes:1,bonus:"Segítés"});
  expect(command(b,"attack","Csapás")).toBe(b);
  const high=command(master(11),"bonus","Csapás");
  expect(high.companion?.strikes).toBe(2);
  expect(beastTick(high).companion?.action).toBeUndefined();
});
it("allows autonomous action while the Ranger is incapacitated",()=>{
  const c=master(3);
  expect(command(c,"free","Csapás")).toBe(c);
  const down:Character={...c,conditions:["stunned"]};
  expect(command(down,"bonus","Csapás")).toBe(down);
  expect(command(down,"free","Csapás").companion?.strikes).toBe(1);
});
it("retains token and wounds, forbids early replacement and clears a changed oath",()=>{
  const a=master(7);
  const c={...a,companion:{...a.companion!,token:"mini-1",lost:4}};
  expect(normalizeCharacter(c,[BUILTIN_CONTENT])?.companion).toMatchObject({token:"mini-1",lost:4});
  expect(normalizeCharacter({...c,subclasses:{}},[BUILTIN_CONTENT])?.companion).toBeUndefined();
  expect(summon(c,"sky","Sólyom","vágó")).toBe(c);
  const next=summon(applyRest(c,sheet(c),"long"),"sky","Sólyom","vágó");
  expect(next.companion?.form).toBe("sky");
  expect(next.companion?.token).toBeUndefined();
});
it("spends one slot, restores after ten rounds and rejects an expired revival",()=>{
  const a=master(3);
  const c={...a,companion:{...a.companion!,lost:20}};
  const slot=sheet(c).spellSlots[0]!;
  let active=revive(c,slot);
  expect(active.resources.spellSlots?.[slot.id]).toBe(slot.current-1);
  expect(revive(active,slot)).toBe(active);
  for(let i=0;i<9;i++)active={...active,...beastTick(active)};
  expect(active.companion?.lost).toBe(20);
  expect(beastTick(active).companion?.lost).toBe(0);
  const late=applyRest(c,sheet(c),"short");
  expect(revive(late,slot)).toBe(late);
});
it("bounds spell sharing and renders the linked companion and attack choices",()=>{
  const early=master(14),c=master(15);
  expect(share(early,30,"Test")).toBe(early);
  expect(share(c,30.1,"Test")).toBe(c);
  expect(share(c,30,"Test").companion?.shared).toBe("Test");
  const html=renderToStaticMarkup(<CompanionSheet c={c} d={sheet(c)} change={()=>{}} rows={[{id:"a",name:"Bábu",distance:5}]} busy={false} dice={async()=>true}/>);
  for(const name of ["Farkas","Bábu","Egy támadás átadása","Kivételes kiképzés"])expect(html).toContain(name);
});
