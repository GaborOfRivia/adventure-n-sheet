import {trapper} from "./trapper";
import {thunderlord} from "./thunderlord";
import {mechanaut} from "./mech";
import {knights} from "./forgeknight";
import {calibaron} from "./calibaron";
import {blades} from "./blades";
import {armiger} from "./armiger";
import {craftsman,maester} from "./craftsman";
import {captain,banners} from "./captain";
import {alchemist,alchemistSubclasses} from "./alchemist";
import {wizardFeatures} from "./wizardFeatures";
import {illusionistFeatures} from "./illusionist";
import {evokerFeatures} from "./evoker";
import {divinerFeatures} from "./diviner";
import {abjurerFeatures} from "./abjurer";
import {warlockExtras} from "./warlockExtras";
import {pactRank} from "./pactBook";
import {pactSpells} from "./pactSpells";
import {dragonSpell} from "./dragonSpell";
import {clockExtras} from "./clockSpells";
import {aberrantExtras} from "./aberrant-spells";
import {sorcererList,sorcererExtras} from "./sorcerer-list";
import rogue from "@/data/rules/rogue-class-2024.json";
import {rangerList,rangerExtras} from "./rangerBook";
import ranger from "@/data/rules/ranger-class-2024.json";
import { paladinLevels,paladinExtras } from "./paladinSpells";
import paladin from "@/data/rules/paladin-class-2024.json";
import { isBardSpell } from "./bard-spellbook";
import { isDruidSpell } from "./druid-spellbook";
import skillsData from "@/data/rules/skills.json";
import abilitiesData from "@/data/rules/abilities.json";
import characterOptionsData from "@/data/rules/character-options.json";
import srdContentData from "@/data/rules/srd-content.json";
import bardPhbContentData from "@/data/rules/bard-phb-2024.json";
import druidPhbContentData from "@/data/rules/druid-phb-2024.json";
import fighterPhbContentData from "@/data/rules/fighter-phb-2024.json";
import monkPhbContentData from "@/data/rules/monk-phb-2024.json";
import utilityPhbContentData from "@/data/rules/utility-phb-2024.json";
import {
  contentPackSchema,
  type BackgroundRule,
  type ClassRule,
  type ContentPack,
  type RuleFeature,
  type SpeciesRule,
} from "@/types/rules";

export type AbilityId = "str" | "dex" | "con" | "int" | "wis" | "cha";
export interface SkillDef {
  id: string;
  name: string;
  ability: AbilityId;
}
export interface ClassDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  hitDie: number;
  primary: AbilityId[];
  saves: AbilityId[];
  skillChoices: number;
  skillOptions: string[] | "any";
  casterType: "full" | "half" | "third" | "pact" | "none";
  spellcastingAbility?: AbilityId;
}
export interface SpeciesDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  size: string;
  speed: number;
}
export interface BackgroundDef {
  id: string;
  name: string;
  source: string;
  features: RuleFeature[];
  abilities: AbilityId[];
  skills: string[];
  featId?: string;
  feat: string;
}
export interface AbilityDef {
  id: AbilityId;
  name: string;
  short: string;
}
export interface CharacterOptions {
  alignments: { id: string; name: string }[];
  standardArray: number[];
  pointBuyCosts: Record<string, number>;
  pointBuyBudget: number;
}

const BASE_SRD_CONTENT: ContentPack = contentPackSchema.parse(srdContentData);
const FIGHTER_PHB_CONTENT: ContentPack = contentPackSchema.parse(fighterPhbContentData);
const MONK_PHB_CONTENT: ContentPack = contentPackSchema.parse(monkPhbContentData);
export const SRD_CONTENT: ContentPack = contentPackSchema.parse({
  ...BASE_SRD_CONTENT,
  classes: [...BASE_SRD_CONTENT.classes,alchemist,captain,craftsman].map((rule) =>
    rule.id==="wizard"?{...rule,source:"2024 PHB",features:wizardFeatures}:
    rule.id === "rogue" ? rogue : rule.id === "ranger" ? ranger : rule.id === "paladin" ? paladin : rule.id === "fighter" ? FIGHTER_PHB_CONTENT.classes[0] ?? rule : rule.id === "monk" ? MONK_PHB_CONTENT.classes[0] ?? rule : rule,
  ).map(rule=>({...rule,features:rule.features.map(f=>{
    const names:Record<string,string>={"weapon-mastery":"Fegyvermesterség","fighting-style":"Harci stílus","unarmored-defense":"Páncél nélküli védelem",evasion:"Elkerülés"};
    const name=f.id==="ability-score-improvement"||/(^|-)asi-\d+$/.test(f.id)?"Tulajdonságnövelés":names[f.id];
    return name?{...f,name}:f;
  })})),
  subclasses: [
    ...alchemistSubclasses,...banners,maester,armiger,blades,calibaron,knights,mechanaut,thunderlord,trapper,
    ...BASE_SRD_CONTENT.subclasses.map(s=>s.id==="illusionist"?{...s,name:"Illuzionista",features:illusionistFeatures}:s.id==="evoker"?{...s,name:"Evokátor",features:evokerFeatures}:s.id==="diviner"?{...s,name:"Jós",features:divinerFeatures}:s.id==="abjurer"?{...s,name:"Védelmező",features:abjurerFeatures}:s).filter((rule) => rule.id !== "hunter" && rule.id !== "gloom-stalker" && rule.id !== "fey-wanderer" && rule.id !== "beast-master" && rule.id !== "oath-of-vengeance" && rule.id !== "oath-of-glory" && rule.id !== "oath-of-devotion" && rule.id !== "oath-of-the-ancients" && rule.classId !== "fighter" && rule.classId !== "monk"),
    ...FIGHTER_PHB_CONTENT.subclasses,
    ...MONK_PHB_CONTENT.subclasses,
    {
      "id": "hunter",
      "name": "Vadász",
      "classId": "ranger",
      "source": "2024 PHB",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "hunters-lore",
          "name": "A vadász ismeretei",
          "description": "A Vadász jelével megjelölt lény immunitásait, ellenállásait és sebezhetőségeit ismered.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "hunters-prey",
          "name": "A vadász prédája",
          "description": "Rövid vagy hosszú pihenő után cserélhetsz. Óriásölő: körönként egyszer +1d8 fegyversebzés egy sérült lény ellen. Hordatörő: saját körödben egyszer azonos fegyverrel megtámadhatsz egy másik, ebben a körben még nem támadott lényt az eredeti célponttól 5 lábon és a fegyver hatótávján belül.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "defensive-tactics",
          "name": "Védekező taktikák",
          "description": "Rövid vagy hosszú pihenő után válthatsz. Kitörés a hordából: az ellened irányuló alkalmi támadások hátrányt kapnak. Védelem több támadás ellen: találat után ugyanaz a lény az adott körben hátránnyal támad ellened.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 11,
          "id": "superior-hunters-prey",
          "name": "A vadász prédája – fejlesztés",
          "description": "Körönként egyszer, amikor sebzést okozol a Vadász jele célpontjának, a jel többletsebzését egy másik, tőle 30 lábon belüli látható lénynek is kioszthatod.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "superior-hunters-defense",
          "name": "A vadász fejlett védelme",
          "description": "Sebződéskor reakcióval ellenállást kapsz a kiváltó sebzéssel és a kör végéig minden további azonos típusú sebzéssel szemben.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "gloom-stalker",
      "name": "Homályvadász",
      "classId": "ranger",
      "source": "2024 PHB",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "dread-ambusher",
          "name": "Rettegett rajtaütő",
          "description": "Az első saját körödben +10 láb sebességet kapsz. A kezdeményezéshez hozzáadhatod a Bölcsesség-módosítódat. Fegyveres találatkor körönként egyszer +2d6 pszichikai sebzést okozhatsz. Hosszú pihenőnként a Bölcsesség-módosítóddal megegyező alkalommal, legalább egyszer használhatod.",
          "activation": "passive",
          "effects": [],
          "uses": {
            "max": "@wis.mod",
            "minimum": 1,
            "recharge": "long"
          }
        },
        {
          "level": 3,
          "id": "gloom-stalker-spells",
          "name": "Homályvadász varázslatai",
          "description": "A 3., 5., 9., 13. és 17. szinten egy-egy további varázslatod mindig előkészített.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "umbral-sight",
          "name": "Árnyéklátás",
          "description": "60 láb sötétlátást kapsz, vagy a meglévő hatótávod nő 60 lábbal. Teljes sötétségben láthatatlan vagy azok számára, akik ott csak sötétlátással látnának.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "iron-mind",
          "name": "Vasakarat",
          "description": "Jártasságot kapsz Bölcsesség-mentőkben. Ha már jártas vagy bennük, Intelligencia- vagy Karizma-mentőt választhatsz.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 11,
          "id": "stalkers-flurry",
          "name": "Homályvadász roham",
          "description": "A rajtaütés sebzése 2d8. Választhatsz egy újabb támadást ugyanazzal a fegyverrel az eredeti célponttól 5 lábon belüli, elérhető másik lény ellen, vagy tömeges félelmet. Utóbbinál a célpont és a tőle 10 lábon belüli lények sikertelen Bölcsesség-mentő esetén a következő köröd kezdetéig megrémülnek.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "shadowy-dodge",
          "name": "Árnyékkitérés",
          "description": "Reakcióként hátrányt adhatsz egy ellened irányuló támadódobásra. A dobás után találattól függetlenül legfeljebb 30 lábra teleportálhatsz egy látható, üres helyre.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "fey-wanderer",
      "name": "Tündérvándor",
      "classId": "ranger",
      "source": "2024 PHB",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "dreadful-strikes",
          "name": "Rémítő csapások",
          "description": "Fegyveres találatkor célpontonként körönként egyszer +1d4 pszichikai sebzést okozhatsz. A 11. vándorszinttől +1d6 jár.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "fey-wanderer-spells",
          "name": "Tündérvándor varázslatai",
          "description": "A 3., 5., 9., 13. és 17. szinten egy-egy varázslatod mindig előkészített a kereteden felül. Válassz egy tündérvilági ajándékot is.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "otherworldly-glamour",
          "name": "Túlvilági báj",
          "description": "Minden Karizma-próbádhoz hozzáadod Bölcsesség-módosítódat, legalább +1-et. Válassz jártasságot a Megtévesztés, Előadás és Meggyőzés közül.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "beguiling-twist",
          "name": "Bűvös fordulat",
          "description": "Előnnyel menthetsz bűvölés és félelem ellen, illetve ezek megszüntetésére. Ha te vagy egy 120 lábon belül látott lény sikerrel jár, reakcióból egy másik, 120 lábon belüli látható lényt Bölcsesség-mentőre kényszeríthetsz. Kudarc esetén 1 percig elbűvölt vagy megrémült. Minden saját köre végén újramenthet.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 11,
          "id": "fey-reinforcements",
          "name": "Tündéri erősítés",
          "description": "A Tündérlény megidézéséhez nem kell anyagi összetevő. Hosszú pihenőnként egyszer varázslathely nélkül is elmondhatod. Minden elmondáskor választhatod az egyperces, koncentráció nélküli változatot.",
          "activation": "passive",
          "effects": [],
          "uses": {
            "max": "1",
            "recharge": "long"
          }
        },
        {
          "level": 15,
          "id": "misty-wanderer",
          "name": "Ködvándor",
          "description": "Hosszú pihenőnként a Bölcsesség-módosítóddal megegyező alkalommal, de legalább egyszer ingyen használhatod a Ködlépést. Minden Ködlépéssel magaddal vihetsz egy 5 lábon belüli látható, beleegyező lényt. A lény az érkezési pontodtól legfeljebb 5 lábra, üres helyen jelenik meg.",
          "activation": "passive",
          "effects": [],
          "uses": {
            "max": "@wis.mod",
            "minimum": 1,
            "recharge": "long"
          }
        }
      ]
    },
    {
      "id": "beast-master",
      "name": "Állatmester",
      "classId": "ranger",
      "source": "2024 PHB",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "primal-companion",
          "name": "Ősi állattárs",
          "description": "A társ a körödben cselekszik, önállóan mozog és reagál. Parancs nélkül kitér, ha cselekvésképtelen vagy, önállóan cselekszik. Bónuszakcióval utasíthatod, vagy egy támadás helyett csapást kérhetsz. Halálodkor eltűnik. Egy órán belül érintéssel, Mágia akcióval és egy varázslathellyel felélesztheted. Egy perc után teljes HP-val tér vissza. Hosszú pihenő végén 5 lábon belüli szabad helyre másik társat idézhetsz.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "exceptional-training",
          "name": "Kivételes kiképzés",
          "description": "Bónuszakciós parancs mellett a társ bónuszakcióként rohanhat, kivonulhat, kitérhet vagy segíthet. Találatkor eredeti sebzése helyett erősebzést választhatsz.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 11,
          "id": "bestial-fury",
          "name": "Állati düh",
          "description": "A társ parancsra kétszer csaphat le. Körönként az első találata a Vadász jele célpontján a jel kockájával megegyező további erősebzést okoz.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "share-spells",
          "name": "Megosztott varázslatok",
          "description": "Ha magadat célzod egy varázslattal, a 30 lábon belüli állattársadra is kiterjesztheted a hatását.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "oath-of-vengeance",
      "name": "Bosszú esküje",
      "source": "2024 PHB",
      "classId": "paladin",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "vengeance-spells",
          "name": "A Bosszú esküjének varázslatai",
          "description": "A 3., 5., 9., 13. és 17. paladinszinten két-két további varázslat válik állandóan előkészítetté a kereteden felül.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "vow-of-enmity",
          "name": "Ellenségeskü",
          "description": "A Támadás akció alatt egy közvetítéssel kijelölhetsz egy 30 lábon belüli látható lényt. Ellene 1 percig vagy az eskü újabb használatáig előnnyel támadsz. Ha 0 HP-ra kerül, akció nélkül áthelyezheted az esküt egy másik, 30 lábon belüli lényre.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "relentless-avenger",
          "name": "Könyörtelen bosszúálló",
          "description": "Találó alkalmi támadáskor a célpont sebességét az aktuális kör végéig 0-ra csökkentheted. Ugyanazon reakció részeként legfeljebb a sebességed felét mozoghatod alkalmi támadás kiváltása nélkül.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "soul-of-vengeance",
          "name": "A bosszú lelke",
          "description": "Közvetlenül azután, hogy az Ellenségeskü célpontja támadódobással talál vagy célt téveszt, reakcióból közelharci támadást tehetsz ellene, ha eléred.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 20,
          "id": "avenging-angel",
          "name": "Bosszúálló angyal",
          "description": "Bónuszakcióval 10 percre szárnyakat növesztesz. Repülési sebességed 60 láb, lebeghetsz. A védelmi aurádban kört kezdő ellenség Bölcsesség-mentőt dob. Kudarc esetén 1 percig vagy sebződésig megrémül, ellene előnnyel támadnak. Akció nélkül lezárható. Hosszú pihenő vagy egy 5. szintű varázslathely akció nélküli elköltése tölti vissza.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "oath-of-glory",
      "name": "Dicsőség esküje",
      "source": "2024 PHB",
      "classId": "paladin",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "glory-spells",
          "name": "A Dicsőség esküjének varázslatai",
          "description": "A 3., 5., 9., 13. és 17. paladinszinten két-két további varázslatot kapsz. Mindig elő vannak készítve, és nem foglalják a keretedet.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "inspiring-smite",
          "name": "Ösztönző sújtás",
          "description": "Közvetlenül az Isteni sújtás után egy közvetítéssel 2d8 + paladinszint ideiglenes HP-t oszthatsz szét 30 lábon belül, magadat is beleértve.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "peerless-athlete",
          "name": "Páratlan atléta",
          "description": "Bónuszakció és egy közvetítés árán 1 órán át előnnyel dobod az Erő (Atlétika) és Ügyesség (Akrobatika) próbákat. Távol- és magasugrásod 10 lábbal nő, ami ugyanúgy mozgásba kerül.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "aura-of-alacrity",
          "name": "Fürgeség aurája",
          "description": "A sebességed 10 lábbal nő. Ha egy szövetséges a védelmi aurádban kezdi a körét, vagy egy körben először belép oda, a következő köre végéig +10 láb sebességet kap.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "glorious-defense",
          "name": "Dicsőséges védelem",
          "description": "Ha téged vagy egy 10 lábon belüli látható lényt eltalálnak, reakcióval Karizma-módosítódat (legalább 1) adhatod a célpont VF-jéhez erre a támadásra. Ha így a támadás célt téveszt, ugyanebben a reakcióban egyszer megtámadhatod a támadót egy hatótávon belüli fegyverrel. Hosszú pihenőnként a bónusszal azonos számú használat.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 20,
          "id": "living-legend",
          "name": "Élő legenda",
          "description": "Bónuszakcióval 10 percre előnyt kapsz a Karizma-próbákra. Sikertelen mentőt reakcióval újradobhatsz, az új eredmény kötelező. Saját körödben egyszer egy elhibázott fegyveres támadást találattá tehetsz. Hosszú pihenő vagy egy 5. szintű varázslathely akció nélküli elköltése tölti vissza.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "oath-of-the-ancients",
      "name": "Ősök esküje",
      "source": "2024 PHB",
      "classId": "paladin",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "ancients-spells",
          "name": "Az Ősök esküjének varázslatai",
          "description": "A 3., 5., 9., 13. és 17. paladinszinten két-két további varázslatod mindig elő van készítve. Ezek nem foglalnak helyet az előkészítési keretben.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "natures-wrath",
          "name": "A természet haragja",
          "description": "Mágia akcióval az Isteni erő közvetítésének egy használatát elköltve indákat idézel. A 15 lábon belül látott, általad kiválasztott lények Erő-mentőt dobnak. Kudarc esetén 1 percig lekötözöttek. Minden saját körük végén megismételhetik a mentőt, sikerrel kiszabadulnak.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "aura-of-warding",
          "name": "Oltalmazó aura",
          "description": "A védelmi aurádban te és szövetségeseid ellenálltok a nekrotikus, pszichikus és sugárzó sebzésnek.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "undying-sentinel",
          "name": "Halhatatlan őrszem",
          "description": "Ha 0 HP-ra kerülnél, de nem halsz meg azonnal, hosszú pihenőnként egyszer 1 HP-n maradhatsz, majd a paladinszinted háromszorosát gyógyulod. Mágia nem öregíthet, és külsőleg nem öregszel tovább.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 20,
          "id": "elder-champion",
          "name": "Az ősök bajnoka",
          "description": "Bónuszakcióval 1 percre felerősíted az aurádat. A benne lévő ellenfelek hátránnyal mentenek varázslataid és közvetítéseid ellen. Köreid elején 10 HP-t gyógyulsz, az egy akciós varázslataidat bónuszakcióval is elmondhatod. Akció nélkül lezárhatod. Hosszú pihenővel vagy egy 5. szintű varázslathely akció nélküli elköltésével újratölthető.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
    {
      "id": "oath-of-devotion",
      "name": "Odaadás esküje",
      "source": "2024 PHB",
      "classId": "paladin",
      "selectionLevel": 3,
      "features": [
        {
          "level": 3,
          "id": "devotion-spells",
          "name": "Az Odaadás esküjének varázslatai",
          "description": "A 3., 5., 9., 13. és 17. paladinszinten két-két további varázslatod lesz mindig előkészítve. Ezek nem számítanak bele a keretedbe.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 3,
          "id": "sacred-weapon",
          "name": "Szent fegyver",
          "description": "Támadás akció közben az Isteni erő közvetítésének egy használatával megszentelhetsz egy kezedben tartott közelharci fegyvert. 10 percig a támadódobásaihoz hozzáadod Karizma-módosítódat (legalább +1). Találatonként választhatsz az eredeti és a sugárzó sebzéstípus között. A fegyver 20 lábig erős, további 20 lábig gyér fényt áraszt. Akció nélkül megszüntetheted. Újabb használatkor vagy ha már nem hordod a fegyvert, a hatás véget ér.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 7,
          "id": "aura-of-devotion",
          "name": "Az odaadás aurája",
          "description": "A Védelem aurájában te és szövetségeseid immunisak vagytok a bűvölésre. A belépő szövetséges meglévő bűvölésének hatása az aurában szünetel.",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 15,
          "id": "smite-of-protection",
          "name": "Védelmező sújtás",
          "description": "Az Isteni sújtás elmondásakor a következő köröd kezdetéig te és szövetségeseid félfedezéket kaptok a Védelem aurájában (+2 VF és +2 Ügyesség-mentő).",
          "activation": "passive",
          "effects": []
        },
        {
          "level": 20,
          "id": "holy-nimbus",
          "name": "Szent ragyogás",
          "description": "Bónuszakcióként 10 percre napfénnyel töltöd meg a Védelem auráját. Előnnyel dobsz a démoni lények és élőholtak által kikényszerített mentőkre. Az aurában kört kezdő ellenség a Karizma-módosítód és a jártassági bónuszod összegével egyenlő sugárzó sebzést kap. Akció nélkül megszüntetheted. Hosszú pihenő vagy egy 5. szintű varázslathely akció nélküli elköltése visszaadja a használatot.",
          "activation": "passive",
          "effects": []
        }
      ]
    },
  ],
  feats: [...BASE_SRD_CONTENT.feats, ...FIGHTER_PHB_CONTENT.feats],
});
const BARD_PHB_CONTENT: ContentPack = contentPackSchema.parse(bardPhbContentData);
const DRUID_PHB_CONTENT: ContentPack = contentPackSchema.parse(druidPhbContentData);
const UTILITY_PHB_CONTENT: ContentPack = contentPackSchema.parse(utilityPhbContentData);
export const SKILLS = skillsData as SkillDef[];
export function toClassDef(rule: ClassRule): ClassDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    hitDie: rule.hitDie,
    primary: rule.primaryAbilities,
    saves: rule.savingThrows,
    skillChoices: rule.skillChoices,
    skillOptions: rule.skillOptions,
    casterType: rule.spellcasting?.casterType ?? "none",
    ...(rule.spellcasting?.ability ? { spellcastingAbility: rule.spellcasting.ability } : {}),
  };
}
export function toSpeciesDef(rule: SpeciesRule): SpeciesDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    size: rule.size,
    speed: rule.speed,
  };
}
export function toBackgroundDef(rule: BackgroundRule, content: ContentPack): BackgroundDef {
  return {
    id: rule.id,
    name: rule.name,
    source: rule.source,
    features: rule.features,
    abilities: rule.abilityOptions,
    skills: rule.skills,
    ...(rule.featId ? { featId: rule.featId } : {}),
    feat: content.feats.find((feat) => feat.id === rule.featId)?.name ?? "",
  };
}
export const CLASSES: ClassDef[] = SRD_CONTENT.classes.map(toClassDef);
export const SPECIES: SpeciesDef[] = SRD_CONTENT.species.map(toSpeciesDef);
export const BACKGROUNDS: BackgroundDef[] = SRD_CONTENT.backgrounds.map((rule) =>
  toBackgroundDef(rule, SRD_CONTENT),
);
export const SUBCLASSES = SRD_CONTENT.subclasses;
export const FEATS = SRD_CONTENT.feats;
export const ITEMS = SRD_CONTENT.items;
/** 2024 PHB Wizard list, levels 0–4; shared by the Eldritch Knight.
 * A spell is only exposed when its record exists in the catalogue. */
export const PHB_WIZARD_SPELL_IDS_BY_LEVEL = [
  ["acid-splash","blade-ward","chill-touch","dancing-lights","elementalism","fire-bolt","friends","light","mage-hand","mending","message","mind-sliver","minor-illusion","poison-spray","prestidigitation","ray-of-frost","shocking-grasp","thunderclap","toll-the-dead","true-strike"],
  ["alarm","burning-hands","charm-person","chromatic-orb","color-spray","comprehend-languages","detect-magic","disguise-self","expeditious-retreat","false-life","feather-fall","find-familiar","fog-cloud","grease","ice-knife","identify","illusory-script","jump","longstrider","mage-armor","magic-missile","protection-from-evil-and-good","ray-of-sickness","shield","silent-image","sleep","tashas-hideous-laughter","tensers-floating-disk","thunderwave","unseen-servant","witch-bolt"],
  ["alter-self","arcane-lock","arcane-vigor","augury","blindness-deafness","blur","cloud-of-daggers","continual-flame","crown-of-madness","darkness","darkvision","detect-thoughts","dragons-breath","enhance-ability","enlarge-reduce","flaming-sphere","gentle-repose","gust-of-wind","hold-person","invisibility","knock","levitate","locate-object","magic-mouth","magic-weapon","melfs-acid-arrow","mind-spike","mirror-image","misty-step","nystuls-magic-aura","phantasmal-force","ray-of-enfeeblement","rope-trick","scorching-ray","see-invisibility","shatter","spider-climb","suggestion","web"],
  ["animate-dead","bestow-curse","blink","clairvoyance","counterspell","dispel-magic","fear","feign-death","fireball","fly","gaseous-form","glyph-of-warding","haste","hypnotic-pattern","leomunds-tiny-hut","lightning-bolt","magic-circle","major-image","nondetection","phantom-steed","protection-from-energy","remove-curse","sending","sleet-storm","slow","speak-with-dead","stinking-cloud","summon-fey","summon-undead","tongues","vampiric-touch","water-breathing"],
  ["arcane-eye","banishment","blight","charm-monster","confusion","conjure-minor-elementals","control-water","dimension-door","divination","evards-black-tentacles","fabricate","fire-shield","greater-invisibility","hallucinatory-terrain","ice-storm","leomunds-secret-chest","locate-creature","mordenkainens-faithful-hound","mordenkainens-private-sanctum","otilukes-resilient-sphere","phantasmal-killer","polymorph","stone-shape","stoneskin","summon-aberration","summon-construct","summon-elemental","vitriolic-sphere","wall-of-fire"],
] as const;
// 2024 PHB Cleric list; preserve shared spells when the merged catalogue is loaded.
const phbClericSpellIds = new Set(["guidance","light","mending","resistance","sacred-flame","spare-the-dying","thaumaturgy","toll-the-dead","word-of-radiance","bane","bless","command","create-or-destroy-water","cure-wounds","detect-evil-and-good","detect-magic","detect-poison-and-disease","guiding-bolt","healing-word","inflict-wounds","protection-from-evil-and-good","purify-food-and-drink","sanctuary","shield-of-faith","aid","augury","blindness-deafness","calm-emotions","continual-flame","enhance-ability","find-traps","gentle-repose","hold-person","lesser-restoration","locate-object","prayer-of-healing","protection-from-poison","silence","spiritual-weapon","warding-bond","zone-of-truth","animate-dead","aura-of-vitality","beacon-of-hope","bestow-curse","clairvoyance","create-food-and-water","daylight","dispel-magic","feign-death","glyph-of-warding","magic-circle","mass-healing-word","meld-into-stone","protection-from-energy","remove-curse","revivify","sending","speak-with-dead","spirit-guardians","tongues","water-walk","aura-of-life","aura-of-purity","banishment","control-water","death-ward","divination","freedom-of-movement","guardian-of-faith","locate-creature","stone-shape","circle-of-power","commune","contagion","dispel-evil-and-good","flame-strike","geas","greater-restoration","hallow","insect-plague","legend-lore","mass-cure-wounds","planar-binding","raise-dead","scrying","summon-celestial","blade-barrier","create-undead","find-the-path","forbiddance","harm","heal","heroes-feast","planar-ally","sunbeam","true-seeing","word-of-recall","conjure-celestial","divine-word","etherealness","fire-storm","plane-shift","power-word-fortify","regenerate","resurrection","symbol","antimagic-field","control-weather","earthquake","holy-aura","sunburst","astral-projection","gate","mass-heal","power-word-heal","true-resurrection"]);
const phbWizardSpellLevels = new Map<string, number>();
PHB_WIZARD_SPELL_IDS_BY_LEVEL.forEach((ids, level) => ids.forEach(id => phbWizardSpellLevels.set(id, level)));

const spellContentPacks: ContentPack["spells"][] = [
  SRD_CONTENT.spells,
  paladinExtras,
  rangerExtras,
  sorcererExtras,
  aberrantExtras,
  clockExtras,
  [dragonSpell],
  pactSpells,
  warlockExtras,
  BARD_PHB_CONTENT.spells,
  DRUID_PHB_CONTENT.spells,
  UTILITY_PHB_CONTENT.spells,
];

export const SPELLS = (() => {
  const catalogue = new Map<string, ContentPack["spells"][number]>();

  for (const spell of spellContentPacks.flat()) {
    const existing = catalogue.get(spell.id);
    if (!existing) {
      catalogue.set(spell.id, spell);
      continue;
    }

    catalogue.set(spell.id, {
      ...existing,
      ...spell,
      classes: [...new Set([...(existing.classes ?? []), ...(spell.classes ?? [])])],
      classIds: [...new Set([...(existing.classIds ?? []), ...(spell.classIds ?? [])])],
    });
  }

  return [...catalogue.values()].map(spell => {
    const classes = [...new Set([
      ...(spell.classes ?? []), ...(spell.classIds ?? []),
      ...(phbWizardSpellLevels.get(spell.id) === spell.level ? ["wizard"] : []),
      ...(pactRank(spell.id)===spell.level?["warlock"]:[]),
      ...(sorcererList[spell.level]?.includes(spell.id)?["sorcerer"]:[]),
      ...(rangerList[spell.level-1]?.includes(spell.id)?["ranger"]:[]),
      ...(paladinLevels.get(spell.id)===spell.level?["paladin"]:[]),
      ...(phbClericSpellIds.has(spell.id) ? ["cleric"] : []),
      ...(isBardSpell(spell) ? ["bard"] : []),
      ...(isDruidSpell(spell) ? ["druid"] : []),
    ])];
    return classes.length ? { ...spell, classes, classIds: classes } : spell;
  });
})();

/** Display a localized spell name together with its original English title. */
export function spellDisplayName(spell: Pick<import("@/types/rules").SpellRule, "id" | "name" | "englishName">): string {
  const englishName = spell.englishName ?? spell.id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return `${spell.name} (${englishName})`;
}

export const ABILITIES = abilitiesData as AbilityDef[];
export const CHARACTER_OPTIONS = characterOptionsData as CharacterOptions;
export const ABILITY_IDS: AbilityId[] = ["str", "dex", "con", "int", "wis", "cha"];

export const abilityName = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.name ?? id;
export const abilityShort = (id: AbilityId) => ABILITIES.find((a) => a.id === id)?.short ?? id;
