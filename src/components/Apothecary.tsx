import {primeLimit} from "@/lib/bombRolls";
import {useState} from "react";
import type {WorkshopProps} from "./AlchemistVials";
import type {RollResult} from "@/lib/roller";
import {activeDiscoveries} from "@/lib/discoveries";
import {workshop,batch} from "@/lib/brewing";
import {apothecary,concentrated,consumeDose,dose,healDose,markMedication,painBomb,painUses,raiseDead,transmute,type Delivery} from "@/lib/apothecary";
import {hasIncapacitatingCondition} from "@/lib/engine";

export type PharmacyProps=WorkshopProps&{maxHp:number;heal:(formula:string,label:string)=>Promise<RollResult|null>};
export function Apothecary({c,int,pb,change,busy,heal,maxHp}:PharmacyProps){
 const [amount,choose]=useState(0),[self,include]=useState(false),[notice,report]=useState(""),[pending,lock]=useState(false);
 const level=apothecary(c);
 if(!level&&!c.resurrectionPotions)return null;
 const {stock,items}=workshop(c,int);
 const cap=Math.min(c.bombTurn?.prime?0:primeLimit(level),stock),cost=Math.min(cap,amount),uses=painUses(c,int);
 const toss=activeDiscoveries(c).includes("toss");
 async function bomb(){
  if(pending||busy||painBomb(c,int,pb,cost,cost,self)===c)return;
  lock(true);
  try{
   const result=cost?await heal(cost+"d10","Fájdalomcsillapító bomba · többlet"): {total:0};
   if(!result)return;
   change(prev=>painBomb(prev,int,pb,cost,result.total,self));
   report("Érintettenként "+(level+result.total)+" ideiglenes ÉP. Más célpontok lapján kézzel alkalmazd.");
   choose(0);
  }finally{lock(false)}
 }
 async function drink(index:number,token:string,mode:Delivery){
  if(pending||busy||consumeDose(c,index,token,mode)===c)return;
  if(mode==="reaction"&&!window.confirm("Most sebzett meg egy látható lény?"))return;
  if(mode==="action"&&!window.confirm("A szövetséges 30 lábon belül van?"))return;
  const count=dose(token);
  lock(true);
  try{
   const result=await heal(count+"d4+"+count,"Patikus · gyógyital");
   if(!result)return;
   const values=result.dice.filter(x=>x.sides===4).flatMap(x=>x.values);
   const extra=level>=6?concentrated(values):0;
   const total=result.total+extra;
   change(prev=>healDose(prev,index,token,mode,total,maxHp));
   const other=mode==="give"||mode==="action";
   report((extra?"Tömény gyógyital · "+result.total+" + "+extra+" = ":"")+total+" ÉP"+(other?" · a célpont lapján kézzel alkalmazd.":""));
  }finally{lock(false)}
 }
 return <fieldset disabled={busy||pending} className="my-2 grid gap-2 rounded border p-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40">
  {!!level&&<>
   <strong>Patikus · Fájdalomcsillapító bomba · {uses}/{Math.max(1,int)}</strong>
   <div className="flex flex-wrap items-center gap-2">
    <select className="rounded border bg-background p-2" aria-label="Fájdalomcsillapító bomba reagensei" value={cost} onChange={e=>choose(Number(e.target.value))}>
     {Array.from({length:cap+1},(_,i)=><option key={i} value={i}>{i} reagens</option>)}
    </select>
    <label><input type="checkbox" checked={self} onChange={e=>include(e.target.checked)}/> Engem is érint</label>
    <button type="button" disabled={painBomb(c,int,pb,cost,cost,self)===c} onClick={()=>void bomb()}>{level}{cost?" + "+cost+"d10":""} ideiglenes ÉP</button>
   </div>
   {level>=10&&<div>{c.medicationEnds?<span>Öngyógyítás · előny a mentőkre {c.medicationEnds===2?"a következő köröd":"a soron következő körzárás"} végéig</span>:null}
    <button type="button" disabled={c.hp.current<=0||hasIncapacitatingCondition(c.conditions)} onClick={()=>change(markMedication)}>Más forrásból ittam gyógyitalt</button>
   </div>}
   {items.map((token,i)=>{
    const count=dose(token);
    if(!count)return null;
    const canConvert=level>=14&&["superior","supreme"].includes(batch(token).id);
    const modes:Delivery[]=toss?["drink","give","reaction","action"]:["drink","give"];
    return <div key={i} className="flex flex-wrap items-center gap-2 border-t pt-2">
     <strong>{i+1}. ital · {count}d4+{count}{batch(token).state==="double"?" · 2 adag":""}</strong>
     {modes.map(mode=><button type="button" key={mode} disabled={consumeDose(c,i,token,mode)===c} onClick={()=>void drink(i,token,mode)}>
      {{drink:"Megiszom",give:"Más issza",reaction:"Reakcióból",action:"Átdobás"}[mode]}
     </button>)}
     {canConvert&&<button type="button" disabled={transmute(c,i,token)===c} onClick={()=>{
      if(window.confirm("Felhasználtál legalább 1000 arany értékű gyémántport? Az egész palackból egy feltámasztó ital készül."))change(prev=>transmute(prev,i,token));
     }}>Átalakítás · Mágia akció</button>}
    </div>;
   })}
  </>}
  {!!c.resurrectionPotions&&<button type="button" disabled={raiseDead(c)===c} onClick={()=>{
   if(window.confirm("Beadod az italt egy halott lénynek?")){change(raiseDead);report("Alkalmazd a Raise Dead varázslat hatását a célponton.")}
  }}>Feltámasztó ital ({c.resurrectionPotions}) · bónuszakció</button>}
  <output>{notice}</output>
 </fieldset>;
}
