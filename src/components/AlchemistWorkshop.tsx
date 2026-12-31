import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {craft,workshop,refund as recovery} from "@/lib/brewing";
import {hasIncapacitatingCondition} from "@/lib/engine";

export function AlchemistWorkshop({c,int,change}:{c:Character;int:number;change:Dispatch<SetStateAction<Character>>}){
 const [selected,select]=useState("heal");
 const {level,max,bonus,items,limit,stock,options}=workshop(c,int);
 const recipe=options.find(r=>r.id===selected)??options[0];
 if(!recipe)return null;
 const blocked=c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const reason=blocked?"Most nem cselekedhetsz.":items.length>=limit?"Megtelt az italtartó.":stock+bonus<recipe.cost?"Kevés a reagens.":"";
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Alkimistaműhely · {stock}/{max} reagens {bonus>0&&" + "+bonus+" főzéshez"} · {items.length}/{limit} ital</summary>
  <div className="mt-3 flex flex-wrap items-center gap-2">
   <select aria-label="Bájital receptje" className="min-w-0 max-w-full rounded border bg-background p-2" value={recipe.id} onChange={e=>select(e.target.value)}>
    {options.map(r=><option key={r.id} value={r.id}>{r.name} · {r.cost} reagens</option>)}
   </select>
   <button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={!!reason} onClick={()=>change(prev=>craft(prev,int,{type:"brew",id:recipe.id}))}>Főzés · 10 perc</button>
  </div>
  {reason&&<p role="status">{reason}</p>}
  {level>=20&&<p>A bölcsek kövével egy használat akció is elég.</p>}
  {items.map((id,index)=>{
   const {recipe:r,normal,special,state}=recovery(id,stock,max,c.brewingBonus??4);
   if(!r)return null;
   const refund=normal+special;
   return <div key={index} className="mt-2 flex flex-wrap items-center gap-3 border-t pt-2">
    <strong className="mr-auto">{r.name}{state==="double"?" · 2 adag":state==="partial"?" · 1 adag":""}</strong>
    <button type="button" disabled={blocked} onClick={()=>change(prev=>craft(prev,int,{type:"use",index,id}))}>Felhasználás</button>
    <button type="button" disabled={blocked||!refund} onClick={()=>change(prev=>craft(prev,int,{type:"distill",index,id}))}>Visszabontás (+{refund})</button>
   </div>;
  })}
  <p className="mt-2 text-xs opacity-80">Főzés közben visszabonthatod az italokat. Hosszú pihenő végén lejárnak. A felhasználás levonja az italt, a hatást kézzel alkalmazd.</p>
 </details>;
}
