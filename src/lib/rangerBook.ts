import type {Character} from "./character";
import {spellSchema} from "@/types/rules";
export const rangerList=[
  [
    "alarm",
    "animal-friendship",
    "cure-wounds",
    "detect-magic",
    "detect-poison-and-disease",
    "ensnaring-strike",
    "entangle",
    "fog-cloud",
    "goodberry",
    "hail-of-thorns",
    "hunters-mark",
    "jump",
    "longstrider",
    "speak-with-animals"
  ],
  [
    "aid",
    "animal-messenger",
    "barkskin",
    "beast-sense",
    "cordon-of-arrows",
    "darkvision",
    "enhance-ability",
    "find-traps",
    "gust-of-wind",
    "lesser-restoration",
    "locate-animals-or-plants",
    "locate-object",
    "magic-weapon",
    "pass-without-trace",
    "protection-from-poison",
    "silence",
    "spike-growth",
    "summon-beast"
  ],
  [
    "conjure-animals",
    "conjure-barrage",
    "daylight",
    "dispel-magic",
    "elemental-weapon",
    "lightning-arrow",
    "meld-into-stone",
    "nondetection",
    "plant-growth",
    "protection-from-energy",
    "revivify",
    "speak-with-plants",
    "summon-fey",
    "water-breathing",
    "water-walk",
    "wind-wall"
  ],
  [
    "conjure-woodland-beings",
    "dominate-beast",
    "freedom-of-movement",
    "grasping-vine",
    "locate-creature",
    "stoneskin",
    "summon-elemental"
  ],
  [
    "commune-with-nature",
    "conjure-volley",
    "greater-restoration",
    "steel-wind-strike",
    "swift-quiver",
    "tree-stride"
  ]
];
export const rangerExtras=[
  {id:"rope-trick",name:"Kötéltrükk",englishName:"Rope Trick",source:"PHB2024",level:2,school:"Átalakítás",classes:["wizard"],castingTime:"1 akció",range:"Érintés",duration:"1 óra",features:[],components:{verbal:true,somatic:true,material:true,materialDescription:"egy darab kötél"},description:"Az érintett kötél függőlegesen felemelkedik, legfeljebb a mennyezetig. Felső végén 3 × 5 lábas láthatatlan átjáró nyílik egy külön térbe. A kötél behúzható és leengedhető. Legfeljebb nyolc Közepes vagy kisebb lény fér el odabent. Kilátnak, de támadások, varázslatok és más hatások egyik irányban sem jutnak át. A varázslat végén minden kiesik."},
  {
    "id": "alarm",
    "name": "Riasztás",
    "englishName": "Alarm",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "ranger",
      "wizard"
    ],
    "school": "Abjuráció",
    "castingTime": "1 perc",
    "range": "30 láb",
    "duration": "8 óra",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "csengő és ezüsthuzal"
    },
    "description": "Egy ajtót, ablakot vagy legfeljebb 20 láb élű kockát védesz. Érintéskor vagy behatoláskor a kijelölt kivételeken kívül minden lény riasztást vált ki. Válassz 60 lábon belül 10 másodpercig hallható csengést vagy 1 mérföldön belül álomból is ébresztő mentális jelzést.",
    "features": [],
    "ritual": true
  },
  {
    "id": "hail-of-thorns",
    "name": "Töviszápor",
    "englishName": "Hail Of Thorns",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Idézés",
    "castingTime": "1 bónuszakció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "components": {
      "verbal": true,
      "somatic": false,
      "material": false,
      "materialDescription": ""
    },
    "description": "Közvetlenül távolsági fegyverrel elért találat után a célpont és minden tőle 5 lábon belüli lény Ügyesség-mentőt dob. Kudarc esetén 1d10 szúró sebzést kapnak, sikerrel a felét. Magasabb helyenként +1d10.",
    "features": [],
    "damageFormula": "1d10",
    "damageType": "szúró",
    "upcast": {
      "formulaPerLevel": "1d10",
      "startsAtLevel": 1
    },
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half"
  },
  {
    "id": "cordon-of-arrows",
    "name": "Nyílvesszők őrsége",
    "englishName": "Cordon Of Arrows",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Érintés",
    "duration": "8 óra",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "díszfonat"
    },
    "description": "Legfeljebb négy nem mágikus nyílvesszőt vagy számszeríjvesszőt szúrsz a földbe. Nem húzhatók ki. Ha rajtad és a kijelölt kivételeken kívül egy lény egy körben először lép 30 lábon belülre vagy ott fejezi be a körét, egy vessző rálő és megsemmisül. Sikertelen Ügyesség-mentőre 2d4 szúró sebzést okoz. Az utolsó vesszővel a hatás véget ér. Magasabb helyenként két további vessző használható.",
    "features": [],
    "damageFormula": "2d4",
    "damageType": "szúró",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    }
  },
  {
    "id": "conjure-barrage",
    "name": "Sortűz megidézése",
    "englishName": "Conjure Barrage",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Idézés",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "legalább 1 réz értékű fegyver"
    },
    "description": "A fegyvered szellemképei 60 lábas kúpban csapnak le az általad választott látható lényekre. Ügyesség-mentővel felezhető 5d8 erősebzés. A 3. felett varázslathelyszintenként +1d8.",
    "features": [],
    "damageFormula": "5d8",
    "damageType": "erő",
    "upcast": {
      "formulaPerLevel": "1d8",
      "startsAtLevel": 3
    },
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half"
  },
  {
    "id": "lightning-arrow",
    "name": "Villámnyíl",
    "englishName": "Lightning Arrow",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Átalakítás",
    "castingTime": "1 bónuszakció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false,
      "materialDescription": ""
    },
    "description": "Közvetlenül fegyveres távolsági támadás után a támadás hatásai helyett találatra 4d8 villámsebzés jár, hibánál ennek fele. A célponttól 10 lábon belüli lények ezenfelül 2d8 villámsebzést kapnak, sikeres Ügyesség-mentővel a felét. A lövedék visszaváltozik. Magasabb helyenként mindkét dobás +1d8.",
    "features": [],
    "secondaryDamage": {
      "formula": "2d8",
      "damageType": "villám",
      "saveAbility": "dex",
      "saveSuccess": "half",
      "upcast": {"formulaPerLevel":"1d8","startsAtLevel":3}
    },
    "damageFormula": "4d8",
    "damageType": "villám",
    "upcast": {
      "formulaPerLevel": "1d8",
      "startsAtLevel": 3
    }
  },
  {
    "id": "conjure-volley",
    "name": "Fegyverzápor megidézése",
    "englishName": "Conjure Volley",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Idézés",
    "castingTime": "1 akció",
    "range": "150 láb",
    "duration": "Azonnali",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "legalább 1 réz értékű fegyver"
    },
    "description": "A kijelölt pont körüli 40 láb sugarú, 20 láb magas hengerben kísérteties fegyverek és lövedékek záporoznak. A hengerben lévő, általad látott és kiválasztott lények 8d8 erősebzést kapnak, sikeres Ügyesség-mentővel a felét.",
    "features": [],
    "damageFormula": "8d8",
    "damageType": "erő",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half"
  },
  {
    "id": "swift-quiver",
    "name": "Gyors tegez",
    "englishName": "Swift Quiver",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "ranger"
    ],
    "school": "Átalakítás",
    "castingTime": "1 bónuszakció",
    "range": "Önmagad",
    "duration": "1 perc",
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "legalább 1 arany értékű tegez"
    },
    "description": "Elmondáskor rögtön, majd a későbbi köreidben egy-egy bónuszakcióval két támadást tehetsz nyílvesszőt vagy számszeríjvesszőt kilövő fegyverrel. A varázslat minden lövéshez közönséges sebzésű lövedéket teremt, amely találat vagy hibázás után elporlad.",
    "features": [],
    "concentration": true
  }
].map(s=>spellSchema.parse(s));
export function rangerBook(c:Character){
  const n=c.classLevels.find(row=>row.classId==="ranger")?.level??0;
  const limit=[0,2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15][n]??0;
  const automatic=c.subclasses?.ranger==="fey-wanderer"&&n>=3?
    ["charm-person","misty-step","summon-fey","dimension-door","mislead"].slice(0,Math.ceil(n/4)):c.subclasses?.ranger==="gloom-stalker"&&n>=3?
    ["disguise-self","rope-trick","fear","greater-invisibility","seeming"].slice(0,Math.ceil(n/4)):[];
  const choices=rangerList.slice(0,Math.ceil(n/4)).flat().filter(id=>id!=="hunters-mark"&&!automatic.includes(id));
  const manual=[...new Set(c.rangerPrepared)].filter(id=>choices.includes(id)).slice(0,limit);
  return {limit,manual,choices,automatic};
}
export function prepareRanger(c:Character,id:string,out?:string):Character{
  const {limit,manual,choices}=rangerBook(c);
  if(!choices.includes(id)||manual.includes(id))return c;
  if(out)return c.rangerSwap&&manual.includes(out)?{...c,rangerSwap:false,rangerPrepared:manual.map(x=>x===out?id:x)}:c;
  return manual.length<limit?{...c,rangerPrepared:[...manual,id]}:c;
}
