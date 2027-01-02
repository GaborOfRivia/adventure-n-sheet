import {canReplaceAttack,spendAttack} from "./attackBudget";
import type {Attack,Character} from "./character";
import type {SubclassRule,SpellRule} from "@/types/rules";
import type {RollResult} from "./roller";
import {level,bonus,weaponBonus} from "./craftsman";
export const knights:SubclassRule={
 id:"forgeknight",classId:"craftsman",name:"Kohólovagok céhe",selectionLevel:3,source:"Valda 2024",
 features:[
 [3,"portable","Hordozható kohó","Műhely nélkül is izzíthatsz fémet. Ha nálad van a kohó, ellenállsz a tűznek, fegyvered tűzsebzést okozhat, és Intelligenciával használhatod a Javítás és a Lángteremtés varázstrükköt. Javítás vagy pótlás hosszú pihenő alatt legalább 100 aranynyi anyagból."],
 [3,"flare","Fellobbanás","Tűzsebzésnél minden maximumot mutató kocka után egy ugyanolyat dobhatsz hozzá. A további maximumok is számítanak. A plusz kockák száma dobásonként legfeljebb az Intelligencia-módosítód, de legalább egy."],
 [6,"explosive","Robbanó fegyvertár","Tűzsebzésre képes mestermunka fegyver készítésekor vagy módosításakor hozzáadhatod a Robbanást. Körönként egy támadás helyett 5 láb sugarú robbanást idézhetsz elő. Közelharci fegyvernél az eléréseden belül választasz pontot, és te nem sérülsz."],
 [10,"scorching","Perzselő acél","Mestermunka páncélban reakcióval 2d10 tűzsebzést okozhatsz annak a legfeljebb 5 lábra lévő lénynek, amely közelharci támadással eltalált."],
 [14,"burst","Tűzkitörés","A kohót kézben tartva magadra központosított Tűzgolyót varázsolhatsz varázshely és komponensek nélkül. Te nem sérülsz. Használatainak száma a mestermunka-bónuszod. Rövid pihenővel egyet, hosszúval mindet visszanyered."]
 ].map(([n,id,name,description])=>({level:Number(n),id:String(id),name:String(name),description:String(description),activation:"passive" as const,effects:[]}))
};
export type Furnace="carried"|"held"|"away"|"broken";
export const rank=(c:Character)=>c.subclasses?.craftsman===knights.id?level(c):0;
export const carries=(c:Character)=>rank(c)>=3&&c.furnace!=="away"&&c.furnace!=="broken";
export const forgeTricks=(c:Character,spells:readonly SpellRule[])=>carries(c)?spells.filter(s=>s.level===0&&["mending","produce-flame"].includes(s.id)):[];
export const fiery=(c:Character,a:Attack)=>a.damageType==="tűz"||a.damageType==="fire"||carries(c);
export const canModify=(c:Character,a:Attack)=>rank(c)>=6&&a.masterwork&&a.attackType&&fiery(c,a);
export function blastFormula(c:Character,a:Attack,mod:number){
 const dice=a.usingTwoHands&&a.weaponProperties?.includes("versatile")&&a.versatileDamage||a.damage;
 const extra=weaponBonus(c,a)+Math.min(0,mod);
 return dice+(extra>0?"+"+extra:extra<0?String(extra):"");
}
export function heatRest(c:Character,rest:"short"|"long"):Character{
 if(rank(c)<3)return c;
 const repair=rest==="long"&&c.furnace==="broken"&&c.repairForge;
 return {...c,exploded:false,burstSpent:rest==="long"?0:Math.max(0,(c.burstSpent??0)-1),
 furnace:repair?"carried":c.furnace,repairForge:rest==="long"?false:c.repairForge};
}
export function useHeat(c:Character,kind:"burst"|"scorch"|"blast",id?:string):Character{
 const n=rank(c),u={action:false,bonusAction:false,reaction:false,...c.turnActionUsage};
 if(n<3||c.hp.current<=0)return c;
 if(kind==="scorch"){
  if(n<10||u.reaction||!c.equipment?.some(x=>x.equipped&&x.slot==="armor"&&x.masterwork))return c;
  return {...c,turnActionUsage:{...u,reaction:true}};
 }
 if(kind==="burst"?u.action:!canReplaceAttack(c))return c;
 if(kind==="burst"){
  if(n<14||c.furnace!=="held"||(c.burstSpent??0)>=bonus(n))return c;
  return {...c,burstSpent:(c.burstSpent??0)+1,turnActionUsage:{...u,action:true}};
 }
 const a=c.attacks.find(x=>x.id===id);
 if(!a||!canModify(c,a)||!(a.explosive||a.extraMasteries?.includes("explode"))||c.exploded)return c;
 return {...spendAttack(c),exploded:true};
}
export async function flare(r:RollResult,intelligence:number,draw:(sides:number)=>Promise<number>):Promise<RollResult>{
 if(r.kind!=="damage")return r;
 const queue=r.dice.flatMap(d=>d.values.filter(v=>v===d.sides).map(()=>d.sides)).sort((a,b)=>b-a);
 const dice=[...r.dice];
 let extra=0;
 for(let i=0;queue.length&&i<Math.max(1,intelligence);i++){
  const sides=queue.shift()!,value=await draw(sides);
  dice.push({qty:1,sides,values:[value]});extra+=value;
  if(value===sides)queue.unshift(sides);
 }
 return extra?{...r,dice,total:r.total+extra,label:r.label+" · Fellobbanás +"+extra,formula:r.formula+dice.slice(r.dice.length).map(d=>"+1d"+d.sides).join("")}:r;
}
