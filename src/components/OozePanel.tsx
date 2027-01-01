import {useState,type Dispatch,type SetStateAction} from "react";
import type {Character} from "@/lib/character";
import {hasIncapacitatingCondition,type DerivedSheet} from "@/lib/engine";
import {activeDiscoveries} from "@/lib/discoveries";
import {restoreIntercept,advanceRanch,bottleOoze,empathy,energies,harmOoze,intercept,kinds,rancher,releaseOoze,remaining,species,type OozeKind} from "@/lib/oozeRancher";

type Props={c:Character;d:DerivedSheet;change:Dispatch<SetStateAction<Character>>;busy:boolean;
 roll:(formula:string,label:string,kind:"attack"|"damage",crit?:boolean)=>Promise<unknown>};
export function OozePanel({c,d,change,busy,roll}:Props){
 const [kind,pick]=useState<OozeKind>("gray"),[energy,select]=useState("sav");
 const [type,setType]=useState("egyéb"),[amount,setAmount]=useState(0),[foe,name]=useState("");
 const [notice,report]=useState("");
 const n=rancher(c),r=c.ranch,a=r?.active,s=a&&species[a.kind];
 const int=d.abilities.int.modifier,bonus=int+d.proficiencyBonus;
 const dc=8+bonus+(activeDiscoveries(c).includes("precision")?(n>=11?2:1):0);
 const blocked=c.hp.current<=0||hasIncapacitatingCondition(c.conditions);
 const cost=species[kind].cost;
 const result=a&&amount>0?harmOoze(c,amount,type).ranch?.active?.hp??0:undefined;
 return <details className="rounded-lg border border-amber-700/40 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Nyálkatenyésztő · {r?.bottles.length??0} palack {a&&s&&"· "+s.name+" "+a.hp+"/"+s.hp+" ÉP"}</summary>
  <fieldset disabled={busy} className="mt-2 grid min-w-0 gap-2 [&_button]:rounded [&_button]:border [&_button]:p-2 [&_button:disabled]:opacity-40 [&_select]:max-w-full [&_select]:rounded [&_select]:border [&_select]:bg-background [&_select]:p-2">
   <details><summary className="cursor-pointer">Nyálkák barátja · savellenállás · Bölcsesség NF {dc}</summary>
    <p>A támadó nyálka sikertelen mentővel automatikusan elvét. Siker esetén 24 órára immunissá válik erre a hatásra.</p>
    <input className="max-w-full rounded border bg-background p-2" placeholder="Támadó nyálka neve" value={foe} maxLength={60} onChange={e=>name(e.target.value)}/>
    <button type="button" disabled={empathy(c,foe)===c} onClick={()=>{change(prev=>empathy(prev,foe));name("")}}>Sikeres mentő</button>
    {r?.immune.map(x=><p key={x.name}>{x.name} · még {Math.ceil(x.seconds/60)} perc</p>)}
   </details>
   {n>=6&&<>
    <div className="flex flex-wrap gap-2">
     <select aria-label="Palackozható nyálka" value={kind} onChange={e=>pick(e.target.value as OozeKind)}>
      {kinds.filter(id=>species[id].level<=n).map(id=><option key={id} value={id}>{species[id].name}</option>)}
     </select>
     {n>=14&&<select aria-label="Elemi immunitás" value={energy} onChange={e=>select(e.target.value)}>{energies.map(x=><option key={x}>{x}</option>)}</select>}
     <button type="button" disabled={blocked||bottleOoze(c,kind,energy,int)===c} onClick={()=>change(prev=>bottleOoze(prev,kind,energy,int))}>Palackozás · {cost} reagens</button>
    </div>
    {r?.bottles.map((item,i)=><button type="button" key={i} disabled={blocked||c.turnActionUsage?.bonusAction} onClick={()=>{
     if(!a||window.confirm("Az új nyálka felváltja a jelenlegit. Kiengeded?"))change(prev=>releaseOoze(prev,i));
    }}>{species[item.kind].name} {item.energy&&"· "+item.energy} · kiengedés 60 lábig · bónuszakció</button>)}
   </>}
   {a&&s&&<div className="grid gap-2 border-t pt-2">
    <strong>{s.name} · {a.hp}/{s.hp} ÉP · AC {s.ac} · még {Math.ceil(a.seconds/60)} perc</strong>
    <p>Sebesség {s.speed} láb {a.kind!=="cube"&&"· mászás "+s.speed+" láb"} · Elérés {s.reach} láb · NF {dc}</p>
    <small>A legközelebbi érzékelt ellenséget támadja, különben követ. Nem osztódhat.</small>
    <div className="flex flex-wrap gap-2">
     <button type="button" onClick={()=>void roll("1d20"+(bonus>=0?"+":"")+bonus,s.name+" · álláb","attack")}>Támadás {bonus>=0?"+":""}{bonus}</button>
     {[false,true].map(crit=><button type="button" key={String(crit)} onClick={()=>void roll(s.damage,s.name+" · sav","damage",crit)}>{crit?"Kritikus":s.damage+" sav"}</button>)}
     {a.kind==="cube"&&<button type="button" onClick={()=>void roll("3d6","Bekebelezés · sav","damage")}>Bekebelezés · Ügyesség NF {dc}</button>}
    </div>
    {(a.kind==="gray"||a.kind==="black")&&<small>Találatkor a nem mágikus páncél AC-je 1-gyel csökken. 10-nél a páncél elpusztul.</small>}
    {a.energy&&<p>Elemi immunitás · {a.energy}. A beírt sebzés fele gyógyít.</p>}
    <div className="flex flex-wrap gap-2">
     <select aria-label="Nyálkát érő sebzés" value={type} onChange={e=>setType(e.target.value)}>{["egyéb",...energies,"vágó"].map(x=><option key={x}>{x}</option>)}</select>
     <input className="w-20 rounded border bg-background p-2" type="number" aria-label="Teljes sebzés" min={0} value={amount} onChange={e=>setAmount(Number(e.target.value))}/>
     <button type="button" disabled={!Number.isSafeInteger(amount)||amount<=0} onClick={()=>{change(prev=>harmOoze(prev,amount,type));setAmount(0)}}>Sebzés {result!==undefined&&"→ "+result+" ÉP"}</button>
    </div>
   </div>}
   {n>=10&&remaining(c,int)<Math.max(1,int)&&<button type="button" disabled={restoreIntercept(c,int)===c} onClick={()=>change(prev=>restoreIntercept(prev,int))}>Önfeláldozó nyálka · +1 használat 2 reagensért</button>}
   {n>=10&&<button type="button" disabled={blocked||intercept(c,int)===c} onClick={()=>{
    if(window.confirm("Téged céloz a támadás és van 5 lábon belül szövetséges nyálka?")){
     change(prev=>intercept(prev,int));report("A támadás célpontja a kiválasztott nyálka. A találatot ellene ellenőrizd.");
    }
   }}>Önfeláldozó nyálka · reakció · {remaining(c,int)}/{Math.max(1,int)}</button>}
   {(a||!!r?.immune.length)&&<div>{[60,600,3600].map(t=><button type="button" key={t} onClick={()=>change(prev=>({...prev,ranch:advanceRanch(prev,t)}))}>+{t/60} perc</button>)}</div>}
   <output>{notice}</output>
  </fieldset>
 </details>;
}
