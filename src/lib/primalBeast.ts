import type {Character} from "./character";

export const forms={
  land:{title:"Szárazföldi",size:"Közepes",speed:"40 láb · Mászás 40",scores:[14,14,15,8,14,11],die:8,types:["zúzó","szúró","vágó"],trait:"Legalább 20 láb egyenes roham után +1d6 sebzés. A Nagy vagy kisebb célpont földre kerül."},
  sky:{title:"Légi",size:"Kicsi",speed:"10 láb · Repülés 60",scores:[6,16,13,8,14,11],die:4,types:["vágó"],trait:"Repülve elhagyhatja az ellenfél hatótávját alkalmi támadás kiváltása nélkül."},
  sea:{title:"Vízi",size:"Közepes",speed:"5 láb · Úszás 60",scores:[14,14,15,8,14,11],die:6,types:["zúzó","szúró"],trait:"Vízben és levegőn is lélegzik. Találatkor megragadja a célpontot."}
};
export type Form=keyof typeof forms;
export type Companion={
  form:Form;name:string;damage:string;lost:number;token?:string;
  victimId?:string;victimName?:string;
  action?:string;bonus?:string;strikes?:number;pending?:boolean;marked?:boolean;reaction?:boolean;
  revive?:number;deadRounds?:number;shared?:string;
};
export function beastLevel(c:Character){
  return c.subclasses?.ranger==="beast-master"?(c.classLevels.find(x=>x.classId==="ranger")?.level??0):0;
}
export function stats(form:Form,n:number,wis:number,pb:number){
  const sky=form==="sky",f=forms[form];
  return {...f,max:(n+1)*(sky?4:5),hitDie:sky?6:8,ac:13+wis,attack:pb+wis,dc:8+pb+wis,
    bonus:wis+(sky?3:2),darkvision:form==="sea"?90:60,
    checks:f.scores.map(score=>Math.floor((score-10)/2)+pb)};
}
export function normalizeBeast(b:Companion|undefined,n:number):Companion|undefined{
  if(!b||n<3||!Object.hasOwn(forms,b.form))return;
  const f=forms[b.form];
  const count=(v:number|undefined,max:number)=>Number.isInteger(v)?Math.max(0,Math.min(v??0,max)):0;
  const label=(v:unknown)=>typeof v==="string"?v.trim().slice(0,90):"";
  return {form:b.form,name:label(b.name)||f.title,damage:f.types.includes(b.damage)?b.damage:f.types[0],
    token:label(b.token)||undefined,lost:count(b.lost,stats(b.form,n,0,0).max),
    action:label(b.action),bonus:label(b.bonus),reaction:b.reaction===true,
    victimId:b.pending?label(b.victimId):undefined,victimName:b.pending?label(b.victimName):undefined,
    pending:b.pending===true,strikes:count(b.strikes,n>=11?2:1),marked:b.marked===true,shared:label(b.shared),
    deadRounds:count(b.deadRounds,600),revive:count(b.revive,10)};
}
export function freshTurn(b:Companion):Companion{
  return {...b,victimId:undefined,victimName:undefined,action:undefined,bonus:undefined,pending:false,strikes:0,marked:false,reaction:false};
}
export function beastTick(c:Character):Partial<Character>{
  if(!c.companion)return {};
  const b=freshTurn(c.companion);
  if(b.revive)return {companion:{...b,revive:b.revive-1,...(b.revive===1?{lost:0,deadRounds:0}:{})}};
  const dead=b.lost>=stats(b.form,beastLevel(c),0,0).max;
  return {companion:dead?{...b,deadRounds:Math.min(600,(b.deadRounds??0)+1)}:b};
}
export function beastRest(c:Character,long:boolean):Partial<Character>{
  if(beastLevel(c)<3)return {};
  const b=c.companion;
  const dead=b&&b.lost>=stats(b.form,beastLevel(c),0,0).max;
  return {beastSwap:long||c.beastSwap,companion:b?{...freshTurn(b),revive:0,
    lost:b.revive||long&&!dead?0:b.lost,deadRounds:dead&&!b.revive?600:0,shared:undefined}:undefined};
}

export function inReach(feet:number|undefined){
  return feet!==undefined&&Number.isFinite(feet)&&feet>=0&&feet<=5;
}
export function beastMark(c:Character){
  const b=c.companion,m=c.concentrationSpell;
  if(!b?.pending||b.marked||beastLevel(c)<11||m?.spellId!=="hunters-mark")return false;
  if(!m.quarryId||!b.victimId)return undefined;
  return b.victimId===m.quarryId;
}
export function companionStats(c:Character,wis:number,pb:number){
  const b=c.companion!;
  const n=beastLevel(c),base=stats(b.form,n,wis,pb);
  const shared=(id:string)=>n>=15&&c.activeSpellEffects?.some(e=>e.spellId===id&&e.sharedWithBeast&&e.remainingSeconds>0);
  return {...base,ac:shared("barkskin")?Math.max(17,base.ac):base.ac,
    darkvision:shared("darkvision")?150:base.darkvision};
}
