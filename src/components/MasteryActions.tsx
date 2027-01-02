import {masteryMap,applyOnMap,encounterFor} from "./monkTargets";
import {labels,markTarget} from "./masteryMarks";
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
 const source=c.linkedMiniId,map=masteryMap(source);
 const [picked,pickTarget]=useState<{key:string;id:string}>();
 const target=map?.rows.find(r=>r.id===(picked?.key===map?.key?picked?.id:map?.selection));
 const targeted=(id:string)=>id==="push"||id==="graze"||Object.hasOwn(labels,id);
 if(!ids.length)return null;
 const chosen=ability??(mod("dex")>mod("str")?"dex":"str");
 const name=(key:string)=>names[key]??options(a,level(c)).find(x=>x[0]===key)?.[1]??key;
 async function apply(id:string){
  if(!map||!target||busy||rolling)return;
  const hp=encounterFor(source,target.id)?.current;
  let amount=0;
  if(id==="push"){
   const input=window.prompt(target.name+" · Találat után Nagy vagy kisebb célpontot egyenesen ellökhetsz. Hány lábbal? (1–10)","5");
   if(!input)return;
   amount=Number(input);
   if(!Number.isInteger(amount)||amount<1||amount>10){show("1 és 10 közötti egész számot adj meg.");return}
  }else if(id==="graze"){
   if(!hp){show("Adj meg pozitív aktuális HP-t a mini adatlapján.");return}
   const input=window.prompt(target.name+" · Tévesztés után levonandó "+a.damageType+" sebzés az ellenállások után (helyi mini, "+hp+" HP)",String(Math.max(0,mod(a.ability))));
   if(!input)return;
   amount=Number(input);
   if(!Number.isSafeInteger(amount)||amount<=0){show("Pozitív egész sebzést adj meg.");return}
  }else if(!window.confirm(target.name+" · "+rules[id]+" Teljesültek a feltételek?"))return;
  lock(true);
  try{
   const result=await applyOnMap(source,map.key,target.id,t=>markTarget(t,id,amount,hp),id,amount);
   if(id==="push"){show(result?target.name+" · Lökés "+amount+" láb":"A lökés nem lehetséges. Ellenőrizd az útvonalat, a magasságot és a célpontot.");return}
   show(!result?"A jelölő már aktív, vagy a célpont megváltozott. Ellenőrizd a térképet.":target.name+" · "+(id==="graze"?result.encounter?.current+" HP":labels[id]+" · A jelölőt a mini adatlapján törölheted."));
  }catch(error){show(error instanceof Error&&error.message==="live-sync"?"Helyben mentve. A közös térkép frissítése nem sikerült, ellenőrizd a megosztást.":"A helyi térkép mentése sikertelen.")}finally{lock(false)}
 }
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
  {map&&ids.some(targeted)&&<label>Célpont · utolsó térkép
   <select aria-label="Mesterség célpontja" value={target?.id??""} disabled={rolling||busy} onChange={e=>{pickTarget({key:map.key,id:e.target.value});show("")}}>
    <option value="">Válassz minit</option>
    {map.rows.map((r,i)=><option key={r.id} value={r.id}>{i+1}. {r.name} · {Math.round(r.distance)} láb</option>)}
   </select>
  </label>}
  {ids.map(id=><div key={id} className="my-2">
   <strong>{name(id)} </strong>{rules[id]}
   {id==="topple"&&<b> NF {8+pb+mod(a.ability)}</b>}
   {id==="graze"&&<b> {Math.max(0,mod(a.ability))} {a.damageType}</b>}
   {["tension","bludgeon","explode"].includes(id)&&<select aria-label={name(id)+" tulajdonsága"} value={id==="tension"?a.ability:chosen} onChange={e=>{
    const v=e.target.value as "str"|"dex";
    if(id==="tension")change(p=>({...p,attacks:p.attacks.map(x=>x.id===a.id?{...x,ability:v}:x)}));else pick(v);
   }}><option value="str">Erő</option><option value="dex">Ügyesség</option></select>}
   {id==="bludgeon"&&<label><input type="checkbox" checked={two} onChange={e=>both(e.target.checked)}/>Két kéz</label>}
   {target&&targeted(id)&&<button type="button" disabled={busy||rolling||id==="graze"&&mod(a.ability)<=0} onClick={()=>void apply(id)}>{id==="graze"?"HP levonása":id==="push"?"Lökés":"Jelölés"} · {target.name}</button>}
   {actions.includes(id)&&<button type="button" disabled={busy||rolling||useMastery(c,a,id)===c} onClick={()=>void use(id)}>{name(id)} használata</button>}
  </div>)}
  <output>{note}</output>
 </details>
}
