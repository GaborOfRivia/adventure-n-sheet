import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {bonus} from "@/lib/craftsman";
import {tier,kit,traps,make,deploy,handle,detonate,dice,type Device,type Kind,type Cost} from "@/lib/trapper";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;int:number;pb:number;speed:number;busy:boolean;inactive:boolean;roll:(f:string,label:string,k:"attack"|"damage",crit?:boolean)=>Promise<{total:number;natural?:number}|null>};
export function Trapper({c,change,int,pb,speed,busy,inactive,roll}:Props){
 const n=tier(c),k=kit(c),dc=8+int+pb,hit=int+pb+bonus(n);
 const [kind,pick]=useState<Kind>("hunt"),[places,edit]=useState<Record<string,string>>({}),[notice,show]=useState(""),[rolling,lock]=useState(false);
 const placed=k.items.filter(x=>x.place),stock=k.items.filter(x=>!x.place),count=Object.keys(places).length;
 const blocked=busy||rolling||inactive||c.hp.current<=0;
 function add(){
  if(!window.confirm(traps[kind].name+" elkészült? A felhasznált "+traps[kind].cost+" arany értékű anyagot kézzel vond le."))return;
  const id=crypto.randomUUID();
  change(p=>make(p,kind,id));
 }
 function place(cost:Cost){
  if(cost==="reaction"&&!window.confirm("Egy ellenfél 5 lábon belülre lépett? Legfeljebb "+speed+" lábat mozoghatsz alkalmi támadás nélkül. Útközben válassz üres helyet."))return;
  change(p=>deploy(p,places,cost));edit({});show("");
 }
 async function trigger(x:Device){
  const t=traps[x.kind],bomb=x.kind==="bomb";
  if(busy||rolling)return;
  if(!t.die){show(t.rule+" Ügyesség NF "+dc);return}
  let group=[x];
  if(bomb){
   if(blocked||c.turnActionUsage?.reaction||!window.confirm("Egy lény 5 lábon belülre lépett? A robbantás reakciót használ."))return;
   group=group.concat(placed.filter(y=>y.kind==="bomb"&&x.id!==y.id&&window.confirm("A láncreakció ezt a bombát is eléri? "+y.place)));
  }
  lock(true);
  try{
   let crit=false;
   if(x.kind==="ballista"){
    const r=await roll("1d20"+(hit>=0?"+":"")+hit,t.name+" · "+x.place,"attack");
    if(!r)return;
    if(r.natural===1||r.natural!==20&&!window.confirm("Támadás: "+r.total+". Talált?")){show("A balliszta célt tévesztett.");return}
    crit=r.natural===20;
   }
   if(x.kind==="hunt"&&window.confirm("Sikerült az Ügyesség mentő (NF "+dc+")?")){show("A célpont elkerülte a csapdát.");return}
   const results:string[]=[];
   for(const y of group){
    const type=bomb?"tűz":x.kind==="wire"?"vágó":"szúró";
    const r=await roll(dice(n,y),t.name+" · "+y.place+" · "+type,"damage",crit);
    if(!r)return;
    results.push(y.place+" · "+r.total+" "+type+(bomb?" · sikeres mentővel "+Math.floor(r.total/2):""));
   }
   if(bomb)change(p=>detonate(p,group.map(y=>y.id)));
   show(results.join(" / ")+(bomb?" · Ügyesség NF "+dc+", lényenként egy mentő körönként.":""));
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm [&_select]:bg-background [&_button]:rounded [&_button]:border [&_button]:p-1">
  <summary>Csapdamester · NF {dc} · {stock.length} készleten · {placed.length} lerakva</summary>
  <div className="grid gap-2 mt-2">
   <div><select aria-label="Csapda típusa" value={kind} onChange={e=>pick(e.target.value as Kind)}>
    {Object.entries(traps).map(([id,t])=><option key={id} value={id}>{t.name} · {t.cost.toLocaleString("hu-HU")} arany</option>)}
   </select> <button type="button" disabled={blocked} onClick={add}>Elkészült</button></div>
   <small>{traps[kind].rule}</small>
   {stock.length>0&&<fieldset disabled={blocked} className="grid gap-1">
    {stock.map(x=><div key={x.id}>
     <label><input type="checkbox" checked={Object.hasOwn(places,x.id)} disabled={!Object.hasOwn(places,x.id)&&count>=(n>=14?3:1)} onChange={e=>{
      const next={...places};if(e.target.checked)next[x.id]="";else delete next[x.id];edit(next);
     }}/> {traps[x.kind].name}</label>
     {Object.hasOwn(places,x.id)&&<input aria-label="Hely és irány" placeholder="Hely és irány" maxLength={100} value={places[x.id]} onChange={e=>edit({...places,[x.id]:e.target.value})}/>}
    </div>)}
    <button type="button" disabled={deploy(c,places,"action")===c} onClick={()=>place("action")}>Telepítés · akció · {count}/{n>=14?3:1}</button>
    <button type="button" disabled={deploy(c,places,"bonusAction")===c} onClick={()=>place("bonusAction")}>Gyors telepítés · bónuszakció · {n-k.quick}/{n}</button>
    {n>=10&&<button type="button" disabled={deploy(c,places,"reaction")===c} onClick={()=>place("reaction")}>Menekülési terv · reakció · {bonus(n)-k.escape}/{bonus(n)}</button>}
   </fieldset>}
   {notice&&<output aria-live="polite">{notice}</output>}
   {placed.map(x=><details key={x.id}>
    <summary>{traps[x.kind].name} · {x.place} {x.hidden?"· rejtett":""} {dice(n,x)}</summary>
    <p>{traps[x.kind].rule}</p>
    <button type="button" disabled={busy||rolling||x.kind==="bomb"&&(blocked||c.turnActionUsage?.reaction)} onClick={()=>void trigger(x)}>{x.kind==="wire"?"Sebzés 5 lábanként":x.kind==="bomb"?"Robbantás · reakció":"Aktiválás"}</button>
    {n>=6&&!x.hidden&&<button type="button" disabled={blocked} onClick={()=>{if(window.confirm("Eltelt egy perc a rejtéssel?"))change(p=>handle(p,x.id,"hide"))}}>Elrejtés · 1 perc</button>}
    {x.kind==="wire"?<button type="button" disabled={rolling} onClick={()=>{if(window.confirm("A huzal megsemmisült? Nem kerül vissza a készletbe."))change(p=>handle(p,x.id,"clear"))}}>Megsemmisült</button>:
     <button type="button" disabled={blocked||c.turnActionUsage?.action} onClick={()=>change(p=>handle(p,x.id,"recover"))}>Felszedés · akció</button>}
   </details>)}
  </div>
 </details>
}
