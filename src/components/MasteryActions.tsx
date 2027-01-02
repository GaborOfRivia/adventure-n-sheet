import {useState,type Dispatch,type SetStateAction} from "react";
import {attackBonus,damageFormula,signed,type Attack,type Character} from "@/lib/character";
import {craftCritical,options,level} from "@/lib/craftsman";
import {masteries,rules,useMastery} from "@/lib/craftMastery";

type Props={c:Character;a:Attack;change:Dispatch<SetStateAction<Character>>;mod:(id:Attack["ability"])=>number;pb:number;busy:boolean;roll:(f:string,label:string,k:"attack"|"damage",crit:boolean,mode:"normal"|"disadvantage",threshold:number)=>Promise<{total:number;natural?:number}|null>};
const names:Record<string,string>={cleave:"Hasítás",graze:"Súrolás",nick:"Metszés",push:"Lökés",sap:"Gyengítés",slow:"Lassítás",topple:"Fellökés",vex:"Zavarás"};
const actions=["cleave","twinshot","flurry","bludgeon","explode","parry","mounted","follow-through","finisher","rake"];
export function MasteryActions({c,a,change,mod,pb,busy,roll}:Props){
 const ids=masteries(c,a);
 const [rolling,lock]=useState(false),[note,show]=useState(""),[two,both]=useState(false),[ability,pick]=useState<"str"|"dex"|null>(null);
 if(!ids.length)return null;
 const chosen=ability??(mod("dex")>mod("str")?"dex":"str");
 const name=(key:string)=>names[key]??options(a,level(c)).find(x=>x[0]===key)?.[1]??key;
 async function use(id:string){
  if(rolling||busy||useMastery(c,a,id)===c||!window.confirm(name(id)+" · "+rules[id]+" Használod?"))return;
  const spend=()=>change(p=>useMastery(p,a,id));
  if(id==="mounted"||id==="parry"){spend();return}
  const w:Attack=id==="bludgeon"?{...a,attackType:"melee",ability:chosen,damage:two?"1d8":"1d6",usingTwoHands:two,damageType:"zúzó"}:id==="explode"?{...a,ability:chosen}:a;
  const label=w.name+" · "+name(id),threshold=craftCritical(c,a);
  const formula=damageFormula(c,w),remove=["cleave","twinshot","explode"].includes(id)?Math.max(0,mod(w.ability)):0;
  const damage=formula+(remove?"-"+remove:"");
  lock(true);
  try{
   if(["follow-through","finisher","rake","explode"].includes(id)){
    const crit=id!=="explode"&&window.confirm("Kritikus találat volt?");
    const f=id==="explode"?damage:id==="follow-through"?"2d12":id==="finisher"?"1d8":"1d6";
    const r=await roll(f,label+" · "+w.damageType,"damage",crit,"normal",20);
    if(r){spend();show(id==="explode"?"Ügyesség NF "+(8+pb+mod(chosen))+" · 5 láb sugarú gömb · "+r.total+" / sikerrel "+Math.floor(r.total/2):r.total+" "+w.damageType)}
    return;
   }
   const results:string[]=[];
   for(let i=0;i<(id==="flurry"?2:1);i++){
    const r=await roll("1d20"+signed(attackBonus(c,w)),label,"attack",false,id==="flurry"?"disadvantage":"normal",threshold);
    if(!r)return;
    if(i===0)spend();
    const hit=r.natural!==1&&(r.natural===20||window.confirm("Támadás "+r.total+" · talált?"));
    if(!hit){results.push("Tévesztés");continue}
    const d=await roll(damage,label+" · "+w.damageType,"damage",(r.natural??0)>=threshold,"normal",20);
    if(d)results.push(d.total+" "+w.damageType);
   }
   show(results.join(" / "));
  }finally{lock(false)}
 }
 return <details className="text-sm [&_button]:border [&_button]:p-1 [&_select]:bg-background">
  <summary>Mesterségek · {ids.map(name).join(" / ")}</summary>
  {ids.map(id=><div key={id} className="my-2">
   <strong>{name(id)} </strong>{rules[id]}
   {id==="topple"&&<b> NF {8+pb+mod(a.ability)}</b>}
   {id==="graze"&&<b> {Math.max(0,mod(a.ability))} {a.damageType}</b>}
   {["tension","bludgeon","explode"].includes(id)&&<select aria-label={name(id)+" tulajdonsága"} value={id==="tension"?a.ability:chosen} onChange={e=>{
    const v=e.target.value as "str"|"dex";
    if(id==="tension")change(p=>({...p,attacks:p.attacks.map(x=>x.id===a.id?{...x,ability:v}:x)}));else pick(v);
   }}><option value="str">Erő</option><option value="dex">Ügyesség</option></select>}
   {id==="bludgeon"&&<label><input type="checkbox" checked={two} onChange={e=>both(e.target.checked)}/>Két kéz</label>}
   {actions.includes(id)&&<button type="button" disabled={busy||rolling||useMastery(c,a,id)===c} onClick={()=>void use(id)}>{name(id)} használata</button>}
  </div>)}
  <output>{note}</output>
 </details>
}
