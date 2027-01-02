import type {Character,EquipmentEntry} from "./character";
import type {SpellRule} from "@/types/rules";
import {level} from "./craftsman";

function spell(id:string,name:string,level:number,castingTime:string,range:string,description:string,concentration=false):SpellRule{
 return {id,name,level,castingTime,range,description,concentration,source:"Valda 2024",features:[],ritual:false,
  duration:concentration?"Összpontosítás, legfeljebb 10 perc":"Azonnali",
  components:{verbal:false,somatic:false,material:false,materialDescription:""}};
}
export const artisanSpells=[
 spell("identify","Azonosítás",1,"1 perc","Érintés","Végig érintsd a célt. Tárgynál megismered a piaci értéket, a mágikus tulajdonságokat, használatot, tölteteket, ráhangolódást és a létrehozó varázslatot. Tárgynál és lénynél az aktív varázslatokat is felismered."),
 spell("locate-object","Tárgy keresése",2,"1 akció","Önmagad","1000 lábon belül érzékeled a keresett tárgy irányát és mozgásirányát. Válassz egy 30 lábon belülről már látott tárgyat vagy egy tárgyfajta legközelebbi példányát. Az ólom elzárja az érzékelést.",true),
 spell("fabricate","Gyártás",4,"10 perc","120 láb","Látható, elegendő nyersanyagból azonos anyagú, nem mágikus tárgyat alkotsz. Legfeljebb Nagy méretű lehet, ásványból, fémből vagy kőből legfeljebb Közepes. A minőség az alapanyagtól függ. Különleges munkához megfelelő szerszámjártasság szükséges.")
];
export function artisanSpell(c:Character,id:string){
 const n=level(c);
 return artisanSpells.find(s=>s.id===id&&n>=(s.id==="fabricate"?15:9));
}
export type Opus={id:string;rarity:"legendary"|"very-rare";requires:boolean};
export function loadOpus(raw:Opus|undefined):Opus|undefined{
 if(!raw||typeof raw.id!=="string"||!raw.id.trim()||!["legendary","very-rare"].includes(raw.rarity))return;
 return {id:raw.id.trim().slice(0,100),rarity:raw.rarity,requires:raw.requires===true};
}
export function createOpus(c:Character,info:Opus,item?:EquipmentEntry):Character{
 if(level(c)<20||c.opus||!loadOpus(info))return c;
 const list=c.equipment??[];
 if(item&&(list.length>=200||item.id!==info.id||list.some(e=>e.id===item.id)))return c;
 const all=item?[...list,item]:list;
 const target=all.find(e=>e.id===info.id);
 if(!target||target.quantity!==1||!target.name.trim()||target.temporaryCraft||target.kind==="consumable"||all.filter(e=>e.id===info.id).length!==1)return c;
 return {...c,opus:info,equipment:all.map(e=>e===target?{...e,magic:true,attuned:info.requires}:e)};
}
export function recall(c:Character,samePlane:boolean):Character{
 const item=c.equipment?.find(e=>e.id===c.opus?.id);
 if(!samePlane||!item||level(c)<20||c.turnActionUsage?.bonusAction||c.hp.current<=0||c.combatActive&&!c.fighterChampionTurnStarted||
  c.conditions.some(t=>["incapacitated","paralyzed","stunned","unconscious","petrified"].includes(t)))return c;
 return {...c,turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true},
  equipment:c.equipment?.map(e=>e===item?{...e,equipped:true}:e.slot===item.slot&&["shield","armor"].includes(item.slot)?{...e,equipped:false}:e)};
}
export function recordWork(c:Character,id:string,name:string,detail:string):Character{
 const s=artisanSpell(c,id);
 if(!s||!name.trim())return c;
 const note=[s.name,name.trim(),detail.trim()].filter(Boolean).join(" · ").slice(0,320);
 return {...c,craftNotes:[note,...c.craftNotes??[]].slice(0,20)};
}
