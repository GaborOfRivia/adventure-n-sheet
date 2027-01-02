import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character,Attack} from "@/lib/character";
import {ammo,rounds,gunLevel,canFit,fit,capacity,aimed,supply,ammoType,type Round,type Stock} from "@/lib/calibaron";
export function Calibaron({c,change}:{c:Character;change:Dispatch<SetStateAction<Character>>}){
 const n=gunLevel(c);
 const [batch,set]=useState<Stock[]>([]),[type,choose]=useState(ammo[0]),[effect,pick]=useState<Round>("pierce"),[count,qty]=useState(1);
 const left=n*2-batch.reduce((t,x)=>t+x.count,0);
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm [&_select]:bg-background [&_button]:border [&_button]:p-1">
  <summary>Fegyverműves · különleges lőszer {c.stock?.reduce((t,x)=>t+x.count,0)??0}/{n*2}</summary>
  <div className="grid gap-1">
  {c.supplied?<>{c.stock?.map(x=><small key={x.type+x.effect}>{x.count} × {x.type} · {rounds[x.effect]}</small>)}<small>Új készlet a következő hosszú pihenő végén.</small></>:<>
   <select aria-label="Lőszer típusa" value={type} onChange={e=>choose(e.target.value)}>{ammo.map(x=><option key={x}>{x}</option>)}</select>
   <select aria-label="Lőszer hatása" value={effect} onChange={e=>pick(e.target.value as Round)}>{Object.entries(rounds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
   <input aria-label="Darabszám" type="number" min={1} max={left} value={count} onChange={e=>qty(Number(e.target.value))}/>
   <button type="button" disabled={!Number.isInteger(count)||count<1||count>left} onClick={()=>{set([...batch,{type,effect,count}]);qty(1)}}>Hozzáadás · még {left} db</button>
   {batch.map((x,i)=><button type="button" key={i} onClick={()=>set(batch.filter((_,j)=>j!==i))}>{x.count} × {x.type} · {rounds[x.effect]} ×</button>)}
   <button type="button" disabled={!batch.length||left<0} onClick={()=>{if(window.confirm("Hosszú pihenő vége? A készlet csak a következő hosszú pihenőkor cserélhető.")){change(p=>supply(p,batch));set([])}}}>Készlet elkészítése</button>
  </>}
  {c.attacks.filter(x=>canFit(c,x)).map(x=><button type="button" key={x.id} onClick={()=>{if(window.confirm("Hosszú pihenő végén, szerszámokkal átalakítod a fegyvert?"))change(p=>fit(p,x.id))}}>Öntöltő tár · {x.name}</button>)}
  {c.suppressed&&<small>Leszorító tűz felhasználva. A célpont következő támadására hátrány jár a köröd kezdetéig.</small>}
  </div>
 </details>
}
export function Shot({c,a,value,pick}:{c:Character;a:Attack;value?:Round;pick:(x?:Round)=>void}){
 const stock=c.stock?.filter(x=>x.type===ammoType(a))??[];
 return <>
 {aimed(c,a)&&<small>Fél- és háromnegyedes fedezék figyelmen kívül hagyva{a.magazine?" · Öntöltő tár ("+(capacity(a)??"–")+" lövés, automatikus újratöltés)":""}</small>}
 {stock.length>0&&<select aria-label={"Lőszer · "+a.name} className="bg-background" value={value??""} onChange={e=>pick((e.target.value||undefined) as Round|undefined)}>
  <option value="">Normál lőszer</option>
  {stock.map(x=><option key={x.effect} value={x.effect}>{rounds[x.effect]} · {x.count}</option>)}
 </select>}
 </>
}
