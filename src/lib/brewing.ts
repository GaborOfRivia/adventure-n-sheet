import type {Character} from "./character";

type Recipe={id:string;name:string;level:number;cost:number};
const rows:[string,string,number,number][]=[
 ["climb","Mászás",1,1],["shrink","Zsugorodás",1,1],["grow","Növekedés",1,2],
 ["heal","Gyógyital",1,1],["resist","Ellenállás",1,1],["water","Víz alatti légzés",1,1],
 ["greater","Erősebb gyógyital",5,2],["invisible","Láthatatlanság",5,2],
 ["glue","Örök ragasztó",5,1],["solvent","Univerzális oldószer",5,1],
 ["hero","Hősiesség",9,3],["hill","Dombóriás ereje",9,3],["superior","Kiváló gyógyital",9,3],
 ["fly","Repülés",13,5],["frost","Jégóriás ereje",13,4],["stone","Kőóriás ereje",13,4],
 ["invulnerable","Sebezhetetlenség",13,6],["fire","Tűzóriás ereje",17,7],["speed","Gyorsaság",17,9],
 ["love","Szerelmi bájital",3,1],
];
export const recipes:Recipe[]=rows.map(([id,name,level,cost])=>({id,name,level,cost}));
export const alchemistLevel=(c:Character)=>c.classLevels.find(x=>x.classId==="alchemist")?.level??0;
export function availableRecipes(level:number,sub?:string){
 return recipes.filter(r=>level>=r.level&&(r.id!=="love"||sub==="amorist"));
}
export function loadPotions(raw:unknown,level:number,sub?:string){
 if(!level||!Array.isArray(raw))return [];
 const options=availableRecipes(level,sub);
 return raw.filter((id):id is string=>options.some(r=>r.id===id)).slice(0,10);
}
const key="alchemist.reagents";
export function workshop(c:Character,int:number){
 const level=alchemistLevel(c),max=level*2;
 const stock=Math.max(0,Math.min(max,c.resources?.featureUses?.[key]??max));
 return {level,max,stock,limit:Math.max(1,int),items:c.alchemistPotions??[],options:availableRecipes(level,c.subclasses?.alchemist)};
}
type Order={type:"brew";id:string}|{type:"use"|"distill";index:number;id:string};
export function craft(c:Character,int:number,order:Order):Character{
 const {level,max,stock,limit,items,options}=workshop(c,int);
 const recipe=options.find(r=>r.id===order.id);
 if(!level||!recipe)return c;
 let next=stock;
 const potions=[...items];
 if(order.type==="brew"){
  if(items.length>=limit||stock<recipe.cost)return c;
  next-=recipe.cost;
  potions.push(recipe.id);
 }else{
  if(!Number.isInteger(order.index)||items[order.index]!==recipe.id)return c;
  potions.splice(order.index,1);
  if(order.type==="distill")next=Math.min(max,stock+recipe.cost);
 }
 return {...c,alchemistPotions:potions,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:next}}};
}
