import {activeDiscoveries} from "./discoveries";
import type {Character} from "./character";
import {alchemistLevel,workshop} from "./brewing";

const dex="Ügyesség",con="Állóképesség",str="Erő",wis="Bölcsesség";
function entry(id:string,name:string,die:number,type:string,save:string,note=""){
 return {id,name,die,type,save,note};
}
export const standard=entry("base","Alapbomba",10,"tűz",dex);
export const formulas=[
 entry("acid","Sav",8,"sav",dex,"−3 páncélosztály a következő köröd kezdetéig."),
 entry("bramble","Tövis",0,"",str,"Egy percig nehéz terep. A földön lévő célpont sebessége 0. Akcióval, sikeres Atlétika próbával szabadulhat."),
 entry("concussion","Lökéshullám",10,"mennydörgés",con,"Hatalmas vagy kisebb célpontot 10 lábbal ellök tőled vagy a robbanás közepétől."),
 entry("cryo","Fagy",8,"hideg",con,"−3 támadásra a következő köröd kezdetéig."),
 entry("fear","Rettegés",6,"pszichikai",wis,"Rémült a következő köröd kezdetéig."),
 entry("holy","Szent",10,"sugárzó",dex,"Élőholt és pokolfajzat ellen d12."),
 entry("impact","Becsapódás",8,"erő",str,"A célpont elesik."),
 entry("incendiary","Láng",8,"tűz",dex,"Robbanáskor a következő köröd kezdetéig ég. Belépéskor vagy kör végén sikertelen Ügyesség mentőre a sebzéskockák értékét sebzi."),
 entry("laugh","Kacagógáz",8,"méreg",con,"Mérgezett, szóbeli komponensű varázslatot nem mondhat a következő köröd kezdetéig."),
 entry("lightning","Villám",10,"villám",dex,"A célpont következő körének kezdetéig nem tehet alkalmi támadást."),
 entry("oil","Olaj",0,"","","Egy percig vagy eltávolításig a következő tűzsebzés 1–3-as kockáit 4-nek veheted. Ez elfogyasztja az olajat."),
 entry("paint","Festék",0,"",dex,"A következő köröd kezdetéig nem láthatatlan, előnnyel támadható."),
 entry("prism","Prizma",10,"változó","változó","A sebzéstípust és a mentőt két külön d6 határozza meg."),
 entry("quiet","Csendes",10,"zúzó",dex,"10 lábig hallható. Nullára sebzés helyett 1 életerőn eszméletlenül hagyhatod."),
 entry("seek","Követő",10,"tűz",dex,"Figyelmen kívül hagyja a fél- és háromnegyedes fedezéket."),
 entry("smoke","Füst",0,"","","Kétszeres sugarú, erősen takart terület egy percig vagy erős szélig."),
 entry("teleport","Teleportálás",0,"","","Legfeljebb 30 lábra a becsapódás helyére teleportálsz."),
 entry("wither","Sorvasztás",8,"nekrotikus",con,"−3 mentődobásokra a következő köröd kezdetéig."),
];
export function capacity(n:number){
 return n<2?0:n>=19?8:3+Math.floor(n/4);
}
export function known(raw:unknown,n:number,sub?:string){
 return Array.isArray(raw)?[...new Set(raw.filter((id):id is string=>formulas.some(f=>f.id===id)&&!(n>=3&&(id==="laugh"&&sub==="venomsmith"||id==="acid"&&sub==="ooze-rancher"))))].slice(0,capacity(n)):[];
}
export function choose(c:Character,id:string,replace?:string):Character{
 const n=alchemistLevel(c),old=known(c.bombFormulas,n,c.subclasses?.alchemist);
 if(replace&&(!old.includes(replace)||!c.bombSwap))return c;
 if(old.includes(id))return c;
 const next=known([...old.filter(x=>x!==replace),id],n,c.subclasses?.alchemist);
 if(!next.includes(id))return c;
 return {...c,bombFormulas:next,bombSwap:replace?n>=18:c.bombSwap};
}
export function options(c:Character){
 const n=alchemistLevel(c),sub=c.subclasses?.alchemist;
 const ids=known(c.bombFormulas,n,sub);
 const list=formulas.filter(f=>ids.includes(f.id));
 if(n>=3&&sub==="xenoalchemist")list.push(entry("sleep","Altatóbomba",0,"",wis,"Találat vagy sikertelen mentő után a célpont a következő köre végéig cselekvőképtelen. Akkor újra ment, kudarcra egy percre eszméletlen. Sebzés vagy 5 lábon belüli felrázás akcióval megszünteti. Aki nem alszik vagy kimerülésre immunis, automatikusan ment. Siker után 24 óráig védett."));
 if(n>=3&&sub==="ooze-rancher"){
  const acid=formulas.find(f=>f.id==="acid")!;
  list.push({...acid,name:"Nyálkabomba · sav",note:acid.note+" A célpont sebessége feleződik, és nem rohanhat, vonulhat vissza vagy térhet ki a következő köröd kezdetéig."});
 }
 if(n>=3&&sub==="mad-bomber")list.push(entry("powder","Feketelőporos bomba",12,"tűz",dex,"A tűzellenállást figyelmen kívül hagyja. A tűzimmunitás ellenállássá válik."));
 if(n>=6&&sub==="dynamo-engineer")list.push(entry("arcano","Arkán bomba",12,"erő",dex,"Egy töltött dinamót igényel. A sebzés egy további d12-t tartalmaz."));
 if(n>=3&&sub==="amorist")list.push(entry("pheromone","Feromon",0,"",wis,"Találat vagy sikertelen mentő esetén elbájol a következő köröd kezdetéig vagy sebződésig."));
 if(n>=3&&sub==="venomsmith")list.push(entry("laugh","Kacagógáz",10,"méreg",con,formulas[8].note+" Természetes 1-es mentőnél elesik és sebessége 0 a következő köröd kezdetéig."));
 return [standard,...list];
}
export function prism(random=Math.random){
 const a=Math.floor(random()*6),b=Math.floor(random()*6);
 return {type:["sav","hideg","tűz","villám","méreg","sugárzó"][a],save:[dex,con,wis][Math.floor(b/2)],rolls:[a+1,b+1]};
}
const signed=(x:number)=>x<0?String(x):x?"+"+x:"";
export const primeLimit=(level:number)=>level<2?0:1+[5,9,13,17].filter(n=>level>=n).length;
export function bombTurn(c:Character,id:string,attack=false,area=false,cost=0,improved=false):Character{
 const old=c.bombTurn;
 return {...c,bombTurn:{
  formula:old?.formula||id!=="base",
  pending:attack&&id!=="base"?id:undefined,
  prime:old?.prime||cost>0,
  improved:old?.improved||improved,
  area:old?.area||area
 }};
}
export function plan(c:Character,id:string,int:number,ability:number,pb:number,area:boolean,cost:number,holy=false,overload=2,improve=true){
 const f=options(c).find(x=>x.id===id);
 const {level,stock}=workshop(c,int);
 if(!level||!f||!Number.isInteger(cost)||cost<0||cost>Math.min(stock,c.bombTurn?.prime?0:primeLimit(level))||(!f.die&&cost))return null;
 const extra=level>=14&&c.subclasses?.alchemist==="mad-bomber"&&cost===primeLimit(level)&&[1,2].includes(overload)?overload:0;
 const improved=!!f.die&&level>=5&&improve&&!c.bombTurn?.improved;
 const dice=1+Number(id==="arcano")+(improved?1+Number(level>=11)+Number(level>=17):0);
 const prime=cost+extra;
 const die=id==="holy"&&holy?12:f.die;
 const research=activeDiscoveries(c),guided=research.includes("guided"),precision=research.includes("precision")?(level>=11?2:1):0;
 return {f,guided,precision,improved,attack:"1d20"+signed(ability+pb+(guided?level>=11?2:1:0)),dc:8+pb+Math.max(int+precision,ability),
 damage:die?(die===10?(dice+prime)+"d10":dice+"d"+die+(prime?"+"+prime+"d10":""))+signed(area?Math.max(1,int)+Math.min(0,ability):ability):"",
 radius:id==="smoke"?10:5*(1+cost+extra)};
}
export function spend(c:Character,cost:number){
 const {level,stock}=workshop(c,0);
 if(!level||!Number.isInteger(cost)||cost<=0||cost>stock||c.bombTurn?.prime||cost>primeLimit(level))return c;
 return {...c,bombTurn:{...c.bombTurn,prime:true},resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-cost}}};
}
