import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {activeDiscoveries} from "@/lib/discoveries";
import {xeno,examine,build,restore,command,golemHp,updateGolem,charges,training,cleanGrafts,grafts,research} from "@/lib/xeno";
const signed=(n:number)=>n<0?String(n):"+"+n;
const labels:Record<string,string>={arcana:"Mágiaismeret",nature:"Természetismeret",medicine:"Orvoslás",history:"Történelem",religion:"Vallás"};
const stats=["Erő","Ügyesség","Állóképesség","Intelligencia","Bölcsesség","Karizma"];
type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;
 roll:(formula:string,label:string,kind:"attack"|"damage"|"skill"|"save"|"heal"|"check",crit?:boolean,target?:string,advantage?:boolean)=>Promise<{total:number}|null>};
export function XenoPanel({c,d,change,busy,roll}:Props){
 const n=xeno(c),x=c.xeno,g=x?.golem,max=5+5*n;
 const [name,setName]=useState(""),[skill,choose]=useState<keyof typeof research>("arcana");
 const [note,report]=useState(""),[pending,lock]=useState(false),[part,setPart]=useState("");
 const [stat,select]=useState(0),[magic,setMagic]=useState(false);
 const blocked=!c.hp.current||hasIncapacitatingCondition(c.conditions);
 const int=d.abilities.int.modifier,bonus=int+d.proficiencyBonus;
 const dc=8+bonus+(activeDiscoveries(c).includes("precision")?(n>=11?2:1):0);
 const installed=x?.grafts??[];
 const golemMod=[3,-1,4,-2,0,-3][stat]+d.proficiencyBonus;
 async function study(){
  if(pending||busy||blocked||examine(c,name)===c)return;
  lock(true);
  try{
   const result=await roll("1d20"+signed(d.skills[skill].bonus),"Példány vizsgálata · "+name,"skill",false,"skill."+skill,true);
   if(result){
    change(prev=>examine(prev,name));setName("");
    report(name+" · "+result.total+" · "+(result.total>=15?"Válassz egy adatot a mesélőtől (AC, immunitások, ellenállások vagy fél életerőn van-e).":"Csak a lénytípus derül ki."));
   }
  }finally{lock(false)}
 }
 async function repair(){
  if(blocked||busy||pending||restore(c,1)===c||!window.confirm("Megérinted az egy órán belül elpusztult gólemet?"))return;
  lock(true);
  try{
   const result=await roll("1d10"+signed(int),"Gólem helyreállítása","heal",false,"golem");
   if(result)change(prev=>restore(prev,result.total));
  }finally{lock(false)}
 }
 function attacks(title:string,die:number,add:number,pet:boolean){
  return <div className="flex flex-wrap gap-1" key={title}>
   <button type="button" disabled={!pet&&blocked} onClick={()=>void roll("1d20"+signed(bonus),title,"attack",false,pet?"golem":"attack")}>{title} {signed(bonus)}</button>
   {[false,true].map(crit=><button type="button" disabled={!pet&&blocked} key={String(crit)} onClick={()=>void roll("1d"+die+signed(add),title+" · sebzés","damage",crit,pet?"golem":"damage")}>{crit?"Kritikus · 2":"1"}d{die}{signed(add)}</button>)}
  </div>;
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Xenoalkimista · NF {dc} {g&&"· Gólem "+g.hp+"/"+max+" ÉP"}</summary>
  <fieldset disabled={busy||pending} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2">
   <select aria-label="Xenobiológiai jártasság" value={x?.skill??""} disabled={!!x?.skill} onChange={e=>{
    const id=e.target.value;change(prev=>({...prev,xeno:{...prev.xeno,skill:id}}));
   }}><option disabled value="">Válassz jártasságot</option>{training.map(id=><option key={id} value={id}>{labels[id]}</option>)}</select>
   <details><summary className="cursor-pointer">Kezdő beültetések · {installed.length}/2</summary>
    {installed.length<2&&<select aria-label="Beültetés" value="" onChange={e=>{
     const id=e.target.value;
     change(prev=>({...prev,xeno:{...prev.xeno,grafts:cleanGrafts([...prev.xeno?.grafts??[],id])}}));
    }}><option value="">Válassz szabad testhelyre…</option>
     {grafts.filter(([id])=>cleanGrafts([...installed,id]).length>installed.length).map(([id,label,slot])=><option key={id} value={id}>{slot} · {label}</option>)}
    </select>}
    {installed.map(k=>grafts.find(row=>row[0]===k)!).map(([id,label,slot,desc],index)=><div key={index} className="my-2">
     <strong>{slot} · {label}</strong><p>{desc}</p>
     {["bite","claw"].includes(id)&&attacks(label,6,int,false)}
     <button type="button" onClick={()=>{if(window.confirm("Eltávolítod a beültetést?"))change(prev=>({...prev,xeno:{...prev.xeno,grafts:installed.filter((_,i)=>i!==index)}}))}}>Eltávolítás</button>
    </div>)}
   </details>
   <details><summary className="cursor-pointer">Szörnykutatás · előny</summary>
    {Object.keys(labels).map(id=><button key={id} type="button" disabled={blocked} onClick={()=>void roll("1d20"+signed(d.skills[id].bonus),"Xenobiológia · "+labels[id],"skill",false,"skill."+id,true)}>{labels[id]}</button>)}
   </details>
   {n>=6&&<details><summary className="cursor-pointer">Példány vizsgálata · NF 15</summary>
    <input className="max-w-full rounded border bg-background p-2" placeholder="Lényfaj, például egyszarvú" value={name} maxLength={60} onChange={e=>setName(e.target.value)}/>
    <select value={skill} aria-label="Vizsgálat" onChange={e=>choose(e.target.value as keyof typeof research)}>{Object.entries(research).map(([id,text])=><option key={id} value={id}>{labels[id]} · {text}</option>)}</select>
    <button type="button" disabled={blocked||examine(c,name)===c} onClick={()=>void study()}>Vizsgálat · bónuszakció</button>
    <p>{x?.studied?.join(" · ")}</p><output>{note}</output>
   </details>}
   {n>=10&&<span>Nekromantikus szervek · {charges(c,"organs")?"elérhető":"elhasználva"}</span>}
   {n>=14&&<details><summary className="cursor-pointer">Alkímiai gólem</summary>
    <button type="button" disabled={blocked} onClick={()=>{if(window.confirm("Teljesült a három humanoid holttest és a nyolc óra munka feltétele? Az új gólem felváltja a régit."))change(build)}}>Gólem létrehozása</button>
    {g&&<div className="mt-2 grid gap-2">
     <strong>AC {13+int} · {max} maximális ÉP · 30 láb sebesség és vaklátás</strong>
     {g.hp>0?<>
      <label>ÉP <input className="w-20 rounded border bg-background" type="number" min={0} max={max} value={g.hp} onChange={e=>{
       const hp=e.target.valueAsNumber;if(Number.isInteger(hp))change(prev=>golemHp(prev,hp));
      }}/></label>
      <button type="button" disabled={blocked||command(c)===c} onClick={()=>{if(window.confirm("A gólem 500 lábon belül van?"))change(command)}}>Parancs · bónuszakció</button>
      {g.command?<>{attacks("Lehengerlő csapás",8,3+int,true)}{attacks("Pusztakezes ütés",6,3+int,true)}</>:<p>Parancs nélkül kitér és a veszély elől mozog.</p>}
      <select aria-label="Gólem tulajdonsága" value={stat} onChange={e=>select(Number(e.target.value))}>{stats.map((s,i)=><option key={s} value={i}>{s}</option>)}</select>
      <label><input type="checkbox" checked={magic} onChange={e=>setMagic(e.target.checked)}/> Mágia elleni mentő · előny</label>
      <div>{(["check","save"] as const).map(kind=><button key={kind} type="button" onClick={()=>void roll("1d20"+signed(golemMod),"Gólem · "+stats[stat],kind,false,"golem",kind==="save"&&magic)}>{kind==="save"?"Mentő":"Próba"} {signed(golemMod)}</button>)}</div>
      <small>Immunis az elbájolásra, kimerülésre, rémületre, bénulásra, kővé dermedésre és mérgezésre.</small>
      {g.grafts.map(id=><button key={id} type="button" onClick={()=>change(prev=>updateGolem(prev,{grafts:g.grafts.filter(k=>k!==id)}))}>{id} ×</button>)}
      {g.grafts.length<3&&<div><input className="max-w-full rounded border bg-background p-2" value={part} maxLength={60} placeholder="Gólem beültetése" onChange={e=>setPart(e.target.value)}/><button type="button" disabled={!part.trim()} onClick={()=>{change(prev=>updateGolem(prev,{grafts:[...g.grafts,part]}));setPart("")}}>Hozzáadás</button></div>}
     </>:<button type="button" disabled={blocked||restore(c,1)===c} onClick={()=>void repair()}>Helyreállítás · 1 reagens · még {Math.ceil(g.deadSeconds/60)} perc</button>}
    </div>}
   </details>}
  </fieldset>
 </details>;
}
