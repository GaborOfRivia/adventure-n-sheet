import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {rank,storm,modify,activate,jolts,suit,type Storm} from "@/lib/thunderlord";

type Props={c:Character;change:Dispatch<SetStateAction<Character>>;int:number;pb:number;busy:boolean;roll:(formula:string,label:string)=>Promise<number|undefined>};
export function Thunderlord({c,change,int,pb,busy,roll}:Props){
 const n=rank(c),s=storm(c),left=n-s.spent,dc=8+pb+int;
 const [amount,choose]=useState(1),[notice,show]=useState(""),[rolling,lock]=useState(false);
 const cost=Math.min(amount,pb,left);
 const patch=(data:Partial<Storm>)=>change(p=>modify(p,data));
 async function damage(move:"shock"|"release"|"ball"){
  if(rolling||busy)return;
  if(move!=="ball"&&activate(c,move,cost)===c)return;
  if(move==="shock"&&!window.confirm("Saját körödben villámsebzést okoztál?"))return;
  if(move==="release"&&!window.confirm("Közelharci támadással eltaláltak? A páncél most kisül."))return;
  lock(true);
  try{
   const total=await roll(move==="shock"?cost+"d6"+(int>0?"+"+int:int||""):move==="release"?"3d6":"1d6",
    (move==="shock"?"Sokk":move==="release"?"Statikus töltés":"Gömbvillám")+" · villámsebzés");
   if(total===undefined)return;
   if(move!=="ball")change(p=>activate(p,move,cost));
   show(total+" villámsebzés");
  }finally{lock(false)}
 }
 return <section className="rounded-lg border border-amber-700/40 p-3 text-sm grid gap-2 [&_select]:bg-background [&_button]:rounded [&_button]:border [&_button]:p-1">
  <details><summary>Energiacella · {left}/{n} töltéspont · {s.cell==="carried"?"villámellenállás":"inaktív"}</summary>
   <select aria-label="Energiacella állapota" value={s.cell} onChange={e=>patch({cell:e.target.value as Storm["cell"],repair:false})}>
    <option value="carried">Nálam van</option><option value="away">Letettem</option><option value="broken">Elveszett vagy sérült</option>
   </select>
   {s.cell==="broken"&&<label><input type="checkbox" checked={s.repair} onChange={e=>patch({repair:e.target.checked})}/>Pótlás hosszú pihenőkor · legalább 100 aranynyi anyag, kézzel levonva</label>}
  </details>
  <fieldset disabled={busy||rolling} className="grid gap-1">
   <div><select aria-label="Sokk töltéspontjai" disabled={!left} value={cost} onChange={e=>choose(Number(e.target.value))}>
    {Array.from({length:Math.min(pb,left)},(_,i)=><option key={i} value={i+1}>{i+1} pont</option>)}
   </select>
   <button type="button" disabled={activate(c,"shock",cost)===c} onClick={()=>void damage("shock")}>Sokk · {cost}d6{int>=0?"+":""}{int}</button></div>
   {n>=6&&<details open={s.last!==undefined&&!s.arc}>
    <summary>Áramütés · Ívkisülés · NF {dc}</summary>
    {c.attacks.filter(x=>x.masterwork&&!jolts(c,x)).map(x=><button type="button" key={x.id} onClick={()=>{
     if(window.confirm("Most készíted vagy módosítod a fegyvert? Hozzáadod az Áramütést?"))change(p=>({...p,attacks:p.attacks.map(y=>y.id===x.id&&y.masterwork?{...y,electric:true}:y)}));
    }}>{x.name} · Áramütés hozzáadása</button>)}
    <p>Az érintettek a következő saját körük kezdetéig nem végezhetnek alkalmi támadást.</p>
    <label>Első célpont tényleges sebzése <input type="number" min={0} value={s.last??""} onChange={e=>patch({last:e.target.value===""?undefined:Number(e.target.value)})}/></label>
    <button type="button" disabled={activate(c,"arc")===c} onClick={()=>{
     if(!window.confirm("Áramütést használtál, és látsz egy másik lényt a célpont 5 lábas körzetében?"))return;
     change(p=>activate(p,"arc"));show("Ívkisülés · Ügyesség NF "+dc+" · "+s.last+" villámsebzés, sikerrel "+Math.floor((s.last??0)/2)+". Áramütés mindkét esetben.");
    }}>Ívkisülés · 1 pont</button>
    {s.arc&&!c.fighterChampionTurnStarted&&<button type="button" onClick={()=>patch({arc:false,last:undefined})}>Másik lény köre kezdődött</button>}
   </details>}
   {n>=10&&(s.duration&&s.armor===suit(c)?.id?<button type="button" onClick={()=>void damage("release")}>Páncél kisütése · 3d6 · {s.duration===2?"következő":"jelenlegi"} kör végéig</button>:
    <button type="button" disabled={activate(c,"static")===c} onClick={()=>change(p=>activate(p,"static"))}>Statikus töltés · bónuszakció · viselt mestermunka páncél</button>)}
   {n>=14&&<div>
    <button type="button" disabled={activate(c,"ball")===c} onClick={()=>{if(window.confirm("Üres hely 5 lábon belül? A korábbi gömb megszűnik."))change(p=>activate(p,"ball"))}}>Gömbvillám · 3 pont · bónuszakció</button>
    {s.ball>0&&<>
     <p>{s.ball} kör · köröd elején legfeljebb 15 lábat mozgathatod. Az 5 lábas mezőbe körönként először belépő vagy ott kezdő lény fémfegyvereit a köre végéig feltöltheted.</p>
     <label><input type="checkbox" checked={s.charged} onChange={e=>patch({charged:e.target.checked})}/>Saját fémfegyvereim feltöltve</label>
     <button type="button" onClick={()=>void damage("ball")}>Másik lény feltöltött fegyvere · +1d6</button>
     <button type="button" onClick={()=>patch({ball:0})}>Elbocsátás</button>
    </>}
   </div>}
  </fieldset>
  {notice&&<output>{notice}</output>}
 </section>
}
