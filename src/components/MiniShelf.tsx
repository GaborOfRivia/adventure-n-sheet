import {miniKeys,minis,miniUrl,type Mini} from "./miniaturePack";
import {includedMini,includedNames} from "./builtInMinis";
import {useEffect,useRef,useState} from "react";
import {getOnlineAuthClient} from "@/lib/onlineAuthClient";
import {readTokens,saveTokens,type MapToken} from "./battlemapTokens";

export const shelfDrag="application/x-ans-mini";
export type Place=(mini:MapToken,count?:number,drag?:boolean)=>void;
export function template(t:MapToken):MapToken{
  const {name,rotation,scale,style,hero,model,glb,snapToGrid,top,standee,ring,category}=t;
  return {id:crypto.randomUUID(),x:0,y:0,name:name.trim()||"Mini",rotation,scale,style,hero,model,glb,snapToGrid,top,standee,ring,category};
}
function Thumb({item}:{item:MapToken}){
  const media=item.standee??item.top;
  const [url,set]=useState("");
  useEffect(()=>{
    if(media?.kind!=="image")return;
    const src=URL.createObjectURL(media.blob);set(src);return ()=>URL.revokeObjectURL(src);
  },[media]);
  return url?<img draggable={false} src={url} alt="" width={74} height={80} style={{objectFit:"contain"}}/>:null;
}
export function MiniShelf({selected,place,patch,gallery,creating,addMini}:{gallery:boolean;creating:boolean;addMini:(kind:Mini)=>void;selected?:MapToken;place:Place;patch:(p:Partial<MapToken>)=>void}){
  const [key,setKey]=useState(""),[items,setItems]=useState<MapToken[]>([]);
  const [included,show]=useState<MapToken[]>([]);
  const [query,search]=useState(""),[loading,wait]=useState(true),[retry,reload]=useState(0);
  const [category,group]=useState<NonNullable<MapToken["category"]>>("Hős");
  const [count,amount]=useState(1),[busy,lock]=useState(false),[notice,say]=useState("");
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    let valid=true;
    async function init(){
      const db=getOnlineAuthClient();
      const user=db?(await db.auth.getSession()).data.session?.user.id:"offline";
      
      const id="ans:mini-shelf:"+(user??"offline");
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
    if(!gallery||category!=="Hős")return;
    wait(true);
    let active=true;
    void Promise.allSettled(includedNames.map(includedMini)).then(results=>{
      if(active)wait(false);
      if(active)show(results.flatMap(r=>r.status==="fulfilled"?[r.value]:[]));
    });
    return ()=>{active=false};
  },[gallery,category,retry]);
  const copies=category==="Szörny"?count:1;
  const button="ans-map-button";
  const match=(name:string)=>name.toLocaleLowerCase("hu").includes(query.trim().toLocaleLowerCase("hu"));
  const cards=[...included,...items].filter(t=>!t.hero&&(t.category??"Hős")===category&&match(t.name));
  const stock=category==="NPC"?miniKeys.filter(k=>match(minis[k])):[];
  return <div className="mini-shelf">
    {!gallery&&selected&&<strong>{selected.name} · talp és másolatok</strong>}
    {(gallery||selected)&&<>
    <div className="ans-token-tools">
      {(["Hős","NPC","Szörny"] as const).map(k=><button type="button" className={button} key={k} aria-pressed={category===k} onClick={()=>{group(k);search("");say("");}}>{category===k?"✓ ":""}{k}</button>)}
      {category==="Szörny"&&<select aria-label="Példányszám" value={count} onChange={e=>amount(Number(e.target.value))}>
        {Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1} db</option>)}</select>}
    </div>
    </>}
    {!gallery&&selected&&<div className="ans-token-tools">
      <label>Talpszín<input type="color" value={selected.ring??"#deb666"} onChange={e=>patch({ring:e.target.value})}/></label>
      <button type="button" className={button} onClick={()=>patch({ring:undefined})}>Alap szín</button>
      {!selected.hero&&<button type="button" className={button} disabled={!key||busy} onClick={()=>void save(all=>[{...template(selected),category},...all])}>Mentés a figuratárba</button>}
      {!selected.hero&&<button type="button" className={button} onClick={()=>place(template(selected),copies)}>Másolás ×{copies}</button>}
    </div>}
    {notice&&<p role="status">{notice}</p>}
    {gallery&&<>
    <div className="mini-find">
    <input type="search" aria-label="Keresés a kategóriában" placeholder="Keresés…" value={query} onChange={e=>search(e.target.value)}/>
    <input ref={input} hidden type="file" accept=".glb" onChange={e=>{
      const file=e.target.files?.[0];e.target.value="";
      if(file){search("");void save(async all=>[{...await (await import("./importMini")).importMini(file),category},...all]);}
    }}/>
    <button type="button" className={button} disabled={!key||busy} onClick={()=>input.current?.click()}>{busy?"Mentés…":"+ GLB"}</button>
    </div>
    <small>Válassz figurát, majd koppints a térképre. A saját minik ezen az eszközön maradnak.</small>
    {category==="Hős"&&(loading?<p role="status">Hősök betöltése…</p>:included.length<includedNames.length&&<button type="button" className={button} onClick={()=>reload(v=>v+1)}>Hiányzó hősök újratöltése ↻</button>)}
    {!cards.length&&!stock.length&&!(category==="Hős"&&loading)&&<p>{query?"Nincs találat ebben a kategóriában.":"Még nincs figura. Importálj GLB-t vagy ments egy minit az Asztalon fülről."}</p>}
    <div className="mini-cards">
    {cards.map(t=><div key={t.id}>
      <button type="button" className="mini-card" draggable
        onDragStart={e=>{e.dataTransfer.setData(shelfDrag,t.id);e.dataTransfer.effectAllowed="copy";place(template(t),copies,true);}}
        onClick={()=>place(template(t),copies)}><Thumb item={t}/><span>{t.name}</span><small>{t.model||t.hero?"3D":"2D"}{copies>1?" ×"+copies:""}</small></button>
      {!included.includes(t)&&<button type="button" className="mini-remove" aria-label={t.name+" törlése a könyvtárból"} disabled={busy}
        onClick={()=>{if(confirm("Törlöd a könyvtárból? "+t.name))void save(all=>all.filter(x=>x.id!==t.id));}}>×</button>}
    </div>)}
    {stock.map(kind=><button type="button" key={kind} className="mini-card" disabled={creating} onClick={()=>addMini(kind)} aria-label={minis[kind]+" hozzáadása"}>
      <img alt="" src={miniUrl(kind,false)} width={50} height={80} draggable={false}/><span>{minis[kind]}</span><small>2D</small>
    </button>)}
    </div></>}
  </div>;
}
