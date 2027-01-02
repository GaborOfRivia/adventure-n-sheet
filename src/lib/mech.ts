import type {Character} from "./character";
import type {SubclassRule} from "@/types/rules";
import {level,bonus} from "./craftsman";
import {WEAPON_CATALOG} from "./weapons";

export const mechanaut:SubclassRule={
 id:"mechanaut",classId:"craftsman",name:"Géplovasok céhe",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"apparatus","Harci gépezet","Nagy szerkezet. A be- és kiszállás 5 lábon belül a saját sebességed felébe kerül, lefelé kerekítve. Az utastér teljes fedezéket ad. A gép a pilóta körében mozog, az ő akcióit használja. Csak az alkotó támadhat vele, Intelligenciával. Mágia akcióra csak külön képesség jogosít."],
 [3,"cockpit","Fülkefejlesztés","Válassz fényszórót, hangszórót vagy utasülést. Hosszú pihenő végén cserélhető."],
 [6,"frame","Vázfejlesztés","Póklábak, búvárharang vagy megerősített felfüggesztés közül választhatsz. Hosszú pihenő végén cserélhető."],
 [10,"eject","Katapultülés","Ha vezetés közben sebzést kapsz, reakcióval kilőheted magad és utasodat. Mindketten választhattok egy látható helyet 30 lábon belül."],
 [14,"magitech","Mágiatechnikai fejlesztés","Balliszta, rakétavető vagy rakétahajtómű közül választhatsz. A mestermunka-bónuszod adja a használatok számát. Rövid pihenővel egyet, hosszúval mindet visszanyered."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export const tier=(c:Character)=>c.subclasses?.craftsman===mechanaut.id?level(c):0;
export const choices={
 cockpit:["Fényszóró","Hangszóró","Utasülés"],
 frame:["Póklábak","Búvárharang","Megerősített felfüggesztés"],
 tech:["Balliszta","Rakétavető","Rakétahajtómű"],
 ward:["Nincs","Adamantin","Rejtőző","Szárnyas"]
};
export type Mech={hp:number;spent:number;dice:number;mode:"wait"|"follow"|"pilot";patched:boolean;rocket:boolean;wing:boolean;lamp:boolean;passenger:boolean;hits:number;cockpit:string;frame:string;tech:string;ward:string;left:string;right:string};
export function cleanMech(m:Partial<Mech>|undefined,n:number):Mech{
 const num=(v:unknown,max:number,fallback=0)=>Number.isInteger(v)?Math.max(0,Math.min(max,Number(v))):fallback;
 const pick=(key:keyof typeof choices,min:number)=>n>=min&&choices[key].includes(String(m?.[key]))?String(m?.[key]):"";
 const hp=num(m?.hp,5*n,5*n),patched=!hp&&m?.patched===true;
 const arm=(id?:string)=>typeof id==="string"?id.slice(0,120):"";
 return {hp,patched,spent:num(m?.spent,bonus(n)),dice:num(m?.dice,n),hits:num(m?.hits,3),
 mode:(hp||patched)&&(m?.mode==="pilot"||m?.mode==="follow")?m.mode:"wait",
 cockpit:pick("cockpit",3),frame:pick("frame",6),tech:pick("tech",14),ward:pick("ward",13),
 lamp:m?.lamp===true&&pick("cockpit",3)==="Fényszóró",passenger:!!hp&&m?.passenger===true&&pick("cockpit",3)==="Utasülés",
 rocket:m?.rocket===true&&pick("tech",14)==="Rakétahajtómű",wing:m?.wing===true&&pick("ward",13)==="Szárnyas",
 left:arm(m?.left),right:m?.right?.startsWith?.('own:')&&m.right===m.left?'':arm(m?.right)};
}
export const machine=(c:Character)=>cleanMech(c.mech,tier(c));
export const update=(c:Character,patch:Partial<Mech>):Character=>({...c,mech:cleanMech({...machine(c),...patch},tier(c))});
export function mechRest(c:Character,long:boolean):Character{
 if(tier(c)<3)return c;
 const m=machine(c);
 return update(c,{hits:0,wing:false,rocket:false,spent:long?0:Math.max(0,m.spent-1),...(long?{hp:tier(c)*5,dice:0,patched:false}:{})});
}
export function arm(c:Character,id:string){
 const a=c.attacks.find(x=>"own:"+x.id===id&&x.masterwork);
 const w=WEAPON_CATALOG.find(x=>x.id===(a?.weaponId??id));
 return {name:a?.name??w?.name??"Zúzóököl",dice:a?.versatileDamage||a?.damage||w?.versatileDamage||w?.damage||"2d6",
 ranged:(a?.attackType??w?.attackType)==="ranged",type:a?.damageType??w?.damageType??"zúzó",plus:a?bonus(tier(c)):0};
}
export function install(c:Character,side:"left"|"right",id:string){
 const other=machine(c)[side==="left"?"right":"left"];
 if(id.startsWith("own:")&&(id===other||!c.attacks.some(x=>"own:"+x.id===id&&x.masterwork&&x.weaponId)))return c;
 if(arm(c,id).ranged&&arm(c,other).ranged)return c;
 return update(c,{[side]:id});
}
export function impact(m:Mech,raw:number,type:string){
 if(!Number.isSafeInteger(raw)||raw<=0||["poison","psychic"].includes(type)||type==="fall"&&m.frame==="Megerősített felfüggesztés")return 0;
 return m.mode==="pilot"?Math.floor(raw/2):raw;
}
export function harm(c:Character,raw:number,type:string,damage:(p:Character,v:number)=>Character):Character{
 const m=machine(c),v=impact(m,raw,type);
 if(!v||!m.hp)return c;
 const pilot=m.mode==="pilot",out=update(pilot?damage(c,v):c,{hp:Math.max(0,m.hp-v)});
 return pilot&&m.hp<=v&&!out.conditions.includes("prone")?{...out,conditions:[...out.conditions,"prone"]}:out;
}
export function operate(c:Character,what:"tech"|"attack"|"eject"|"repair"|"cockpit"|"ward"):Character{
 const m=machine(c),n=tier(c),u={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(n<3||c.hp.current<=0)return c;
 if(what==="repair")return m.hp||m.patched||u.action?c:update({...c,turnActionUsage:{...u,action:true}},{patched:true});
 if(m.mode!=="pilot"||!m.hp)return c;
 if(what==="attack"){
  if((u.action&&!m.hits)||m.hits>=(m.rocket?3:n>=5?2:1))return c;
  return update({...c,turnActionUsage:{...u,action:true}},{hits:m.hits+1});
 }
 if(what==="eject")return n<10||u.reaction?c:update({...c,turnActionUsage:{...u,reaction:true}},{mode:"wait",passenger:false});
 if(what==="cockpit")return u.action||!choices.cockpit.slice(0,2).includes(m.cockpit)?c:update({...c,turnActionUsage:{...u,action:true}},{lamp:!m.lamp});
 if(what==="ward")return u.bonusAction||!choices.ward.slice(2).includes(m.ward)?c:update({...c,turnActionUsage:{...u,bonusAction:true}},{wing:m.ward==="Szárnyas"});
 const key=m.tech==="Rakétahajtómű"?"bonusAction":"action";
 return !m.tech||m.spent>=bonus(n)||u[key]?c:update({...c,turnActionUsage:{...u,[key]:true}},{spent:m.spent+1,rocket:key==="bonusAction"});
}
