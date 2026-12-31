import {payForRoll} from "@/lib/discoveryActions";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {workshop} from "@/lib/brewing";
import {capacity,choose,formulas,options,plan,prism,spend} from "@/lib/bombRolls";

type Props={c:Character;d:DerivedSheet;busy:boolean;change:Dispatch<SetStateAction<Character>>;
 roll:(dice:string,label:string,kind:"attack"|"damage"|"check",critical?:boolean)=>Promise<{total:number;natural?:number}|null>};
export function BombPanel({c,d,busy,change,roll}:Props){
 const [id,pick]=useState("base"),[area,toggle]=useState(false),[amount,setAmount]=useState(0);
 const [holy,setHoly]=useState(false),[swap,setSwap]=useState(""),[last,report]=useState("");
 const [miss,setMiss]=useState<{id:string;total:number}|null>(null);
 const [pending,lock]=useState(false);
 const {int,dex,str}=d.abilities,pb=d.proficiencyBonus;
 const {level,stock}=workshop(c,int.modifier);
 const list=options(c),selected=list.find(f=>f.id===id)??list[0];
 const limit=capacity(level),learned=c.bombFormulas??[];
 const max=selected.die?Math.min(stock,pb):0,cost=Math.min(max,amount);
 const p=plan(c,selected.id,int.modifier,Math.max(dex.modifier,str.modifier),pb,area,cost,holy);
 if(!p)return null;
 const {f,dc,attack,damage,radius}=p;
 const blocked=busy||pending||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 async function correctMiss(){
  if(!miss||blocked||area||miss.id!==f.id||payForRoll(c,"guided")===c)return;
  lock(true);
  try{
   const result=await roll("1d8",f.name+" · irányítás ("+miss.total+" + 1d8)","check");
   if(result){
    change(prev=>payForRoll(prev,"guided"));
    report(f.name+" · támadás "+miss.total+" + "+result.total+" = "+(miss.total+result.total));
    setMiss(null);
   }
  }finally{lock(false)}
 }
 async function execute(kind:"attack"|"damage",crit=false){
  if(blocked)return;
  lock(true);
  try{
   const name=f.name+" · "+(area?"robbanás":"dobás");
   if(kind==="attack"){
    const hit=await roll(attack,name,"attack");
    if(hit){
     report(name+" · támadás "+hit.total);
     setMiss(p?.guided&&hit.natural!==1&&hit.natural!==20?{id:f.id,total:hit.total}:null);
    }
    return;
   }
   const random=f.id==="prism"?prism():null;
   const label=name+" · "+(random?.type??f.type)+(random?" · d6 "+random.rolls.join("/"): "")+(area?" · "+(random?.save??f.save)+" NF "+dc:"");
   const result=await roll(damage,label,"damage",crit);
   if(result){
    setMiss(null);
    if(cost)change(prev=>spend(prev,cost));
    report(label+" · "+result.total+(area?" (sikeres mentővel "+Math.floor(Math.max(0,result.total)/2)+")":""));
    setAmount(0);
   }
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Feltöltött bombák · {stock} reagens</summary>
  <fieldset disabled={pending||busy} className="mt-3 grid min-w-0 gap-2 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2 [&_button]:rounded [&_button]:border [&_button]:p-2">
   {limit>0&&<details><summary className="cursor-pointer">Ismert formulák · {learned.length}/{limit}</summary>
    {learned.map(key=><button type="button" className="m-1" key={key} disabled={!c.bombSwap} aria-pressed={swap===key} onClick={()=>setSwap(swap===key?"":key)}>{formulas.find(x=>x.id===key)?.name}{swap===key?" ↔":""}</button>)}
    {learned.length>0&&<p>{c.bombSwap?"Cseréhez jelölj ki egy ismert formulát.":"Cserélni hosszú pihenő után lehet."}</p>}
    {(learned.length<limit||swap)&&<select aria-label="Új formula" value="" onChange={e=>{
     const key=e.target.value;
     if(!key)return;
     change(prev=>choose(prev,key,swap||undefined));setSwap("");setMiss(null);pick(key);setAmount(0);
    }}><option value="">{swap?"Csere erre…":"Új formula…"}</option>
     {formulas.filter(x=>!list.some(y=>y.id===x.id)).map(x=><option key={x.id} value={x.id}>{x.name} · {x.die?"d"+x.die+" "+x.type:"hatás"}</option>)}
    </select>}
   </details>}
   <div className="flex flex-wrap gap-2">
    <select aria-label="Bomba" value={f.id} onChange={e=>{setMiss(null);pick(e.target.value);setAmount(0);setHoly(false)}}>{list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
    <select aria-label="Támadás módja" value={area?"area":"direct"} onChange={e=>{setMiss(null);toggle(e.target.value==="area")}}><option value="direct">Dobás · {p.guided?"60/180":"30/90"} láb</option><option value="area">Robbanás · {p.guided?60:30} láb</option></select>
    {!!f.die&&<select aria-label="Reagensek" value={cost} onChange={e=>setAmount(Number(e.target.value))}>{Array.from({length:max+1},(_,i)=><option key={i} value={i}>{i} reagens</option>)}</select>}
   </div>
   {f.id==="holy"&&<label><input type="checkbox" checked={holy} onChange={e=>setHoly(e.target.checked)}/> Élőholt vagy pokolfajzat</label>}
   <p>{area?(f.id==="teleport"?"Becsapódási pont":(radius>5&&f.id!=="smoke"?"5–":"")+radius+" láb sugár")+(f.save?" · "+f.save+" NF "+dc:""):attack} {damage&&" · "+damage+" "+f.type}</p>
   {area&&!!p.precision&&<p>Védhető célpontok száma · {Math.max(1,int.modifier)}</p>}
   {f.note&&<p>{f.note}</p>}
   <div className="flex flex-wrap gap-2">
    {!area&&<button type="button" disabled={blocked} onClick={()=>void execute("attack")}>Támadás</button>}
    {!area&&p.guided&&miss?.id===f.id&&<button type="button" disabled={blocked||!stock} onClick={()=>void correctMiss()}>Hibázás · +1d8 (1 reagens)</button>}
    {damage&&<button type="button" disabled={blocked} onClick={()=>void execute("damage")}>{area?"Területi sebzés":"Találat sebzése"}</button>}
    {damage&&!area&&<button type="button" disabled={blocked} onClick={()=>void execute("damage",true)}>Kritikus sebzés</button>}
   </div>
   <output>{last}</output>
   <small>Akciónként egy feltöltött bomba, körönként egy formula. A mentőket és a célpontokra ható állapotokat kézzel kezeld.</small>
  </fieldset>
 </details>;
}
