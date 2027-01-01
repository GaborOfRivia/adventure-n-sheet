import {activeDiscoveries} from "./discoveries";
import type {Character} from "./character";

type Recipe={id:string;name:string;level:number;cost:number};
const rows:[string,string,number,number][]=[
 ["climb","Mászás",1,1],["shrink","Zsugorodás",1,1],["grow","Növekedés",1,2],
 ["heal","Gyógyital",1,1],["resist","Ellenállás",1,1],["water","Víz alatti légzés",1,1],
 ["greater","Erősebb gyógyital",4,2],["invisible","Láthatatlanság",4,2],
 ["glue","Örök ragasztó",4,1],["solvent","Univerzális oldószer",4,1],
 ["hero","Hősiesség",8,3],["hill","Dombóriás ereje",8,3],["superior","Kiváló gyógyital",8,3],
 ["fly","Repülés",12,5],["frost","Jégóriás ereje",12,4],["stone","Kőóriás ereje",12,4],
 ["invulnerable","Sebezhetetlenség",12,6],["fire","Tűzóriás ereje",16,7],["speed","Gyorsaság",16,9],
 ["love","Szerelmi bájital",3,1],
];
export const recipes:Recipe[]=rows.map(([id,name,level,cost])=>({id,name,level,cost}));
export const alchemistLevel=(c:Character)=>c.classLevels.find(x=>x.classId==="alchemist")?.level??0;
const extra:[string,string,string,number,number][]=[
 ["alter","gas","Gáznemű alak",5,2],["alter","mind","Gondolatolvasás",5,1],["alter","animal","Állatbarátság",5,1],
 ["alter","ether","Éterolaj",8,3],["alter","slip","Síkosság olaja",12,5],
 ["restore","health","Egészségelixír",5,2],["restore","long","Hosszú élet",8,4],["restore","vital","Életerő itala",12,4],["restore","supreme","Legfelsőbb gyógyital",12,6],
 ["poison","crawler","Dögmászó nyálkája",5,2],["poison","lolth","Lolth fullánkja",5,2],["poison","snake","Kígyóméreg",5,2],
 ["poison","malice","Rosszindulat",8,3],["poison","othur","Othur lángjai",8,3],["poison","taggit","Taggit olaja",8,3],["poison","wyvern","Sárkánygyíkméreg",12,4],
];
const expanded=extra.map(([group,id,name,level,cost])=>({group,id,name,level,cost}));
export function availableRecipes(level:number,sub?:string,ids:string[]=[]){
 const base=recipes.filter(r=>level>=r.level&&(r.id!=="love"||sub==="amorist"||level>=5&&ids.includes("alter")));
 return [...base,...expanded.filter(r=>ids.includes(r.group)&&(level>=r.level||sub==="venomsmith"&&r.group==="poison"&&r.level===5&&level>=3))];
}
// Keep old single-dose IDs readable. New batches retain the source of their reagents.
const healing=["heal","greater","superior"];
export function batch(token:string){
 const [id,paid="0",state="single"]=token.split(":");
 return {id,paid:Number(paid),state};
}
export function loadPotions(raw:unknown,level:number,sub?:string){
 if(!level||!Array.isArray(raw))return [];
 return raw.filter((token):token is string=>{
  if(typeof token!=="string"||!/^\w+(:[0-4]:(single|double|partial))?$/.test(token))return false;
  const {id,paid,state}=batch(token);
  const r=[...recipes,...expanded].find(x=>x.id===id);
  return !!r&&paid<=r.cost&&(state==="single"||healing.includes(id))&&(sub==="venomsmith"&&level>=3&&expanded.some(x=>x.id===id&&x.group==="poison"&&x.level===5)||level>=r.level&&(id!=="love"||level>=5||sub==="amorist"));
 }).slice(0,16);
}
const key="alchemist.reagents";
export function occupied(c:Character){
 return (c.alchemistPotions?.length??0)+(c.vialGroups?.length??0)+(c.ranch?.bottles?.length??0);
}
export function workshop(c:Character,int:number){
 const level=alchemistLevel(c),max=level*2,ids=activeDiscoveries(c);
 const stock=Math.max(0,Math.min(max,c.resources?.featureUses?.[key]??max));
 const bonus=ids.includes("alter")?c.brewingBonus??4:0;
 const limit=Math.max(1,int)+2*ids.filter(id=>["alter","restore","poison"].includes(id)).length;
 return {level,max,stock,bonus,limit,items:c.alchemistPotions??[],options:availableRecipes(level,c.subclasses?.alchemist,ids)};
}
export function refund(token:string,stock:number,max:number,bonus:number){
 const {id,paid,state}=batch(token),recipe=[...recipes,...expanded].find(r=>r.id===id);
 const normal=recipe&&state!=="partial"?Math.min(max-stock,recipe.cost-paid):0;
 const special=state==="partial"?0:Math.min(4-bonus,paid);
 return {recipe,normal,special,state};
}
type Order={type:"brew";id:string}|{type:"use"|"distill";index:number;id:string};
export function craft(c:Character,int:number,order:Order):Character{
 const {level,max,stock,bonus,limit,items,options}=workshop(c,int);
 if(!level)return c;
 let next=stock,reserve=c.brewingBonus??4;
 const potions=[...items];
 if(order.type==="brew"){
  const recipe=options.find(r=>r.id===order.id);
  if(!recipe||occupied(c)>=limit||stock+bonus<recipe.cost)return c;
  const paid=Math.min(bonus,recipe.cost);
  reserve-=paid;
  next-=recipe.cost-paid;
  const double=healing.includes(recipe.id)&&activeDiscoveries(c).includes("restore");
  potions.push(double||paid?recipe.id+":"+paid+":"+(double?"double":"single"):recipe.id);
 }else{
  if(!Number.isInteger(order.index)||items[order.index]!==order.id)return c;
  const {normal,special,state,recipe}=refund(order.id,stock,max,reserve);
  if(!recipe)return c;
  if(order.type==="distill"){
   if(!normal&&!special)return c;
   next+=normal;
   reserve+=special;
  }
  if(order.type==="use"&&state==="double")potions[order.index]=recipe.id+":0:partial";
  else potions.splice(order.index,1);
 }
 return {...c,alchemistPotions:potions,brewingBonus:reserve,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:next}}};
}
export function cleanVials(raw:unknown){
 return Array.isArray(raw)?raw.filter((x):x is string=>typeof x==="string"&&/^[0-3]{1,4}$/.test(x)).slice(0,16):[];
}
