import { spellSchema } from "@/types/rules";
import type { Character } from "./character";

export const paladinList = [
  [
    "bless",
    "command",
    "compelled-duel",
    "cure-wounds",
    "detect-evil-and-good",
    "detect-magic",
    "detect-poison-and-disease",
    "divine-favor",
    "divine-smite",
    "heroism",
    "protection-from-evil-and-good",
    "purify-food-and-drink",
    "searing-smite",
    "shield-of-faith",
    "thunderous-smite",
    "wrathful-smite"
  ],
  [
    "aid",
    "find-steed",
    "gentle-repose",
    "lesser-restoration",
    "locate-object",
    "magic-weapon",
    "prayer-of-healing",
    "protection-from-poison",
    "shining-smite",
    "warding-bond",
    "zone-of-truth"
  ],
  [
    "aura-of-vitality",
    "blinding-smite",
    "create-food-and-water",
    "crusaders-mantle",
    "daylight",
    "dispel-magic",
    "elemental-weapon",
    "magic-circle",
    "remove-curse",
    "revivify"
  ],
  [
    "aura-of-life",
    "aura-of-purity",
    "banishment",
    "death-ward",
    "locate-creature",
    "staggering-smite"
  ],
  [
    "banishing-smite",
    "circle-of-power",
    "destructive-wave",
    "dispel-evil-and-good",
    "geas",
    "greater-restoration",
    "raise-dead",
    "summon-celestial"
  ]
];
export const paladinLevels = new Map(paladinList.flatMap((group,i)=>group.map(id=>[id,i+1] as const)));

const devotionPairs=[
  ["protection-from-evil-and-good","shield-of-faith"],
  ["aid","zone-of-truth"],
  ["beacon-of-hope","dispel-magic"],
  ["freedom-of-movement","guardian-of-faith"],
  ["commune","flame-strike"],
];

const ancientsPairs=[
  ["ensnaring-strike","speak-with-animals"],
  ["misty-step","moonbeam"],
  ["plant-growth","protection-from-energy"],
  ["ice-storm","stoneskin"],
  ["commune-with-nature","tree-stride"],
];

export function paladinBook(c: Character) {
  const level=c.classLevels.find(row=>row.classId==="paladin")?.level??0;
  const limit=[0,2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15][level]??0;
  const automatic=level>=5?["divine-smite","find-steed"]:level>=2?["divine-smite"]:[];
  if(c.subclasses?.paladin==="oath-of-devotion" && level>=3){
    automatic.push(...devotionPairs.slice(0,Math.ceil(level/4)).flat());
  }
  if(c.subclasses?.paladin==="oath-of-the-ancients" && level>=3){
    automatic.push(...ancientsPairs.slice(0,Math.ceil(level/4)).flat());
  }
  if(c.subclasses?.paladin==="oath-of-glory" && level>=3){
    const glory=["guiding-bolt","heroism","enhance-ability","magic-weapon","haste","protection-from-energy","compulsion","freedom-of-movement","legend-lore","yolandes-regal-presence"];
    automatic.push(...glory.slice(0,2*Math.ceil(level/4)));
  }
  if(c.subclasses?.paladin==="oath-of-vengeance" && level>=3){
    const vengeance=["bane","hunters-mark","hold-person","misty-step","haste","protection-from-energy","banishment","dimension-door","hold-monster","scrying"];
    automatic.push(...vengeance.slice(0,2*Math.ceil(level/4)));
  }
  const choices=paladinList.slice(0,Math.ceil(level/4)).flat().filter(id=>!automatic.includes(id));
  const manual=[...new Set(c.paladinPrepared)].filter(id=>choices.includes(id)).slice(0,limit);
  return {limit,automatic,choices,manual};
}

export function preparePaladin(c: Character,id:string,out?:string):Character {
  const {limit,choices,manual}=paladinBook(c);
  if(!choices.includes(id)||manual.includes(id))return c;
  if(out){
    if(!c.paladinSwap||!manual.includes(out))return c;
    return {...c,paladinPrepared:manual.map(old=>old===out?id:old),paladinSwap:false};
  }
  return manual.length<limit?{...c,paladinPrepared:[...manual,id]}:c;
}

function smite(id:string,name:string,damageFormula:string,damageType:string,extra:string,duration="Azonnali",school="Evokáció"){
  const die=damageFormula.replace(/^\d+/,"1");
  const level=paladinLevels.get(id)!;
  return {id,name,damageFormula,damageType,duration,school,
    concentration:duration.includes("Összpontosítás"),
    description:`Közvetlenül közelharci fegyverrel vagy puszta kézzel elért találat után. A találat további ${damageFormula} ${damageType} sebzést okoz. ${extra}`+
      (level<5?` Minden magasabb varázslathelyszint további ${die} sebzést ad.`:""),
    ...(level<5?{upcast:{formulaPerLevel:die,startsAtLevel:level}}:{})};
}
const focus="Összpontosítás, legfeljebb 1 perc";
export const paladinExtras=[
  {id:"hunters-mark",level:1,name:"Vadász jele",school:"Jóslás",classes:["ranger"],range:"90 láb",duration:"1 óra",concentration:true,damageFormula:"1d6",damageType:"erő",description:"Jelölj meg egy látható lényt. Amikor támadódobással eltalálod, további 1d6 erősebzést okozol neki. A felkutatásához végzett Bölcsesség (Észlelés vagy Túlélés) próbákra előnyt kapsz. Ha a célpont 0 HP-ra kerül, bónuszakcióval átviheted a jelet egy másik, hatótávon belüli látható lényre. A koncentráció 3–4. szintű varázslathely esetén legfeljebb 8 óráig, 5. vagy magasabb szinten 24 óráig tarthat."},
  {id:"haste",level:3,name:"Gyorsítás",school:"Átalakítás",classes:["sorcerer","wizard"],castingTime:"1 akció",range:"30 láb",duration:"1 perc",concentration:true,components:{verbal:true,somatic:true,material:true,materialDescription:"egy forgács édesgyökér"},description:"Egy látható, beleegyező lény sebessége megduplázódik, +2 VF-et kap, és előnnyel dob Ügyesség-mentőket. Minden körében további egy akciót használhat egyetlen támadásra, rohanásra, kivonulásra, elrejtőzésre vagy tárgyhasználatra. A hatás végén a következő köre végéig cselekvésképtelen, sebessége 0."},
  {id:"ensnaring-strike",name:"Gúzsba kötő csapás",level:1,school:"Idézés",duration:"1 perc",concentration:true,classes:["ranger"],damageFormula:"1d6",upcast:{formulaPerLevel:"1d6",startsAtLevel:1},damageType:"szúró",saveOrAttack:{type:"save",ability:"str"},description:"Közvetlenül egy lény elleni fegyveres találat után idézhetsz indákat. A célpont Erő-mentőt dob, Nagy vagy nagyobb méret esetén előnnyel. Sikerrel a varázslat véget ér. Kudarc esetén a célpont Megkötözött, és minden saját köre elején 1d6 szúró sebzést szenved. Ő vagy egy őt elérő lény akcióként Erő (Atlétika) próbát tehet a varázslatod mentő NF-je ellen. Sikerrel a varázslat megszűnik. Az első felett varázslathelyszintenként további 1d6 a sebzés."},
  smite("divine-smite","Isteni sújtás","2d8","sugárzó","Élőholt vagy démoni lény ellen további 1d8."),
  smite("searing-smite","Perzselő sújtás","1d6","tűz","A célpont minden saját köre elején ismét elszenvedi a sebzést, majd Állóképesség-mentőt dob. Siker esetén a varázslat véget ér. A magasabb szint az ismétlődő sebzést is növeli.","1 perc"),
  smite("thunderous-smite","Mennydörgő sújtás","2d6","mennydörgés","A dörrenés 500 lábig hallatszik. Sikertelen Erő-mentő esetén a lény 10 lábbal távolabb lökődik és a földre kerül."),
  smite("wrathful-smite","Haragos sújtás","1d6","nekrotikus","Sikertelen Bölcsesség-mentő esetén a lény megrémül. Minden saját köre végén újra menthet, sikerrel a hatás megszűnik.","1 perc","Nekromancia"),
  smite("shining-smite","Ragyogó sújtás","2d6","sugárzó","A lény 5 láb sugarú körben erős fényt áraszt. Ellene előnnyel támadnak, és nem élvezheti a láthatatlanság előnyeit.",focus,"Átalakítás"),
  smite("blinding-smite","Vakító sújtás","3d8","sugárzó","A lény megvakul. Minden saját köre végén Állóképesség-mentőt dob, sikerrel a hatás megszűnik.","1 perc"),
  smite("staggering-smite","Kábító sújtás","4d6","pszichikai","Sikertelen Bölcsesség-mentő esetén a lény a következő köröd végéig kábult.","Azonnali","Bűbáj"),
  smite("banishing-smite","Száműző sújtás","5d10","erő","Ha a találat után a lénynek legfeljebb 50 HP-ja marad, sikertelen Karizma-mentővel ártalmatlan félsíkra kerül, ahol cselekvésképtelen. A hatás végén a helyére vagy a legközelebbi szabad helyre tér vissza.",focus,"Idézés"),
  {id:"compelled-duel",name:"Kikényszerített párbaj",range:"30 láb",school:"Bűbáj",duration:focus,concentration:true,saveOrAttack:{type:"save",ability:"wis"},description:"Egy látható lény sikertelen Bölcsesség-mentő után hátránnyal támad másokat, és önként nem távolodhat el tőled 30 lábnál messzebbre. Véget ér, ha más lényt támadsz, más ellenségre varázsolsz, szövetségesed sebzi a célpontot vagy 30 lábnál távolabb fejezed be a köröd."},
  {id:"divine-favor",name:"Isteni kegy",school:"Átalakítás",duration:"1 perc",description:"A fegyvereiddel elért minden találat további 1d4 sugárzó sebzést okoz."},
  {id:"find-steed",name:"Hátas idézése",castingTime:"1 akció",range:"30 láb",school:"Idézés",description:"Szabad helyre egy Nagy méretű túlvilági hátast idézel. Mennyei, tündér vagy démoni eredete határozza meg különleges képességeit. A korábbi hátast felváltja. Veled azonos kezdeményezéssel, irányított hátasként cselekszik. 0 HP-nál vagy halálodkor eltűnik. A túlvilági hátas adatlapján a felhasznált varázslathely szintjét használd."},
  {id:"destructive-wave",name:"Pusztító hullám",castingTime:"1 akció",school:"Evokáció",damageFormula:"10d6",damageType:"mennydörgés és sugárzó vagy nekrotikus",saveOrAttack:{type:"save",ability:"con"},saveSuccess:"half",description:"A körülötted 30 lábon belül kiválasztott lények Állóképesség-mentőt dobnak. Kudarc esetén 5d6 mennydörgés- és választásod szerint 5d6 sugárzó vagy nekrotikus sebzést szenvednek, és a földre kerülnek. Sikerrel a sebzés feleződik és talpon maradnak."}
].map(entry=>spellSchema.parse({
  level:paladinLevels.get(entry.id), source:"PHB2024",features:[],
  englishName:entry.id.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" "),
  range:"Önmagad",castingTime:"1 bónuszakció",duration:"Azonnali",
  components:{verbal:true,somatic:["find-steed","divine-favor"].includes(entry.id)},...entry
}));
