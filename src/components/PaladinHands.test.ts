import {prayerCost,spendPrayer} from "./PaladinHands";
import {attackBudget} from "@/lib/monkTurn";
import {vow,tickVengeance,avengingAngel} from "./PaladinHands";
import {gloryPower,chargeLegend,tickGlory} from "./PaladinHands";
import {adjustHitPoints} from "@/lib/adjust-hit-points";
import {elderChampion,tickElder} from "./PaladinHands";
import {paladinBook,preparePaladin,paladinList} from "@/lib/paladinSpells";
import {it,expect} from "vitest";
import {registerDiceDriver,roll} from "@/lib/roller";
import {afterLightAttack,lightFollowUp,greatWeapon,thrownBonus,type Attack,choosePaladinWeapon,normalizeCharacter,attackBonus,damageFormula,defaultCharacter,type Character} from "@/lib/character";
import {BUILTIN_CONTENT} from "@/lib/content";
import {chooseBlessedCantrip,tickDivineSense,deriveSheet,applyRest} from "@/lib/engine";
import {sanctify,tickDevotion,holyNimbus,guardReaction,paladinPower,nearby,channelPool,smitePayment,smitePool,useHands} from "./PaladinHands";

function paladin(level:number):Character{
  return {...defaultCharacter(),classId:"paladin",level,classLevels:[{classId:"paladin",level}],hp:{current:2,max:10,temp:1},conditions:["poisoned","deafened"]};
}
it("pays separately for HP and cleansing and rejects overspending",()=>{
  const one=paladin(1);
  expect(useHands(one,10,1,["poisoned"],true)).toBe(one);
  expect(useHands(one,10,0,["deafened"],true)).toBe(one);
  const c=useHands(paladin(14),10,3,["poisoned","deafened"],true);
  expect(c.hp.current).toBe(5);
  expect(c.conditions).toEqual([]);
  expect(c.resources?.featureUses?.["paladin.lay-on-hands"]).toBe(57);
  const other=useHands(one,10,5,[],false);
  expect(other.hp.current).toBe(2);
  expect(other.resources?.featureUses?.["paladin.lay-on-hands"]).toBe(0);
});
it.each([1,3,10,11,14,20])("scales pools and recovers at paladin level %i",level=>{
  const c=paladin(level);
  const hands="paladin.lay-on-hands",channel="paladin.channel-divinity";
  c.resources={featureUses:{[hands]:0,[channel]:0}};
  const sheet=deriveSheet(c,[BUILTIN_CONTENT]);
  expect(sheet.resources.find(r=>r.id===hands)?.max).toBe(level*5);
  expect(sheet.resources.find(r=>r.id===channel)?.max).toBe(level<3?undefined:level<11?2:3);
  const short=applyRest(c,sheet,"short");
  expect(short.resources?.featureUses?.[hands]).toBe(0);
  if(level>=3)expect(short.resources?.featureUses?.[channel]).toBe(1);
  expect(applyRest(c,sheet,"long").resources?.featureUses?.[hands]).toBe(level*5);
});

it("matches all 20 levels of the 2024 Paladin spell slot table",()=>{
  const rows=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
  for(let n=1;n<=20;n++){
    expect(deriveSheet(paladin(n),[BUILTIN_CONTENT]).spellSlots.map(s=>s.max)).toEqual(rows[Math.floor((n-1)/2)]);
  }
});
it("shares the bonus action between healing and smiting and rejects incapacitation",()=>{
  const c=paladin(2);
  const healed=useHands(c,10,1,[],true);
  expect(healed.turnActionUsage?.bonusAction).toBe(true);
  expect(smitePayment(healed,undefined,false)).toBeNull();
  const hit=smitePayment(c,undefined,false)!;
  expect(hit.formula).toBe("2d8");
  expect(useHands(hit.next,10,1,[],true)).toBe(hit.next);
  c.conditions=["stunned"];
  expect(useHands(c,10,1,[],true)).toBe(c);
  expect(smitePayment(c,undefined,false)).toBeNull();
  expect(smitePayment(paladin(1),undefined,true)).toBeNull();
});
it("spends one free use per long rest and tracks upcasting separately",()=>{
  const c=paladin(5);
  const hit=smitePayment(c,undefined,true)!;
  expect(hit.formula).toBe("3d8");
  const short=applyRest(hit.next,deriveSheet(hit.next,[BUILTIN_CONTENT]),"short");
  expect(smitePayment(short,undefined,false)).toBeNull();
  const slot=deriveSheet(short,[BUILTIN_CONTENT]).spellSlots[1]!;
  const paid=smitePayment(short,slot,true)!;
  expect(paid.formula).toBe("4d8");
  expect(paid.next.resources?.spellSlots?.[slot.id]).toBe(1);
  expect(paid.next.resources?.featureUses?.[smitePool]).toBe(0);
  expect(smitePayment(short,{...slot,current:0},false)).toBeNull();
  const long=applyRest(paid.next,deriveSheet(paid.next,[BUILTIN_CONTENT]),"long");
  expect(smitePayment(long,undefined,false)?.formula).toBe("2d8");
  expect(long.resources?.spellSlots?.[slot.id]).toBe(2);
});

const sheet=(c:Character)=>deriveSheet(c,[BUILTIN_CONTENT]);
it("protects all saves at 6, including a minimum bonus and a wider aura at 18",()=>{
  expect(sheet(paladin(5)).paladinAura.active).toBe(false);
  const c=paladin(6);
  c.backgroundBoosts=[];
  c.abilities.cha=16;
  const active=sheet(c);
  const stunned=sheet({...c,conditions:["stunned"]});
  expect(active.paladinAura).toMatchObject({bonus:3,radius:10,courage:false});
  expect(stunned.paladinAura.active).toBe(false);
  for(const key of ["str","dex","con","int","wis","cha"] as const){
    expect(active.savingThrows[key].bonus-stunned.savingThrows[key].bonus).toBe(3);
  }
  c.abilities.cha=8;
  expect(sheet(c).paladinAura.bonus).toBe(1);
  expect(sheet(paladin(17)).paladinAura.radius).toBe(10);
  expect(sheet(paladin(18)).paladinAura.radius).toBe(30);
  expect(nearby([10,10.1,30,31,NaN].map(distance=>({id:String(distance),name:"A",distance})),30)).toHaveLength(3);
});
it("suppresses existing fear without deleting it",()=>{
  const c=paladin(10);
  c.conditions=["frightened"];
  const fear=(x:Character)=>sheet(x).rollAdjustments.some(r=>r.source==="frightened");
  expect(fear(c)).toBe(false);
  expect(c.conditions).toContain("frightened");
  expect(fear({...c,conditions:["frightened","incapacitated"]})).toBe(true);
  expect(fear({...paladin(9),conditions:["frightened"]})).toBe(true);
});
it("shares Channel Divinity between sense and abjure, but not with cleric",()=>{
  const c=paladin(9);
  c.resources={featureUses:{"cleric.channel-divinity":1}};
  const sense=paladinPower(c,"divine-sense");
  expect(sense.turnActionUsage?.bonusAction).toBe(true);
  expect(tickDivineSense(sense)).toBe(99);
  expect(tickDivineSense({...sense,conditions:["unconscious"]})).toBe(0);
  expect(paladinPower(sense,"divine-sense")).toBe(sense);
  expect(paladinPower(sense,"abjure-foes",3,2)).toBe(sense);
  const used=paladinPower(sense,"abjure-foes",2,2);
  expect(used.turnActionUsage?.action).toBe(true);
  expect(used.resources?.featureUses).toMatchObject({[channelPool]:0,"cleric.channel-divinity":1});
  const short=applyRest(used,sheet(used),"short");
  expect(short.paladinSenseRounds).toBe(0);
  expect(short.resources?.featureUses?.[channelPool]).toBe(1);
  expect(paladinPower({...short,resources:used.resources},"abjure-foes",1,0).turnActionUsage?.action).toBe(false);
});
it("charges only the action and free steed use, restoring it after a long rest",()=>{
  const c=paladin(5);
  const used=paladinPower(c,"faithful-steed");
  expect(used.turnActionUsage?.action).toBe(true);
  expect(used.resources?.spellSlots).toEqual(c.resources?.spellSlots);
  const short=applyRest(used,sheet(used),"short");
  expect(paladinPower(short,"faithful-steed")).toBe(short);
  const long=applyRest(short,sheet(short),"long");
  expect(paladinPower(long,"faithful-steed")).not.toBe(long);
});

it("allows two distinct masteries and resets both choices only on long rest",()=>{
  const a=choosePaladinWeapon(paladin(1),0,"longsword");
  expect(a.paladinWeapons?.[0]).toBe("longsword");
  expect(choosePaladinWeapon(a,1,"longsword")).toBe(a);
  const c=choosePaladinWeapon(a,1,"dagger");
  const short=applyRest(c,sheet(c),"short");
  expect(choosePaladinWeapon(short,1,"javelin")).toBe(short);
  const long=applyRest(short,sheet(short),"long");
  const changed=choosePaladinWeapon(choosePaladinWeapon(long,0,"javelin"),1,"longbow");
  expect(normalizeCharacter(changed,[BUILTIN_CONTENT])?.paladinWeapons).toEqual(["javelin","longbow"]);
});
it("adds two distinct cleric cantrips and permits one replacement on a Paladin level gain",()=>{
  const c=paladin(2);
  c.paladinStyle="blessed-warrior";
  const spell=(id:string)=>BUILTIN_CONTENT.spells.find(s=>s.id===id)!;
  const a=chooseBlessedCantrip(c,0,spell("guidance"));
  expect(chooseBlessedCantrip(a,1,spell("guidance"))).toBe(a);
  const b=chooseBlessedCantrip(a,1,spell("sacred-flame"));
  expect(sheet(b).spells.map(sp=>sp.id)).toEqual(expect.arrayContaining(["guidance","sacred-flame"]));
  expect(chooseBlessedCantrip(b,1,spell("light"))).toBe(b);
  const raised={...b,level:3,classLevels:[{classId:"paladin",level:3}]};
  const replaced=chooseBlessedCantrip(raised,0,spell("light"));
  expect(replaced.blessedCantrips).toEqual(["light","sacred-flame"]);
  expect(chooseBlessedCantrip(replaced,1,spell("guidance"))).toBe(replaced);
  expect(sheet({...replaced,paladinStyle:"defense"}).spells.some(sp=>sp.id==="light")).toBe(false);
});
it("keeps fighter picks distinct and applies style effects only when eligible",()=>{
  const c=paladin(2);
  const ranged={...c.attacks[0]!,attackType:"ranged" as const,weaponId:"longbow"};
  expect(attackBonus({...c,paladinStyle:"archery"},ranged)).toBe(attackBonus(c,ranged)+2);
  c.abilities.str=10;c.backgroundBoosts=[];
  const sword={...ranged,attackType:"melee" as const,ability:"str" as const,damage:"1d8",weaponId:"longsword"};
  expect(damageFormula({...c,paladinStyle:"dueling"},sword)).toBe("1d8+2");
  const armored={...c,wearingArmor:true};
  expect(sheet({...armored,paladinStyle:"defense"}).armorClass).toBe(sheet(armored).armorClass+1);
  expect(sheet({...c,paladinStyle:"blind-fighting"}).paladinBlindsight).toBe(10);
  const migrated=normalizeCharacter({...c,fighterFightingStyleFeatIds:["archery"]},[BUILTIN_CONTENT])!;
  expect(migrated.paladinStyle).toBe("archery");
  expect(migrated.fighterFightingStyleFeatIds).toEqual([]);
});

const blade:Attack={id:"blade",name:"Tőr",ability:"dex",bonus:0,damage:"1d4",damageType:"szúró",
  proficient:true,attackType:"melee",weaponId:"dagger",weaponProperties:["light","thrown"],mastery:"nick"};
it("distinguishes thrown and melee attacks with the same weapon",()=>{
  const c={...paladin(2),paladinStyle:"thrown-weapon-fighting"};
  expect(thrownBonus(c,blade,false)).toBe(0);
  expect(thrownBonus(c,blade,true)).toBe(2);
  expect(thrownBonus(c,{...blade,weaponProperties:["light"]},true)).toBe(0);
});
it("requires a different Light weapon, grants Nick without a bonus action and prevents chaining",()=>{
  const c={...paladin(5),paladinStyle:"two-weapon-fighting",monkAttacksUsed:1,fighterChampionTurnStarted:true};
  const first={...blade,id:"first"};
  const after={...c,...afterLightAttack(c,first,false)};
  expect(lightFollowUp(after,first)).toBeUndefined();
  expect(lightFollowUp(after,blade)).toBe("bonus");
  const spent={...after,turnActionUsage:{bonusAction:true,action:true,reaction:false}};
  expect(lightFollowUp(spent,blade)).toBeUndefined();
  const saved=normalizeCharacter({...spent,paladinWeapons:["dagger"]},[BUILTIN_CONTENT])!;
  expect(saved.monkAttacksUsed).toBe(1);
  expect(lightFollowUp(saved,blade)).toBe("nick");
  expect(lightFollowUp({...saved,...afterLightAttack(saved,blade,true)},blade)).toBeUndefined();
});
it("floors individual great weapon damage dice even on criticals, preserving the modifier",async()=>{
  const c={...paladin(2),paladinStyle:"great-weapon-fighting"};
  expect(greatWeapon(c,blade)).toBe(false);
  expect(greatWeapon(c,{...blade,weaponProperties:["versatile"],usingTwoHands:true})).toBe(true);
  expect(greatWeapon(c,{...blade,weaponProperties:["two-handed"],attackType:"ranged"})).toBe(false);
  const stop=registerDiceDriver(async()=>[[1,2,4,6]]);
  try{
    const hit=await roll("2d6+2","test",{kind:"damage",critical:true,greatWeapon:true});
    expect(hit.dice[0]?.values).toEqual([3,3,4,6]);
    expect(hit.total).toBe(18);
    expect((await roll("4d6+2","test",{kind:"damage"})).total).toBe(15);
  }finally{stop();}
});
it("checks range, sight, equipment and reaction use for both defensive styles",()=>{
  const ally={id:"a",name:"A",distance:5};
  const c={...paladin(2),paladinStyle:"protection",usingShield:false,equipment:[]};
  expect(guardReaction(c,ally,true,true)).toBe(c);
  const shield={...c,usingShield:true};
  expect(guardReaction(shield,ally,false)).toBe(shield);
  expect(guardReaction(shield,{...ally,distance:6},true)).toBe(shield);
  const guard=guardReaction(shield,ally,true);
  expect(guard.paladinGuard?.name).toBe("A");
  expect(guard.turnActionUsage?.reaction).toBe(true);
  expect(guardReaction(guard,ally,true)).toBe(guard);
  expect(applyRest(guard,sheet(guard),"short").paladinGuard).toBeUndefined();
  const intercept={...c,paladinStyle:"interception"};
  expect(guardReaction(intercept,ally,true)).toBe(intercept);
  expect(guardReaction(intercept,ally,true,true).turnActionUsage?.reaction).toBe(true);
});

it("loads every PHB paladin spell once with its level and localized description",()=>{
  expect(new Set(paladinList.flat()).size).toBe(51);
  paladinList.forEach((ids,index)=>ids.forEach(id=>{
    const spells=BUILTIN_CONTENT.spells.filter(s=>s.id===id);
    expect(spells,id).toHaveLength(1);
    expect(spells[0].level,id).toBe(index+1);
    expect(spells[0].classIds,id).toContain("paladin");
    expect(spells[0].description,id).toBeTruthy();
  }));
});
it("separates automatic spells from choices at every tier",()=>{
  const first=preparePaladin(paladin(1),"divine-smite");
  expect(paladinBook(first).manual).toEqual(["divine-smite"]);
  expect(paladinBook({...paladin(2),paladinPrepared:first.paladinPrepared}).manual).toEqual([]);
  expect(paladinBook(paladin(5)).automatic).toEqual(["divine-smite","find-steed"]);
  for(let n=1;n<=20;n++){
    const book=paladinBook(paladin(n));
    expect(book.limit).toBe([2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15][n-1]);
    expect(book.choices.length+book.automatic.length).toBe([16,27,37,43,51][Math.floor((n-1)/4)]);
  }
});
it("permits one exchange per long rest and persists the lock",()=>{
  const c=preparePaladin(preparePaladin(paladin(1),"bless"),"command");
  expect(preparePaladin(c,"aid")).toBe(c);
  expect(preparePaladin(c,"heroism")).toBe(c);
  const short=applyRest(c,sheet(c),"short");
  expect(preparePaladin(short,"heroism","command")).toBe(short);
  const long=applyRest(short,sheet(short),"long");
  const saved=normalizeCharacter(preparePaladin(long,"heroism","command"),[BUILTIN_CONTENT])!;
  expect(paladinBook(saved).manual).toEqual(["bless","heroism"]);
  expect(preparePaladin(saved,"command","heroism")).toBe(saved);
});

it("grants Devotion prayers by paladin level, releases duplicates and respects oath changes",()=>{
  for(const n of [2,3,4,5,8,9,12,13,16,17,20]){
    const c={...paladin(n),subclasses:{paladin:"oath-of-devotion"},paladinPrepared:["shield-of-faith","bless"]};
    const book=paladinBook(c);
    expect(book.automatic.length).toBe((n>=5?2:1)+[3,5,9,13,17].filter(level=>level<=n).length*2);
    expect(book.manual).toEqual(n<3?["shield-of-faith","bless"]:["bless"]);
    expect(book.limit).toBe(paladinBook(paladin(n)).limit);
    for(const id of book.automatic){
      expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
      expect(book.choices).not.toContain(id);
    }
    expect(paladinBook({...c,subclasses:{}}).automatic).not.toContain("shield-of-faith");
    if(n>=3)expect(normalizeCharacter(c,[BUILTIN_CONTENT])?.subclasses?.paladin).toBe("oath-of-devotion");
  }
});

const devotedPaladin=(n:number):Character=>({...paladin(n),subclasses:{paladin:"oath-of-devotion"}});
it("binds Sacred Weapon to one melee weapon and shares the channel pool",()=>{
  const c=devotedPaladin(3);
  const sword:Attack={...c.attacks[0]!,id:"blade",weaponId:"longsword",attackType:"melee"};
  c.attacks=[sword];
  expect(sanctify(c,{...sword,attackType:"ranged"})).toBe(c);
  const active=sanctify(c,sword);
  expect(active.resources?.featureUses?.[channelPool]).toBe(1);
  expect(attackBonus(active,sword)).toBe(attackBonus(c,sword)+Math.max(1,sheet(c).abilities.cha.modifier));
  expect(attackBonus(active,{...sword,id:"second"})).toBe(attackBonus(c,sword));
  expect(tickDevotion(active).sacredWeapon?.rounds).toBe(99);
  expect(tickDevotion({...active,attacks:[]}).sacredWeapon).toBeUndefined();
  const used=paladinPower(active,"divine-sense");
  expect(sanctify(used,sword)).toBe(used);
  expect(applyRest(active,sheet(active),"short").sacredWeapon).toBeUndefined();
});
it("protects only while the aura is active until the next turn",()=>{
  const c=devotedPaladin(15);
  const hit=smitePayment(c,undefined,false)!.next;
  expect(sheet(hit).armorClass).toBe(sheet(c).armorClass+2);
  expect(sheet(hit).savingThrows.dex.bonus).toBe(sheet(c).savingThrows.dex.bonus+2);
  expect(sheet({...hit,...tickDevotion(hit)}).armorClass).toBe(sheet(c).armorClass);
  expect(sheet({...hit,conditions:["stunned"]}).armorClass).toBe(sheet(c).armorClass);
  expect(smitePayment(devotedPaladin(14),undefined,false)?.next.devotionCover).toBe(false);
});
it("observes Nimbus level, bonus action, timed expiry and recharge costs",()=>{
  const early=devotedPaladin(19);
  expect(holyNimbus(early)).toBe(early);
  const c=devotedPaladin(20);
  const active=holyNimbus(c);
  expect(active.turnActionUsage?.bonusAction).toBe(true);
  expect(tickDevotion(active).nimbusRounds).toBe(99);
  expect(tickDevotion({...active,nimbusRounds:1}).nimbusRounds).toBe(0);
  const short=applyRest(active,sheet(active),"short");
  expect(holyNimbus(short)).toBe(short);
  const slot=sheet(short).spellSlots.find(s=>s.level===5)!;
  expect(holyNimbus(short,{...slot,level:4})).toBe(short);
  const restored=holyNimbus(short,slot);
  expect(restored.resources?.spellSlots?.[slot.id]).toBe(slot.current-1);
  expect(restored.nimbusSpent).toBe(false);
  expect(applyRest(short,sheet(short),"long").nimbusSpent).toBe(false);
});

it("grants Ancients oath spells at the correct paladin levels",()=>{
  const ids=["ensnaring-strike","speak-with-animals","misty-step","moonbeam","plant-growth","protection-from-energy","ice-storm","stoneskin","commune-with-nature","tree-stride"];
  for(let n=1;n<=20;n++){
    const c={...paladin(n),subclasses:{paladin:"oath-of-the-ancients"}};
    if(n>=3)expect(normalizeCharacter(c,[BUILTIN_CONTENT])?.subclasses?.paladin).toBe("oath-of-the-ancients");
    if(n===17)ids.forEach(id=>expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true));
    const book=paladinBook(c);
    expect(book.automatic.filter(id=>ids.includes(id))).toEqual(ids.slice(0,2*[3,5,9,13,17].filter(l=>l<=n).length));
    expect(book.limit).toBe(paladinBook(paladin(n)).limit);
    expect(paladinBook({...c,subclasses:{}}).automatic.some(id=>ids.includes(id))).toBe(false);
  }
});

const ancient=(n:number):Character=>({...paladin(n),subclasses:{paladin:"oath-of-the-ancients"}});
it("shares channel uses and requires an action for Nature's Wrath without a charisma cap",()=>{
  const cast=(c:Character,count=4)=>paladinPower(c,"natures-wrath",count,1);
  for(const c of [ancient(2),devotedPaladin(3)])expect(cast(c)).toBe(c);
  const c=ancient(3);
  expect(cast(c,0)).toBe(c);
  const next=cast(c);
  expect(next.resources?.featureUses?.[channelPool]).toBe(1);
  expect(next.turnActionUsage?.action).toBe(true);
  expect(cast(next)).toBe(next);
  expect(cast(paladinPower(c,"divine-sense")).resources?.featureUses?.[channelPool]).toBe(0);
});
it("grants warding only inside an active Ancients aura from level seven",()=>{
  const c=ancient(7);
  for(const type of ["necrotic","psychic","radiant"]){
    expect(sheet(c).damageResistances).toContain(type);
    for(const other of [ancient(6),devotedPaladin(7),{...c,hp:{...c.hp,current:0}}])
      expect(sheet(other).damageResistances).not.toContain(type);
  }
});

it("offers Sentinel only for qualifying damage and restores it on long rest",()=>{
  const damage=(c:Character,n:number)=>adjustHitPoints(c,100,"damage",n);
  const c={...ancient(15),sentinelArmed:true,hp:{current:2,temp:1,max:100}};
  expect(damage(c,2).sentinelSpent).toBeFalsy();
  expect(damage(c,103).resources.deathSaves?.instantDeath).toBe(true);
  for(const other of [{...c,sentinelArmed:false},{...ancient(14),sentinelArmed:true},{...devotedPaladin(15),sentinelArmed:true}])
    expect(damage(other,3).hp.current).toBe(0);
  const saved=damage(c,3);
  expect(saved.hp).toEqual({...c.hp,current:46,temp:0});
  expect(damage({...saved,sentinelArmed:true},46).hp.current).toBe(0);
  expect(applyRest(saved,sheet(saved),"short").sentinelSpent).toBe(true);
  expect(applyRest(saved,sheet(saved),"long").sentinelSpent).toBe(false);
});
it("counts ten Elder turns, caps regeneration and spends exactly one fifth-level slot",()=>{
  for(const c of [ancient(19),devotedPaladin(20)])expect(elderChampion(c)).toBe(c);
  const c=ancient(20);
  let active=elderChampion(c);
  expect(active.turnActionUsage?.bonusAction).toBe(true);
  expect(normalizeCharacter(active,[BUILTIN_CONTENT])?.elderRounds).toBe(10);
  expect(tickElder(active,10).hp?.current).toBe(10);
  expect(tickElder({...active,resources:{...active.resources,deathSaves:{successes:0,failures:3}}},120)).toEqual({elderRounds:0});
  for(let n=0;n<11;n++)active={...active,...tickElder(active,120)};
  expect(active.hp.current).toBe(102);
  expect(active.elderRounds).toBe(0);
  const short=applyRest(active,sheet(active),"short");
  expect(short.elderSpent).toBe(true);
  const slot=sheet(short).spellSlots.find(s=>s.level===5)!;
  expect(elderChampion(short,{...slot,current:0})).toBe(short);
  expect(elderChampion(short,{...slot,level:4})).toBe(short);
  const paid=elderChampion(short,slot);
  expect(paid.resources.spellSlots?.[slot.id]).toBe(slot.current-1);
  expect(elderChampion(paid,slot)).toBe(paid);
  expect(applyRest(short,sheet(short),"long").elderSpent).toBe(false);
});

const glorious=(n:number):Character=>({...paladin(n),subclasses:{paladin:"oath-of-glory"}});
it("prepares the Glory catalogue by paladin level without consuming manual choices",()=>{
  const ids=["guiding-bolt","heroism","enhance-ability","magic-weapon","haste","protection-from-energy","compulsion","freedom-of-movement","legend-lore","yolandes-regal-presence"];
  for(const id of ids)expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
  for(let n=1;n<=20;n++){
    const c=glorious(n);
    const book=paladinBook(c);
    expect(book.automatic.filter(id=>ids.includes(id))).toEqual(ids.slice(0,2*[3,5,9,13,17].filter(x=>n>=x).length));
    expect(book.choices.some(id=>book.automatic.includes(id))).toBe(false);
    expect(book.limit).toBe(paladinBook(paladin(n)).limit);
  }
});
it("shares channel uses, gates Inspiring Smite and grants athletic advantages",()=>{
  const c=glorious(3);
  expect(gloryPower(c,"inspire")).toBe(c);
  const hit=smitePayment(c,undefined,false)!.next;
  const inspired=gloryPower(hit,"inspire");
  expect(inspired.resources.featureUses?.[channelPool]).toBe(1);
  expect(gloryPower(inspired,"inspire")).toBe(inspired);
  expect(gloryPower(inspired,"athlete")).toBe(inspired);
  const athlete=gloryPower({...inspired,turnActionUsage:undefined},"athlete");
  expect(athlete.resources.featureUses?.[channelPool]).toBe(0);
  expect(tickGlory(athlete).athleteRounds).toBe(599);
  for(const on of ["skill.athletics","skill.acrobatics"])
    expect(sheet(athlete).rollAdjustments.some(a=>a.on===on&&a.type==="advantage")).toBe(true);
  expect(sheet(glorious(6)).speed).toBe(sheet(paladin(6)).speed);
  expect(sheet(glorious(7)).speed).toBe(sheet(paladin(7)).speed+10);
});
it("limits Glory defense by reaction and charisma and restores on long rest",()=>{
  const c=glorious(14);
  expect(gloryPower(c,"defense",3)).toBe(c);
  const used=gloryPower(glorious(15),"defense",-1);
  expect(used.turnActionUsage?.reaction).toBe(true);
  expect(gloryPower(used,"defense",3)).toBe(used);
  const short=applyRest(used,sheet(used),"short");
  expect(short.gloryDefenseUsed).toBe(1);
  expect(applyRest(short,sheet(short),"long").gloryDefenseUsed).toBe(0);
});
it("limits legend hits per turn, pays for saves and recharges only once",()=>{
  const c=gloryPower(glorious(20),"legend");
  expect(normalizeCharacter(c,[BUILTIN_CONTENT])?.legendRounds).toBe(100);
  expect(sheet(c).rollAdjustments.some(a=>a.on==="ability-check.cha")).toBe(true);
  const hit=gloryPower(c,"hit");
  expect(gloryPower(hit,"hit")).toBe(hit);
  expect(tickGlory(hit).legendHit).toBe(false);
  const saved=gloryPower(hit,"save");
  expect(gloryPower(saved,"defense",3)).toBe(saved);
  const slot=sheet(c).spellSlots.find(s=>s.level===5)!;
  expect(chargeLegend(c,{...slot,level:4})).toBe(c);
  const paid=chargeLegend(c,slot);
  expect(paid.resources.spellSlots?.[slot.id]).toBe(slot.current-1);
  expect(chargeLegend(paid,slot)).toBe(paid);
  expect(applyRest(saved,sheet(saved),"long").legendSpent).toBe(false);
});

const avenger=(n:number):Character=>({...paladin(n),subclasses:{paladin:"oath-of-vengeance"}});
it("prepares the Vengeance catalogue without using manual capacity",()=>{
  const ids=["bane","hunters-mark","hold-person","misty-step","haste","protection-from-energy","banishment","dimension-door","hold-monster","scrying"];
  for(const id of ids)expect(BUILTIN_CONTENT.spells.some(s=>s.id===id),id).toBe(true);
  for(let n=1;n<=20;n++){
    const book=paladinBook(avenger(n));
    expect(book.automatic.filter(id=>ids.includes(id))).toEqual(ids.slice(0,2*[3,5,9,13,17].filter(x=>n>=x).length));
    expect(book.choices.some(id=>book.automatic.includes(id))).toBe(false);
    expect(book.limit).toBe(paladinBook(paladin(n)).limit);
  }
});
it("limits vow targets to 30 ft and preserves duration on a free transfer",()=>{
  const t={id:"a",name:"A",distance:30};
  const c=avenger(3);
  for(const other of [avenger(2),glorious(3)])expect(vow(other,t)).toBe(other);
  for(const distance of [-1,30.1,NaN])expect(vow(c,{...t,distance})).toBe(c);
  expect(vow(c,t,true)).toBe(c);
  const a=vow(c,t);
  expect(a.resources.featureUses?.[channelPool]).toBe(1);
  expect(a.enmity?.rounds).toBe(10);
  expect(vow(a,t,true)).toBe(a);
  const b=vow({...a,...tickVengeance(a)},{...t,id:"b",name:"B"},true);
  expect(b.enmity).toEqual({id:"b",name:"B",rounds:9});
  expect(b.resources).toBe(a.resources);
  expect(normalizeCharacter(b,[BUILTIN_CONTENT])?.enmity).toEqual(b.enmity);
  const next=vow(b,t);
  expect(next.enmity?.rounds).toBe(10);
  expect(vow(next,t)).toBe(next);
  expect(tickVengeance({...a,enmity:{id:"a",name:"A",rounds:1}}).enmity).toBeUndefined();
  expect(applyRest(b,sheet(b),"short").enmity).toBeUndefined();
});
it("charges Avenging Angel once and grants flight and hover only while active",()=>{
  for(const other of [avenger(19),ancient(20)])expect(avengingAngel(other)).toBe(other);
  const active=avengingAngel(avenger(20));
  expect(active.turnActionUsage?.bonusAction).toBe(true);
  expect(sheet(active).flySpeed).toBe(60);
  expect(sheet(active).canHover).toBe(true);
  expect(tickVengeance(active).angelRounds).toBe(99);
  const short=applyRest(active,sheet(active),"short");
  expect(sheet(short).canHover).toBeFalsy();
  expect(avengingAngel(short)).toBe(short);
  const slot=sheet(short).spellSlots.find(s=>s.level===5)!;
  expect(avengingAngel(short,{...slot,level:4})).toBe(short);
  expect(avengingAngel(short,{...slot,current:0})).toBe(short);
  const paid=avengingAngel(short,slot);
  expect(paid.resources.spellSlots?.[slot.id]).toBe(slot.current-1);
  expect(avengingAngel(paid,slot)).toBe(paid);
  expect(applyRest(short,sheet(short),"long").angelSpent).toBe(false);
});

it("blocks zero-HP healing, smiting and spellcasting without spending uses",()=>{
  for(const c of [{...paladin(14),hp:{current:0,max:100,temp:5}},{...paladin(14),conditions:["stunned"] as Character["conditions"]}]){
    expect(useHands(c,100,1,[],true)).toBe(c);
    expect(useHands(c,100,1,[],false)).toBe(c);
    expect(smitePayment(c,undefined,false)).toBeNull();
    expect(prayerCost(c,"1 akció",false,false)).toBe("blocked");
    expect(spendPrayer(c,"bonusAction")).toBe(c);
  }
});
it("shares the action budget with attacks and keeps swift spells, reactions and rituals distinct",()=>{
  const c={...ancient(20),combatActive:true};
  expect(prayerCost(c,"1 akció",false,false)).toBe("action");
  expect(prayerCost(c,"Akció",false,true)).toBe("bonusAction");
  expect(prayerCost(c,"1 bónuszakció",false,false)).toBe("bonusAction");
  expect(prayerCost(c,"Reakció",false,false)).toBe("reaction");
  expect(prayerCost(c,"1 akció",true,false)).toBeNull();
  expect(prayerCost(c,"10 perc",false,false)).toBeNull();
  expect(prayerCost({...c,combatActive:false,fighterChampionTurnStarted:false},"Akció",false,false)).toBeNull();
  const cast=spendPrayer(c,"action");
  expect(attackBudget(cast).remaining).toBe(0);
  expect(spendPrayer(cast,"action")).toBe(cast);
  const swift=spendPrayer(cast,"bonusAction");
  expect(smitePayment(swift,undefined,false)).toBeNull();
  expect(spendPrayer(swift,"reaction").turnActionUsage).toEqual({action:true,bonusAction:true,reaction:true});
});
it("audits all four oaths at each level against the 2024 Paladin progression",()=>{
  const limits=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
  for(const build of [devotedPaladin,ancient,glorious,avenger]){
    for(let n=1;n<=20;n++){
      if(n<3)expect(()=>sheet(build(n))).toThrow(/3\. szint/);
      const c=n<3?paladin(n):build(n), d=sheet(c), book=paladinBook(c);
      expect(book.limit).toBe(limits[n-1]);
      expect(attackBudget(c).total).toBe(n>=5?2:1);
      expect(d.paladinAura.radius).toBe(n<6?0:n<18?10:30);
      expect(d.paladinAura.courage).toBe(n>=10);
      const maximum=(id:string)=>d.resources.find(r=>r.id===id)?.max;
      expect(maximum("paladin.lay-on-hands")).toBe(n*5);
      expect(maximum(smitePool)).toBe(n>=2?1:undefined);
      expect(maximum(channelPool)).toBe(n<3?undefined:n<11?2:3);
      expect(maximum("paladin.faithful-steed")).toBe(n>=5?1:undefined);
      const oath=book.automatic.filter(id=>id!=="divine-smite"&&id!=="find-steed");
      expect(new Set(oath).size).toBe(2*[3,5,9,13,17].filter(l=>n>=l).length);
      oath.forEach((id,index)=>expect(BUILTIN_CONTENT.spells.find(s=>s.id===id)?.level,id).toBe(1+Math.floor(index/2)));
      const subclass=d.features.filter(f=>f.ownerType==="subclass"&&f.ownerId===c.subclasses?.paladin);
      expect(subclass.map(f=>f.feature.level).sort((a,b)=>a-b)).toEqual(
        [3,3,...(build===glorious?[3]:[]),7,15,20].filter(l=>l<=n));
    }
  }
});
