import {useState,useRef,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {adjustHitPoints} from "@/lib/adjust-hit-points";
import {canRescue,lightPool,payLight,resilience,skyLevel,skySpells} from "@/lib/celestial";
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;d:DerivedSheet;busy:boolean;
 spells:{id:string;name:string}[];targets:{id:string;name:string;distance:number}[];
 roll:(formula:string,label:string,kind:"heal"|"damage")=>Promise<{total:number}|null>};
export function CelestialPanel({c,d,change,spells,targets,busy,roll}:Props){
 const n=skyLevel(c),cha=d.abilities.cha.modifier,pool=lightPool(c,cha),shield=resilience(c,cha);
 const [count,setCount]=useState(1),[id,setId]=useState(""),[name,setName]=useState("");
 const [maximum,setMax]=useState(""),[stand,setStand]=useState(true),[msg,show]=useState("");
 const lock=useRef(false);
 const dice=Math.min(count,pool.limit),self=id==="";
 const target=self?"Saját karakter":id==="manual"?name.trim():targets.find(t=>t.id===id&&t.distance<=60)?.name;
 const max=self?d.hitPoints.max:Number(maximum);
 const blocked=busy||!target||hasIncapacitatingCondition(c.conditions);
 const saveReady=canRescue(c,self)&&Number.isSafeInteger(max)&&max>0&&!!target&&!busy&&(self||!blocked);
 async function heal(){
   if(lock.current||blocked||payLight(c,cha,dice)===c)return;
   lock.current=true;
   try{
    const hit=await roll(dice+"d6","Gyógyító fény · "+target,"heal");
    if(!hit)return;
    change(prev=>{
      const next=payLight(prev,cha,dice);
      return next===prev||!self?next:adjustHitPoints(next,d.hitPoints.max,"healing",hit.total);
    });
    show(target+" · "+hit.total+" ÉP gyógyítás"+(self?"":" · A célpont lapján írd jóvá."));
   }finally{lock.current=false}
 }
 async function rescue(){
   if(!saveReady||lock.current||!window.confirm(target+" most dobna halálmentőt?"))return;
   lock.current=true;
   try{
    const result=await roll("2d8","Perzselő bosszú · sugárzó","damage");
    if(!result)return;
    const amount=Math.floor(max/2);
    change(prev=>{
      if(!canRescue(prev,self))return prev;
      const next=self?adjustHitPoints(prev,max,"healing",amount):prev;
      return {...next,searingSpent:true,conditions:self&&amount?next.conditions.filter(k=>k!=="unconscious"&&(!stand||k!=="prone")):next.conditions};
    });
    show(target+" · "+amount+" ÉP"+(self?"":", a szövetséges lapján írd jóvá. Fel is állhat.")+
     " · A célpont 30 lábas körzetében választott lények "+Math.max(0,result.total+cha)+" sugárzó sebzést kapnak, és az aktuális kör végéig vakok.");
   }finally{lock.current=false}
 }
 return <details className="book-management">
 <summary>Égi patrónus · Gyógyító fény {pool.left}/{pool.max} d6</summary>
 <p>{skySpells(c).map(k=>spells.find(s=>s.id===k)?.name).join(" · ")}</p>
 <select aria-label="Égi patrónus célpontja" value={id} onChange={e=>{setId(e.target.value);setMax("")}}>
 <option value="">Saját karakter</option>
 {targets.filter(t=>t.distance<=60).map(t=><option key={t.id} value={t.id}>{t.name} · {t.distance.toFixed(1)} láb</option>)}
 <option value="manual">Másik célpont · 60 lábon belül</option></select>
 {id==="manual"&&<input aria-label="Célpont neve" value={name} onChange={e=>setName(e.target.value)}/>}
 {!self&&<small>Gyógyító fényhez látnod kell a célpontot.</small>}
 <select aria-label="Gyógyító fény kockái" value={dice} onChange={e=>setCount(Number(e.target.value))}>
 {Array.from({length:pool.limit},(_,i)=><option key={i} value={i+1}>{i+1}d6</option>)}</select>
 <button type="button" disabled={blocked||payLight(c,cha,dice)===c} onClick={heal}>Gyógyítás · Bónuszakció</button>
 {n>=6&&<p>Sugárzó ellenállás · Sugárzó lélek {c.radiantUsed?"elhasználva":"elérhető"}</p>}
 {n>=6&&cha>0&&!c.radiantUsed&&<button type="button" disabled={busy} onClick={()=>{
   if(!window.confirm("Most okoztál tűz- vagy sugárzó sebzést varázslattal? Egy célpont sebzéséhez kézzel add hozzá a bónuszt."))return;
   change(prev=>({...prev,radiantUsed:true}));show("Sugárzó lélek · Egyetlen célpontnak +"+cha+" sebzés.");
 }}>Sugárzó lélek · Kézi sebzéshez +{cha}</button>}
 {n>=10&&<p>Pihenő vagy Mágikus fortély után {shield.self} ideiglenes ÉP jár neked. Legfeljebb öt látható lénynek egyenként {shield.other} ideiglenes ÉP-t adhatsz a saját lapjukon.</p>}
 {n>=14&&<>
 {self?<label><input type="checkbox" checked={stand} onChange={e=>setStand(e.target.checked)}/> Felállás a halálmentő helyett kapott gyógyuláskor</label>:
 <input type="number" min={1} placeholder="Szövetséges maximális ÉP-je" value={maximum} onChange={e=>setMax(e.target.value)}/>}
 <button type="button" disabled={!saveReady} onClick={rescue}>Perzselő bosszú · {c.searingSpent?"Elhasználva":"Halálmentő előtt"}</button></>}
 <p role="status">{msg}</p></details>;
}