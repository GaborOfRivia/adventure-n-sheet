import {hasStone,stoneAction} from "@/lib/alchemistDefense";
import {charges,useXeno} from "@/lib/xeno";
import {bomber,clearTimer,delay,powder,resultText,shield,shields,uses} from "@/lib/madBomber";
import type {DamageType} from "@/lib/character";
import {bank,expend} from "@/lib/dynamo";
import {amorist,enhanceCharm,romance,specialBonus} from "@/lib/alchemistTechniques";
import {activeDiscoveries} from "@/lib/discoveries";
import {payForRoll} from "@/lib/discoveryActions";
import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import type {DerivedSheet} from "@/lib/engine";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {workshop} from "@/lib/brewing";
import {primeLimit,bombTurn,capacity,choose,formulas,options,plan,prism,spend} from "@/lib/bombRolls";

type Props={c:Character;d:DerivedSheet;busy:boolean;change:Dispatch<SetStateAction<Character>>;
 roll:(dice:string,label:string,kind:"attack"|"damage"|"check"|"skill",critical?:boolean,target?:string)=>Promise<{total:number;natural?:number}|null>};
export function BombPanel({c,d,busy,change,roll}:Props){
 const [improve,setImprove]=useState(true);
 const [id,pick]=useState("base"),[mode,toggle]=useState("direct"),[amount,setAmount]=useState(0);
 const [holy,setHoly]=useState(false),[swap,setSwap]=useState(""),[last,report]=useState("");
 const [miss,setMiss]=useState<{id:string;total:number}|null>(null);
 const [rounds,setRounds]=useState(1),[place,setPlace]=useState(""),[extra,setExtra]=useState(2);
 const [timer,setTimer]=useState(-1);
 const mad=bomber(c),timers=c.timedBombs??[];
 const due=timers[timer]?.rounds===0?timers[timer]:undefined;
 const [choices,setChoices]=useState<string[]>([]);
 const unusual=activeDiscoveries(c).includes("unusual");
 const cone=!due&&unusual&&mode==="cone",bow=!due&&unusual&&mode==="bow",area=!!due||mode==="area"||cone;
 const charm=amorist(c);
 const [cell,selectCell]=useState(-1),[armed,arm]=useState(false);
 const [pending,lock]=useState(false);
 const {int,dex,str}=d.abilities,pb=d.proficiencyBonus;
 const {level,stock}=workshop(c,int.modifier);
 const list=options(c),selected=list.find(f=>f.id===(due?.formula??id))??list[0];
 const limit=capacity(level),learned=c.bombFormulas??[];
 const max=selected.die?Math.min(stock,c.bombTurn?.prime?0:primeLimit(level)):0,cost=Math.min(max,amount);
 const p=plan(c,selected.id,int.modifier,Math.max(dex.modifier,str.modifier),pb,area,cost,holy,extra,improve);
 if(!p)return null;
 const {f,dc,attack,damage,radius}=p;
 const black=f.id==="powder",left=uses(c,int.modifier);
 const blocked=busy||pending||!due&&(c.hp.current<=0||hasIncapacitatingCondition(c.conditions));
 const sleeping=f.id==="sleep",sleepLeft=charges(c,"sleep",int.modifier);
 const usedFormula=!due&&f.id!=="base"&&!!c.bombTurn?.formula;
 const areaUsed=area&&!due&&!!c.bombTurn?.area;
 const lockDamage=areaUsed||usedFormula&&(area||c.bombTurn?.pending!==f.id);
 const needsUse=black&&!due&&!left||sleeping&&!sleepLeft;
 const cells=bank(c)?.cells??[];
 const arc=f.id==="arcano";
 const empty=!cells[cell]||cells[cell].spent;
 const noBonus=!!c.turnActionUsage?.bonusAction;
 async function applyCharm(){
  if(blocked||lockDamage||enhanceCharm(c,choices)===c||cone&&noBonus)return;
  lock(true);
  try{
   let result="";
   if(choices.includes(romance[3])){
    const hit=await roll("4d8"+(int.modifier>=0?"+":"")+int.modifier,"Mérgező szerelem · méreg","damage");
    if(!hit)return;
    result=" · "+hit.total+" méreg"+(area?" (mentővel "+Math.floor(Math.max(0,hit.total)/2)+")":"");
   }
   change(prev=>bombTurn(enhanceCharm(cone?specialBonus(prev,"cone"):prev,choices),f.id,false,area));
   report(choices.join(" · ")+result);
   setChoices([]);
  }finally{lock(false)}
 }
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
  if(blocked||(kind==="attack"?usedFormula:lockDamage)||black&&(kind==="attack"||area?needsUse:!armed)||arc&&(kind==="attack"||area?empty:!armed))return;
  lock(true);
  try{
   const name=f.name+" · "+(cone?"kúp":bow?"számszeríj":area?"robbanás":"dobás");
   if(kind==="attack"){
    const hit=await roll(attack,name,"attack");
    if(hit){
     change(prev=>bombTurn(prev,f.id,true));
     if(sleeping)change(prev=>useXeno(prev,"sleep",int.modifier));
     if(black){change(prev=>powder(prev,int.modifier));arm(true)}
     if(arc){change(prev=>expend(prev,cell));arm(true)}
     if(bow)change(prev=>specialBonus(prev,"bow"));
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
    if(due){change(prev=>clearTimer(prev,timer));setTimer(-1)}
    if(black){if(area&&!due)change(prev=>powder(prev,int.modifier));arm(false)}
    if(arc){if(area)change(prev=>expend(prev,cell));arm(false)}
    change(prev=>bombTurn(spend(cone?specialBonus(prev,"cone"):prev,cost),due?"base":f.id,false,area&&!due,cost,p.improved));
    report(label+" · "+(mad?resultText(result.total,area,black):result.total+(area?" (sikeres mentővel "+Math.floor(Math.max(0,result.total)/2)+")":"")));
    setAmount(0);
   }
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Alkimista bombák · {stock} reagens {timers.some(x=>!x.rounds)&&" · Esedékes robbanás"}</summary>
  <fieldset disabled={pending||busy} className="mt-3 grid min-w-0 gap-2 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2 [&_button]:rounded [&_button]:border [&_button]:p-2">
   {hasStone(c)&&!due&&<details>
    <summary>Nukleáris bomba · 1 mérföld sugarú gömb</summary>
    <p>10d10 + 100 erősebzés. Ügyesség mentő NF {dc} felez.</p>
    <button type="button" disabled={blocked||c.bombTurn?.formula||c.bombTurn?.area||c.turnActionUsage?.action} onClick={async()=>{
     if(!window.confirm("Felrobbantod a nukleáris bombát? A bölcsek köve megsemmisül."))return;
     lock(true);
     try{
      const hit=await roll("10d10+100","Nukleáris bomba · erő · Ügyesség NF "+dc,"damage",false);
      if(hit){
       change(prev=>bombTurn(stoneAction(prev,{type:"bomb"}),"nuclear",false,true));
       report("Nukleáris bomba · "+hit.total+" erősebzés, sikeres mentővel "+Math.floor(hit.total/2)+". A bölcsek köve megsemmisült.");
      }
     }finally{lock(false)}
    }}>Robbantás · akció</button>
   </details>}
   {mad>=10&&<label>Robbanáspajzs <select disabled={!c.shieldReady} value={c.blastShield??""} onChange={e=>{
    const value=e.target.value as DamageType;change(prev=>shield(prev,value));
   }}><option value="" disabled>Pihenő után választható</option>{shields.map((x,i)=><option key={x} value={x}>{["Sav","Hideg","Tűz","Villám","Mennydörgés"][i]}</option>)}</select></label>}
   {timers.map((x,i)=><div key={i} className="flex flex-wrap items-center gap-2">
    {list.find(row=>row.id===x.formula)?.name} · {x.label||"Helyszín "+(i+1)} · {x.rounds?x.rounds+" kör":"Esedékes"}
    {!x.rounds&&<button type="button" onClick={()=>{setTimer(timer===i?-1:i);setAmount(0);setHoly(false);arm(false);setMiss(null)}}>{timer===i?"Vissza":"Feloldás"}</button>}
   </div>)}
   {timers.filter(x=>!x.rounds).length>1&&<small>Az egyidejű robbanásokból célpontonként egyet válassz.</small>}
   {due&&<strong>Időzített hatás · {f.name} · {due.label}</strong>}
   {!due&&limit>0&&<details><summary className="cursor-pointer">Ismert formulák · {learned.length}/{limit}</summary>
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
    <select disabled={!!due} aria-label="Bomba" value={f.id} onChange={e=>{setMiss(null);arm(false);pick(e.target.value);setAmount(0);setHoly(false)}}>{list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
    <select disabled={!!due} aria-label="Támadás módja" value={due?"area":mode} onChange={e=>{setMiss(null);arm(false);toggle(e.target.value)}}><option value="direct">Dobás · {p.guided?"60/180":"30/90"} láb</option><option value="area">Robbanás · {p.guided?60:30} láb</option>{unusual&&<><option value="cone">Kúp · bónuszakció</option><option value="bow">Számszeríj · fegyver hatótávja · bónuszakció</option></>}</select>
    {arc&&<select aria-label="Felhasznált dinamó" value={cell} onChange={e=>selectCell(Number(e.target.value))}>
     <option value={-1}>Válassz dinamót…</option>
     {cells.map((x,i)=><option key={i} value={i} disabled={x.spent}>{i+1}. dinamó · {x.spent?"elhasználva":x.id||"szabad"}</option>)}
    </select>}
    {!!f.die&&<select aria-label="Reagensek" value={cost} onChange={e=>setAmount(Number(e.target.value))}>{Array.from({length:max+1},(_,i)=><option key={i} value={i}>{i} reagens</option>)}</select>}
   </div>
   {level>=5&&damage&&<label><input type="checkbox" checked={p.improved} disabled={!!c.bombTurn?.improved} onChange={e=>setImprove(e.target.checked)}/> Fejlesztett bombák</label>}
   {(c.bombTurn?.area||c.bombTurn?.formula||c.bombTurn?.prime||c.bombTurn?.improved)&&<small>Ebben a körben már használtad · {[c.bombTurn.area&&"robbanás",c.bombTurn.formula&&"formula",c.bombTurn.prime&&"feltöltés",c.bombTurn.improved&&"fejlesztés"].filter(Boolean).join(", ")}</small>}
   {sleeping&&<div>Altatóbomba · {sleepLeft}/{Math.max(1,int.modifier)}
    {area&&<button type="button" disabled={blocked||lockDamage||needsUse||cone&&noBonus} onClick={()=>{
     change(prev=>bombTurn(useXeno(cone?specialBonus(prev,"cone"):prev,"sleep",int.modifier),f.id,false,true));report("Altatóbomba · Bölcsesség NF "+dc);
    }}>Területi használat</button>}
   </div>}
   {black&&<small>Feketelőporos bomba · {left}/{Math.max(1,int.modifier)} használat</small>}
   {mad>=14&&cost===primeLimit(level)&&<label>Túltöltés <select value={extra} onChange={e=>setExtra(Number(e.target.value))}>{[0,1,2].map(x=><option key={x} value={x}>+{x} ingyenes kocka</option>)}</select></label>}
   {mad>=6&&!due&&mode==="area"&&<details><summary className="cursor-pointer">Időzítés · 1–100 kör</summary>
    <input className="w-20 rounded border bg-background p-2" aria-label="Körök száma" type="number" min={1} max={100} value={rounds} onChange={e=>setRounds(Number(e.target.value))}/>
    <input className="max-w-full rounded border bg-background p-2" placeholder="Helyszín" maxLength={40} value={place} onChange={e=>setPlace(e.target.value)}/>
    <button type="button" disabled={blocked||delay(c,f.id,int.modifier,rounds,place)===c} onClick={()=>{
     change(prev=>delay(prev,f.id,int.modifier,rounds,place));setPlace("");setAmount(0);report("Időzítve · erősítés a sebzésdobáskor választható.");
    }}>Időzítés · akció</button>
   </details>}
   {due&&!damage&&<button type="button" onClick={()=>{change(prev=>clearTimer(prev,timer));report(f.note);setTimer(-1)}}>Hatás alkalmazva</button>}
   {f.id==="holy"&&<label><input type="checkbox" checked={holy} onChange={e=>setHoly(e.target.checked)}/> Élőholt vagy pokolfajzat</label>}
   <p>{area?(cone?(cost?"15–":"")+(10+radius)+" láb kúp":f.id==="teleport"?"Becsapódási pont":(radius>5&&f.id!=="smoke"?"5–":"")+radius+" láb sugár")+(f.save?" · "+f.save+" NF "+dc:""):attack} {damage&&" · "+damage+" "+f.type}</p>
   {area&&!!p.precision&&<p>Védhető célpontok száma · {Math.max(1,int.modifier)}</p>}
   {f.note&&<p>{f.note}</p>}
   <div className="flex flex-wrap gap-2">
    {!area&&<button type="button" disabled={blocked||usedFormula||needsUse||bow&&noBonus||arc&&empty} onClick={()=>void execute("attack")}>Támadás</button>}
    {!area&&p.guided&&miss?.id===f.id&&<button type="button" disabled={blocked||!stock} onClick={()=>void correctMiss()}>Hibázás · +1d8 (1 reagens)</button>}
    {damage&&<button type="button" disabled={blocked||lockDamage||cone&&noBonus||black&&(area?needsUse:!armed)||arc&&(area?empty:!armed)} onClick={()=>void execute("damage")}>{area?"Területi sebzés":"Találat sebzése"}</button>}
    {damage&&!area&&<button type="button" disabled={blocked||lockDamage||(black||arc)&&!armed} onClick={()=>void execute("damage",true)}>Kritikus sebzés</button>}
   </div>
   {f.id==="pheromone"&&charm>=14&&<div className="grid gap-1">
    {romance.map(x=><label key={x}><input type="checkbox" checked={choices.includes(x)} onChange={e=>setChoices(e.target.checked?[...choices,x]:choices.filter(y=>y!==x))}/> {x}</label>)}
    <button type="button" disabled={blocked||lockDamage||cone&&noBonus||enhanceCharm(c,choices)===c} onClick={()=>void applyCharm()}>Alkímiai románc · {choices.length} reagens</button>
   </div>}
   {area&&!due&&!sleeping&&!damage&&<button type="button" disabled={blocked||lockDamage||cone&&noBonus} onClick={()=>change(prev=>bombTurn(cone?specialBonus(prev,"cone"):prev,f.id,false,true))}>Területi hatás alkalmazása</button>}
   <output>{last}</output>
   {charm>=3&&<details><summary className="cursor-pointer">Szerelembűvölő · Szívtipró</summary>
    {["deception","persuasion"].map((key,i)=>{
     const bonus=d.skills[key].bonus;
     const name=i?"Meggyőzés":"Megtévesztés";
     return <button key={key} type="button" disabled={blocked} onClick={()=>void roll("1d20"+(bonus>=0?"+":"")+bonus,name+" · Szívtipró","skill",false,"skill."+key)}>{name} · {bonus>=0?"+":""}{bonus}</button>;
    })}
    {charm>=6&&<small>Befolyásoláskor az ellenséges lényt közömbösként, a közömböset barátságosként kezelheted.</small>}
    {charm>=6&&<button type="button" disabled={blocked||noBonus} onClick={()=>change(prev=>specialBonus(prev,"influence"))}>Befolyásolás · bónuszakció</button>}
    {charm>=10&&<p>Bűvölő parfüm · 5 lábon belüli támadó Bölcsesség mentője NF {8+pb+int.modifier+p.precision}. Kudarc esetén másik célpontot választ vagy elveszíti a támadást. Akit megsebzel, egy órára immunis.</p>}
   </details>}
   <small>Körönként egy formula, egy feltöltés és egy robbanás. A mentőket és a célpontokra ható állapotokat kézzel kezeld.</small>
  </fieldset>
 </details>;
}
