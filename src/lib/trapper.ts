import type {Character} from "./character";
import type {SubclassRule} from "@/types/rules";
import {level,bonus} from "./craftsman";
export const trapper:SubclassRule={
 id:"trapper",classId:"craftsman",name:"Csapdamesterek céhe",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"danger","Veszélyérzék","Előnnyel dobod az Ügyesség mentőket, ha nem vagy cselekvésképtelen."],
 [3,"traps","Csapdák","A csapdák mentő NF-je 8 + Intelligencia-módosító + jártassági bónusz. Használat akcióval vagy bónuszakcióval telepíthetsz egy csapdát. Az utóbbi kerete a Mesterember-szinted. Visszanyerhető csapdát Használat akcióval szedhetsz fel. A sebzéskockák száma az 5., 11. és 17. szinten nő."],
 [6,"conceal","Rejtett csapda","Egy perc alatt elrejthetsz egy csapdát. Kereséskor Észlelés, tanulmányozáskor Vizsgálódás próbával fedezhető fel a csapda NF-je ellen. Rejtett csapdánál kétszer annyi sebzéskockát dobsz."],
 [10,"escape","Menekülési terv","Ha egy ellenség 5 lábon belülre lép, reakcióval a sebességedig mozoghatsz alkalmi támadás nélkül. Útközben egy üres helyen csapdát telepíthetsz. Kereted a mestermunka-bónuszod. Mindkét telepítési keretből egy használat tér vissza rövid pihenőkor, hosszú pihenőkor mind."],
 [14,"rapid","Tömeges telepítés","Egyetlen Használat akcióval legfeljebb három csapdát helyezhetsz el."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export const traps={
 bearings:{name:"Golyóscsapágyak",cost:1,die:0,rule:"10 lábon belül sík, 10 × 10 lábas terület. Körönként első belépéskor sikertelen Ügyesség mentőre a lény földre kerül."},
 ballista:{name:"Ballisztacsapda",cost:10,die:8,rule:"5 lábon belüli üres hely, választott irányban 30 × 5 lábas sáv. Első belépéskor vagy itt befejezett körnél távolsági támadás. Lényenként körönként csak egy balliszta aktiválódhat."},
 spikes:{name:"Szórt szögek",cost:1,die:0,rule:"5 lábon belül 5 × 5 láb. Körönként első belépéskor sikertelen Ügyesség mentőre 1 szúró sebzés és 0 sebesség a következő saját kör kezdetéig."},
 hunt:{name:"Vadászcsapda",cost:2.5,die:4,rule:"Rögzített lánc. Rálépéskor sikertelen Ügyesség mentőre szúró sebzés és 0 sebesség a következő saját kör kezdetéig. Utána a lánc hossza (általában 3 láb) korlátoz. Kiszabadítás akcióval, Atlétika próba a csapda NF-je ellen. Kudarc esetén 1 szúró sebzés."},
 wire:{name:"Pengés huzal",cost:5,die:4,rule:"10 lábon belül legfeljebb négy egymáshoz kapcsolódó, üres, földfelszíni 5 lábas kocka. Nehéz terep. Minden megtett 5 láb után vágó sebzés. Nem szedhető fel."},
 bomb:{name:"Távkioldású bomba",cost:5,die:6,rule:"30 lábon belüli üres hely. Ha egy lény 5 lábon belülre lép, reakcióval robbanthatod. 5 lábas körzet, Ügyesség mentővel fél sebzés. A szabadon álló gyúlékony tárgyak meggyulladnak, a közeli bombák azonnal robbannak. Lényenként körönként egy mentő."}
};
export type Kind=keyof typeof traps;
export type Device={id:string;kind:Kind;place:string;hidden:boolean};
export type Kit={items:Device[];quick:number;escape:number};
export const tier=(c:Character)=>c.subclasses?.craftsman===trapper.id?level(c):0;
export function cleanKit(raw:Partial<Kit>|undefined,n:number):Kit{
 const items:Device[]=[],ids=new Set<string>();
 if(Array.isArray(raw?.items))for(const x of raw.items){
  if(!x||!Object.hasOwn(traps,x.kind)||typeof x.id!=="string"||!x.id||x.id.length>100||ids.has(x.id))continue;
  ids.add(x.id);
  const place=typeof x.place==="string"?x.place.trim().slice(0,100):"";
  items.push({id:x.id,kind:x.kind,place,hidden:!!place&&n>=6&&x.hidden===true});
 }
 const clamp=(v:unknown,max:number)=>Number.isInteger(v)?Math.max(0,Math.min(max,Number(v))):0;
 return {items,quick:clamp(raw?.quick,n),escape:clamp(raw?.escape,n>=10?bonus(n):0)};
}
export const kit=(c:Character)=>cleanKit(c.trapKit,tier(c));
export function restKit(c:Character,long:boolean):Character{
 if(tier(c)<3)return c;
 const k=kit(c);
 return {...c,trapKit:{...k,quick:long?0:Math.max(0,k.quick-1),escape:long?0:Math.max(0,k.escape-1)}};
}
export function make(c:Character,kind:Kind,id:string):Character{
 const k=kit(c);
 if(tier(c)<3||!Object.hasOwn(traps,kind)||!id||k.items.some(x=>x.id===id))return c;
 return {...c,trapKit:{...k,items:[...k.items,{id,kind,place:"",hidden:false}]}};
}
export type Cost="action"|"bonusAction"|"reaction";
const usage=(c:Character)=>({action:false,bonusAction:false,reaction:false,...c.turnActionUsage});
export function deploy(c:Character,locations:Record<string,string>,cost:Cost):Character{
 const k=kit(c),u=usage(c),n=tier(c),ids=Object.keys(locations);
 if(n<3||u[cost]||!c.hp.current||ids.length<1||ids.length>(cost==="action"&&n>=14?3:1))return c;
 if(ids.some(id=>!locations[id]?.trim()||!k.items.some(x=>x.id===id&&!x.place)))return c;
 if(cost==="reaction"&&(n<10||k.escape>=bonus(n))||cost==="bonusAction"&&k.quick>=n)return c;
 return {...c,turnActionUsage:{...u,[cost]:true},trapKit:{quick:k.quick+Number(cost==="bonusAction"),escape:k.escape+Number(cost==="reaction"),
 items:k.items.map(x=>Object.hasOwn(locations,x.id)?{...x,place:locations[x.id].trim().slice(0,100)}:x)}};
}
export function handle(c:Character,id:string,op:"hide"|"recover"|"clear"):Character{
 const k=kit(c),x=k.items.find(y=>y.id===id),u=usage(c);
 if(!x?.place||tier(c)<3)return c;
 if(op==="hide"&&(tier(c)<6||x.hidden))return c;
 if(op==="recover"&&(u.action||x.kind==="wire"))return c;
 if(op==="clear"&&x.kind!=="wire")return c;
 return {...c,turnActionUsage:op==="recover"?{...u,action:true}:c.turnActionUsage,
 trapKit:{...k,items:op==="clear"?k.items.filter(y=>y!==x):k.items.map(y=>y!==x?y:op==="hide"?{...y,hidden:true}:{...y,hidden:false,place:""})}};
}
export function detonate(c:Character,ids:string[]):Character{
 const k=kit(c),u=usage(c);
 if(tier(c)<3||u.reaction||!c.hp.current||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!k.items.some(x=>x.id===id&&x.place&&x.kind==="bomb")))return c;
 return {...c,turnActionUsage:{...u,reaction:true},trapKit:{...k,items:k.items.filter(x=>!ids.includes(x.id))}};
}
export function dice(n:number,x:Device){
 const die=traps[x.kind].die;
 return die?bonus(n)*(x.hidden?2:1)+"d"+die:"";
}
