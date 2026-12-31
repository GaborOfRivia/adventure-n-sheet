import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {activeDiscoveries,discover,discoveries,discoveryLimit} from "@/lib/discoveries";
import {alchemistLevel} from "@/lib/brewing";

export function Discoveries({c,change,int,pb}:{c:Character;change:Dispatch<SetStateAction<Character>>;int:number;pb:number}){
 const [swap,setSwap]=useState("");
 const n=alchemistLevel(c),limit=discoveryLimit(n),active=activeDiscoveries(c);
 const free=c.subclasses?.alchemist==="venomsmith"&&n>=3;
 const used=active.length-Number(free);
 if(!limit&&!free)return null;
 const replace=c.discoverySwap&&active.includes(swap)?swap:"";
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Felfedezések · {used}/{limit}{free?" + 1 alosztályból":""}</summary>
  <p className="my-2">Alkimista mentő NF · {8+pb+int+(active.includes("precision")?(n>=11?2:1):0)}</p>
  {[true,false].map(selected=>discoveries.filter(([id])=>active.includes(id)===selected).map(([id,name,description])=>
   <details key={id} className="border-t py-2">
    <summary className="cursor-pointer">{selected?"✓ ":""}{name}{replace===id?" · cserére kijelölve":""}</summary>
    <p className="my-2">{description}</p>
    {selected&&id==="homunculus"&&<p>Életerő · {5*n} | Támadás · 1d20{int+pb>=0?"+":""}{int+pb}</p>}
    {selected?c.discoverySwap&&!(free&&id==="poison")&&<button type="button" className="rounded border p-2" onClick={()=>setSwap(replace===id?"":id)}>{replace===id?"Mégse":"Csere"}</button>:
     (used<limit||replace)&&<button type="button" className="rounded border p-2" onClick={()=>{change(prev=>discover(prev,id,replace||undefined));setSwap("")}}>{replace?"Csere erre":"Megtanulás"}</button>}
   </details>))}
 </details>;
}
