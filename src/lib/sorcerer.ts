import {dragonIds} from "./dragonMagic";
import type {Character,EquipmentEntry,Attack} from "./character";
import type {DerivedSpellSlot} from "./engine";
import {WEAPON_BY_ID} from "./weapons";
import {sorcererList} from "./sorcerer-list";

export const mageLevel=(c:Character)=>c.classLevels.find(row=>row.classId==="sorcerer")?.level??0;
export const innateId="sorcerer.innate-sorcery";
export const prices=[0,2,3,5,6,7];
export const meta=[
 ["careful","Óvatos varázslat",1,"Legfeljebb a Karizmamódosítódnak megfelelő számú lény (minimum 1) automatikusan sikerrel ment, fél sebzés helyett semmit sem kap."],
 ["distant","Távoli varázslat",1,"Legalább 5 láb hatótáv megduplázódik. Érintés helyett 30 láb."],
 ["empowered","Felerősített varázslat",1,"Sebzéskor a Karizmamódosítódnak megfelelő számú kockát (minimum 1) újradobhatsz. Az új eredmény kötelező. Másik metamágia mellett is."],
 ["extended","Meghosszabbított varázslat",1,"Legalább egyperces időtartam duplázása legfeljebb 24 órára. Előny a koncentráció fenntartására."],
 ["heightened","Nehezített varázslat",2,"Egy célpont hátránnyal dobja a varázslat elleni mentőit."],
 ["quick","Gyorsított varázslat",2,"Egy akció helyett bónuszakció. Ugyanebben a körben más szinttel rendelkező varázslat nem mondható el."],
 ["seeking","Célkereső varázslat",1,"Elhibázott varázstámadás d20-át újradobhatod. Az új eredmény kötelező. Másik metamágia mellett is."],
 ["subtle","Észrevétlen varázslat",1,"Csak az árral rendelkező vagy elfogyó anyagi összetevőkre van szükség."],
 ["transmuted","Átalakított varázslat",1,"Sav, hideg, tűz, villám, méreg vagy mennydörgés helyett válassz másikat a felsorolásból."],
 ["twinned","Ikerített varázslat",1,"Ha magasabb szinten további lényt célozhatsz, a varázslat tényleges szintje eggyel nő."]
] as const;
export type Group="cantrip"|"prepared"|"meta";
export const clockLevel = (c: Character) =>
  c.subclasses?.sorcerer === "clockwork-sorcery" && mageLevel(c) >= 3 ? mageLevel(c) : 0;

export function clockIds(c: Character) {
  const n = clockLevel(c);
  return ["aid","alarm","lesser-restoration","protection-from-evil-and-good",
    "dispel-magic","protection-from-energy","freedom-of-movement","summon-construct",
    "greater-restoration","wall-of-force"].slice(0, !n ? 0 : n < 5 ? 4 : n < 7 ? 6 : n < 9 ? 8 : 10);
}

export function book(c:Character,g:Group){
 const n=mageLevel(c);
 const limit=!n?0:g==="cantrip"?4+Number(n>=4)+Number(n>=10):g==="meta"?n<2?0:n<10?2:n<17?4:6:
 [0,2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22][n];
 const available:string[]=g==="meta"?meta.map(m=>"meta:"+m[0]):g==="cantrip"?sorcererList[0]:sorcererList.slice(1,1+Math.ceil(n/2)).flat();
 const automatic=[...psionicIds(c),...clockIds(c),...dragonIds(c)];
 const ids=available.filter(id=>!automatic.includes(id));
 const chosen=[...new Set(c.sorceryChoices)].filter(id=>ids.includes(id)).slice(0,limit);
 return {limit,ids,chosen,swap:n>(g==="meta"?2:1)&&(c.sorcerySwaps?.[g]??0)<n};
}
export function learn(c:Character,g:Group,id:string,old=""):Character{
 const {limit,ids,chosen,swap}=book(c,g);
 if(!ids.includes(id)||chosen.includes(id)||(old?!swap||!chosen.includes(old):chosen.length>=limit))return c;
 return {...c,sorceryChoices:[...(c.sorceryChoices??[]).filter(x=>x!==old),id],
  sorcerySwaps:old?{...c.sorcerySwaps,[g]:mageLevel(c)}:c.sorcerySwaps};
}
export function points(c:Character){
 const n=mageLevel(c);
 return n>=2?Math.max(0,n-(c.sorcerySpent??0)):0;
}
const bonus=(c:Character)=>({action:false,reaction:false,...c.turnActionUsage,bonusAction:true});
export function convert(c:Character,slot:DerivedSpellSlot,create:boolean):Character{
 const n=mageLevel(c),id=slot.id,cost=prices[slot.level];
 const current=Math.min(slot.max,c.resources?.spellSlots?.[id]??slot.max);
 if(n<2||(!create&&(!current||!c.sorcerySpent)))return c;
 if(create&&(!cost||slot.casterType!=="spell"||n<2*slot.level-1||cost>points(c)||c.turnActionUsage?.bonusAction))return c;
 return {...c,sorcerySpent:Math.max(0,(c.sorcerySpent??0)+(create?cost:-slot.level)),
  ...(create?{turnActionUsage:bonus(c),sorceryBonus:{...c.sorceryBonus,[id]:(c.sorceryBonus?.[id]??0)+1}}:{}),
  resources:{...c.resources,spellSlots:{...c.resources?.spellSlots,[id]:current+(create?1:-1)}}};
}
export function restore(c:Character):Character{
 if(mageLevel(c)<5||c.sorceryRestored||!c.sorcerySpent)return c;
 return {...c,sorcerySpent:Math.max(0,c.sorcerySpent-Math.floor(mageLevel(c)/2)),sorceryRestored:true};
}
export function awaken(c:Character):Character{
 const uses=c.resources?.featureUses?.[innateId]??2;
 if(!mageLevel(c)||c.turnActionUsage?.bonusAction||(!uses&&(mageLevel(c)<7||points(c)<2)))return c;
 return {...c,innateRounds:10,turnActionUsage:bonus(c),sorcerySpent:(c.sorcerySpent??0)+(uses?0:2),
  resources:{...c.resources,featureUses:{...c.resources?.featureUses,[innateId]:Math.max(0,uses-1)}}};
}
export function quote(c:Character,options:string[]){
 const n=mageLevel(c),known=book(c,"meta").chosen;
 const free=!!(n>=20&&c.innateRounds&&c.fighterChampionTurnStarted&&!c.sorceryFree&&options.length);
 const costs=meta.filter(([id])=>options.includes(id)).map(m=>m[2]);
 const cost=costs.reduce<number>((a,b)=>a+b,0)-(free?Math.max(0,...costs):0);
 const valid=costs.length===options.length&&options.every(id=>known.includes("meta:"+id))&&
 options.filter(id=>!["seeking","empowered"].includes(id)).length<=(n>=7&&c.innateRounds?2:1)&&points(c)>=cost;
 return {free,cost,valid};
}
export const mageTurn={sorceryQuick:false,sorceryLeveled:false,sorceryFree:false};
export function mageKit(c:Character,kit:"A"|"B"):Character{
 if(c.classLevels[0]?.classId!=="sorcerer"||c.sorceryKit)return c;
 const next={...c,sorceryKit:kit,coins:{...c.coins,gp:(c.coins?.gp??0)+(kit==="A"?28:50)}};
 if(kit==="B")return next;
 const equipment:EquipmentEntry[]=[...(c.equipment??[])],attacks:Attack[]=[...c.attacks];
 if(equipment.length>195)return c;
 for(const [i,key] of ["spear","dagger","dagger"].entries()){
  const w=WEAPON_BY_ID[key],id="sorcerer-kit-"+i;
  attacks.push({id,name:w.name,ability:key==="spear"?"str":"dex",proficient:true,bonus:0,damage:w.damage,damageType:w.damageType,attackType:w.attackType,weaponId:key,weaponType:key,weaponProperties:w.properties,mastery:w.mastery,weaponNormalRange:w.normalRange,weaponLongRange:w.longRange});
  equipment.push({id,itemId:key,attackId:id,name:w.name,kind:"weapon",slot:"other",quantity:1,weight:i?1:3,equipped:false});
 }
 for(const [id,name,weight] of [["crystal","Arkán fókusz · kristály",1],["dungeoneers-pack","Kazamatakutató csomag",55]] as const)
  equipment.push({id:"sorcerer-kit-"+id,itemId:id,name,weight,quantity:1,slot:"other",kind:"gear",equipped:false});
 return {...next,equipment,attacks};
}

export function mageTargets(id:string,base:number,effective:number,ordinary?:number){
 const count=id==="chain-lightning"?4:["bless","bane"].includes(id)?3:
 ["charm-person","hold-person","invisibility","enhance-ability","banishment","hold-monster","charm-monster","fly","gaseous-form","spider-climb","blindness-deafness"].includes(id)?1:undefined;
 return count===undefined?ordinary:count+Math.max(0,effective-base);
}

export const aberrantLevel=(c:Character)=>c.subclasses?.sorcerer==="aberrant-sorcery"&&mageLevel(c)>=3?mageLevel(c):0;
export function psionicIds(c:Character){
 const n=aberrantLevel(c);
 return ["arms-of-hadar","calm-emotions","detect-thoughts","dissonant-whispers","mind-sliver","hunger-of-hadar","sending","evards-black-tentacles","summon-aberration","rarys-telepathic-bond","telekinesis"].slice(0,n>=9?11:n>=7?9:n>=5?7:n?5:0);
}
export function psiCost(c:Character,spell:{id:string;level:number},extra:number){
 if(aberrantLevel(c)<6||spell.level<1||!psionicIds(c).includes(spell.id)||spell.level+extra>points(c))return null;
 return spell.level;
}
export const mutations=[
 ["water","Vízi alkalmazkodás · Kétszeres úszósebesség és víz alatti légzés"],
 ["flight","Csillámló repülés · Repülés a sebességeddel és lebegés"],
 ["sight","Láthatatlan lények észlelése · 60 láb, teljes fedezék kivételével"],
 ["slip","Hajlékony test · 1 hüvelykes résen is átférsz. 5 láb mozgásért kiszabadulhatsz nem mágikus kötelékből vagy megragadásból."]
] as const;
export function aberrantPower(c:Character,p:"speech"|"form"|"implode"|"restore",choices:string[]=[],target=""):Character{
 const n=aberrantLevel(c);
 if(n<({speech:3,form:14,implode:18,restore:18})[p]||c.hp.current<=0)return c;
 const cost=p==="restore"?5:p==="form"?choices.length:0;
 if(cost>points(c))return c;
 if(p==="restore")return c.imploded?{...c,imploded:false,sorcerySpent:(c.sorcerySpent??0)+5}:c;
 if(p==="implode"){
  if(c.imploded||c.turnActionUsage?.action)return c;
  return {...c,imploded:true,turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
 }
 if(c.turnActionUsage?.bonusAction)return c;
 if(p==="speech")return !target.trim()?c:{...c,turnActionUsage:bonus(c),mindLink:target.trim().slice(0,80),mindRounds:10*n};
 if(!cost||new Set(choices).size!==cost||!choices.every(id=>mutations.some(m=>m[0]===id)))return c;
 return {...c,turnActionUsage:bonus(c),sorcerySpent:(c.sorcerySpent??0)+cost,mutations:choices,mutationRounds:100};
}
export function tickAberrant(c:Character,rounds:number){
 const mindRounds=Math.max(0,(c.mindRounds??0)-rounds);
 const mutationRounds=Math.max(0,(c.mutationRounds??0)-rounds);
 return {mindRounds,mutationRounds,mindLink:mindRounds?c.mindLink:undefined,mutations:mutationRounds?c.mutations:undefined};
}

// Rebuild each selection group separately. A newly granted subclass spell
// must never occupy a manual slot or displace a later Metamagic choice.
export function reconcileMage(c:Character):Character {
 const n=mageLevel(c);
 const sub=n>=3?c.subclasses?.sorcerer:undefined;
 const next={...c};
 const clear=(...keys:(keyof Character)[])=>{for(const key of keys)delete next[key]};
 if(sub!=="aberrant-sorcery"){
   clear("mindLink","mindRounds","mutationRounds","mutations","imploded");
 }else{
   if(n<14)clear("mutationRounds","mutations");
   if(n<18)clear("imploded");
 }
 if(sub!=="clockwork-sorcery")clear("balanceSpent","orderSign");
 if(sub!=="clockwork-sorcery"||n<6)clear("orderWard");
 if(sub!=="clockwork-sorcery"||n<14)clear("orderRounds","tranceSpent");
 if(sub!=="clockwork-sorcery"||n<18)clear("cavalcadeSpent");
 if(sub!=="draconic-sorcery"||n<6)clear("dragonElement");
 if(sub!=="draconic-sorcery"||n<14)clear("wingRounds","wingsSpent");
 if(sub!=="draconic-sorcery"||n<18)clear("dragonSummonSpent");
 if(sub!=="wild-magic-sorcery")clear("wildRepeat","wildHeal","wildResist","wildQuick","wildShield",
   "wildNote","wildChecked","wildExtra","tidesReady","tidesSpent");
 if(sub!=="wild-magic-sorcery"||n<18)clear("tamedSpent");
 if(!n)clear("innateRounds","sorceryLeveled","sorceryQuick","sorcerySwaps");
 if(n<20)clear("sorceryFree");
 if(n<5)clear("sorceryRestored");
 if(n<2)clear("sorcerySpent","sorceryBonus");
 else if(c.sorceryBonus){
   next.sorceryBonus=Object.fromEntries(Object.entries(c.sorceryBonus).filter(([id])=>
     /^spell-slot-[1-5]$/.test(id)&&2*Number(id.slice(-1))-1<=n));
 }
 if(c.sorceryChoices?.length){
   const keep=new Set([ ...book(c,"cantrip").chosen,...book(c,"prepared").chosen,...book(c,"meta").chosen ]);
   next.sorceryChoices=[...new Set(c.sorceryChoices)].filter(id=>keep.has(id));
 }
 return next;
}

export function canTwin(id:string,targetUpcast:unknown){
 return !!targetUpcast || mageTargets(id,1,2)!==undefined;
}
