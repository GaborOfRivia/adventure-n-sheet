import {includedMini,includedNames} from "./builtInMinis";
import {useEffect,useRef,useState} from "react";
import {getOnlineAuthClient} from "@/lib/onlineAuthClient";
import {readTokens,saveTokens,type MapToken} from "./battlemapTokens";

export const shelfDrag="application/x-ans-mini";
export type Place=(mini:MapToken,count?:number,drag?:boolean)=>void;
export function template(t:MapToken):MapToken{
  const {name,rotation,scale,style,hero,model,top,standee,ring,category}=t;
  return {id:crypto.randomUUID(),x:0,y:0,name:name.trim()||"Mini",rotation,scale,style,hero,model,top,standee,ring,category};
}
function Thumb({item}:{item:MapToken}){
  const media=item.standee??item.top;
  const [url,set]=useState("");
  useEffect(()=>{
    if(media?.kind!=="image")return;
    const src=URL.createObjectURL(media.blob);set(src);return ()=>URL.revokeObjectURL(src);
  },[media]);
  return url?<img draggable={false} src={url} alt="" width={32} height={44} style={{objectFit:"contain"}}/>:null;
}
export function MiniShelf({selected,place,patch}:{selected?:MapToken;place:Place;patch:(p:Partial<MapToken>)=>void}){
  const [key,setKey]=useState(""),[items,setItems]=useState<MapToken[]>([]);
  const [included,show]=useState<MapToken[]>([]);
  const [expanded,expand]=useState(false),[retry,reload]=useState(0);
  const [category,group]=useState<NonNullable<MapToken["category"]>>("Szörny");
  const [count,amount]=useState(1),[busy,lock]=useState(false),[notice,say]=useState("");
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    let valid=true;
    async function init(){
      const db=getOnlineAuthClient();
      const user=db?(await db.auth.getSession()).data.session?.user.id:"offline";
      if(!user)throw Error();
      const id="ans:mini-shelf:"+user;
      const list=await readTokens(id);
      if(valid){setKey(id);setItems(list);}
    }
    void init().catch(()=>{if(valid)say("A helyi könyvtár nem érhető el.");});
    return ()=>{valid=false;};
  },[]);
  async function save(change:(all:MapToken[])=>MapToken[]|Promise<MapToken[]>){
    if(!key||busy)return;
    lock(true);say("");
    try{
      const next=await change(await readTokens(key));
      await saveTokens(key,next);setItems(next);say("Könyvtár mentve ezen az eszközön.");
    }catch{say("Sikertelen mentés. Önálló GLB 2.0 fájlt válassz, legfeljebb 12 MB és 50 000 háromszög méretben. Ellenőrizd a tárhelyet is.");}
    finally{lock(false);}
  }
  useEffect(()=>{
    if(!expanded||category!=="Hős")return;
    let active=true;
    void Promise.allSettled(includedNames.map(includedMini)).then(results=>{
      if(active)show(results.flatMap(r=>r.status==="fulfilled"?[r.value]:[]));
    });
    return ()=>{active=false};
  },[expanded,category,retry]);
  const copies=category==="Szörny"?count:1;
  const button="ans-map-button";
  return <details onToggle={e=>expand(e.currentTarget.open)} style={{paddingBlock:6}}><summary style={{cursor:"pointer"}}>Minikönyvtár · {items.length+includedNames.length}</summary>
    <div className="ans-token-tools">
      {(["Hős","NPC","Szörny"] as const).map(k=><button type="button" className={button} key={k} aria-pressed={category===k} onClick={()=>group(k)}>{category===k?"✓ ":""}{k}</button>)}
      {category==="Szörny"&&<select aria-label="Példányszám" value={count} onChange={e=>amount(Number(e.target.value))}>
        {Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1} db</option>)}</select>}
    </div>
    {selected&&<div className="ans-token-tools">
      <label>Talpszín<input type="color" value={selected.ring??"#deb666"} onChange={e=>patch({ring:e.target.value})}/></label>
      <button type="button" className={button} onClick={()=>patch({ring:undefined})}>Alap szín</button>
      <button type="button" className={button} disabled={!key||busy} onClick={()=>void save(all=>[{...template(selected),category},...all])}>Kijelölt mentése</button>
      <button type="button" className={button} onClick={()=>place(template(selected),copies)}>Másolás ×{copies}</button>
    </div>}
    <input ref={input} hidden type="file" accept=".glb" onChange={e=>{
      const file=e.target.files?.[0];e.target.value="";
      if(file)void save(async all=>[{...await (await import("./importMini")).importMini(file),category},...all]);
    }}/>
    <button type="button" className={button} disabled={!key||busy} onClick={()=>input.current?.click()}>+ GLB importálása</button>
    <p><small>Húzd a térképre vagy koppints a nevére. Helyi mentés · GLB alap- és csúcsszínekkel.</small></p>
    {notice&&<p role="status">{notice}</p>}
    {category==="Hős"&&included.length<includedNames.length&&<button type="button" className={button} onClick={()=>reload(v=>v+1)}>Hősök betöltése ↻</button>}
    {[...included,...items].filter(t=>t.category===category).map(t=><div className="ans-token-tools" key={t.id}>
      <button type="button" className={button} draggable style={{flex:1,borderLeft:"4px solid "+(t.ring??"#98734a"),height:"auto",overflowWrap:"anywhere"}}
        onDragStart={e=>{e.dataTransfer.setData(shelfDrag,t.id);e.dataTransfer.effectAllowed="copy";place(template(t),copies,true);}}
        onClick={()=>place(template(t),copies)}><Thumb item={t}/>{t.name}</button>
      {!included.includes(t)&&<button type="button" className={button} aria-label={t.name+" törlése a könyvtárból"} disabled={busy}
        onClick={()=>{if(confirm("Törlöd a könyvtárból? "+t.name))void save(all=>all.filter(x=>x.id!==t.id));}}>×</button>}
    </div>)}
  </details>;
}
