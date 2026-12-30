import type {Attack,Character} from "./character";
import {WEAPON_CATALOG} from "./weapons";

export type Bond={weapon:string;existing?:string;cha:boolean;damage:string};
export type Familiar={hp?:number;ready?:boolean;form:string;movement:"fly"|"swim";reaction:boolean};
export const energies=["","nekrotikus","pszichikai","sugárzó"];
export const forms=["Pokolfióka (Imp)","Álsárkány","Kvázit","Csontváz","Slaad ebihal","Csodaszfinx","Tündérmanó (Sprite)","Mérges kígyó","Denevér","Macska","Béka","Holló","Bagoly","Patkány","Pók","Polip","Rák","Gyík","Sólyom","Csikóhal","Menyét"];
export const summonedId="warlock.pact.blade";
export function cleanBonds(c:Character):Character{
 const b=c.bond,f=c.familiar,d=c.resources?.deathSaves;
 const valid=b&&c.prayers?.includes("blade")&&!d?.instantDeath&&(d?.failures??0)<3&&
 (b.existing?c.attacks.some(a=>a.id===b.existing&&a.weaponId===b.weapon&&!!a.weaponId):WEAPON_CATALOG.some(w=>w.id===b.weapon&&w.attackType==="melee"));
 return {...c,bond:valid?{weapon:b.weapon,existing:b.existing||undefined,cha:b.cha!==false,damage:energies.includes(b.damage)?b.damage:""}:undefined,
 familiar:f&&c.prayers?.includes("chain")&&typeof f.form==="string"&&f.form.trim()?{form:f.form.trim().slice(0,60),movement:f.movement==="swim"?"swim":"fly",ready:f.ready===true,hp:typeof f.hp==="number"&&Number.isInteger(f.hp)?Math.max(0,f.hp):undefined,reaction:f.reaction===true}:undefined};
}
export function bonded(c:Character,id:string){
 return !!c.bond&&c.prayers?.includes("blade")&&id===(c.bond.existing||summonedId);
}
export function pactAttacks(c:Character,attacks:Attack[]):Attack[]{
 const b=c.bond;
 if(!b||!c.prayers?.includes("blade"))return attacks;
 const w=WEAPON_CATALOG.find(x=>x.id===b.weapon&&x.attackType==="melee");
 const extra:Attack[]=!b.existing&&w?[{id:summonedId,name:w.name,weaponId:w.id,attackType:w.attackType,ability:"str",damage:w.damage,damageType:w.damageType,weaponProperties:w.properties,weaponNormalRange:w.normalRange,weaponLongRange:w.longRange,mastery:w.mastery,versatileDamage:w.versatileDamage,bonus:0,proficient:true}]:[];
 return [...attacks,...extra].map(a=>bonded(c,a.id)?{...a,name:a.name+" · Paktum",proficient:true,ability:b.cha?"cha":a.ability,damageType:b.damage||a.damageType}:a);
}
export function bind(c:Character,weapon:string,existing?:string){
 if(!c.prayers?.includes("blade")||c.fighterChampionTurnStarted&&c.turnActionUsage?.bonusAction)return c;
 const next=cleanBonds({...c,bond:{weapon,existing,cha:true,damage:""}});
 if(!next.bond)return c;
 return c.fighterChampionTurnStarted?{...next,turnActionUsage:{action:!!c.turnActionUsage?.action,reaction:!!c.turnActionUsage?.reaction,bonusAction:true}}:next;
}
export function command(c:Character,mode:"attack"|"bonusAction"|"reaction",canGiveAttack:boolean):Character{
 const f=c.familiar,t=c.turnActionUsage??{action:false,bonusAction:false,reaction:false};
 if(!f||!c.prayers?.includes("chain"))return c;
 if(mode==="attack"){
   if(!c.fighterChampionTurnStarted||f.reaction||!canGiveAttack)return c;
   return {...c,familiar:{...f,reaction:true,ready:true},monkAttacksUsed:(c.monkAttacksUsed??0)+1};
 }
 if(!c.prayers.includes("invest")||t[mode]||mode==="bonusAction"&&!c.fighterChampionTurnStarted)return c;
 return {...c,familiar:mode==="bonusAction"?{...f,ready:true}:f,turnActionUsage:{...t,[mode]:true}};
}