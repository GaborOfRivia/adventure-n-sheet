import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {die} from "@/lib/captain";
import {tower,conscious,ready,shield,towerMove,intercept} from "@/lib/towerBanner";
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;busy:boolean;ac:number;
 roll:(formula:string,label:string,damage:boolean)=>Promise<{total:number}|null>};
export function TowerPanel({c,change,busy,ac,roll}:Props){
 const n=tower(c);
 const [raw,input]=useState(""),[crit,critical]=useState(false),[pending,lock]=useState(false),[last,report]=useState("");
 const total=Number(raw),valid=raw.trim()!==""&&Number.isSafeInteger(total);
 async function defend(redirect:boolean){
  if(pending||!valid||!conscious(c))return;
  const hit=intercept(total,ac,0,crit);
  if(redirect){
   if(towerMove(c,"redirect")===c||!window.confirm("Látod a támadót, és az eltalált szövetségesed 5 lábon belül van?"))return;
  }else if(!hit||!c.wallRounds)return;
  lock(true);
  try{
   let bonus=0;
   if(hit&&c.wallRounds){
    const r=await roll("1d"+die(n),"Vasfal · AC",false);
    if(!r)return;
    bonus=r.total;
   }
   change(p=>{
    const next=redirect?towerMove(p,"redirect"):p;
    return bonus?{...next,wallRounds:0}:next;
   });
   report((redirect?"Közbelépés":"Vasfal")+" · "+total+" vs. AC "+(ac+bonus)+(crit?" · kritikus találat":intercept(total,ac,bonus)?" · eltalált":" · elhibázott"));
   input("");critical(false);
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Toronylobogó · AC {ac}{!!c.wallRounds&&" · Vasfal "+c.wallRounds+" kör"}</summary>
  <fieldset disabled={busy||pending||!conscious(c)} className="mt-2 grid gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-50">
   {!c.wallRounds&&<button type="button" disabled={towerMove(c,"wall")===c} onClick={()=>change(p=>towerMove(p,"wall"))}>Vasfal · nehéz páncél · bónuszakció és 1 harci kocka</button>}
   {n>=6&&!ready(c)&&<button type="button" disabled={towerMove(c,"restore")===c} onClick={()=>change(p=>towerMove(p,"restore"))}>Közbelépés újratöltése · 1 harci kocka</button>}
   {(!!c.wallRounds||n>=6&&ready(c))&&<>
    <input aria-label="Bejövő támadás összege" type="number" placeholder="Támadódobás összege" value={raw} onChange={e=>input(e.target.value)}/>
    <label><input type="checkbox" checked={crit} onChange={e=>critical(e.target.checked)}/> Kritikus találat</label>
    {!!c.wallRounds&&<button type="button" disabled={!valid||!intercept(total,ac,0,crit)} onClick={()=>void defend(false)}>Engem találtak el · Vasfal +1d{die(n)} AC</button>}
    {n>=6&&ready(c)&&<button type="button" disabled={!valid||towerMove(c,"redirect")===c} onClick={()=>void defend(true)}>Páncélos közbelépés · reakció</button>}
   </>}
   {n>=10&&<small>Szívósság · Az ÉP-panelen és a hadsegédnél a teljes sebzést add meg.</small>}
   {n>=14&&<button type="button" disabled={!shield(c)} onClick={async()=>{
    if(!window.confirm("A támadó 5 lábon belül van és elhibázott?"))return;
    lock(true);
    try{
     const r=await roll("3d6","Vasválasz · zúzósebzés",true);
     if(r)report("Vasválasz · "+r.total+" zúzósebzés");
    }finally{lock(false)}
   }}>Vasválasz · felszerelt pajzs · 3d6</button>}
   {last&&<p role="status">{last}</p>}
  </fieldset>
 </details>;
}
