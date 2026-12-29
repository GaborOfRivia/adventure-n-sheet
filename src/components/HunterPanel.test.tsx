import {it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {defaultCharacter,normalizeCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet,applyRest} from "@/lib/engine";
import {rangerBook} from "@/lib/rangerBook";
import {attackBudget} from "@/lib/monkTurn";
import {hunterAttack,hunterDamage,horde,spread,chooseHunter,clearHunter} from "@/lib/hunter";
import {HunterPanel} from "./HunterPanel";

const ranger=(level:number,id="hunter"):Character=>({...defaultCharacter(),classId:"ranger",level,classLevels:[{classId:"ranger",level}],
  subclasses:{ranger:id},fighterChampionTurnStarted:true,hp:{current:20,temp:2,max:20},conditions:[]});
const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
it("audits all four Ranger progressions, including the two levels before subclass selection",()=>{
  const counts={"hunter":[3,3,7,11,15],"beast-master":[3,7,11,15],"fey-wanderer":[3,3,3,7,11,15],"gloom-stalker":[3,3,3,7,11,15]};
  const slots=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
  const limits=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
  for(const [id,levels] of Object.entries(counts))for(let n=1;n<=20;n++){
    const c=ranger(n,id);
    if(n<3){expect(()=>sheet(c)).toThrow(/3\. szint/);c.subclasses={};}
    const d=sheet(c),book=rangerBook(c);
    expect(d.features.filter(f=>f.ownerId===id).map(f=>f.feature.level)).toEqual(levels.filter(l=>l<=n));
    expect(d.spellSlots.map(s=>s.max)).toEqual(slots[Math.floor((n-1)/2)]);
    expect(book.limit).toBe(limits[n-1]);
    expect(book.automatic.length).toBe(id==="hunter"||id==="beast-master"?0:[3,5,9,13,17].filter(l=>l<=n).length);
    expect(book.choices.some(x=>x==="hunters-mark"||book.automatic.includes(x))).toBe(false);
    expect(attackBudget(c).total).toBe(n>=5?2:1);
    expect(d.resources.find(r=>r.id==="ranger.favored-enemy")?.max).toBe(2+Math.floor((n-1)/4));
    expect(d.rangerBlindsight).toBe(n>=18?30:0);
  }
});
it("unlocks each choice independently after either rest and persists the new lock",()=>{
  const early=ranger(6);
  expect(chooseHunter(early,"escape")).toBe(early);
  const c=chooseHunter(chooseHunter(ranger(7),"slayer"),"escape");
  expect(chooseHunter(c,"horde")).toBe(c);
  expect(chooseHunter(c,"multi")).toBe(c);
  for(const rest of ["short","long"] as const){
    const changed=chooseHunter(chooseHunter(applyRest(c,sheet(c),rest),"horde"),"multi");
    expect(normalizeCharacter(changed,[BUILTIN_CONTENT])).toMatchObject({hunterPrey:"horde",hunterTactic:"multi",hunterPreySwap:false,hunterTacticSwap:false});
  }
});
it("requires a different untried target within five feet and the same weapon once per own turn",()=>{
  const c=chooseHunter(ranger(5),"horde");
  const a={...c,...hunterAttack(c,"bow","a",false)};
  const b={...a,...hunterAttack(a,"bow","b",false)};
  expect(horde(b,"bow","a",5)).toBe(false);
  expect(horde(b,"bow","c",6)).toBe(false);
  expect(horde(b,"axe","c",5)).toBe(false);
  expect(horde(b,"bow","c",5)).toBe(true);
  expect(horde({...b,...hunterAttack(b,"bow","c",true)},"bow","d",5)).toBe(false);
});
it("checks secondary mark damage against the distance from the marked creature",()=>{
  const c={...ranger(11),concentrationSpell:{spellId:"hunters-mark",name:"Vadász jele",targetNames:["A"]}};
  expect(spread(c,"A",30)).toBe(false);
  expect(spread(c,"B",31)).toBe(false);
  expect(spread(c,"B",30)).toBe(true);
  expect(spread({...c,hunterSpread:true},"B",30)).toBe(false);
  const html=renderToStaticMarkup(<HunterPanel c={c} rows={[]} change={()=>{}} target="" select={()=>{}} feet="" setFeet={()=>{}} busy={false} roll={async()=>true}/>);
  expect(html).toContain("Sebezhetőségek");
  expect(html).toContain("Második célpont");
});
it("halves the triggering damage before temporary HP and only resists the chosen type until turn end",()=>{
  const c=hunterDamage(ranger(15),20,9,"fire",true);
  expect(c.hp.current).toBe(18);
  expect(c.turnActionUsage?.reaction).toBe(true);
  expect(sheet(c).damageResistances).toContain("fire");
  expect(hunterDamage(c,20,6,"fire",false).hp.current).toBe(15);
  expect(hunterDamage(c,20,6,"cold",true).hp.current).toBe(12);
  expect(hunterDamage({...c,...clearHunter},20,6,"fire",true).hp.current).toBe(12);
  expect(hunterDamage(ranger(14),20,9,"fire",true).hp.current).toBe(13);
});
