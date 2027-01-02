import type {Character,Attack} from "./character";
import type {SubclassRule} from "@/types/rules";
import {level,bonus} from "./craftsman";
import {WEAPON_CATALOG} from "./weapons";

export const blades:SubclassRule={
 id:"bladeworker",name:"Pengekovácsok céhe",classId:"craftsman",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"versatilist","Sokoldalú fegyverforgató","Saját körödben egyszer előnnyel dobhatsz egy fegyveres támadást. Ugyanezt a fegyvertípust kezdeményezés vagy pihenő után választhatod újra."],
 [3,"bane","Vesztőrúna","Hosszú pihenő végén egy mestermunka fegyverre rúnát véshetsz. Ha a kiválasztott lénytípusnak sebzést okozol vele, további 1d6 erősebzést szenved. Csak te használhatod. Legfeljebb a mestermunka-bónuszoddal egyező számú fegyveren lehet rúnád."],
 [6,"flex","Rugalmas fogás","Saját körödben 5 lábbal nő a kétkezes vagy sokoldalú mestermunka közelharci fegyvereid elérése."],
 [10,"disarm","Védekező lefegyverzés","Ha egy 5 lábon belül látható lény fegyverrel támad, reakcióval Erő mentőre kényszerítheted. Kudarc esetén elejti az általad választott tárgyát egy általad kijelölt helyre, tőle legfeljebb 10 lábra. Másik fegyverrel vagy puszta kézzel támadhat helyette, különben a támadás célt téveszt."],
 [14,"vicious","Kíméletlen csapás","Előnyös közelharci fegyverdobásodat hátrányossá változtathatod. Ha eltalálod a célpontot, a találat kritikus."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export const foes={aberration:"Rendellenesség",celestial:"Égi lény",dragon:"Sárkány",elemental:"Elemi lény",fey:"Tündérlény",fiend:"Alvilági lény",giant:"Óriás",undead:"Élőholt"};
export type Foe=keyof typeof foes;
export const bladeLevel=(c:Character)=>c.subclasses?.craftsman===blades.id?level(c):0;
const weapon=(a:Attack)=>WEAPON_CATALOG.find(x=>x.id===a.weaponId);
export const kind=(a:Attack)=>a.weaponId||(a.attackType&&(a.weaponType||a.name).trim().toLowerCase());
export function flex(c:Character,a:Attack){
 const w=weapon(a);
 return bladeLevel(c)>=6&&a.masterwork&&(w?.attackType??a.attackType)==="melee"&&
 (a.weaponProperties?.length?a.weaponProperties:w?.properties)?.some(p=>p==="two-handed"||p==="versatile");
}
export function available(c:Character,a:Attack){
 const id=kind(a);
 return bladeLevel(c)>=3&&!!id&&!c.bladeUsed&&!c.bladeKinds?.includes(id);
}
export function spend(c:Character,a:Attack):Character{
 const id=kind(a);
 return id&&available(c,a)?{...c,bladeUsed:true,bladeKinds:[...c.bladeKinds??[],id]}:c;
}
export function renew(c:Character,long=false):Character{
 return bladeLevel(c)<3?c:{...c,bladeKinds:[],bladeUsed:false,etched:long?false:c.etched};
}
export function etch(c:Character,id:string,foe:Foe,remove:string):Character{
 const n=bladeLevel(c),a=c.attacks.find(x=>x.id===id);
 if(n<3||c.etched||!a?.masterwork||!kind(a)||!Object.hasOwn(foes,foe)||a.bane===foe)return c;
 const marked=c.attacks.filter(x=>x.masterwork&&x.bane&&x.id!==id&&x.id!==remove);
 if(marked.length>=bonus(n))return c;
 return {...c,etched:true,attacks:c.attacks.map(x=>x.id===id?{...x,bane:foe}:x.id===remove?{...x,bane:undefined}:x)};
}
export function disarm(c:Character):Character{
 if(bladeLevel(c)<10||c.turnActionUsage?.reaction||c.hp.current<=0)return c;
 return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function vicious(c:Character,a:Attack,mode:string){
 return bladeLevel(c)>=14&&mode==="advantage"&&(weapon(a)?.attackType??a.attackType)==="melee";
}
