import {normalizeUses,cohorts,type Companion} from "./cohort";
import type {ClassRule} from "@/types/rules";
import type {Character} from "./character";

type Feature=ClassRule["features"][number];
const source="Valda 2024",classId="captain";
function f(level:number,id:string,name:string,description:string,activation:Feature["activation"]="passive",uses?:Feature["uses"]):Feature{
 return {level,id,name,description,activation,uses,effects:[]};
}
const short={max:"1",recharge:"short"} as const;
const daily={max:"1",recharge:"long"} as const;
export const tier=(c:Character)=>c.classLevels.find(x=>x.classId===classId)?.level??0;
export const count=(n:number)=>n<1?0:n<5?2:n<13?3:n<17?4:5;
export const die=(n:number)=>n<9?6:8;
export const captain:ClassRule={
 id:classId,name:"Kapitány",source,hitDie:8,primaryAbilities:["str","dex","cha"],savingThrows:["con","cha"],
 skillChoices:2,skillOptions:["animal-handling","athletics","deception","history","insight","intimidation","perception","persuasion"],
 features:[
 f(1,"battle","Harci taktika","A manőverekhez harci kockákat költesz. Kezdeményezéskor, rövid vagy hosszú pihenő után mind visszatér.","free",{...short,max:"2",scaling:{classId,values:[1,5,13,17].map(level=>({level,value:String(count(level))}))}}),
 f(1,"weapon-mastery","Fegyvermesterség","Válassz két fegyvertípust. Hosszú pihenő után mindkettőt lecserélheted."),
 f(2,"cohort","Hadsegéd","Nyolcórás beavatással, akár hosszú pihenő alatt is, egy hadsegédet fogadhatsz magad mellé. Minden körben közvetlenül előtted vagy utánad cselekszik. A te Karizmádat és jártassági bónuszodat használja."),
 f(2,"fighting-style","Harci stílus","Válassz egy harci stílust. Kapitányszint lépésekor lecserélheted."),
 f(3,"banner","Hadijelvény","Válassz kapitányi alosztályt."),
 ...[4,8,12,16].map(n=>f(n,"asi-"+n,"Tulajdonságnövelés","Növeld tulajdonságaidat vagy válassz elérhető adottságot.")),
 ...[5,9,13,17].map(n=>f(n,"cohort-"+n,"Hadsegéd fejlődése","A hadsegéd megkapja az adatlapján jelzett szintbónuszokat.")),
 f(5,"blitz","Villámparancs","Saját körödben egyszer egy téged látó vagy halló hadsegéd vagy szövetséges 60 lábon belül reakcióból a sebességéig mozoghat, vagy egyszer támadhat fegyverrel vagy puszta kézzel.","free"),
 f(7,"surge","Vitézi lendület","Ha te vagy a hadsegéded kritikust üttök vagy 0 ÉP-re visztek egy ellenfelet, egy harci kockád visszatér."),
 f(11,"strike","Összehangolt csapás","Körönként egyszer +2d8 azonos típusú sebzés a Támadás akció fegyveres találatára, ha a hadsegéded az előző köröd vége óta sebezte a célpontot.","free"),
 f(15,"example","Példamutatás","A te vagy a hadsegéded kritikus találata után választott szövetségeseid 30 lábon belül hősi ihletet kapnak."),
 f(18,"teamwork","Csapatmunka","Ha manővered szövetségest céloz, egy második szövetségest is kijelölhetsz hatótávon belül ugyanazért a kockáért."),
 f(19,"epic-boon","Epikus áldás","Válassz epikus áldást vagy más elérhető adottságot."),
 f(20,"legend","Legendás parancsnok","Más lény köre után te vagy egy téged látó vagy halló szövetséges 60 lábon belül legendás akciót kap. Egy támadás, rohanás, visszavonulás, kitérés, rejtőzés, varázstrükk vagy használat. Lényenként fordulónként egyszer. A rohanás és visszavonulás a lény következő köre végéig tart.","free",{...short,max:"3"}),
 ].sort((a,b)=>a.level-b.level),
};
function sub(id:string,name:string,...features:Feature[]){return {id,name,source,classId,selectionLevel:3,features}}
export const banners=[
 sub("daggermark","Tőrjel",
 f(3,"covert","Rejtett taktika","Kézügyesség és Lopakodás jártasság, Karizma módosító (legalább +1) kezdeményezésre. Rejtőzés bónuszakcióként."),
 f(3,"dodge","Könnyed kitérés","Egy harci kockáért kitérhetsz vagy visszavonulhatsz. Közepes és nehéz páncélban nem használható.","bonus"),
 f(6,"flank","Oldalba támadás","Fegyveres találatod után a következő köröd végéig az első szövetséges támadás előnyt kap a célpont ellen."),
 f(10,"evasion","Elkerülés","Te és hadsegéded felező Ügyesség-mentőnél sikerre nulla, kudarcra fél sebzést kaptok. Cselekvőképtelenül nem működik."),
 f(14,"preempt","Megelőző csapás","Egy 30 lábon belüli látható támadód ellen még a támadása előtt fegyverrel támadhatsz. Egy harci kockával újratölthető.","reaction",short)),
 sub("dragon-banner","Sárkánylobogó",
 f(3,"focus","Kritikus összpontosítás","Fegyverrel és puszta kézzel 19–20 kritikus. Minden kritikus vagy 0 ÉP-re vitt ellenfél eggyel csökkenti a küszöböt 16-ig. Egy perc után vagy cselekvőképtelenül visszaáll."),
 f(3,"rampage","Tombolás","Körödben egyszer közelharci kritikust vagy leterítést követően egy harci kockáért mozoghatsz és közelharci támadást tehetsz. Találatra add hozzá a kockát a sebzéshez.","free"),
 f(6,"recover","Harci felépülés","Minden harci kockád visszatér.","bonus",daily),
 f(10,"spectacle","Véres látvány","Kritikus találat vagy leterítés után választott lények 30 lábon belül Bölcsesség-mentőt tesznek. Kudarcra egy percig rémültek, a körük végén újramenthetnek. Egy harci kockával újratölthető.","free",short),
 f(14,"finish","Kegyelemdöfés","Fegyveres vagy pusztakezes találat után két harci kockát adj a sebzéshez. Ha a célpont 0 ÉP-re kerül, a kockák megmaradnak.","bonus")),
 sub("eagle-banner","Saslobogó",
 f(3,"eye","Sasszem","Körönként egyszer elhibázott távolsági támadáshoz adj egy harci kockát.","free"),
 f(3,"close","Közeli lövés","Téged és a hadsegédedet távolsági fegyvernél nem hátráltat az 5 lábon belüli ellenfél."),
 f(6,"vantage","Magaslati előny","Mászás a sebességeddel. Legalább 15 lábbal magasabbról előnyt kapsz távolsági támadásra."),
 f(10,"counter","Ellenlövés","Látható ellenfél távolsági találatából vonj le egy harci kockát, ha a célpont a kézben tartott távolsági fegyvered hatótávján belül van.","reaction"),
 f(14,"volley","Száznyilas sortűz","Egy távolsági fegyveres támadás helyett 20 lábas kúpban vagy hatótávon belüli, 10 láb sugarú, 40 láb magas hengerben támadj minden célpontra külön.")),
 sub("holy-icon","Szent jelvény",
 f(3,"theology","Hittudomány","Vallásismeret jártasság és Karizma módosító (legalább +1) az Intelligencia alapú próbára. Két papi varázstrükköt tanulsz Karizmával."),
 f(3,"miracle","Apró csoda","A Buzdítás 0 ÉP-n is hat. Két kockával gyógyít, a 10. szinttől néggyel, plusz Karizma módosító."),
 f(6,"zeal","Vallási hév","Villámparancsra új mentő jár elbájolás és félelem ellen, a parancsra végzett támadás találatkor +1d6 sugárzó sebzést okoz."),
 f(10,"aura","Enyhülés aurája","15 lábas aura egy percig vagy cselekvőképtelenségig. Te és szövetségeseid a körötök elején választhattok 2d8 ideiglenes ÉP-t, egy nem fizikai sebzéstípus elleni ellenállást a következő kör kezdetéig, vagy vakság, süketség, bénultság vagy mérgezettség megszüntetését. Két kockával újratölthető.","action",short),
 f(14,"raise","Hadsegéd feltámasztása","Halottak feltámasztása hely nélkül. Volt hadsegédedhez anyagi komponens sem kell, és új beavatás nélkül visszatér.","action",daily)),
 sub("jolly-roger","Kalózlobogó",
 f(3,"skirmish","Portya","Fegyvertámadáskor egy harci kockáért még egyszer támadhatsz a körödben. Az egyik közelharci, a másik távolsági támadás.","bonus"),
 f(3,"swim","Tengeri róka","Te és hadsegéded a sebességetekkel úsztok."),
 f(6,"footwork","Fürge lábmunka","Közelharci fegyveres találatkor legfeljebb Nagy célpontodat 5 lábon belüli üres helyre mozdíthatod és 5 lábat léphetsz. Nem váltotok ki alkalmi támadást."),
 f(10,"dirty","Piszkos trükkök","Körönként egy közelharci fegyveres találatnál válassz. Legfeljebb Nagy célpont elesik, vagy hátrányt kap a következő támadására, vagy hadsegéded előnnyel támad közelharcban, ha mellette állsz. A dobásmódosítás a következő köröd végéig érvényes."),
 f(14,"hands","Mindenki a fedélzetre!","A téged látó vagy halló szövetségesek 30 lábon belül előnyt kapnak a következő köröd kezdete előtti következő d20-próbájukra.","bonus",{...daily,max:"@cha.mod"})),
 sub("lion-banner","Oroszlánlobogó",
 f(3,"presence","Parancsoló fellépés","Ha a Született vezetővel is sikertelen a próba, visszakapod a kockát."),
 f(3,"challenge","Kihívás","Közelharci fegyveres vagy pusztakezes találathoz adj egy harci kocka sebzést. A következő köröd kezdetéig, amíg 5 lábon belül vagy, a célpont hátránnyal támad másokat.","bonus"),
 f(6,"morale","Magas harci szellem","Ha többen ugyanazt a mentőt rontjátok el, a Lelkesítés egy kockával minden érintettnek segíthet, téged is beleértve."),
 f(10,"gambit","Bosszúálló csel","A kihívott ellenfél találatakor ellenállást kapsz a támadás sebzésére és visszatámadhatsz fegyverrel vagy puszta kézzel.","reaction"),
 f(14,"hero","Hősies vezetés","A Megerősítés és a Buzdítás célpontja hősi ihletet kap, ha még nincs neki.")),
 sub("tower-banner","Toronylobogó",
 f(3,"wall","Vasfal","Nehéz páncélban egy kockáért a következő egy percen belüli első találat ellen a dobott értékkel növeld az AC-det. Cselekvőképtelenül véget ér.","bonus"),
 f(3,"defense","Ostromvédelem","Közelharci fegyvermesterségedet Lökésre vagy Lassításra cserélheted. Fél- vagy háromnegyedes fedezékből +2 távolsági támadásra."),
 f(6,"redirect","Páncélos közbelépés","Látható támadó 5 lábon belüli szövetségesedet érő találatát magadra irányítod. A dobást a saját AC-ddel vesd össze. Egy kockával újratölthető.","reaction",short),
 f(10,"mettle","Szívósság","Te és hadsegéded felező Állóképesség-mentőnél sikerre nulla, kudarcra fél sebzést kaptok. Cselekvőképtelenül nem működik."),
 f(14,"retaliate","Vasválasz","Ha 5 lábon belül elhibáznak, a nálad lévő pajzzsal akció nélkül 3d6 zúzósebzést okozhatsz.","free")),
];

export {cohorts,type Companion} from "./cohort";
export function loadCompanion(raw:Companion|undefined,n:number){
 if(n<2||!raw||!Number.isInteger(raw.kind)||!cohorts[raw.kind])return;
 return {kind:raw.kind,used:normalizeUses(raw.used,n,raw.kind),temp:Number.isSafeInteger(raw.temp)&&(raw.temp??0)>0?raw.temp:undefined,name:typeof raw.name==="string"?raw.name.slice(0,60):"",damage:Number.isSafeInteger(raw.damage)?Math.max(0,Math.min(raw.damage,cohorts[raw.kind][2]*(n+1))):0};
}
const key="captain.battle";
export function remaining(c:Character){
 const max=count(tier(c));
 return Math.max(0,Math.min(max,c.resources?.featureUses?.[key]??max));
}
function setDice(c:Character,value:number):Character{
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:value}}};
}
export function recover(c:Character,initiative=false){
 const n=tier(c),left=remaining(c);
 if(!n||left>=count(n)||!initiative&&n<7)return c;
 return setDice(c,initiative?count(n):left+1);
}
export const moves=[
 ["bolster","Megerősítés","bonusAction","60 lábon belüli társad a következő köröd kezdetéig az első támadásához és annak sebzéséhez hozzáadja a dobást."],
 ["leader","Született vezető","","Sikertelen Bölcsesség- vagy Karizma-próbádhoz add a dobást. Körönként egyszer."],
 ["morale","Lelkesítés","reaction","Egy látható társad elrontott mentőjéhez 60 lábon belül add a dobást."],
 ["rally","Buzdítás","bonusAction","Téged látó vagy halló társadat gyógyítod 60 lábon belül."],
 ["stagger","Kábító csapás","bonusAction","Közelharci fegyveres vagy pusztakezes találatod sebzéséhez add hozzá, a célpont következő támadásából vond le a dobást a következő köröd végéig."],
] as const;
export function tactic(c:Character,id:string,cha:number){
 const n=tier(c),move=moves.find(m=>m[0]===id);
 if(!n||!move||!remaining(c)||move[2]&&c.turnActionUsage?.[move[2]]||id==="leader"&&c.captainLeader)return;
 const holy=n>=3&&c.subclasses?.captain==="holy-icon";
 const rally=id==="rally",dice=rally&&holy?(n>=10?4:2):1;
 const formula=dice+"d"+die(n)+(rally&&cha?(cha>0?"+":"")+cha:"");
 const next=setDice(c,remaining(c)-1);
 const usage={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(move[2])usage[move[2]]=true;
 return {formula,next:{...next,turnActionUsage:usage,lionRefund:id==="leader"&&n>=3&&c.subclasses?.captain==="lion-banner"||c.lionRefund,captainLeader:id==="leader"||c.captainLeader}};
}

export type Mark={name:string;expires:boolean};
export function cleanMarks(raw:unknown,n:number):Mark[]{
 if(n<6||!Array.isArray(raw))return [];
 const marks=new Map<string,Mark>();
 for(const x of raw){
  const name=typeof x?.name==="string"?x.name.trim().slice(0,80):"";
  if(name)marks.set(name,{name,expires:x.expires===true});
 }
 return [...marks.values()];
}
