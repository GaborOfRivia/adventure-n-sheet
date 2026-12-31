import {BUILTIN_CONTENT} from "@/lib/content";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {workshop} from "@/lib/brewing";
import {activeDiscoveries} from "@/lib/discoveries";
import {convertDice,payForRoll,rechargeRevive,revive} from "@/lib/discoveryActions";
import type {DerivedSheet} from "@/lib/engine";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;
 roll:(formula:string,label:string,kind:"damage",critical:boolean)=>Promise<{total:number}|null>};
export function DiscoveryActions({c,d,change,busy,roll}:Props){
 const [counts,setCounts]=useState<Record<string,number>>({});
 const [pending,lock]=useState(false);
 const [message,report]=useState("");
 const ids=activeDiscoveries(c),{level,stock,max}=workshop(c,0);
 if(!ids.includes("combat")&&!ids.includes("necro"))return null;
 const next=convertDice(c,counts);
 const gained=workshop(next,0).stock-stock;
 async function brand(critical:boolean){
  if(busy||pending||payForRoll(c,"combat")===c)return;
  lock(true);
  try{
   const result=await roll("1d10","Harci tanulmányok · tüzes bélyeg","damage",critical);
   if(result){
    change(prev=>payForRoll(prev,"combat"));
    report("Tüzes bélyeg · "+result.total+" tűzsebzés");
   }
  }finally{lock(false)}
 }
 return <fieldset disabled={busy||pending} className="grid gap-2 py-2 text-sm [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50">
  {ids.includes("combat")&&<details>
   <summary className="cursor-pointer">Tüzes bélyeg · 1 reagens</summary>
   <p>Közelharci fegyver találatakor</p>
   <div className="flex flex-wrap gap-2">
    <button type="button" disabled={payForRoll(c,"combat")===c} onClick={()=>void brand(false)}>+1d10 tűz</button>
    <button type="button" disabled={payForRoll(c,"combat")===c} onClick={()=>void brand(true)}>Kritikus · +2d10</button>
   </div>
  </details>}
  {ids.includes("necro")&&<>
   <details>
    <summary className="cursor-pointer">Életerőkockák átváltása · {stock}/{max} reagens</summary>
    {d.hitDice.map(row=><label key={row.classId} className="flex items-center justify-between gap-2">
     {BUILTIN_CONTENT.classes.find(x=>x.id===row.classId)?.name??row.classId} · d{row.die}
     <select className="rounded border bg-background p-2" value={counts[row.classId]??0} onChange={e=>setCounts({...counts,[row.classId]:Number(e.target.value)})}>
      {Array.from({length:row.current+1},(_,i)=><option key={i} value={i}>{i} / {row.current}</option>)}
     </select>
    </label>)}
    <p>Két kockánként egy reagens jár. A páratlanul maradt kockát is elköltöd.</p>
    <button type="button" disabled={!gained} onClick={()=>{change(prev=>convertDice(prev,counts));setCounts({});report("Visszanyert reagensek · "+gained)}}>Bónuszakció · +{gained} reagens</button>
   </details>
   <details>
    <summary className="cursor-pointer">Lázár-szeg · {c.lazarusUsed?"elhasználva":"elérhető"}</summary>
    <p>5 lábon belül, legfeljebb egy perce elhunyt lény. A célpont lapján kézzel állíts be 1 életerőt és {2*level} ideiglenes életerőt.</p>
    {c.lazarusUsed?<button type="button" disabled={rechargeRevive(c)===c} onClick={()=>{change(rechargeRevive);report("Lázár-szeg visszatöltve.")}}>Visszatöltés · 5 reagens</button>:
    <button type="button" disabled={revive(c)===c} onClick={()=>{change(revive);report("Lázár-szeg · 1 ÉP és "+2*level+" ideiglenes ÉP")}}>Felhasználás · Mágia akció</button>}
   </details>
  </>}
  <output>{message}</output>
 </fieldset>;
}
