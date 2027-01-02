import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,Attack} from "@/lib/character";
import {rank,carries,canModify,useHeat,blastFormula,type Furnace} from "@/lib/forgeknight";
import {bonus} from "@/lib/craftsman";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;prof:number;busy:boolean;mod:(id:Attack["ability"])=>number;roll:(formula:string,label:string)=>Promise<number|undefined>};
export function Forgeknight({c,change,prof,busy,mod,roll}:Props){
 const n=rank(c),dc=8+prof+mod("int"),remaining=bonus(n)-(c.burstSpent??0);
 const [notice,show]=useState(""),[rolling,lock]=useState(false),[ability,pick]=useState<"str"|"dex"|"int">("int");
 const save=8+prof+mod(ability);
 async function use(kind:"blast"|"scorch"|"burst",a?:Attack){
  if(rolling||busy||useHeat(c,kind,a?.id)===c)return;
  const melee=a?.attackType==="melee";
  if(kind==="scorch"&&!window.confirm("Egy 5 lábon belüli lény eltalált közelharci támadással?"))return;
  if(a&&!window.confirm("A Támadás akció egyik támadása helyett robbantasz? A középpont "+(melee?"az eléréseden":"a normál lőtávon")+" belül legyen."))return;
  lock(true);
  try{
   const label=a?a.name+" · Robbanás":kind==="burst"?"Tűzkitörés · Tűzgolyó":"Perzselő acél";
   const amount=await roll(a?blastFormula(c,a,mod(a.ability)):kind==="burst"?"8d6":"2d10",label+" · tűz");
   if(amount===undefined)return;
   change(p=>useHeat(p,kind,a?.id));
   show(label+" · "+amount+" tűzsebzés"+(kind==="scorch"?" a támadónak":
    " · Ügyesség NF "+(a?save:dc)+" · siker esetén "+Math.floor(amount/2)+" · "+(a?"5":"20")+" láb sugarú gömb"+(melee||!a?" · te nem sérülsz":"")));
  }finally{lock(false)}
 }
 return <section className="rounded-lg border border-amber-700/40 p-3 text-sm grid gap-2 [&_select]:bg-background [&_button]:rounded [&_button]:border [&_button]:p-1">
  <label>Kohólovag · Hordozható kohó <select value={c.furnace??"carried"} onChange={e=>{
    const furnace=e.target.value as Furnace;
    change(p=>({...p,furnace,repairForge:false}));
  }}>
   <option value="carried">Nálam van</option><option value="held">Kézben tartom</option><option value="away">Letettem</option><option value="broken">Elveszett vagy sérült</option>
  </select></label>
  {c.furnace==="broken"&&<label><input type="checkbox" checked={!!c.repairForge} onChange={e=>{const repairForge=e.target.checked;change(p=>({...p,repairForge}))}}/> Javítás a következő hosszú pihenő alatt · legalább 100 aranynyi anyag, kézzel levonva</label>}
  {carries(c)&&<small>Tűzellenállás · Fellobbanás legfeljebb {Math.max(1,mod("int"))} plusz kockával</small>}
  <fieldset disabled={busy||rolling} className="grid gap-1">
   {n>=6&&<details><summary>Robbanó fegyvertár · Ügyesség NF {save}</summary>
    <select aria-label="Robbanás mentőjének alapja" value={ability} onChange={e=>pick(e.target.value as typeof ability)}>
     <option value="int">Intelligencia</option><option value="str">Erő</option><option value="dex">Ügyesség</option>
    </select>
    {c.attacks.filter(a=>canModify(c,a)).map(a=><div key={a.id}>
     {a.explosive||a.extraMasteries?.includes("explode")?<button type="button" disabled={useHeat(c,"blast",a.id)===c} onClick={()=>void use("blast",a)}>Robbanás · {a.name}</button>:
      <button type="button" onClick={()=>{if(window.confirm("Most készíted vagy módosítod ezt a mestermunka fegyvert?"))change(p=>({...p,attacks:p.attacks.map(x=>x.id===a.id?{...x,explosive:true}:x)}))}}>Robbanás hozzáadása · {a.name}</button>}
    </div>)}
    {!c.attacks.some(a=>canModify(c,a))&&<small>Tűzsebzésre képes mestermunka fegyver szükséges.</small>}
   </details>}
   {n>=10&&<button type="button" disabled={useHeat(c,"scorch")===c} onClick={()=>void use("scorch")}>Perzselő acél · reakció · 2d10</button>}
   {n>=14&&<button type="button" disabled={useHeat(c,"burst")===c} onClick={()=>void use("burst")}>Tűzkitörés · {remaining}/{bonus(n)} · 8d6 · NF {dc} · {c.furnace==="held"?"önmagad körül":"vedd kézbe a kohót"}</button>}
  </fieldset>
  {notice&&<output>{notice}</output>}
 </section>
}
