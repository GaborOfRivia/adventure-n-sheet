import type {ClassRule,SubclassRule} from "@/types/rules";
import type {Character,Attack,EquipmentEntry} from "./character";
type Feature=ClassRule["features"][number];
const f=(level:number,id:string,name:string,description:string):Feature=>({level,id,name,description,activation:"passive",effects:[]});
export const craftsman:ClassRule={
 id:"craftsman",name:"Mesterember",source:"Valda 2024",hitDie:10,primaryAbilities:["str","dex"],savingThrows:["con","int"],skillChoices:2,
 skillOptions:["arcana","athletics","history","investigation","medicine","perception","persuasion"],
 features:[
 {...f(1,"instant","Mesteri kézművesség","Minden kézművesszerszámban jártas vagy. Univerzális készleted értéke 75 arany. Használat akcióval legfeljebb 50 arany értékű nem mágikus felszerelést vehetsz elő a következő hosszú pihenőig. Fegyver, páncél, pajzs és főzet kizárva. Éjszakánként szintenként 10 arany értékű munkát végezhetsz megfelelő eszközökkel és alapanyaggal."),activation:"action" as const,uses:{max:"2",recharge:"short" as const,shortRestRecovery:1}},
 f(1,"weapon-mastery","Fegyvermesterség","Két fegyvertípus, a 4. és 10. szinten további egy-egy. Hosszú pihenőnként egyet cserélhetsz."),
 f(1,"weapon","Mestermunka fegyver","Hosszú pihenő végén legalább 50 aranynyi anyagból. A bónusz támadásra és sebzésre jár, meglévő bónusszal nem halmozódik. Más használónál felfelé kerekített fél bónusz és körönként egy mesterség érvényes."),
 f(2,"fighting-style","Harci stílus","Mesteremberszint lépésekor lecserélheted."),
 f(2,"armor","Mestermunka páncél","Hosszú pihenő végén legalább 50 aranynyi anyagból. A bónusz fele felfelé kerekítve az AC-hez, más viselőnek +1. Pajzsra nem alkalmazható."),
 f(3,"guild","Céh","Válassz alosztályt. További céhes képességek a 6., 10. és 14. szinten."),
 ...[4,8,12,16].map(n=>f(n,"asi-"+n,"Tulajdonságnövelés","Növeld tulajdonságaidat vagy válassz elérhető adottságot.")),
 f(5,"extra-attack","Extra támadás","Saját körödben a Támadás akcióval kétszer támadhatsz."),
 f(5,"steel","Hajtogatott acél","A fegyver sebzése zúzó, hideg, tűz, villám, szúró vagy vágó lehet. A mesterség előfeltétele maradjon érvényes."),
 f(6,"custom","Páncél testreszabása","Hosszú pihenő végén válassz egyet. Gyors levétel, mászás, merülés, beépített tárgy vagy halk mozgás."),
 f(7,"fortify","Fegyvertár megerősítése","10 perc alatt legfeljebb öt fegyver élezése az első sebzésig előnyt ad, vagy öt páncél megerősítése az első zúzó, szúró vagy vágó sebzésre ellenállást ad."),
 f(9,"eye","Értő szem","Azonosítás és Tárgy keresése varázshely és komponensek nélkül, Intelligenciával. Azonosításkor a piaci értéket is megtudod."),
 f(11,"enchant","Fegyverbűvölés","Hosszú pihenő végén saját mestermunkádra áldott, elemi, vámpíri vagy mérgező bűvölést tehetsz."),
 f(13,"ward","Páncélbűvölés","Hosszú pihenő végén saját mestermunkádra adamantin, rejtőző, ellenálló vagy szárnyas bűvölést tehetsz."),
 f(15,"fabricate","Gyártás","A Gyártás varázslatot Intelligenciával, varázshely és komponensek nélkül mondhatod el."),
 f(17,"improved","Tökéletesített mestermunka","A fegyverbűvölés két kockával sebez. Harmadik mesterséget adhatsz a fegyverhez, ekkor csak te használhatod."),
 f(18,"spellwrought","Varázsszőtte páncél","Mestermunka páncélban a teljes mestermunka-bónusz hozzáadódik a mentőidhez."),
 f(19,"epic-boon","Epikus áldás","Válassz epikus áldást vagy más elérhető adottságot."),
 f(20,"opus","Főmű","Egyszer elkészíthetsz egy nagyon ritka vagy legendás tárgyat. Ráhangolódása azonnali, nem foglal helyet, életedben csak te hangolódhatsz rá. Azonos síkon bónuszakcióval magadhoz hívhatod.")
 ].sort((a,b)=>a.level-b.level)
};
export const level=(c:Character)=>c.classLevels?.find(x=>x.classId==="craftsman")?.level??0;
export const bonus=(n:number)=>n>=17?4:n>=11?3:n>=5?2:n>=1?1:0;
export const slots=(n:number)=>n>=10?4:n>=4?3:n?2:0;
export const instantLeft=(c:Character)=>Math.min(2,Math.max(0,c.resources?.featureUses?.["craftsman.instant"]??2));
export type Project={name:string;left:number;id:string;paused?:boolean};
export function cleanProjects(raw:unknown):Project[]{
 return Array.isArray(raw)?raw.filter(p=>p&&typeof p.name==="string"&&p.name.trim()&&typeof p.id==="string"&&Number.isSafeInteger(p.left)&&p.left>0).slice(0,100).map(p=>({name:p.name.trim().slice(0,100),left:p.left,paused:p.paused===true,id:p.id.slice(0,100)})):[];
}
const gear=(id:string,name:string):EquipmentEntry=>({id,name,quantity:1,weight:0,equipped:false,slot:"other",kind:"gear"});
export function craft(c:Character,name:string,gold:number,id:string,instant:boolean):Character{
 const left=Math.round(gold*100);
 if(c.equipment?.some(x=>x.id===id)||c.projects?.some(x=>x.id===id))return c;
 if(!level(c)||!name.trim()||!Number.isSafeInteger(left)||left<=0||!id)return c;
 name=name.trim().slice(0,100);
 if(!instant)return (c.projects?.length??0)>=100?c:{...c,projects:[...c.projects??[],{name,left,id}]};
 if(c.hp.current<=0||c.combatActive&&!c.fighterChampionTurnStarted||c.conditions.some(x=>["incapacitated","paralyzed","stunned","petrified","unconscious"].includes(x)))return c;
 if(gold>50||!instantLeft(c)||c.turnActionUsage?.action||(c.equipment?.length??0)>=200)return c;
 return {...c,equipment:[...c.equipment??[],{...gear(id,name),temporaryCraft:true}],
 turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true},
 resources:{...c.resources,featureUses:{...c.resources?.featureUses,"craftsman.instant":instantLeft(c)-1}}};
}
export const steelTypes=["zúzó","hideg","tűz","villám","szúró","vágó"];
export function plannedWeapon(a:Attack):Attack{
 return {...a,masterwork:a.masterwork||a.pendingMasterwork,damageType:a.plannedType??a.damageType,extraMasteries:a.plannedMasteries??a.extraMasteries};
}
function finishWeapon(a:Attack,n:number):Attack{
 if(!a.pendingMasterwork&&!a.plannedType&&!a.plannedMasteries)return a;
 const original={...a,pendingMasterwork:undefined,plannedType:undefined,plannedMasteries:undefined};
 const next=plannedWeapon(a);
 if(!n||!next.masterwork||!a.weaponId||!a.attackType)return original;
 if(a.plannedType&&(n<5||!steelTypes.includes(a.plannedType)))return original;
 const ids=next.extraMasteries?.filter(Boolean)??[];
 const available=options(next,n);
 if((a.plannedMasteries||a.plannedType)&&(ids.length>(n>=17?2:1)||new Set(ids).size!==ids.length||ids.some(id=>!available.some(([key])=>key===id))))return original;
 return {...original,masterwork:true,masterworkActive:a.pendingMasterwork?true:a.masterworkActive,damageType:next.damageType,extraMasteries:next.extraMasteries};
}
export function overnight(c:Character):Character{
 const n=level(c);
 const attacks=c.attacks.map(a=>finishWeapon(a,n));
 const equipment=(c.equipment??[]).filter(e=>!e.temporaryCraft).map(e=>e.pendingMasterwork?
  {...e,pendingMasterwork:undefined,masterwork:n>=2&&e.slot==="armor"&&!!e.armorClass||e.masterwork}:e);
 let time=level(c)*5000;
 const projects:Project[]=[];
 for(const p of c.projects??[]){
  if(equipment.length>=200||p.paused){projects.push(p);continue}
  const tier=guildTier(p.id);
  if(tier&&!isMaester(c)){projects.push(p);continue}
  const rate=tier?2:5;
  const spent=Math.min(Math.floor(time/rate),p.left);
  time-=spent*rate;
  if(spent===p.left)equipment.push({...gear(p.id,p.name),magic:!!tier});
  else projects.push({...p,left:p.left-spent});
 }
 return {...c,attacks,equipment,projects,craftSwap:false};
}
export function selectWeapon(c:Character,index:number,id:string):Character{
 const list=[...c.craftWeapons??[]];
 if(c.combatActive||!id||list.includes(id)||index<0||index>=slots(level(c))||index>list.length||list[index]&&c.craftSwap)return c;
 const swap=!!list[index];list[index]=id;
 return {...c,craftWeapons:list,craftSwap:swap||c.craftSwap};
}
export function weaponBonus(c:Character,a:Attack){
 return a.masterwork&&a.weaponId&&a.masterworkActive!==false?bonus(level(c)):0;
}
export function options(a:Attack,n:number){
 const has=(p:string)=>a.weaponProperties?.some(x=>x===p)??false;
 const melee=a.attackType==="melee",ranged=a.attackType==="ranged";
 const ammo=has("ammunition"),heavy=has("heavy"),light=has("light"),two=has("two-handed"),vers=has("versatile"),fine=has("finesse");
 const type=a.damageType.toLowerCase();
 const rows:[string,string,boolean][]=[
 ["bludgeon","Ütés",ranged],["cleave","Hasítás",melee&&heavy],["graze","Súrolás",melee&&heavy],["mounted","Kitámasztás",ranged&&heavy],
 ["nick","Metszés",light],["parry","Hárítás",melee&&fine],["push","Lökés",heavy||two||vers],["sap","Gyengítés",vers||!a.weaponProperties?.length],
 ["scatter","Szórás",ammo],["shift","Helyezkedés",melee&&(light||fine)],["sighted","Irányzék",ammo&&two],["slow","Lassítás",true],
 ["tension","Feszítés",ammo&&two],["topple","Fellökés",heavy||vers||has("reach")],["twinshot","Ikerlövés",ranged&&ammo],["vex","Zavarás",ammo||fine||light],
 ["numb","Dermesztés",n>=5&&type==="hideg"],["explode","Robbanás",n>=5&&ranged&&type==="tűz"],["flurry","Zápor",n>=5&&(ammo||fine||light||vers)],
 ["follow-through","Továbbcsapás",n>=5&&melee&&heavy],["jolt","Áramütés",n>=5&&type==="villám"],
 ["crush","Zúzás",n>=11&&type==="zúzó"],["daze","Kábítás",n>=11],["finisher","Kivégzés",n>=11],
 ["puncture","Átszúrás",n>=11&&type==="szúró"],["rake","Gereblyézés",n>=11&&type==="vágó"]
 ];
 return rows.filter(([id,,allowed])=>allowed&&id!==a.mastery);
}

export const maester:SubclassRule={
 id:"arcane-maester",classId:"craftsman",selectionLevel:3,name:"Arkán mesterek céhe",source:"Valda 2024",
 features:[
 f(3,"apprentice","Arkán tanoncság","Megtanulod a True Strike varázstrükköt és két további varázslói trükköt. Intelligenciával varázsolsz. Mesterember-szintlépéskor az egyik választott trükköt lecserélheted."),
 f(3,"magic-craft","Varázstárgykészítés","Éjszakánként Mesterember-szintenként 25 arany értékű varázstárgyat készíthetsz. Tárgy használatakor a saját mentő NF-edet is választhatod (8 + Intelligencia-módosító + jártassági bónusz)."),
 f(6,"arcane-strike","Arkán csapás","Saját körödben a Támadás akció egyik támadása helyett elmondhatsz egy akciót igénylő varázslói trükköt vagy használhatsz Mágia akciót igénylő varázstárgyat."),
 {...f(10,"sever","Kapcsolat megszakítása","Találatkor megszüntetheted egy tárgy ráhangolását. A következő köröd kezdetéig hozzáadod az Intelligencia-módosítódat a VÉ-dhez, már e találat ellen is. Pihenőig eggyel kevesebb tárgyra hangolódhatsz."),activation:"reaction" as const},
 f(14,"recharge","Varázstárgyak újratöltése","Hosszú pihenőnként egyszer, rövid pihenő végén legfeljebb az Intelligencia-módosítóddal egyező számú tárgy hajnali tölteteit vagy képességeit visszaállíthatod.")
 ]
};
export const recipes=[
 {tier:3,cost:100,max:Infinity,names:["Mindent elnyelő zsák","Végtelen víz kancsója","Aprólátás szemüvege","Éjjellátó szemüveg","Nyelvek értésének sisakja","Mozdíthatatlan rúd","Felfedés lámpása","Mászókötél","Üzenőkövek","Mágia észlelésének pálcája","Harci mágus pálcája +1"]},
 {tier:6,cost:250,max:5,names:["Tünde csizma","Robbantás fejpántja","Hatékony tegez","Füstölgő palack","Elbűvölés szemüvege","Álca kalapja","Telepátia sisakja","Rémület sípjai","Ugrás gyűrűje","Vízen járás gyűrűje","Varázslövedékek pálcája","Széllegyező"]},
 {tier:10,cost:500,max:3,names:["Lépés és ugrás csizmája","Sasszem szemüveg","Méreg elleni amulett","Sebzáró amulett","Hordozható lyuk","Tollhullás gyűrűje","Pókmászó papucs","Szárnyas csizma"]},
 {tier:14,cost:2500,max:3,names:["Törpök öve","Sebesség csizmája","Szemfényvesztő köpenye","Denevérköpeny","Összecsukható csónak","Látás drágaköve","Robbantás kürtje","Azonnali erőd","Kitérés gyűrűje","Szabad mozgás gyűrűje","Ellenállás gyűrűje","Röntgenlátás gyűrűje","Félelem pálcája"]}
];
export const isMaester=(c:Character)=>level(c)>=3&&c.subclasses?.craftsman===maester.id;
const guildTier=(id:string)=>Number(/^guild-(3|6|10|14)-/.exec(id)?.[1])||0;
export function guildCount(c:Character,tier:number){
 return [...c.projects??[],...(c.equipment??[]).filter(e=>e.magic)].filter(e=>guildTier(e.id)===tier).length;
}
export function commission(c:Character,name:string,id:string):Character{
 const r=recipes.find(x=>x.names.includes(name));
 if(!r||!id||!isMaester(c)||level(c)<r.tier||guildCount(c,r.tier)>=r.max)return c;
 return craft(c,name,r.cost,"guild-"+r.tier+"-"+id,false);
}

export function activeMasteries(c:Character,a:Attack){
 const n=level(c);
 if(!n||!a.masterwork||!a.weaponId||!c.craftWeapons?.includes(a.weaponId))return [];
 const selected=a.extraMasteries?.slice(0,n>=17?2:1);
 return options(a,n).filter(([id])=>selected?.includes(id)).map(([id])=>id);
}
export const craftCritical=(c:Character,a:Attack)=>activeMasteries(c,a).includes("puncture")?18:20;
