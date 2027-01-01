import type {Character} from "./character";
import {alchemistLevel,workshop} from "./brewing";

export const grafts=[
 ["hide","Szörnybőr","Külső","Alap AC 13 + Ügyesség módosító, ha jobb."],
 ["climb","Mászószervek","Láb","Falon és mennyezeten is mászhatsz."],
 ["eyes","Éjszakai szemek","Fej","Sötétlátás 60 lábig."],
 ["swim","Kétéltű alkalmazkodás","Külső","Víz alatti légzés és a sebességeddel azonos úszás."],
 ["tail","Fogófarok","Külső","Tárgyakat tarthatsz vele, de pajzsot nem, és nem támadhatsz vele."],
 ["dig","Ásókarok","Kar","Ásás fél sebességgel, tömör sziklában nem."],
 ["claw","Szörnyfegyver","Kar","1d6-os pusztakezes támadás."],
 ["bite","Szörnyharapás","Fej","1d6-os pusztakezes támadás. Közelharci kritikus után bónuszakcióból haraphatsz."],
 ["mind","Arkán szinapszisok","Fej","A mesélő választ egy mindig előkészített varázslatot. Egyszer varázshely nélkül elmondható."],
 ["eye1","Mágiaelnyelő szem I","Fej","Mágia megszüntetése hosszú pihenőnként egyszer, automatikus siker 1. szintig."],
 ["eye3","Mágiaelnyelő szem III","Fej","Mágia megszüntetése hosszú pihenőnként egyszer, automatikus siker 3. szintig."],
 ["heart","Acélszív","Belső","Nem kell aludnod. Négy éber, mozdulatlan óra elég a hosszú pihenőhöz."],
 ["blood","Pokoltűzvér","Belső","Reakcióból egy ÉP-kocka + Állóképesség módosító tűzsebzés a 30 lábon belüli látható támadónak."],
 ["ooze","Nyálkaesszencia","Belső","Az ellened elért kritikus találat normál találat."],
 ["shape","Alakváltó vér","Belső","Külsődet egy perc alatt változtathatod meg, méreted és értékeid változatlanok."],
 ["breath","Sárkányesszencia","Belső","Egy támadás helyett 15 lábas kúp, 2d8 sebzés, sikeres Ügyesség mentő felez."],
 ["kick","Nehéz lábak","Láb","Bónuszakciós rúgás egy legfeljebb Nagy lényre 5 lábon belül. Találatkor 5 lábbal ellököd."],
 ["leap","Ugrólábak","Láb","Bónuszakcióval 5 láb mozgásért 15 lábat ugorhatsz."],
 ...["Fej","Kar","Láb","Belső","Külső"].map(slot=>["replace"+slot,"Pótlás",slot,"Az eredeti testrész funkcióját pótolja."]),
];
export const training=["arcana","nature","medicine"];
export const research={arcana:"Aberráció, szerkezet, elemi lény, tündér, szörnyeteg",history:"Óriás, humanoid",nature:"Állat, sárkány, nyálka, növény",religion:"Égi lény, pokolfajzat, élőholt"};
type Golem={hp:number;deadSeconds:number;command:boolean;grafts:string[]};
export type Xeno={skill?:string;grafts?:string[];studied?:string[];golem?:Golem};
export function xeno(c:Character){
 const n=alchemistLevel(c);
 return n>=3&&c.subclasses?.alchemist==="xenoalchemist"?n:0;
}
function names(raw:unknown){
 return Array.isArray(raw)?[...new Set(raw.filter((x):x is string=>typeof x==="string"&&!!x.trim()).map(x=>x.trim().slice(0,60)))]:[];
}
export function cleanGrafts(raw:unknown){
 const result:string[]=[],slots=new Set<string>();
 for(const id of Array.isArray(raw)?raw:[]){
  const g=grafts.find(x=>x[0]===id);
  if(g&&(!slots.has(g[2])||id.startsWith("replace")&&result.includes(id))){result.push(id);slots.add(g[2])}
 }
 return result.slice(0,2);
}
export function cleanXeno(raw:Xeno|undefined,n:number):Xeno|undefined{
 if(!raw||n<3)return;
 const g=raw.golem;
 return {skill:raw.skill&&training.includes(raw.skill)?raw.skill:undefined,grafts:cleanGrafts(raw.grafts),
 studied:n>=6?names(raw.studied):[],golem:n>=14&&g&&Number.isInteger(g.hp)&&g.hp>=0?
 {hp:Math.min(g.hp,5+5*n),deadSeconds:g.hp===0&&Number.isInteger(g.deadSeconds)?Math.min(3600,Math.max(0,g.deadSeconds)):0,
 command:g.hp>0&&g.command===true,grafts:names(g.grafts).slice(0,3)}:undefined};
}
export function advanceXeno(c:Character,rest=false){
 const x=c.xeno,g=x?.golem;
 if(!x)return;
 return {...x,studied:rest?[]:x.studied,golem:g?{...g,command:false,deadSeconds:rest?0:Math.max(0,g.deadSeconds-6)}:undefined};
}
export function examine(c:Character,target:string):Character{
 const name=target.trim().slice(0,60).toLocaleLowerCase("hu"),studied=c.xeno?.studied??[];
 if(!name||xeno(c)<6||c.turnActionUsage?.bonusAction||studied.includes(name))return c;
 return {...c,xeno:{...c.xeno,studied:[...studied,name]},turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function charges(c:Character,id:"sleep"|"organs",int=1){
 const max=id==="organs"?1:Math.max(1,int);
 return xeno(c)<(id==="sleep"?3:10)?0:Math.min(max,c.resources?.featureUses?.["xenoalchemist."+id]??max);
}
export function useXeno(c:Character,id:"sleep"|"organs",int=1):Character{
 const left=charges(c,id,int);
 if(!left)return c;
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,["xenoalchemist."+id]:left-1}}};
}
export function preventZero(before:Character,after:Character,max:number):Character{
 if(!charges(before,"organs")||before.hp.current<=0||after.hp.current!==0||after.resources?.deathSaves?.instantDeath)return after;
 const kept=useXeno(after,"organs");
 return {...kept,hp:{...after.hp,current:Math.min(max,2*xeno(before))}};
}
export function build(c:Character):Character{
 if(xeno(c)<14)return c;
 return {...c,xeno:{...c.xeno,golem:{hp:5+5*xeno(c),deadSeconds:0,command:false,grafts:[]}}};
}
export function updateGolem(c:Character,patch:Partial<Golem>):Character{
 const g=c.xeno?.golem;
 if(!g||xeno(c)<14)return c;
 return {...c,xeno:cleanXeno({...c.xeno,golem:{...g,...patch}},xeno(c))};
}
export function golemHp(c:Character,value:number):Character{
 if(!Number.isInteger(value)||!c.xeno?.golem?.hp)return c;
 return updateGolem(c,{hp:Math.max(0,value),deadSeconds:value<=0?3600:0});
}
export function command(c:Character):Character{
 if(xeno(c)<14||!c.xeno?.golem?.hp||c.turnActionUsage?.bonusAction)return c;
 return {...updateGolem(c,{command:true}),turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function restore(c:Character,amount:number):Character{
 const g=c.xeno?.golem,stock=workshop(c,0).stock;
 if(xeno(c)<14||!g||g.hp||!g.deadSeconds||stock<1||c.turnActionUsage?.action||!Number.isInteger(amount))return c;
 return {...updateGolem(c,{hp:Math.max(1,amount),deadSeconds:0}),turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true},
 resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-1}}};
}
