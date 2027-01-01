import {hasStone,stoneAction} from "@/lib/alchemistDefense";
import {useState} from "react";
import {Apothecary,type PharmacyProps} from "./Apothecary";
import {apothecary,dose} from "@/lib/apothecary";
import {AlchemistVials} from "./AlchemistVials";
import {deliver} from "@/lib/alchemistTechniques";
import {activeDiscoveries} from "@/lib/discoveries";
import {craft,workshop,refund as recovery} from "@/lib/brewing";
import {hasIncapacitatingCondition} from "@/lib/engine";

export function AlchemistWorkshop(props:PharmacyProps){
 const {c,int,change}=props;
 const used=(c.alchemistPotions?.length??0)+(c.vialGroups?.length??0);
 const toss=activeDiscoveries(c).includes("toss");
 const [selected,select]=useState("heal");
 const {level,max,bonus,items,limit,stock,options}=workshop(c,int);
 const recipe=options.find(r=>r.id===selected)??options[0];
 if(!recipe)return null;
 const blocked=c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const reason=blocked?"Most nem cselekedhetsz.":used>=limit?"Megtelt az italtartó.":stock+bonus<recipe.cost?"Kevés a reagens.":"";
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Alkimistaműhely · {stock}/{max} reagens {bonus>0&&" + "+bonus+" főzéshez"} · {used}/{limit} italhely</summary>
  <div className="mt-3 flex flex-wrap items-center gap-2">
   <select aria-label="Bájital receptje" className="min-w-0 max-w-full rounded border bg-background p-2" value={recipe.id} onChange={e=>select(e.target.value)}>
    {options.map(r=><option key={r.id} value={r.id}>{r.name} · {r.cost} reagens</option>)}
   </select>
   <button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={!!reason} onClick={()=>change(prev=>craft(prev,int,{type:"brew",id:recipe.id}))}>Főzés · 10 perc</button>
  </div>
  {reason&&<p role="status">{reason}</p>}
  {hasStone(c)&&<button type="button" className="rounded border p-2 disabled:opacity-50" disabled={!!reason||c.turnActionUsage?.action}
    onClick={()=>change(prev=>stoneAction(prev,{type:"brew",id:recipe.id,int}))}>Bölcsek köve · gyorsfőzés (Használat akció)</button>}
  {level>=20&&c.stoneDestroyed&&<button type="button" onClick={()=>{
    if(window.confirm("Elkészült az új kő alkimistafelszereléssel, 7 napi munkával és legalább 1000 arany értékű anyagból? Az anyagköltséget kézzel vezesd át."))change(prev=>({...prev,stoneDestroyed:false}));
  }}>Megsemmisült kő · pótlás rögzítése</button>}
  <Apothecary {...props}/>
  <AlchemistVials {...props} busy={blocked||props.busy}/>
  {items.map((id,index)=>{
   const {recipe:r,normal,special,state}=recovery(id,stock,max,c.brewingBonus??4);
   if(!r)return null;
   const refund=normal+special;
   return <div key={index} className="mt-2 flex flex-wrap items-center gap-3 border-t pt-2">
    <strong className="mr-auto">{r.name}{state==="double"?" · 2 adag":state==="partial"?" · 1 adag":""}</strong>
    {apothecary(c)&&dose(id)?<span>Használat a Patikusnál · {index+1}. ital</span>:<>
    <button type="button" disabled={blocked} onClick={()=>change(prev=>craft(prev,int,{type:"use",index,id}))}>Felhasználás</button>
    {toss&&(["action","reaction"] as const).map(mode=><button type="button" key={mode} className="disabled:opacity-40" disabled={deliver(c,int,index,id,mode)===c} onClick={()=>{
     if(window.confirm(mode==="action"?"A szövetséges 30 lábon belül van?":"Most sebzett meg egy látható lény?"))change(prev=>deliver(prev,int,index,id,mode));
    }}>{mode==="action"?"Átdobás":"Reakcióból ivás"}</button>)}
    </>}
    <button type="button" disabled={blocked||!refund} onClick={()=>change(prev=>craft(prev,int,{type:"distill",index,id}))}>Visszabontás (+{refund})</button>
   </div>;
  })}
  <p className="mt-2 text-xs opacity-80">Főzés közben visszabonthatod az italokat. Hosszú pihenő végén lejárnak. A Patikus saját gyógyításán kívül az italhatásokat kézzel alkalmazd.</p>
 </details>;
}
