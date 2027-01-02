import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {WEAPON_CATALOG} from "@/lib/weapons";
import {bonus} from "@/lib/craftsman";
import {tier,machine,update,choices,operate,arm,install,harm,impact} from "@/lib/mech";
type Props={c:Character;change:Dispatch<SetStateAction<Character>>;int:number;pb:number;busy:boolean;damage:(p:Character,v:number)=>Character;roll:(f:string,label:string,k:"attack"|"damage"|"heal"|"save"|"check",crit?:boolean)=>Promise<{total:number;natural?:number}|null>};
const sign=(v:number)=>v>=0?"+"+v:String(v);
export function MechPanel({c,change,int,pb,busy,damage,roll}:Props){
 const n=tier(c),m=machine(c),pilot=m.mode==="pilot",speed=m.rocket?70:35,dc=8+pb+int;
 const [amount,set]=useState(0),[type,kind]=useState("normal"),[msg,show]=useState(""),[pending,lock]=useState(false);
 const patch=(x:Partial<typeof m>)=>change(p=>update(p,x));
 const ready=(op:Parameters<typeof operate>[1])=>!busy&&!pending&&operate(c,op)!==c;
 const use=(op:Parameters<typeof operate>[1])=>change(p=>operate(p,op));
 const save=(pilot&&n>=18?bonus(n):0);
 async function attack(side:"left"|"right"){
  if(!ready("attack"))return;
  const w=arm(c,m[side]);
  lock(true);
  try{
   const r=await roll("1d20"+sign(int+pb+w.plus),w.name+" · gépezet","attack");
   if(!r)return;
   use("attack");
   if(r.natural!==1&&(r.natural===20||window.confirm("Találat? Támadás: "+r.total)))
    await roll(w.dice+sign(int+w.plus),w.name+" · "+w.type,"damage",r.natural===20);
  }finally{lock(false)}
 }
 async function tech(){
  if(!ready("tech"))return;
  if(m.tech==="Rakétahajtómű"){use("tech");return}
  const cannon=m.tech==="Balliszta";
  lock(true);
  try{
   const r=await roll(cannon?"10d6":"5d6",m.tech+" · erősebzés","damage");
   if(!r)return;
   use("tech");
   show(cannon?"120 × 5 láb · Ügyesség NF "+dc+" · "+r.total+" erősebzés, sikerrel "+Math.floor(r.total/2):"30 lábon belül a választott célpontoknak "+r.total+" erősebzés.");
  }finally{lock(false)}
 }
 const changeAtRest=()=>window.confirm("Most fejeztél be egy hosszú pihenőt?");
 return <section className="grid gap-2 rounded-lg border border-amber-700/40 p-3 text-sm [&_select]:bg-background [&_select]:max-w-full [&_button]:rounded [&_button]:border [&_button]:p-1">
  <strong>Géplovas · ÉP {m.hp}/{5*n} · VÉ {13+int} · {m.hp||m.patched?speed:0} láb</strong>
  <select aria-label="Gépezet irányítása" value={m.mode} onChange={e=>{
    const mode=e.target.value as typeof m.mode;
    if((pilot||mode==="pilot")&&!window.confirm("5 lábon belül vagy? A be- vagy kiszállás a sebességed felét igényli."))return;
    patch({mode});
  }}>
   <option value="wait">Várakozás</option><option disabled={!m.hp&&!m.patched} value="follow">Követés · 30 lábon belül</option>
   <option disabled={!m.hp&&!m.patched} value="pilot">Vezetés · teljes fedezék</option>
  </select>
  {m.patched&&<small>Ideiglenes javítás · csak mozgás</small>}
  {m.rocket&&<strong>Repülés · 70 láb · 3 támadás a kör végéig</strong>}
  {m.wing&&<strong>Repülés · {speed} láb a kör végéig</strong>}
  {pilot&&<fieldset disabled={busy||pending||!m.hp} className="grid gap-1">
   {(["left","right"] as const).map(side=><button type="button" key={side} disabled={!ready("attack")} onClick={()=>void attack(side)}>{side==="left"?"Bal":"Jobb"} · {arm(c,m[side]).name} {sign(pb+int+arm(c,m[side]).plus)}</button>)}
   {n>=10&&<button type="button" disabled={!ready("eject")} onClick={()=>{if(window.confirm("Sebzést kaptál? Katapultálás reakcióval, mindenki 30 lábon belül látható helyre érkezik."))use("eject")}}>Katapultülés · reakció</button>}
   {m.tech&&<button type="button" disabled={!ready("tech")} onClick={()=>void tech()}>{m.tech} · {bonus(n)-m.spent}/{bonus(n)} · {m.tech==="Rakétahajtómű"?"bónuszakció":"Mágia"}</button>}
   {m.cockpit&&m.cockpit!=="Utasülés"&&<button type="button" disabled={!ready("cockpit")} onClick={()=>{use("cockpit");if(m.cockpit==="Hangszóró")show("Kürt megszólalt · háromszoros hangerő")}}>{m.cockpit==="Hangszóró"?"Kürt":m.lamp?"Fényszóró kikapcsolása":"Fényszóró bekapcsolása"}</button>}
   {choices.ward.slice(2).includes(m.ward)&&<button type="button" disabled={!ready("ward")} onClick={()=>{use("ward");if(m.ward==="Rejtőző")void roll("1d20+2","Rejtőzés · harcban előnnyel","check")}}>{m.ward} · bónuszakció</button>}
  </fieldset>}
  {m.lamp&&<small>120 lábas kúpban erős fény, további 120 lábon félhomály.</small>}
  {m.cockpit==="Utasülés"&&<button type="button" disabled={!m.hp} onClick={()=>patch({passenger:!m.passenger})}>{m.passenger?"Utas kiszáll":"Utas beszáll"} · utas Használat akciója</button>}
  {m.frame&&<small>{m.frame==="Póklábak"?"Mászás · "+speed+" láb":m.frame==="Búvárharang"?"Víz alatti levegő és úszás · "+speed+" láb":"Háromszoros ugrástáv · 100 láb alatti esés nem sebez"}</small>}
  {m.ward==="Adamantin"&&<small>A kritikus találat normál találatnak számít.</small>}
  {msg&&<output>{msg}</output>}
  <details><summary>Sérülés és javítás · {n-m.dice}d10</summary>
   <input aria-label="Gépezet sérülése vagy gyógyulása" type="number" min={0} value={amount||""} placeholder="ÉP" onChange={e=>set(Number(e.target.value))}/>
   <select aria-label="Gépezet sebzéstípusa" value={type} onChange={e=>kind(e.target.value)}>
    <option value="normal">Általános</option><option value="poison">Méreg</option><option value="psychic">Pszichikai</option><option value="fall">Esés 100 láb alatt</option>
   </select>
   <button type="button" disabled={!m.hp||!amount} onClick={()=>{
    const v=impact(m,amount,type);
    change(p=>harm(p,amount,type,damage));
    show(v>=m.hp?"A bent ülők 5 lábon belül a földre kerülnek.":"Gép −"+v+(pilot?" · pilóta −"+v:""));set(0);
   }}>Sebzés · {impact(m,amount,type)}{pilot?" mindkettőnek":""}</button>
   <button type="button" disabled={!Number.isSafeInteger(amount)||amount<=0} onClick={()=>{patch({hp:m.hp+amount});set(0)}}>ÉP visszaadása</button>
   {!m.hp&&<button type="button" disabled={!ready("repair")} onClick={()=>use("repair")}>Ideiglenes javítás · akció</button>}
   <button type="button" disabled={pending||busy||m.dice>=n||m.hp>=5*n} onClick={async()=>{
    if(!window.confirm("Rövid pihenő · elköltesz egy gépi életerőkockát?"))return;
    lock(true);try{const r=await roll("1d10+4","Gép javítása","heal");if(r)patch({hp:m.hp+r.total,dice:m.dice+1})}finally{lock(false)}
   }}>Rövid pihenő · 1d10+4</button>
   <button type="button" onClick={()=>{if(window.confirm("Elveszett gép pótlása? Vonj le 250 aranyat. A gép beállításai törlődnek."))change(p=>({...p,mech:undefined}))}}>Újraépítés · 250 arany</button>
  </details>
  <details><summary>Fejlesztések és fegyverkarok</summary>
   {(["cockpit","frame","ward","tech"] as const).map((k,i)=>n>=[3,6,13,14][i]&&<label key={k} className="block">{["Fülke","Váz","Bűvölés","Mágiatechnika"][i]} <select value={m[k]} onChange={e=>{if(!m[k]||changeAtRest())patch({[k]:e.target.value})}}>
    <option disabled value="">Válassz</option>{choices[k].map(x=><option key={x}>{x}</option>)}
   </select></label>)}
   {(["left","right"] as const).map(side=><label key={side} className="block">{side==="left"?"Bal kar":"Jobb kar"} <select value={m[side]} onChange={e=>{
    const id=e.target.value;
    if(install(c,side,id)===c){show("Egy mestermunka csak egy karra kerülhet, és csak egy távolsági fegyvert szerelhetsz fel.");return}
    if(changeAtRest())change(p=>install(p,side,id));
   }}>
    <option value="">Zúzóököl · 2d6</option>
    {c.attacks.filter(x=>x.masterwork&&x.weaponId).map(x=><option key={x.id} disabled={m[side==="left"?"right":"left"]==="own:"+x.id} value={"own:"+x.id}>★ {x.name}</option>)}
    {WEAPON_CATALOG.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
   </select></label>)}
  </details>
  <details><summary>Gép mentői és érzékei</summary>
   <p>Nagy szerkezet · vaklátás 10 láb · passzív észlelés 6. Immunis a méregre, pszichikai sebzésre, vakságra, elbűvölésre, süketségre, kimerültségre, rémületre, bénulásra, kővé válásra és mérgezettségre.</p>
   {[4,2,4,-5,-5,-5].map((v,i)=>{
    const value=v+save+(pilot&&(i===0||i===2)?pb:0),name=["Erő","Ügyesség","Állóképesség","Intelligencia","Bölcsesség","Karizma"][i];
    return <button type="button" key={name} onClick={()=>void roll("1d20"+sign(value),"Gépezet · "+name,"save")}>{name} {sign(value)}</button>
   })}
  </details>
 </section>
}
