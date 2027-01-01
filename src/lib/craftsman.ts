import type {ClassRule} from "@/types/rules";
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
 if(!level(c)||!name.trim()||!Number.isSafeInteger(left)||left<=0||!id)return c;
 name=name.trim().slice(0,100);
 if(!instant)return (c.projects?.length??0)>=100?c:{...c,projects:[...c.projects??[],{name,left,id}]};
 if(gold>50||!instantLeft(c)||c.turnActionUsage?.action||(c.equipment?.length??0)>=200)return c;
 return {...c,equipment:[...c.equipment??[],{...gear(id,name),temporaryCraft:true}],
 turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true},
 resources:{...c.resources,featureUses:{...c.resources?.featureUses,"craftsman.instant":instantLeft(c)-1}}};
}
export function overnight(c:Character):Character{
 const equipment=(c.equipment??[]).filter(e=>!e.temporaryCraft);
 let budget=level(c)*1000;
 const projects:Project[]=[];
 for(const p of c.projects??[]){
  if(equipment.length>=200||p.paused){projects.push(p);continue}
  const spent=Math.min(budget,p.left);
  budget-=spent;
  if(spent===p.left)equipment.push(gear(p.id,p.name));
  else projects.push({...p,left:p.left-spent});
 }
 return {...c,equipment,projects,craftSwap:false};
}
export function selectWeapon(c:Character,index:number,id:string):Character{
 const list=[...c.craftWeapons??[]];
 if(!id||list.includes(id)||index<0||index>=slots(level(c))||index>list.length||list[index]&&c.craftSwap)return c;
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
