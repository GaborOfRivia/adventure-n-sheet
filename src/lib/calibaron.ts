import type {Attack,Character} from "./character";
import type {SubclassRule} from "@/types/rules";
import type {RollResult} from "./roller";
import {level} from "./craftsman";
import {WEAPON_CATALOG} from "./weapons";
export const calibaron:SubclassRule={
 id:"calibaron",classId:"craftsman",name:"Fegyverművesek céhe",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"exotic","Különleges lőszer","Hosszú pihenő végén Mesterember-szintenként két lőszert készíthetsz. Mindegyik típusát és hatását külön választhatod. A maradék a következő hosszú pihenő végén tönkremegy."],
 [3,"sights","Belőtt irányzék","Mestermunka fegyverrel végzett távolsági támadásod figyelmen kívül hagyja a fél- és háromnegyedes fedezéket."],
 [6,"magazine","Öntöltő tár","Hosszú pihenő végén szerszámaiddal egy újratöltést igénylő mestermunka távolsági fegyvert átalakíthatsz. A tárat a nálad lévő lőszerből akció nélkül újratöltöd."],
 [10,"suppress","Leszorító tűz","Körönként egyszer távolsági támadásdobáskor a célpont következő támadásdobására hátrányt adhatsz, ha arra a következő köröd kezdetéig sor kerül."],
 [14,"stopping","Megállító erő","Mestermunka távolsági fegyver támadásának sebzéskockáin a maximum felénél kisebb értékeket a maximum felére emelheted."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export const rounds={pierce:"Páncéltörő",flame:"Sárkánylehelet",drill:"Áthatoló",dart:"Nyílzápor"};
export type Round=keyof typeof rounds;
export const ammo=["nyílvessző","számszeríjvessző","lövedék","tű","arkán telep"];
export type Stock={type:string;effect:Round;count:number};
export const gunLevel=(c:Character)=>c.subclasses?.craftsman===calibaron.id?level(c):0;
export function cleanStock(raw:unknown,n:number):Stock[]{
 const out:Stock[]=[];
 let left=n*2;
 if(Array.isArray(raw))for(const x of raw){
  if(left<=0)break;
  if(!x||!ammo.includes(x.type)||!Object.hasOwn(rounds,x.effect)||!Number.isInteger(x.count)||x.count<1)continue;
  const count=Math.min(left,x.count);
  const old=out.find(y=>y.type===x.type&&y.effect===x.effect);
  if(old)old.count+=count;else out.push({type:x.type,effect:x.effect,count});
  left-=count;
 }
 return out;
}
const definition=(a:Attack)=>WEAPON_CATALOG.find(x=>x.id===a.weaponId);
export const ammoType=(a:Attack)=>a.ammunitionType||definition(a)?.ammunitionType||(a.attackType==="ranged"&&!a.weaponId?"arkán telep":undefined);
export const aimed=(c:Character,a:Attack)=>gunLevel(c)>=3&&a.masterwork&&a.attackType==="ranged";
export const capacity=(a:Attack)=>({4:8,6:6,8:4,10:2,12:1} as Record<number,number>)[Number(/d(\d+)/i.exec(a.damage)?.[1])];
export const canFit=(c:Character,a:Attack)=>gunLevel(c)>=6&&aimed(c,a)&&!a.magazine&&!c.fitted&&
 (a.weaponProperties??definition(a)?.properties)?.some(p=>p==="loading"||p==="reload");
export function fit(c:Character,id:string):Character{
 const a=c.attacks.find(x=>x.id===id);
 if(!a||!canFit(c,a))return c;
 return {...c,fitted:true,attacks:c.attacks.map(x=>x===a?{...x,magazine:true,weaponProperties:[...new Set((x.weaponProperties??definition(x)?.properties??[]).map(p=>p==="loading"?"reload" as const:p))]}:x)};
}
export function supply(c:Character,batch:Stock[]):Character{
 const stock=cleanStock(batch,gunLevel(c));
 return gunLevel(c)>=3&&!c.supplied&&stock.length?{...c,supplied:true,stock}:c;
}
export function fire(c:Character,a:Attack,effect:Round):Character{
 const x=c.stock?.find(y=>y.type===ammoType(a)&&y.effect===effect&&y.count>0);
 return gunLevel(c)<3||!x?c:{...c,stock:c.stock?.map(y=>y===x?{...y,count:y.count-1}:y).filter(y=>y.count>0)};
}
export function gunRest(c:Character,rest:"short"|"long"):Character{
 if(gunLevel(c)<3)return c;
 return {...c,suppressed:false,...(rest==="long"?{stock:[],supplied:false,fitted:false}:{})};
}
export function stopping(r:RollResult):RollResult{
 if(r.kind!=="damage")return r;
 let delta=0;
 const dice=r.dice.map(d=>({...d,values:d.values.map(v=>{
  const min=Math.floor(d.sides/2);
  delta+=Math.max(0,min-v);
  return Math.max(min,v);
 })}));
 return delta?{...r,dice,total:r.total+delta,label:r.label+" · Megállító erő +"+delta}:r;
}
