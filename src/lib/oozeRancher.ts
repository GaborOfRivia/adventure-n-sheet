import type {Character} from "./character";
import {occupied,alchemistLevel,workshop} from "./brewing";

export const species={
 gray:{name:"Szürke nyálka",level:6,cost:2,hp:22,ac:9,speed:10,reach:5,damage:"2d8+1",resist:["sav","hideg","tűz"],immune:[]},
 ochre:{name:"Okkerzselé",level:8,cost:4,hp:52,ac:8,speed:20,reach:5,damage:"3d6+2",resist:["sav"],immune:["villám","vágó"]},
 cube:{name:"Zselatinkocka",level:8,cost:4,hp:63,ac:5,speed:15,reach:5,damage:"3d6+2",resist:[],immune:["sav"]},
 black:{name:"Fekete puding",level:12,cost:6,hp:68,ac:7,speed:20,reach:10,damage:"4d6+3",resist:[],immune:["sav","hideg","villám","vágó"]},
};
export type OozeKind=keyof typeof species;
export const kinds=Object.keys(species) as OozeKind[];
export const energies=["sav","hideg","tűz","villám","méreg","mennydörgés"];
type Bottle={kind:OozeKind;energy?:string};
export type Ranch={bottles:Bottle[];active?:Bottle&{hp:number;seconds:number};immune:{name:string;seconds:number}[]};
export function rancher(c:Character){
 const n=alchemistLevel(c);
 return n>=3&&c.subclasses?.alchemist==="ooze-rancher"?n:0;
}
export function cleanRanch(raw:Ranch|undefined,n:number):Ranch|undefined{
 if(!raw||n<3)return;
 function valid(x:Bottle){
  return x&&kinds.includes(x.kind)&&n>=species[x.kind].level;
 }
 const bottle=(x:Bottle)=>({kind:x.kind,energy:n>=14&&x.energy&&energies.includes(x.energy)?x.energy:undefined});
 const a=raw.active;
 return {
  bottles:Array.isArray(raw.bottles)?raw.bottles.filter(valid).map(bottle):[],
  active:a&&valid(a)&&Number.isInteger(a.hp)&&a.hp>0&&Number.isInteger(a.seconds)&&a.seconds>0?
   {...bottle(a),hp:Math.min(species[a.kind].hp,a.hp),seconds:Math.min(3600,a.seconds)}:undefined,
  immune:Array.isArray(raw.immune)?raw.immune.filter(x=>x&&typeof x.name==="string"&&x.name.trim()&&Number.isInteger(x.seconds)&&x.seconds>0)
   .map(x=>({name:x.name.trim().slice(0,60),seconds:Math.min(86400,x.seconds)})):[],
 };
}
function state(c:Character):Ranch{return c.ranch??{bottles:[],immune:[]}}
export function advanceRanch(c:Character,seconds:number,long=false):Ranch|undefined{
 const r=c.ranch;
 if(!r||!Number.isInteger(seconds)||seconds<0)return r;
 return {bottles:long?[]:r.bottles,active:r.active&&r.active.seconds>seconds?{...r.active,seconds:r.active.seconds-seconds}:undefined,
  immune:r.immune.map(x=>({...x,seconds:x.seconds-seconds})).filter(x=>x.seconds>0)};
}
export function empathy(c:Character,name:string):Character{
 const r=state(c),id=name.trim().slice(0,60);
 if(!rancher(c)||!id||r.immune.some(x=>x.name===id))return c;
 return {...c,ranch:{...r,immune:[...r.immune,{name:id,seconds:86400}]}};
}
export function bottleOoze(c:Character,kind:OozeKind,energy?:string,int=Math.floor((c.abilities.int-10)/2)):Character{
 const n=rancher(c),{stock,limit}=workshop(c,int);
 if(occupied(c)>=limit)return c;
 if(!kinds.includes(kind)||n<species[kind].level||stock<species[kind].cost||n>=14&&(!energy||!energies.includes(energy)))return c;
 const r=state(c);
 return {...c,ranch:{...r,bottles:[...r.bottles,{kind,energy:n>=14?energy:undefined}]},
  resources:{...c.resources,featureUses:{...c.resources?.featureUses,"alchemist.reagents":stock-species[kind].cost}}};
}
export function releaseOoze(c:Character,i:number):Character{
 const r=state(c),x=r.bottles[i];
 if(!x||!Number.isInteger(i)||rancher(c)<species[x.kind].level||c.turnActionUsage?.bonusAction)return c;
 return {...c,ranch:{...r,bottles:r.bottles.filter((_,index)=>index!==i),active:{...x,hp:species[x.kind].hp,seconds:3600}},
 turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}
export function harmOoze(c:Character,amount:number,type:string):Character{
 const r=state(c),a=r.active;
 if(!a||!Number.isSafeInteger(amount)||amount<=0)return c;
 const s=species[a.kind],immune:string[]=s.immune,resist:string[]=s.resist;
 const hp=a.energy&&type===a.energy?Math.min(s.hp,a.hp+Math.floor(amount/2)):
  a.hp-(immune.includes(type)?0:resist.includes(type)?Math.floor(amount/2):amount);
 return {...c,ranch:{...r,active:hp>0?{...a,hp}:undefined}};
}
const key="ooze-rancher.sacrifice";
export function remaining(c:Character,int:number){
 const limit=Math.max(1,int);
 return rancher(c)<10?0:Math.min(limit,c.resources?.featureUses?.[key]??limit);
}
export function intercept(c:Character,int:number):Character{
 const left=remaining(c,int);
 if(left<=0||c.turnActionUsage?.reaction)return c;
 return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true},
 resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:left-1}}};
}

export function restoreIntercept(c:Character,int:number):Character{
 const left=remaining(c,int),{stock}=workshop(c,int);
 if(rancher(c)<10||stock<2||left>=Math.max(1,int))return c;
 return {...c,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[key]:left+1,"alchemist.reagents":stock-2}}};
}
