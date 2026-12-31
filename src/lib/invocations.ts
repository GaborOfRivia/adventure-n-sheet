import {skySpells} from "./celestial";
import {cleanBook,pactBook} from "./pactBook";
import {cleanBonds} from "./bonds";
import type {Character} from "./character";
import {pactLimits,warlockLevel} from "./warlock";

export const pactCantrips=pactBook[0];
export const originChoices=["alert","crafter","healer","lucky","magic-initiate-cleric","magic-initiate-druid","magic-initiate-wizard","musician","savage-attacker","skilled","tavern-brawler","tough"];
export type Prayer={id:string;name:string;level:number;rule:string;requires?:string;target?:"hit"|"damage"|"range"|"feat";spell?:string};
export const prayers:Prayer[]=[
 {id:"blade",name:"A Penge paktuma",level:1,rule:"Bónuszakcióval egyszerű vagy hadi közelharci fegyvert idézhetsz, vagy megérintett mágikus fegyverhez kötődhetsz, ha más nem hangolódott rá és nem köti másik paktum. Jártas vagy vele, fókuszként használhatod. Támadáshoz és sebzéshez Karizmát használhatsz, a sebzés lehet nekrotikus, pszichikai vagy sugárzó. Új kötés, halál vagy egy perc 5 lábon túl megszünteti a kötést és az idézett fegyvert."},
 {id:"chain",name:"A Lánc paktuma",level:1,spell:"find-familiar",rule:"Familiárist idézhetsz mágikus akcióval, varázshely nélkül. Különleges alakok is választhatók. A Támadás akció egy támadását átengedheted a familiárisnak, aki a reakciójával támad."},
 {id:"tome",name:"A Könyv paktuma",level:1,rule:"Pihenő végén megidézheted az Árnyak könyvét. Három varázstrükköt és két első szintű rituálét válassz bármely listáról, amelyeket még nem készítettél elő. A nálad lévő könyv fókusz is. Új könyv vagy halál esetén eltűnik."},
 {id:"armor",name:"Árnyvért",level:1,spell:"mage-armor",rule:"Varázslók vértjét mondhatod magadra varázshely nélkül."},
 {id:"mind",name:"Rendíthetetlen elme",level:1,rule:"Előny a koncentráció fenntartásához szükséges Állóképesség-mentőkre."},
 {id:"agonizing",name:"Gyötrő csapás",level:2,target:"damage",rule:"A kiválasztott sebző varázstrükk sebzésdobásaihoz hozzáadhatod a Karizmamódosítódat."},
 {id:"spear",name:"Túlvilági lándzsa",level:2,target:"range",rule:"A legalább 10 láb hatótávú sebző varázstrükk hatótávja boszorkánymester-szintenként 30 lábbal növelhető."},
 {id:"repel",name:"Taszító csapás",level:2,target:"hit",rule:"A varázstrükk támadódobásával eltalált Nagy vagy kisebb lényt legfeljebb 10 lábbal eltolhatod magadtól."},
 {id:"devil",name:"Ördögi látás",level:2,rule:"120 lábon belül félhomályban és sötétségben is rendesen látsz, mágikus sötétségben is."},
 {id:"vigor",name:"Pokoli életerő",level:2,spell:"false-life",rule:"Hamis élet magadra varázshely nélkül, maximális ideiglenes ÉP-vel."},
 {id:"lessons",name:"Az elsők tanításai",level:2,target:"feat",rule:"Válassz egy származási adottságot. Minden ismétléskor másikat válassz."},
 {id:"mask",name:"Ezernyi arc",level:2,spell:"disguise-self",rule:"Álca varázshely nélkül."},
 {id:"mist",name:"Ködképek",level:2,spell:"silent-image",rule:"Néma kép varázshely nélkül."},
 {id:"leap",name:"Túlvilági ugrás",level:2,spell:"jump",rule:"Ugrás magadra varázshely nélkül."},
 {id:"ascend",name:"Égi lépés",level:5,spell:"levitate",rule:"Lebegtetés magadra varázshely nélkül."},
 {id:"smite",name:"Tiltott sújtás",level:5,requires:"blade",rule:"Körönként egyszer paktumfegyveres találatkor egy paktumhelyért 1d8 erősebzés és szintenként további 1d8. Hatalmas vagy kisebb célpontot földre dönthetsz."},
 {id:"gaze",name:"Két elme tekintete",level:5,rule:"Bónuszakcióval érints meg egy beleegyező lényt. A következő köröd végéig az érzékeivel észlelsz, 60 lábon belül a helyéről is varázsolhatsz. Azonos síkon körönként bónuszakcióval fenntartható."},
 {id:"depths",name:"A mélység ajándéka",level:5,spell:"water-breathing",rule:"Víz alatt lélegzel, úszósebességed a sebességeddel azonos. Víz alatti légzés hosszú pihenőnként egyszer varázshely nélkül."},
 {id:"invest",name:"A láncmester hatalma",level:5,requires:"chain",rule:"Familiárisod 40 láb repülést vagy úszást kap, mentőihez a te NF-edet használja. Bónuszakcióval támadásra utasíthatod. Fizikai sebzése helyett nekrotikus vagy sugárzó típust választhatsz. Reakcióval ellenállást adhatsz neki az éppen kapott sebzéssel szemben."},
 {id:"forms",name:"Alakok mestere",level:5,spell:"alter-self",rule:"Önátalakítás varázshely nélkül."},
 {id:"shadow",name:"Egy az árnyakkal",level:5,spell:"invisibility",rule:"Félhomályban vagy sötétben láthatatlanná válhatsz varázshely nélkül."},
 {id:"thirst",name:"Szomjazó penge",level:5,requires:"blade",rule:"Saját körödben a Támadás akcióval kétszer támadhatsz a paktumfegyvereddel."},
 {id:"grave",name:"Síri suttogás",level:7,spell:"speak-with-dead",rule:"Beszéd a holtakkal varázshely nélkül."},
 {id:"guard",name:"Az oltalmazók ajándéka",level:9,requires:"tome",rule:"A könyvbe Karizmamódosítónyi név kerülhet (minimum egy). Az első beírt lény, aki 0 ÉP-re esne, de nem halna meg azonnal, 1 ÉP-n marad. Hosszú pihenőnként egyszer, közösen. Beírás akció, törlés mágikus akció."},
 {id:"life",name:"Életszívó",level:9,requires:"blade",rule:"Körönként egy paktumfegyveres találat +1d6 nekrotikus, pszichikai vagy sugárzó sebzést okozhat. Egy életerőkockát elköltve a dobás és Állóképességmódosítód összegével gyógyulhatsz (minimum 1)."},
 {id:"visions",name:"Távoli világok látomásai",level:9,spell:"arcane-eye",rule:"Arkán szem varázshely nélkül."},
 {id:"devour",name:"Falánk penge",level:12,requires:"thirst",rule:"A Szomjazó penge már három támadást tesz lehetővé."},
 {id:"witch",name:"Boszorkánylátás",level:15,rule:"Valólátás 60 lábig."}
];

export const prayer=(key:string)=>prayers.find(p=>p.id===key.split(":")[0]);
export function eligible(c:Character,key:string,known:string[]){
 const p=prayer(key),[,target,extra]=key.split(":");
 if(!p||p.level>warlockLevel(c)||known.includes(key)||extra!==undefined||p.requires&&!known.includes(p.requires))return false;
 if(!p.target)return key===p.id;
 if(!target)return false;
 if(p.target==="feat")return originChoices.includes(target)&&!c.featIds?.includes(target);
 if(!skySpells(c).includes(target)&&!c.pactTricks?.includes(target)&&!(known.includes("tome")&&c.tomeTricks?.includes(target)))return false;
 const damage=["chill-touch","eldritch-blast","mind-sliver","poison-spray","thunderclap","toll-the-dead","true-strike","fire-bolt","ray-of-frost","acid-splash","sacred-flame","shocking-grasp","sorcerous-burst","vicious-mockery","word-of-radiance","thorn-whip","produce-flame","starry-wisp"];
 if(p.target==="hit")return ["chill-touch","eldritch-blast","poison-spray","true-strike","fire-bolt","ray-of-frost","shocking-grasp","sorcerous-burst","thorn-whip","produce-flame","starry-wisp"].includes(target);
 return damage.includes(target)&&(p.target!=="range"||!["chill-touch","true-strike","thunderclap","word-of-radiance","shocking-grasp"].includes(target));
}
export function learnPrayer(c:Character,key:string,old=""):Character{
 const list=c.prayers??[],level=warlockLevel(c);
 if(list.includes(key)||(!old&&list.length>=pactLimits(c).invocations))return c;
 if(old&&(!list.includes(old)||level<=1||(c.prayerSwap??0)>=level||list.some(k=>prayer(k)?.requires===old)))return c;
 const keep=list.filter(k=>k!==old);
 if(!eligible(c,key,keep))return c;
 const next={...c,prayers:[...keep,key],...(old?{prayerSwap:level}:{})};
 return reconcilePrayers(next).prayers?.length===keep.length+1?reconcilePrayers(next):c;
}
export function reconcilePrayers(c:Character):Character{
 const limits=pactLimits(c);
 const tricks=[...new Set(c.pactTricks)].filter(id=>pactCantrips.includes(id)).slice(0,limits.cantrips);
 const next={...c,pactTricks:tricks};
 const valid:string[]=[];
 for(const key of c.prayers??[])if(valid.length<limits.invocations&&eligible(next,key,valid))valid.push(key);
 return cleanBook(cleanBonds({...next,prayers:valid,...(!valid.includes("guard")?{pageNames:[]}:{}),...(!valid.includes("gaze")?{gazeTurns:0,gazeTarget:undefined}:{}),...(!valid.includes("tome")?{tomeTricks:[],tomeRituals:[]}: {})}));
}
