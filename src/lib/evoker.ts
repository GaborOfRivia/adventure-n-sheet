import type {Character} from "./character";
import type {SpellRule} from "@/types/rules";
import {parseFormula} from "./dice";

export const evokerFeatures=[
 [3,"savant","Az evokáció tudósa","Írj a könyvedbe két legfeljebb 2. szintű evokációt ingyen. Minden új varázshelyszint további egyet ad."],
 [3,"potent","Hatásos varázstrükk","Elhibázott támadás vagy sikeres mentő esetén a varázstrükk fél sebzést okoz, egyéb hatás nélkül."],
 [6,"sculpt","Varázslatformálás","A varázslat szintjénél eggyel több látható lényt óvhatsz meg az evokációdtól. Mentőjük automatikusan sikerül, a felezett sebzés helyett sem sebeződnek."],
 [10,"empowered","Felerősített evokáció","Egy varázslói evokáció egyetlen sebzésdobásához hozzáadhatod az Intelligenciamódosítódat."],
 [14,"overchannel","Túlcsatornázás","1–5. szintű varázshellyel elmondott varázslói varázslatod a varázslás körében maximálisan sebezhet. Hosszú pihenő után először ingyenes. Másodszor helyszintenként 2d12 nekrotikus sebzést szenvedsz, minden további alkalommal szintenként újabb 1d12-vel többet. Az ellenállás és immunitás nem véd."]
].map(([level,id,name,description])=>({id:"evoker."+id,level:Number(level),name:String(name),description:String(description),activation:"passive" as const,effects:[]}));

export function evoker(c:Character){
 return c.subclasses?.wizard==="evoker"?c.classLevels.find(row=>row.classId==="wizard")?.level??0:0;
}
export function evocation(s:SpellRule){
 return /^(evokáció|evocation)$/i.test(s.school??"")||s.id==="burning-hands";
}
export function shape(c:Character,s:SpellRule,level:number,names:string[]){
 if(evoker(c)<6||!evocation(s))return [];
 return [...new Set(names.map(n=>n.trim()).filter(Boolean))].slice(0,level+1);
}
export function empower(c:Character,s:SpellRule,wizard:boolean,int:number){
 return wizard&&evoker(c)>=10&&evocation(s)?int:0;
}
export function backlash(c:Character,wizard:boolean,rank?:number){
 if(!wizard||evoker(c)<14||!rank||rank>5||rank<1)return;
 const used=c.overchannelUses??0;
 return used?(used+1)*rank:0;
}
export function maximum(formula:string,critical=false){
 const parsed=parseFormula(formula);
 if(!parsed)throw new Error("Érvénytelen sebzésképlet.");
 return parsed.dice.reduce((total,d)=>total+d.sides*d.qty*(critical?2:1),parsed.modifier);
}
export function potent(c:Character,s:SpellRule){
 return evoker(c)>=3&&s.level===0&&(s.saveOrAttack?.type==="save"||s.saveOrAttack?.type==="attack");
}
