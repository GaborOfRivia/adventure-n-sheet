import {includedMini,includedNames,isIncluded,type IncludedName} from "./builtInMinis";
import {heroes,heroMesh,defaultHero,type Hero} from "./tabletopHeroes";
import {useEffect,useMemo,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {minis,miniKeys,type Mini} from "./miniaturePack";
import {faceSize,palette,sculpt,type Triangle} from "./portraitSculpt";
import {exportModel,paint} from "./miniProjection";
import type {TokenMedia} from "./battlemapTokens";

export type PortraitPair={glb?:IncludedName;model?:Triangle[];hero?:Hero;rotation?:number;top:TokenMedia;standee:TokenMedia};
const button="ans-map-button";
const hex=(n:number)=>"#"+n.toString(16).padStart(6,"0");
function download(blob:Blob,name:string){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  window.setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function png(mesh:Triangle[],top:boolean,yaw:number):Promise<TokenMedia>{
  const canvas=document.createElement("canvas");
  canvas.width=384;canvas.height=top?384:634;
  paint(canvas,mesh,top?0:yaw,top);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob)throw Error("PNG");
  return {blob,name:top?"mini-2D.png":"mini-allo.png",kind:"image"};
}
type Props={
  place?:(kind:Mini,media:PortraitPair,name:string)=>Promise<boolean>;
  owned?:{id:string;label:string}[];
  apply?:(id:string,media:TokenMedia)=>void;
};
export function PortraitStudio({place,owned,apply}:Props){
  const dialog=useRef<HTMLDialogElement>(null),preview=useRef<HTMLCanvasElement>(null),crop=useRef<HTMLCanvasElement>(null);
  const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [photo,setPhoto]=useState<ImageBitmap|null>(null);
  const [x,setX]=useState(50),[y,setY]=useState(50),[zoom,setZoom]=useState(1),[angle,setAngle]=useState(0);
  const [variant,setVariant]=useState<Hero["type"]|"portrait"|IncludedName>("bull");
  const [kind,setKind]=useState<Mini>("guard"),[color,setColor]=useState(""),[base,setBase]=useState("#d39f50");
  const [name,setName]=useState(""),[owner,setOwner]=useState("");
  useEffect(()=>()=>photo?.close(),[photo]);
  useEffect(()=>{if(open)dialog.current?.showModal();},[open]);
  const bundled=isIncluded(variant)?variant:null;
  const [asset,setAsset]=useState<{name:IncludedName;mesh:Triangle[]}>();
  useEffect(()=>{
    if(!open||!bundled)return;
    let active=true;
    void includedMini(bundled).then(t=>{
      if(active&&t.model)setAsset({name:bundled,mesh:t.model});
    }).catch(()=>{if(active)setError("A mini betöltése sikertelen. Válaszd ki újra.")});
    return ()=>{active=false};
  },[open,bundled]);
  const pixels=useMemo(()=>{
    if(!photo)return null;
    const c=document.createElement("canvas");c.width=c.height=faceSize;
    const ctx=c.getContext("2d");if(!ctx)return null;
    const span=Math.min(photo.width,photo.height)/zoom;
    ctx.drawImage(photo,(photo.width-span)*x/100,(photo.height-span)*y/100,span,span,0,0,faceSize,faceSize);
    return ctx.getImageData(0,0,faceSize,faceSize);
  },[photo,x,y,zoom]);
  const dye=color||(pixels?hex(palette(pixels.data)):variant==="portrait"||isIncluded(variant)?"#42768a":hex(defaultHero(variant).cloth));
  const figure=useMemo<Hero|undefined>(()=>variant==="portrait"||isIncluded(variant)?undefined:{type:variant,cloth:parseInt(dye.slice(1),16),rim:parseInt(base.slice(1),16)},[variant,dye,base]);
  const mesh=useMemo(()=>!open?null:bundled?(asset?.name===bundled?asset.mesh:null):figure?heroMesh(figure):pixels?sculpt(pixels.data,kind,parseInt(dye.slice(1),16),parseInt(base.slice(1),16)):null,[pixels,kind,dye,base,open,figure,bundled,asset]);
  const yaw=angle*Math.PI/180;
  useEffect(()=>{
    const canvas=preview.current;
    let active=true;
    if(mesh&&canvas){
      paint(canvas,mesh,yaw);
      if(bundled)void import("./originalMini").then(api=>api.renderOriginal(bundled,640,yaw,.2)).then(async url=>{
        const img=new Image();img.src=url;await img.decode();
        if(!active)return;
        const ctx=canvas.getContext("2d");if(!ctx)return;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        const h=canvas.width*img.height/img.width;
        ctx.drawImage(img,0,canvas.height*.9-h*.71,canvas.width,h);
      }).catch(()=>{/* Keep the software preview on devices without WebGL. */});
    }
    if(pixels&&crop.current)crop.current.getContext("2d")?.putImageData(pixels,0,0);
    return ()=>{active=false;};
  },[mesh,pixels,yaw,open,bundled]);
  async function read(file:File){
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>20*1024*1024){
      setError("PNG, JPG vagy WebP képet válassz, legfeljebb 20 MB méretben.");return;
    }
    setBusy(true);setError("");
    try{
      const bitmap=await createImageBitmap(file);
      if(!dialog.current?.open){bitmap.close();return;}
      setPhoto(bitmap);setColor("");setX(50);setY(50);setZoom(1);setAngle(0);
    }catch{setError("A kép nem olvasható.");}finally{setBusy(false);}
  }
  async function run(action:"place"|"glb"|"top"|"standee"|"apply"){
    if(!mesh||busy)return;
    setBusy(true);setError("");
    try{
      if(action==="glb")download(bundled?await (await import("./originalMini")).sourceFile(bundled):await exportModel(mesh),bundled?bundled+".glb":"mini.glb");
      else if(action==="place"&&place){
        const [top,standee]=await Promise.all([png(mesh,true,0),png(mesh,false,yaw)]);
        if(await place(kind,{top,standee,...(bundled?{glb:bundled,model:mesh,rotation:(360-angle)%360}:figure?{hero:figure,rotation:(360-angle)%360}:{})},name.trim()||bundled||(figure?heroes[figure.type]:"")))dialog.current?.close();
        else setError("Nem sikerült elhelyezni a minit. Ellenőrizd a szabad helyet.");
      }else if(action==="apply"&&apply){
        if(!owned?.some(o=>o.id===owner))return;
        apply(owner,await png(mesh,true,0));dialog.current?.close();
      }else{
        const media=await png(mesh,action==="top",yaw);download(media.blob,media.name);
      }
    }catch{setError("A modell feldolgozása nem sikerült.");}finally{setBusy(false);}
  }
  return <>
    <button type="button" className={button} onClick={()=>setOpen(true)}>3D minik</button>
    {open&&createPortal(<dialog ref={dialog} aria-label="3D minik" onClose={()=>{setOpen(false);setPhoto(null);setError("");setName("");setOwner("");}}
      style={{margin:"auto",width:"min(94vw,530px)",maxHeight:"90dvh",overflow:"auto",background:"#191a20",color:"#f8e6c6",border:"1px solid #94754d",borderRadius:16,padding:16}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><strong>3D minik</strong>
        <button type="button" className={button} aria-label="Bezárás" onClick={()=>dialog.current?.close()}>×</button></div>
      <label>Modell <select aria-label="Modell" style={{color:"#222",background:"#fff1d2",padding:6,maxWidth:"100%"}} value={variant} onChange={e=>{
        const next=e.target.value as typeof variant;
        setError("");setVariant(next);setColor("");setAngle(0);
        if(next!=="portrait"&&!isIncluded(next))setBase(hex(defaultHero(next).rim));
      }}>
        {includedNames.map(n=><option key={n} value={n}>{n}</option>)}
        <option value="bull">{heroes.bull}</option><option value="raven">{heroes.raven}</option>
        <option value="portrait">Portrés mini</option>
      </select></label>
      {bundled?(!mesh&&!error&&<p role="status">Betöltés…</p>):<><p style={{fontSize:13}}>{figure?"A kép opcionális. A kijelölt rész színét a ruha veszi át.":"A portré kijelölt része a figura arcára kerül."}</p>
      <input aria-label="Portré" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} style={{maxWidth:"100%"}} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void read(f);}}/></>}
      {mesh&&<>
        <div style={{display:"flex",gap:12,alignItems:"center",margin:"12px 0",flexWrap:"wrap"}}>
          <canvas width={bundled?576:288} height={bundled?912:456} ref={preview} aria-label="Forgatható mini" style={{width:"42%",minWidth:112,background:"radial-gradient(#534638,#25262c)",borderRadius:12}}/>
          <div style={{display:"grid",gap:5,flex:"1 1 124px",minWidth:0}}>
            {!bundled&&pixels&&<canvas width={64} height={64} ref={crop} aria-label="Arckivágás" style={{borderRadius:"50%"}}/>}
            {([["Nagyítás",zoom,setZoom,1,8,.1],["Vízszintes",x,setX,0,100,1],["Függőleges",y,setY,0,100,1],["Forgatás",angle,setAngle,-180,180,2]] as const).map(([label,value,set,min,max,step])=>
              (!bundled&&pixels||label==="Forgatás")&&<label key={label} style={{display:"grid",fontSize:13}}>{label}<input style={{width:"100%",minWidth:0}} type="range" min={min} max={max} step={step} value={value} onChange={e=>set(Number(e.target.value))}/></label>)}
          </div>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:10}}>
          {!bundled&&!figure&&<select aria-label="Figura" style={{color:"#222",background:"#fff1d2",padding:5}} value={kind} onChange={e=>setKind(e.target.value as Mini)}>
            {miniKeys.map(k=><option key={k} value={k}>{minis[k]}</option>)}
          </select>}
          {!bundled&&<><label>Ruha <input type="color" value={dye} onChange={e=>setColor(e.target.value)}/></label>
          <label>Talp <input type="color" value={base} onChange={e=>setBase(e.target.value)}/></label>
          <button type="button" className={button} onClick={()=>setColor("")}>{pixels?"Kép színe":"Alapszín"}</button></>}
        </div>
        {place?<div style={{marginTop:12}}>
          <input aria-label="Mini neve" placeholder={bundled||(figure?heroes[figure.type]:minis[kind])} style={{background:"#302d30",padding:6,maxWidth:"100%"}} maxLength={70} value={name} onChange={e=>setName(e.target.value)}/>
          <button type="button" className={button} disabled={busy} onClick={()=>void run("place")}>Hely kiválasztása</button>
          <p style={{fontSize:12}}>Megosztott térképen a token képe látható lehet a játékosoknak.</p>
        </div>:<p style={{fontSize:13}}>Új minit a játékmester tehet a közös térképre. Add át neki a két PNG-t.</p>}
        {!!owned?.length&&<div>
          <select aria-label="Saját token" style={{color:"#222",background:"#fff1d2",maxWidth:"100%"}} value={owner} onChange={e=>setOwner(e.target.value)}>
            <option value="">Saját token</option>{owned.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          <button type="button" className={button} disabled={!owner||busy} onClick={()=>void run("apply")}>Csak nálam, kilépésig</button>
        </div>}
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:12}}>
          <button type="button" className={button} disabled={busy} onClick={()=>void run("glb")}>3D · GLB</button>
          <button type="button" className={button} disabled={busy} onClick={()=>void run("top")}>Felülnézet · PNG</button>
          <button type="button" className={button} disabled={busy} onClick={()=>void run("standee")}>Álló · PNG</button>
        </div>
      </>}
      {busy&&<p role="status">Feldolgozás…</p>}{error&&<p role="alert">{error}</p>}
    </dialog>,document.body)}
  </>;
}
