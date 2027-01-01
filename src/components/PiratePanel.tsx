import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {pirate,order,hands,trick} from "@/lib/jollyRoger";

export function PiratePanel({c,change,cha,busy}:{c:Character;change:Dispatch<SetStateAction<Character>>;cha:number;busy:boolean}){
 const n=pirate(c);
 const [name,target]=useState(""),[small,size]=useState(false),[last,report]=useState("");
 const options={foot:"Fürge lábmunka",trip:"Gáncsolás",sand:"Homokszórás",flank:"Közrefogás"};
 return <fieldset disabled={busy} className="grid gap-2 rounded border border-amber-700/40 p-2">
  <legend>Kalózlobogó</legend>
  {c.raidNext?<strong>Portya · dobj még egy {c.raidNext==="melee"?"közelharci":"távolsági"} fegyveres támadást ebben a körben.</strong>:
   <button type="button" disabled={order(c,"raid",cha)===c} onClick={()=>change(p=>order(p,"raid",cha))}>Portya · bónuszakció és 1 harci kocka</button>}
  {!c.raidFrom&&<small>Előbb támadj fegyverrel. A második támadáshoz válts közelharcról távolságira vagy fordítva.</small>}
  {n>=6&&c.pirateHit&&<>
   <input aria-label="Eltalált ellenfél" placeholder="Eltalált ellenfél neve" maxLength={80} value={name} onChange={e=>target(e.target.value)}/>
   <label><input type="checkbox" checked={small} onChange={e=>size(e.target.checked)}/> Legfeljebb Nagy méretű</label>
   {(["foot","trip","sand","flank"] as const).map(id=>(id==="foot"||n>=10)&&<button key={id} type="button" disabled={trick(c,id,name,small)===c} onClick={()=>{
    if(!window.confirm("Az utolsó közelharci fegyveres támadás eltalálta a célpontot?"))return;
    change(p=>trick(p,id,name,small));
    report(name+" · "+({foot:"Mozgasd a célpontot 5 lábon belüli üres helyre. Te is léphetsz 5 lábat. Nincs alkalmi támadás.",trip:"Jelöld a célpontot fekvőként.",sand:"Következő támadása hátránnyal.",flank:"A hadsegédnél válaszd ki a célpontot."})[id]);
   }}>{options[id]}</button>)}
  </>}
  {last&&<small role="status">{last}</small>}
  {c.sandMarks?.map(m=><button type="button" key={m.name} onClick={()=>change(p=>({...p,sandMarks:p.sandMarks?.filter(x=>x.name!==m.name)}))}>{m.name} · következő támadás hátránnyal · lezárás</button>)}
  {n>=14&&<button type="button" disabled={order(c,"hands",cha)===c} onClick={()=>change(p=>order(p,"hands",cha))}>Mindenki a fedélzetre! · bónuszakció · {hands(c,cha)}/{Math.max(0,cha)}</button>}
  {c.deckActive&&<p>A 30 lábon belüli, téged látó vagy halló társak a következő köröd kezdetéig előnnyel dobják a következő d20-próbájukat. A saját lapjukon állítsák be az előnyt.</p>}
 </fieldset>;
}
