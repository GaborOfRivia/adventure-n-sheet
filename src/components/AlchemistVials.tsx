import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {mixVials,useVial,vials} from "@/lib/alchemistTechniques";
import {activeDiscoveries} from "@/lib/discoveries";
import {alchemistLevel} from "@/lib/brewing";

export type WorkshopProps={c:Character;int:number;pb:number;change:Dispatch<SetStateAction<Character>>;busy:boolean;roll:(formula:string,label:string)=>Promise<unknown>};
export function AlchemistVials({c,int,pb,change,busy,roll}:WorkshopProps){
 const [group,pick]=useState("0123"),[quick,setQuick]=useState(false);
 const ids=activeDiscoveries(c),basic=ids.includes("basic");
 if(!basic&&!c.vialGroups?.length)return null;
 const dc=8+pb+int+(ids.includes("precision")?(alchemistLevel(c)>=11?2:1):0);
 const dice=["3d6","2d4","3d8",""];
 return <details className="my-2 rounded border p-2">
  <summary className="cursor-pointer">Fiolák · Ügyesség mentő NF {dc}</summary>
  {basic&&<div className="my-2 flex flex-wrap gap-2">
   {[...group].map((x,i)=><select key={i} className="rounded border bg-background p-1" aria-label={(i+1)+". fiola"} value={x} onChange={e=>pick(group.slice(0,i)+e.target.value+group.slice(i+1))}>
    {vials.map((name,j)=><option key={name} value={j}>{name}</option>)}
   </select>)}
   <button type="button" className="rounded border p-2 disabled:opacity-50" disabled={busy||mixVials(c,int,group)===c} onClick={()=>change(prev=>mixVials(prev,int,group))}>Négy fiola · 1 reagens</button>
  </div>}
  {basic&&!!c.vialGroups?.length&&<label><input type="checkbox" checked={quick} onChange={e=>setQuick(e.target.checked)}/> Feltöltött bomba mellett, bónuszakcióként</label>}
  {c.vialGroups?.map((row,i)=><div key={i} className="my-2 border-t">
   {[...row].map((x,j)=>{
    const name=vials[+x],formula=dice[+x],fast=quick&&basic;
    return <div key={j} className="flex flex-wrap items-center gap-2 py-1">
     <strong>{name}</strong>
     {formula?<button type="button" disabled={busy} onClick={()=>void roll(formula,name+" · fiola")}>{formula} sebzés</button>:<span>Égő olaj · +{5+int} tűzsebzés</span>}
     <button type="button" className="rounded border p-1 disabled:opacity-50" disabled={busy||useVial(c,row,i,j,fast)===c} onClick={()=>{change(prev=>useVial(prev,row,i,j,fast));setQuick(false)}}>Elhasználás</button>
    </div>;
   })}
  </div>)}
  <small>Egy adag egy italhelyet foglal. A sebzésdobás külön történik. Szenteltvíz csak élőholt és pokolfajzat ellen hat.</small>
 </details>;
}
