import {spellSchema} from "@/types/rules";

export const sorcererList: string[][] = [
  ["acid-splash","blade-ward","chill-touch","dancing-lights","elementalism","fire-bolt","friends","light","mage-hand","mending","message","mind-sliver","minor-illusion","poison-spray","prestidigitation","ray-of-frost","shocking-grasp","sorcerous-burst","thunderclap","true-strike"],
  ["burning-hands","charm-person","chromatic-orb","color-spray","comprehend-languages","detect-magic","disguise-self","expeditious-retreat","false-life","feather-fall","fog-cloud","grease","ice-knife","jump","mage-armor","magic-missile","ray-of-sickness","shield","silent-image","sleep","thunderwave","witch-bolt"],
  ["alter-self","arcane-vigor","blindness-deafness","blur","cloud-of-daggers","crown-of-madness","darkness","darkvision","detect-thoughts","dragons-breath","enhance-ability","enlarge-reduce","flame-blade","flaming-sphere","gust-of-wind","hold-person","invisibility","knock","levitate","magic-weapon","mind-spike","mirror-image","misty-step","phantasmal-force","scorching-ray","see-invisibility","shatter","spider-climb","suggestion","web"],
  ["blink","clairvoyance","counterspell","daylight","dispel-magic","fear","fireball","fly","gaseous-form","haste","hypnotic-pattern","lightning-bolt","major-image","protection-from-energy","sleet-storm","slow","stinking-cloud","tongues","vampiric-touch","water-breathing","water-walk"],
  ["banishment","blight","charm-monster","confusion","dimension-door","dominate-beast","fire-shield","greater-invisibility","ice-storm","polymorph","stoneskin","vitriolic-sphere","wall-of-fire"],
  ["animate-objects","bigbys-hand","cloudkill","cone-of-cold","creation","dominate-person","hold-monster","insect-plague","seeming","synaptic-static","telekinesis","teleportation-circle","wall-of-stone"],
  ["arcane-gate","chain-lightning","circle-of-death","disintegrate","eyebite","flesh-to-stone","globe-of-invulnerability","mass-suggestion","move-earth","otilukes-freezing-sphere","sunbeam","true-seeing"],
  ["delayed-blast-fireball","etherealness","finger-of-death","fire-storm","plane-shift","prismatic-spray","reverse-gravity","teleport"],
  ["demiplane","dominate-monster","earthquake","incendiary-cloud","power-word-stun","sunburst"],
  ["gate","meteor-swarm","power-word-kill","time-stop","wish"]
];

export const sorcererExtras = [
  {
    "id": "chill-touch",
    "name": "Dermesztő érintés",
    "englishName": "Chill Touch",
    "level": 0,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Nekromancia",
    "castingTime": "1 akció",
    "range": "Érintés",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Közelharci varázstámadás. Találatkor a célpont a következő köröd végéig nem nyerhet vissza életerőt.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "1d10",
    "damageType": "nekrotikus"
  },
  {
    "id": "mind-sliver",
    "name": "Elmeszilánk",
    "englishName": "Mind Sliver",
    "level": 0,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Bűbáj",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": false,
      "material": false
    },
    "description": "Kudarc esetén a célpont a következő köröd vége előtt tett következő mentőjéből 1d4-et levon.",
    "saveOrAttack": {
      "type": "save",
      "ability": "int"
    },
    "saveSuccess": "none",
    "damageFormula": "1d6",
    "damageType": "pszichikai"
  },
  {
    "id": "sorcerous-burst",
    "name": "Mágikus kitörés",
    "englishName": "Sorcerous Burst",
    "level": 0,
    "source": "PHB2024",
    "classes": [
      "sorcerer"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "120 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Távolsági támadás. Válassz savat, hideget, tüzet, villámot, mérget, pszichikai vagy mennydörgéssebzést. Minden 8-asért újabb d8-at dobhatsz, legfeljebb a varázslási módosítódnak megfelelő számú plusz kockát.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "1d8",
    "damageType": "választott"
  },
  {
    "id": "chromatic-orb",
    "name": "Színgömb",
    "englishName": "Chromatic Orb",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "90 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "legalább 50 arany értékű gyémánt"
    },
    "description": "Távolsági támadás savval, hideggel, tűzzel, villámmal, méreggel vagy mennydörgéssel. Azonos sebzéskockák esetén új támadást tehetsz másik célpontra 30 lábon belül. Legfeljebb a varázshely szintjének megfelelő ugrás, célpontonként egyszer.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "3d8",
    "damageType": "választott",
    "upcast": {
      "formulaPerLevel": "1d8",
      "startsAtLevel": 2
    }
  },
  {
    "id": "expeditious-retreat",
    "name": "Gyors visszavonulás",
    "englishName": "Expeditious Retreat",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 bónuszakció",
    "range": "Önmagad",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Rohansz, majd a hatás alatt bónuszakcióval újra Rohanást végezhetsz."
  },
  {
    "id": "false-life",
    "name": "Hamis élet",
    "englishName": "False Life",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Nekromancia",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "egy csepp szesz"
    },
    "description": "2d4 + 4 ideiglenes életerőt kapsz, magasabb varázshelyenként további 5-öt."
  },
  {
    "id": "grease",
    "name": "Zsír",
    "englishName": "Grease",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Konjuráció",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "1 perc",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "vaj vagy sertészsír"
    },
    "description": "10 láb oldalú négyzetben nehéz terep. A területen álló, oda belépő vagy ott kört befejező lény kudarc esetén elesik.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "none"
  },
  {
    "id": "witch-bolt",
    "name": "Boszorkányvillám",
    "englishName": "Witch Bolt",
    "level": 1,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "villámsújtotta fa ága"
    },
    "description": "Távolsági támadás. A további körökben bónuszakcióval 1d12 villámsebzés találattól függetlenül. Hatótávon kívül vagy teljes fedezékben megszűnik.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "2d12",
    "damageType": "villám",
    "upcast": {
      "formulaPerLevel": "1d12",
      "startsAtLevel": 2
    }
  },
  {
    "id": "alter-self",
    "name": "Önátalakítás",
    "englishName": "Alter Self",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "1 óra",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Víz alatti alkalmazkodás, külső megváltoztatása vagy természetes fegyverek. Mágikus akcióval válthatsz. A természetes fegyver 1d6 sebzésű, Erő helyett a varázslási tulajdonságodat használhatod."
  },
  {
    "id": "arcane-vigor",
    "name": "Arkán életerő",
    "englishName": "Arcane Vigor",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Abjuráció",
    "castingTime": "1 bónuszakció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Legfeljebb két saját életerőkockádat költheted el. A dobások összegét és a varázslási módosítódat gyógyulod. Magasabb szintenként egy további kocka használható."
  },
  {
    "id": "dragons-breath",
    "name": "Sárkánylehelet",
    "englishName": "Dragon's Breath",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 bónuszakció",
    "range": "Érintés",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "erős paprika"
    },
    "description": "Egy beleegyező lény mágikus akcióval 15 lábas kúpban savat, hideget, tüzet, villámot vagy mérget lehelhet. Sikeres mentő felezi a sebzést.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half",
    "damageFormula": "3d6",
    "damageType": "választott",
    "upcast": {
      "formulaPerLevel": "1d6",
      "startsAtLevel": 3
    }
  },
  {
    "id": "levitate",
    "name": "Lebegtetés",
    "englishName": "Levitate",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "fémrugó"
    },
    "description": "Egy lény vagy legfeljebb 500 font súlyú szabad tárgy 20 lábat emelkedik. Ellenkező lény mentőt dobhat. Körönként legfeljebb 20 lábbal változhat a magasság.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "none"
  },
  {
    "id": "mind-spike",
    "name": "Elmetüske",
    "englishName": "Mind Spike",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Divináció",
    "castingTime": "1 akció",
    "range": "120 láb",
    "duration": "1 óra",
    "concentration": true,
    "components": {
      "verbal": false,
      "somatic": true,
      "material": false
    },
    "description": "Siker esetén fél sebzés. Kudarc esetén ugyanazon létsíkon ismered a célpont helyét, előled nem rejtőzhet el, és veled szemben nem élvezi a láthatatlanság előnyeit.",
    "saveOrAttack": {
      "type": "save",
      "ability": "wis"
    },
    "saveSuccess": "half",
    "damageFormula": "3d8",
    "damageType": "pszichikai",
    "upcast": {
      "formulaPerLevel": "1d8",
      "startsAtLevel": 3
    }
  },
  {
    "id": "spider-climb",
    "name": "Pókmászás",
    "englishName": "Spider Climb",
    "level": 2,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Érintés",
    "duration": "1 óra",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "egy csepp bitumen és egy pók"
    },
    "description": "Beleegyező lény szabad kézzel járhat falon és mennyezeten. Mászósebessége megegyezik a sebességével. Magasabb szintenként egy további lény.",
    "targetUpcast": {
      "additionalTargetsPerLevel": 1,
      "startsAtLevel": 3
    }
  },
  {
    "id": "blink",
    "name": "Pislantás",
    "englishName": "Blink",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "1 perc",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Köröd végén dobj d6-tal. 4–6 esetén az Éteri síkra kerülsz. Következő köröd elején vagy a hatás végén a kiindulási ponttól 10 lábon belül térsz vissza."
  },
  {
    "id": "counterspell",
    "name": "Ellenvarázslat",
    "englishName": "Counterspell",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Abjuráció",
    "castingTime": "1 reakció",
    "range": "60 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": false,
      "somatic": true,
      "material": false
    },
    "description": "Reakció egy látható, összetevőket használó varázsló varázslására. Kudarc esetén a varázslat meghiúsul, az akció, bónuszakció vagy reakció elvész, a varázshely megmarad.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "none"
  },
  {
    "id": "fly",
    "name": "Repülés",
    "englishName": "Fly",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Érintés",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "toll"
    },
    "description": "Egy beleegyező lény 60 lábas repülősebességet és lebegést kap. Magasabb szintenként egy további célpont.",
    "targetUpcast": {
      "additionalTargetsPerLevel": 1,
      "startsAtLevel": 4
    }
  },
  {
    "id": "gaseous-form",
    "name": "Gáznemű alak",
    "englishName": "Gaseous Form",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Érintés",
    "duration": "1 óra",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "egy kis géz"
    },
    "description": "Egy beleegyező lény felszerelésével köddé válik. Repülése 10 láb, lebeghet, apró réseken is átfér. Ellenáll a fizikai sebzéstípusoknak. Nem támadhat, nem beszélhet és nem varázsolhat. Magasabb szintenként egy további célpont.",
    "targetUpcast": {
      "additionalTargetsPerLevel": 1,
      "startsAtLevel": 4
    }
  },
  {
    "id": "vampiric-touch",
    "name": "Vámpírérintés",
    "englishName": "Vampiric Touch",
    "level": 3,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Nekromancia",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Közelharci varázstámadás. Az okozott nekrotikus sebzés felét gyógyulod. Ismételhető mágikus akcióval.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "3d6",
    "damageType": "nekrotikus",
    "upcast": {
      "formulaPerLevel": "1d6",
      "startsAtLevel": 4
    }
  },
  {
    "id": "vitriolic-sphere",
    "name": "Marógömb",
    "englishName": "Vitriolic Sphere",
    "level": 4,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "150 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "egy csepp óriáscsiga-nyálka"
    },
    "description": "20 láb sugarú gömb. Kudarc esetén a célpont a következő köre végén további 5d4 savsebzést kap. Siker esetén csak a kezdeti sebzés fele jár.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half",
    "damageFormula": "10d4",
    "damageType": "sav",
    "upcast": {
      "formulaPerLevel": "2d4",
      "startsAtLevel": 5
    }
  },
  {
    "id": "bigbys-hand",
    "name": "Bigby keze",
    "englishName": "Bigby's Hand",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "120 láb",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "tojáshéj és kesztyű"
    },
    "description": "Nagy méretű erőkéz. VÉ 20, életereje a maximumoddal azonos. Megidézéskor és bónuszakcióval 60 lábat mozgathatod. Üthet, lökhet, megragadhat vagy védelmezhet. Ököllel közelharci varázstámadás.",
    "saveOrAttack": {
      "type": "attack"
    },
    "saveSuccess": "none",
    "damageFormula": "5d8",
    "damageType": "erő",
    "upcast": {
      "formulaPerLevel": "2d8",
      "startsAtLevel": 6
    }
  },
  {
    "id": "cloudkill",
    "name": "Halálfelhő",
    "englishName": "Cloudkill",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Konjuráció",
    "castingTime": "1 akció",
    "range": "120 láb",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "20 láb sugarú, erősen takart mérgező köd. Létrejöttekor, belépéskor, rámozgáskor vagy a kör végén mentő, körönként egyszer. Sikerre fél sebzés. Minden saját köröd elején 10 lábat távolodik.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "half",
    "damageFormula": "5d8",
    "damageType": "méreg",
    "upcast": {
      "formulaPerLevel": "1d8",
      "startsAtLevel": 6
    }
  },
  {
    "id": "creation",
    "name": "Teremtés",
    "englishName": "Creation",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Illúzió",
    "castingTime": "1 perc",
    "range": "30 láb",
    "duration": "Változó",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "minta a létrehozandó anyagból"
    },
    "description": "Legfeljebb 5 láb oldalú kockába férő élettelen tárgyat teremtesz. Növényi anyag 1 nap, kő vagy kristály 12 óra, nemesfém 1 óra, drágakő 10 perc, adamantin vagy mithril 1 perc. Magasabb szintenként 5 lábbal nagyobb kocka."
  },
  {
    "id": "telekinesis",
    "name": "Telekinézis",
    "englishName": "Telekinesis",
    "level": 5,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Varázsláskor és mágikus akciókkal legfeljebb 30 lábat mozgathatsz egy Hatalmas vagy kisebb lényt vagy legfeljebb 1000 fontos tárgyat. A lény sikertelen mentő esetén a következő köröd végéig lefogott.",
    "saveOrAttack": {
      "type": "save",
      "ability": "str"
    },
    "saveSuccess": "none"
  },
  {
    "id": "arcane-gate",
    "name": "Arkán kapu",
    "englishName": "Arcane Gate",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Konjuráció",
    "castingTime": "1 akció",
    "range": "500 láb",
    "duration": "10 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Két 10 láb átmérőjű átjáró látható talajon, az egyik 10, a másik 500 lábon belül. Az aktív oldalon belépők a másik kapunál jelennek meg. Bónuszakcióval elforgathatod a kapukat."
  },
  {
    "id": "chain-lightning",
    "name": "Láncvillám",
    "englishName": "Chain Lightning",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "150 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "ezüsttűk"
    },
    "description": "Az első célpontról legfeljebb három további célpontra ugrik 30 lábon belül. Sikerre fél sebzés. Magasabb szintenként egy újabb villámág.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half",
    "damageFormula": "10d8",
    "damageType": "villám",
    "targetUpcast": {
      "additionalTargetsPerLevel": 1,
      "startsAtLevel": 7
    }
  },
  {
    "id": "circle-of-death",
    "name": "Halálkör",
    "englishName": "Circle Of Death",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Nekromancia",
    "castingTime": "1 akció",
    "range": "150 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "legalább 500 arany értékű fekete gyöngy pora"
    },
    "description": "60 láb sugarú gömbben minden lény mentőt tesz. Siker esetén a sebzés feleződik.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "half",
    "damageFormula": "8d8",
    "damageType": "nekrotikus",
    "upcast": {
      "formulaPerLevel": "2d8",
      "startsAtLevel": 7
    }
  },
  {
    "id": "disintegrate",
    "name": "Szétporlasztás",
    "englishName": "Disintegrate",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "mágneskő és por"
    },
    "description": "Sikeres mentő esetén nincs sebzés. A 0 életerőre kerülő célpont elporlad. Nagy vagy kisebb nem mágikus tárgyat és mágikus erőből készült alkotást is szétporlaszthatsz.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "none",
    "damageFormula": "10d6+40",
    "damageType": "erő",
    "upcast": {
      "formulaPerLevel": "3d6",
      "startsAtLevel": 7
    }
  },
  {
    "id": "globe-of-invulnerability",
    "name": "Sérthetetlenség gömbje",
    "englishName": "Globe Of Invulnerability",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Abjuráció",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "üveggyöngy"
    },
    "description": "Mozdulatlan, 10 láb sugarú gömb. A kívülről elmondott 5. vagy alacsonyabb szintű varázslatok bent hatástalanok. Magasabb varázshelyenként eggyel magasabb szintet véd ki."
  },
  {
    "id": "otilukes-freezing-sphere",
    "name": "Otiluke fagygömbje",
    "englishName": "Otiluke's Freezing Sphere",
    "level": 6,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "300 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "kis kristálygömb"
    },
    "description": "60 láb sugarú gömbben fagyaszt. Sikeres mentőre fél sebzés. A vizet rövid időre megfagyasztja. A gömb legfeljebb 1 percig késleltethető.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "half",
    "damageFormula": "10d6",
    "damageType": "hideg",
    "upcast": {
      "formulaPerLevel": "1d6",
      "startsAtLevel": 7
    }
  },
  {
    "id": "delayed-blast-fireball",
    "name": "Késleltetett tűzgolyó",
    "englishName": "Delayed Blast Fireball",
    "level": 7,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "150 láb",
    "duration": "1 perc",
    "concentration": true,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": true,
      "materialDescription": "denevérguánó és kén"
    },
    "description": "A koncentráció végén 20 láb sugarú robbanás. Minden befejezett saját kör végén további 1d6 sebzés gyűlik fel. Sikeres mentőre fél sebzés.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half",
    "damageFormula": "12d6",
    "damageType": "tűz",
    "upcast": {
      "formulaPerLevel": "1d6",
      "startsAtLevel": 8
    }
  },
  {
    "id": "finger-of-death",
    "name": "A halál ujja",
    "englishName": "Finger Of Death",
    "level": 7,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Nekromancia",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Egy látható lény sikeres mentővel felezi a sebzést. A megölt humanoid a következő köröd elején az irányításod alatt álló zombiként kel fel.",
    "saveOrAttack": {
      "type": "save",
      "ability": "con"
    },
    "saveSuccess": "half",
    "damageFormula": "7d8+30",
    "damageType": "nekrotikus"
  },
  {
    "id": "demiplane",
    "name": "Félsík",
    "englishName": "Demiplane",
    "level": 8,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Konjuráció",
    "castingTime": "1 akció",
    "range": "60 láb",
    "duration": "1 óra",
    "concentration": false,
    "components": {
      "verbal": false,
      "somatic": true,
      "material": false
    },
    "description": "Sík, szilárd felszínen ajtót nyitsz egy üres, 30 láb oldalú szobába vagy egy ismert félsíkra. Amikor az ajtó eltűnik, a bent maradók a félsíkon maradnak."
  },
  {
    "id": "meteor-swarm",
    "name": "Meteorraj",
    "englishName": "Meteor Swarm",
    "level": 9,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Evokáció",
    "castingTime": "1 akció",
    "range": "1 mérföld",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": true,
      "material": false
    },
    "description": "Négy látható pont körül 40 láb sugarú gömbökben 20d6 tűz és 20d6 zúzó sebzés. Átfedésben is egyszer hat. Sikeres mentőre fél sebzés.",
    "saveOrAttack": {
      "type": "save",
      "ability": "dex"
    },
    "saveSuccess": "half",
    "damageFormula": "40d6",
    "damageType": "tűz és zúzó"
  },
  {
    "id": "time-stop",
    "name": "Időmegállítás",
    "englishName": "Time Stop",
    "level": 9,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Átalakítás",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": false,
      "material": false
    },
    "description": "1d4 + 1 egymást követő saját kört kapsz. A hatás véget ér, ha más lényre vagy annak viselt, hordozott tárgyára hatsz, illetve ha 1000 lábnál távolabb kerülsz a kiindulási ponttól."
  },
  {
    "id": "wish",
    "name": "Kívánság",
    "englishName": "Wish",
    "level": 9,
    "source": "PHB2024",
    "classes": [
      "sorcerer",
      "wizard"
    ],
    "features": [],
    "school": "Konjuráció",
    "castingTime": "1 akció",
    "range": "Önmagad",
    "duration": "Azonnali",
    "concentration": false,
    "components": {
      "verbal": true,
      "somatic": false,
      "material": false
    },
    "description": "Legfeljebb 8. szintű varázslatot másolhatsz a követelményei nélkül. Egyéb kívánságot a játékmester bírál el. Ilyenkor mágikus megterhelés érhet, és 33% eséllyel végleg elveszítheted a Kívánság használatát."
  }
].map(s=>spellSchema.parse(s));
