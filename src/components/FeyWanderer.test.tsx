import {it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {defaultCharacter,normalizeCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet,applyRest} from "@/lib/engine";
import {rangerBook,prepareRanger} from "@/lib/rangerBook";
import {FeyPanel,twist,dread,feyPool,feySpell} from "./FeyWanderer";

const fey=(level:number):Character=>({...defaultCharacter(),classId:"ranger",level,classLevels:[{classId:"ranger",level}],
  subclasses:{ranger:"fey-wanderer"},hp:{current:10,temp:0,max:10},conditions:[]});
const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
const spell=(id:string)=>BUILTIN_CONTENT.spells.find(s=>s.id===id)!;
it("grants the five Fey spells on the correct levels outside preparation limits",()=>{
  const spells=["charm-person","misty-step","summon-fey","dimension-door","mislead"];
  spells.forEach((id,i)=>expect(spell(id).level).toBe(i+1));
  for(let n=1;n<=20;n++){
    const c=fey(n),book=rangerBook(c);
    expect(book.automatic).toEqual(spells.slice(0,[3,5,9,13,17].filter(l=>n>=l).length));
    expect(book.limit).toBe(rangerBook({...c,subclasses:{}}).limit);
    expect(prepareRanger(c,"summon-fey")).toBe(c);
    if(n>=3)expect(sheet(c).features.filter(f=>f.ownerId==="fey-wanderer").map(f=>f.feature.level)).toEqual([3,3,3,7,11,15].filter(l=>n>=l));
  }
});
it("adds Wisdom to charisma checks but not saves, with a minimum of one",()=>{
  for(const wis of [8,18]){
    const c=fey(3);c.abilities={...c.abilities,wis};
    const base=sheet({...c,subclasses:{}});
    const d=sheet({...c,feySkill:"persuasion"});
    expect(d.feyGlamour).toBe(Math.max(1,d.abilities.wis.modifier));
    expect(d.skills.persuasion.proficiency).toBeGreaterThanOrEqual(1);
    expect(d.skills.deception.bonus-base.skills.deception.bonus).toBe(d.feyGlamour);
    expect(d.savingThrows.cha.bonus).toBe(base.savingThrows.cha.bonus);
  }
});
it("limits psychic damage per target and restores target eligibility on rest",()=>{
  expect(dread(fey(10),"a")).toBe("1d4");
  const c={...fey(11),feyHits:["a"],feyGift:4,feySkill:"performance"};
  expect(dread(c,"a")).toBe("");
  expect(dread(c,"b")).toBe("1d6");
  expect(normalizeCharacter(c,[BUILTIN_CONTENT])).toMatchObject({feyHits:["a"],feyGift:4,feySkill:"performance"});
  expect(dread(applyRest(c,sheet(c),"short"),"a")).toBe("1d6");
});
it("checks both 120 ft ranges, distinct creatures and reaction use",()=>{
  const a={id:"a",name:"A",distance:120},b={...a,id:"b"};
  const early=fey(6),c=fey(7);
  expect(twist(early,a,b)).toBe(early);
  expect(twist(c,a,a)).toBe(c);
  expect(twist(c,{...a,distance:121},b)).toBe(c);
  expect(twist(c,a,{...b,distance:121})).toBe(c);
  const used=twist(c,a,b);
  expect(used.turnActionUsage?.reaction).toBe(true);
  expect(twist(used,a,b)).toBe(used);
});
it("keeps the normal summon intact and restores free cast pools only on long rest",()=>{
  const s=spell("summon-fey");
  expect(feySpell(fey(10),s,true)).toBe(s);
  expect(feySpell(fey(11),s,true)).toMatchObject({duration:"1 perc",concentration:false,components:{material:false}});
  expect(feySpell(fey(11),s,false).concentration).toBe(true);
  expect(s.components.material).toBe(true);
  expect(feyPool(fey(14),"misty-step")).toBeUndefined();
  const c=fey(15);
  for(const id of ["summon-fey","misty-step"]){
    const key=feyPool(c,id)!;
    const max=id==="summon-fey"?1:Math.max(1,sheet(c).abilities.wis.modifier);
    expect(sheet(c).resources.find(r=>r.id===key)?.max).toBe(max);
    const spent={...c,resources:{...c.resources,featureUses:{[key]:0}}};
    expect(applyRest(spent,sheet(spent),"short").resources.featureUses?.[key]).toBe(0);
    expect(applyRest(spent,sheet(spent),"long").resources.featureUses?.[key]).toBe(max);
  }
  const html=renderToStaticMarkup(<FeyPanel c={c} d={sheet(c)} change={()=>{}} rows={[]} busy={false}
    spells={rangerBook(c).automatic.map(spell)} cast={()=>{}} target="" select={()=>{}} ward={false} protect={()=>{}}/>);
  expect(html).toContain("Bűvös fordulat");
  expect(html).toContain("Ködlépés");
});
