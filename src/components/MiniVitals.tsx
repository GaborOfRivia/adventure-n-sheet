import {useEffect,useState} from "react";
import {CONDITION_IDS,normalizeCharacter,type Character,type ConditionId} from "@/lib/character";
import {characterRaw,loadContentPacks,saveCharacter} from "@/lib/storage";
import {BUILTIN_CONTENT} from "@/lib/content";
import {deriveSheet,CONDITION_LABELS} from "@/lib/engine";
import {adjustHitPoints} from "@/lib/adjust-hit-points";

const icons:Record<ConditionId,string>={
  deafened:"🔇",charmed:"💘",blinded:"🙈",frightened:"😱",grappled:"✊",invisible:"👻",
  incapacitated:"⛔",paralyzed:"⚡",petrified:"🪨",poisoned:"☠",prone:"↘",
  restrained:"⛓",stunned:"💫",unconscious:"💤"
};

function read(){
  try{
    const raw=characterRaw();
    if(!raw)return null;
    const packs=[BUILTIN_CONTENT,...loadContentPacks().packs];
    const c=normalizeCharacter(JSON.parse(raw),packs);
    if(c)return {raw,c,max:deriveSheet(c,packs).hitPoints.max};
  }catch{return null;}
  return null;
}

export function useMiniSheet(){
  const [sheet,setSheet]=useState(read);
  const [error,setError]=useState("");
  useEffect(()=>{
    const refresh=()=>setSheet(read());
    window.addEventListener("storage",refresh);
    window.addEventListener("focus",refresh);
    return ()=>{window.removeEventListener("storage",refresh);window.removeEventListener("focus",refresh);};
  },[]);
  function update(change:(c:Character)=>Character){
    if(!sheet)return false;
    try{
      if(characterRaw()!==sheet.raw){
        setSheet(read());setError("A karakterlap közben változott. Ellenőrizd az értékeket és próbáld újra.");return false;
      }
      const next=change(sheet.c);
      // Only write changes from this action. Preserve unrelated custom sheet data.
      const saved=JSON.parse(sheet.raw);
      for(const field of Object.keys(next) as (keyof Character)[]){
        if(next[field]!==sheet.c[field])saved[field]=field==="hp"?{...saved.hp,...next.hp,max:saved.hp?.max}:next[field];
      }
      if(saveCharacter(saved)){setSheet(read());setError("");return true;}
    }catch{ /* Keep the last confirmed state. */ }
    setError("A karakterlap mentése nem sikerült.");return false;
  }
  return {sheet,error,update};
}

type Binding=ReturnType<typeof useMiniSheet>;
export function MiniVitals({binding,id,display}:{binding:Binding;id:string;display?:Character['miniDisplay']}){
  const [amount,setAmount]=useState("1");
  const {sheet,update,error}=binding;
  if(!sheet)return <small>A szék menüjében válassz karaktert a hozzárendeléshez.</small>;
  const {c,max}=sheet,linked=c.linkedMiniId===id;
  const n=Number(amount),invalid=!Number.isSafeInteger(n)||n<=0||max<=0;
  const name=c.name||"Névtelen karakter";
  return <section aria-label="Mini karakterlapja" style={{paddingBlock:6}}>
    {error&&<div role="alert">{error}</div>}
    {!linked?<button type="button" className="ans-map-button" onClick={()=>update(prev=>({...prev,linkedMiniId:id,miniDisplay:display}))}>
      {c.linkedMiniId?"Karakterlap áthelyezése ide":"Karakterlap hozzárendelése"} · {name}
    </button>:<>
      <div className="ans-token-tools">
        <strong>{name} · {c.hp.current}/{max} HP{c.hp.temp>0?" +"+c.hp.temp+" ideiglenes":""}</strong>
        <button type="button" className="ans-map-button" onClick={()=>update(prev=>({...prev,linkedMiniId:undefined,miniDisplay:undefined}))}>Leválasztás</button>
      </div>
      <div className="ans-token-tools">
        <input aria-label="Életerő módosításának mértéke" type="number" min={1} step={1} value={amount} style={{width:68}} onChange={e=>setAmount(e.target.value)}/>
        {(["damage","healing"] as const).map(kind=><button type="button" key={kind} className="ans-map-button"
          disabled={invalid||kind==="healing"&&c.hp.current>=max}
          onClick={()=>update(prev=>adjustHitPoints(prev,max,kind,n))}>{kind==="damage"?"Sebzés":"Gyógyítás"}</button>)}
      </div>
      {display&&JSON.stringify(display)!==JSON.stringify(c.miniDisplay)&&<button className="ans-map-button" type="button" onClick={()=>update(prev=>({...prev,miniDisplay:display}))}>Galéria frissítése</button>}
      <details><summary style={{cursor:"pointer",paddingBlock:6}}>Állapotok ({c.conditions.length}) {c.conditions.map(k=>icons[k])}</summary>
        <div className="ans-token-tools">{CONDITION_IDS.map(k=>{
          const active=c.conditions.includes(k);
          return <button type="button" key={k} className="ans-map-button" aria-pressed={active}
            onClick={()=>update(prev=>({...prev,conditions:active?prev.conditions.filter(v=>v!==k):[...prev.conditions,k]}))}>
            {active?"✓ ":""}{icons[k]} {CONDITION_LABELS[k]}</button>;
        })}</div>
        <small>A jelölések a karakterlapot módosítják. A térképes láthatóság külön állítható.</small>
      </details>
    </>}
  </section>;
}

export function MiniBar({sheet,left,top,width}:{sheet:NonNullable<Binding["sheet"]>;left:number;top:number;width:number}){
  const {c,max}=sheet;
  const ratio=Math.min(1,c.hp.current/Math.max(1,max));
  return <div style={{position:"absolute",left,top,width:Math.max(45,Math.min(width,100)),transform:"translate(-50%,-100%)",pointerEvents:"none",textAlign:"center",fontSize:13,lineHeight:1.2}}>
    {c.conditions.map(k=><span key={k} role="img" aria-label={CONDITION_LABELS[k]}>{icons[k]}</span>)}
    <div role="meter" aria-label={c.name+" életerő"} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max,c.hp.current)}
      style={{height:7,background:"#251610",border:"1px solid "+(c.hp.temp?"#70d6ff":"#e6ce9e"),borderRadius:5,overflow:"hidden"}}>
      <div style={{height:"100%",width:ratio*100+"%",background:ratio>.5?"#6dd58c":ratio>.25?"#ffc151":"#ef5349"}}/>
    </div>
  </div>;
}
