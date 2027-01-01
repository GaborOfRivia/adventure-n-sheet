import {useState,type Dispatch,type SetStateAction} from "react";
import type {Attack,Character} from "@/lib/character";
import {die,remaining} from "@/lib/captain";
import {hasIncapacitatingCondition} from "@/lib/engine";
import {eagleLevel,eagleMove,highGround,reach,volley,type Aim} from "@/lib/eagleBanner";
import {eagleTargets} from "./monkTargets";

type Hit={total:number;natural?:number;criticalThreshold?:number};
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;weapons:Attack[];busy:boolean;climb:number;
 attack:(a:Attack,label:string,high:boolean,far:boolean)=>Promise<Hit|null>;
 roll:(formula:string,label:string)=>Promise<Hit|null>;damage:(w:Attack,label:string,crit:boolean)=>Promise<Hit|null>};
type Shot={name:string;hit:Hit;weapon:Attack;damage?:number};

export function EaglePanel({c,change,weapons,busy,climb,attack,roll,damage}:Props){
 const n=eagleLevel(c),targets=eagleTargets(c.linkedMiniId);
 const [id,pick]=useState(""),[shape,setShape]=useState<"rain"|"cone">("rain");
 const [aim,point]=useState(""),[manual,setManual]=useState(""),[higher,setHigher]=useState(false);
 const [miss,setMiss]=useState(""),[incoming,setIncoming]=useState(""),[ally,setAlly]=useState("");
 const [pending,lock]=useState(false),[note,report]=useState(""),[shots,results]=useState<Shot[]>([]);
 const weapon=weapons.find(w=>w.id===id)??weapons[0];
 const range=weapon?reach(weapon):undefined;
 const center=targets.find(t=>t.id===aim),friend=targets.find(t=>t.id===ally);
 const [omit,exclude]=useState<string[]>([]);
 const area=center?volley(targets,center,shape):[];
 const farPoint=shape==="rain"&&center&&range?.max!==undefined&&center.distance>range.max;
 const group=area.filter(t=>!omit.includes(t.id));
 const extra=manual.split("\n").map(x=>x.trim()).filter(Boolean);
 const blocked=busy||pending||c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const cost="1d"+die(n);
 async function maneuver(counter:boolean,index?:number){
  const shot=index===undefined?undefined:shots[index];
  const base=shot?.hit.total??Number(counter?incoming:miss);
  if(blocked||!Number.isSafeInteger(base))return;
  if(!window.confirm(counter?"Látod a távolsági találatot elérő ellenfelet, kezedben a választott fegyver, és a megtámadott lény a fegyver hatótávján belül van?":"A távolsági támadásod célt tévesztett?"))return;
  const apply=(prev:Character)=>eagleMove(prev,counter?"counter":"eye",weapon,friend?.distance);
  if(apply(c)===c)return;
  lock(true);
  try{
   const label=counter?"Ellenlövés":"Sasszem";
   const hit=await roll(cost,label+(shot?" · "+shot.name:""));
   if(!hit)return;
   change(apply);
   const total=base+(counter?-hit.total:hit.total);
   if(shot)results(old=>old.map((x,i)=>i===index?{...x,hit:{...x.hit,total}}:x));
   report(label+" · "+base+(counter?" − ":" + ")+hit.total+" = "+total);
   if(counter)setIncoming("");else setMiss("");
  }finally{lock(false)}
 }
 async function shoot(){
  if(!weapon||blocked||farPoint||(!group.length&&!extra.length))return;
  if(!window.confirm("A Támadás akció egyik támadását cseréled le? Ellenőrizted a területet és a hatótávot?"))return;
  const rows:{name:string;t?:Aim}[]=[...group.map(t=>({name:t.name,t})),...extra.map(name=>({name}))];
  lock(true);results([]);report("");
  try{
   for(const {name,t} of rows){
    const high=t?highGround(c,-t.z):higher;
    const far=!!t&&range?.normal!==undefined&&Math.hypot(t.x,t.y,t.z)>range.normal;
    const hit=await attack(weapon,(shape==="rain"?"Nyílzápor":"Szórólövés")+" · "+name,high,far);
    if(!hit){report("Megszakadt a dobás ennél a célpontnál · "+name);break}
    change(prev=>({...prev,turnActionUsage:{bonusAction:false,reaction:false,...prev.turnActionUsage,action:true}}));
    results(old=>[...old,{name,hit,weapon}]);
   }
  }finally{lock(false)}
 }
 async function wound(s:Shot,i:number){
  lock(true);
  try{
   const hit=await damage(s.weapon,s.name,(s.hit.natural??0)>=(s.hit.criticalThreshold??20));
   if(hit)results(old=>old.map((x,j)=>i===j?{...x,damage:Math.max(0,hit.total)}:x));
  }finally{lock(false)}
 }
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer">Saslobogó · {remaining(c)} harci kocka</summary>
  <fieldset disabled={blocked} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40 [&_select]:max-w-full [&_select]:rounded [&_select]:bg-background [&_select]:p-2">
   <small>Közeli lövés · távolsági fegyvernél az 5 lábon belüli ellenség sem neked, sem a hadsegédednek nem okoz hátrányt.</small>
   <div className="flex flex-wrap gap-2">
    <input type="number" aria-label="Elhibázott távolsági támadás összege" className="w-28 rounded border bg-background p-2" placeholder="Támadás" value={miss} onChange={e=>setMiss(e.target.value)}/>
    <button type="button" disabled={!miss||eagleMove(c,"eye")===c} onClick={()=>void maneuver(false)}>Sasszem · +{cost}{c.eagleEyeUsed?" · elhasználva":""}</button>
   </div>
   {n>=6&&<small>Mászás · {climb} láb. Legalább 15 lábbal magasabbról előnnyel támadsz távolról.</small>}
   {n>=10&&<select aria-label="Saslobogó távolsági fegyvere" value={weapon?.id??""} onChange={e=>pick(e.target.value)}>
    {!weapon&&<option value="">Nincs aktív távolsági fegyver</option>}
    {weapons.map(w=><option key={w.id} value={w.id}>{w.name} · {reach(w).normal??"?"}/{reach(w).max??"?"} láb</option>)}
   </select>}
   {n>=10&&weapon&&<details><summary>Ellenlövés · reakció</summary>
    <select aria-label="Megtámadott lény" value={friend?.id??""} onChange={e=>setAlly(e.target.value)}>
     <option value="">Hatótáv kézi ellenőrzése</option>
     {targets.map(t=><option key={t.id} value={t.id}>{t.name} · {Math.ceil(t.distance)} láb</option>)}
    </select>
    <input type="number" className="w-32 rounded border bg-background p-2" aria-label="Ellenséges támadás összege" placeholder="Találat" value={incoming} onChange={e=>setIncoming(e.target.value)}/>
    <button type="button" disabled={!incoming||eagleMove(c,"counter",weapon,friend?.distance)===c} onClick={()=>void maneuver(true)}>Eltérítés · −{cost}</button>
   </details>}
   {n>=14&&weapon&&<details><summary>Száznyilas sortűz</summary>
    <div className="grid min-w-0 gap-2 py-2">
     <select aria-label="Sortűz alakja" value={shape} onChange={e=>{setShape(e.target.value==="rain"?"rain":"cone");exclude([])}}>
      <option value="rain">Nyílzápor · 10 láb sugarú, 40 láb magas henger</option>
      <option value="cone">Szórólövés · 20 lábas kúp</option>
     </select>
     <select aria-label="Sortűz célpontja" value={center?.id??""} onChange={e=>{point(e.target.value);exclude([])}}>
      <option value="">Kézi célpontlista</option>
      {targets.map(t=><option key={t.id} value={t.id}>{t.name} · {Math.ceil(t.distance)} láb</option>)}
     </select>
     {center&&<small>{shape==="rain"?"A henger aljának középpontja":"A kúp iránya"} a kijelölt figura helye. A lista a látható figurák középpontja alapján készült.</small>}
     {farPoint&&<strong>A középpont hatótávon kívül van.</strong>}
     {area.map(t=><label key={t.id}><input type="checkbox" checked={!omit.includes(t.id)} onChange={e=>exclude(e.target.checked?omit.filter(x=>x!==t.id):[...omit,t.id])}/> {t.name}{highGround(c,-t.z)?" · magaslat":""}</label>)}
     <textarea className="w-full rounded border bg-background p-2" placeholder="További célpontok, soronként egy" value={manual} onChange={e=>setManual(e.target.value)}/>
     {!!extra.length&&<label><input type="checkbox" checked={higher} onChange={e=>setHigher(e.target.checked)}/> A kézzel megadott célpontok legalább 15 lábbal lejjebb vannak.</label>}
     <button type="button" disabled={!!farPoint||!group.length&&!extra.length} onClick={()=>void shoot()}>Sortűz · {group.length+extra.length} támadás</button>
     {shots.map((s,i)=><div key={i} className="flex flex-wrap items-center gap-2">
      <strong>{s.name} · {s.hit.total}{s.hit.natural===1?" · balsiker":(s.hit.natural??0)>=(s.hit.criticalThreshold??20)?" · kritikus":""}</strong>
      {s.damage!==undefined?<span>{s.damage} sebzés</span>:s.hit.natural!==1&&<>
       {(s.hit.natural??0)<(s.hit.criticalThreshold??20)&&<button type="button" disabled={eagleMove(c,"eye")===c} onClick={()=>void maneuver(false,i)}>Sasszem</button>}
       <button type="button" onClick={()=>void wound(s,i)}>Találat · sebzés</button>
      </>}
     </div>)}
    </div>
   </details>}
   <output>{note}</output>
  </fieldset>
 </details>;
}
