
import {useEffect,useRef,useState} from "react";
import {customAsset,customPosition,CUSTOM_VFX_MAX_ASSETS,readCustomVfx,saveCustomVfx,type CustomVfxAsset} from "./battlemapCustomVfx";
import {planeTransform,type Dimensions,type MapCamera,type View} from "./battlemapMath";
import {isVfxActive,projectVfxPoint,type VfxInstance} from "./battlemapVfx";

export function useCustomVfxLibrary(){
  const [assets,setAssets]=useState<CustomVfxAsset[]>([]);
  const [ready,setReady]=useState(false),[message,setMessage]=useState("");
  const ref=useRef<CustomVfxAsset[]>([]),canSave=useRef(false),queue=useRef(Promise.resolve());
  useEffect(()=>{
    let alive=true;
    void readCustomVfx().then(list=>{if(alive){ref.current=list;setAssets(list);canSave.current=true;setReady(true);}})
      .catch(()=>{if(alive){setReady(true);setMessage("A helyi effektkönyvtár nem érhető el. Az új effektek csak ebben a munkamenetben maradnak meg.");}});
    return()=>{alive=false;};
  },[]);
  function update(next:CustomVfxAsset[]){
    ref.current=next;setAssets(next);
    if(canSave.current)queue.current=queue.current.catch(()=>{}).then(()=>saveCustomVfx(next)).catch(()=>setMessage("A saját effektek helyi mentése nem sikerült."));
  }
  function upload(file?:File){
    if(!file||!ready)return null;
    if(ref.current.length>=CUSTOM_VFX_MAX_ASSETS){setMessage("Legfeljebb 30 saját effekt tárolható. Távolíts el egy régit a könyvtárból.");return null;}
    const asset=customAsset(file,crypto.randomUUID());
    if(!asset){setMessage("PNG, JPG, WebP, GIF, WebM vagy MP4 fájl választható, legfeljebb 20 MB.");return null;}
    if(canSave.current)setMessage("");update([...ref.current,asset]);return asset;
  }
  function remove(id:string){update(ref.current.filter(a=>a.id!==id));}
  return {assets,ready,message,upload,remove};
}

function CustomSprite({effect,size,camera,view}:{effect:VfxInstance;size:Dimensions;camera:MapCamera;view:View}){
  const media=effect.custom!;
  const [url,setUrl]=useState(""),[failed,setFailed]=useState(false);
  const [now,setNow]=useState(()=>performance.now());
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(()=>{
    if(reduced)return;
    const source=URL.createObjectURL(media.asset.blob);setUrl(source);
    return()=>URL.revokeObjectURL(source);
  },[media.asset.blob,reduced]);
  useEffect(()=>{
    if(effect.persistent)return;
    let raf=0;
    const deadline=effect.createdAt+effect.duration;
    const tick=(t:number)=>{setNow(t);if(t<deadline&&media.options.aim==="line"&&!reduced)raf=requestAnimationFrame(tick);};
    if(media.options.aim==="line"&&!reduced)raf=requestAnimationFrame(tick);
    const timeout=window.setTimeout(()=>setNow(performance.now()),Math.max(0,deadline-performance.now())+10);
    return()=>{cancelAnimationFrame(raf);clearTimeout(timeout);};
  },[effect,media.options.aim,reduced]);
  if(!isVfxActive(effect,now))return null;
  const q=customPosition(effect,reduced?effect.createdAt+effect.duration:now,media.options.aim);
  const diameter=effect.radius*2;
  const flat=media.options.orientation==="ground";
  const a=projectVfxPoint(q,0,size,camera);
  const yaw=camera.yaw*Math.PI/180,tilt=camera.tilt*Math.PI/180,dist=Math.max(size.width,size.height)*2;
  const ry=(q.x-size.width/2)*Math.sin(yaw)+(q.y-size.height/2)*Math.cos(yaw);
  const d=camera.mode==="tilted"?dist/(dist-ry*Math.sin(tilt)):1;
  const sprite=<div className="ans-custom-vfx-sprite" style={{left:flat?q.x:view.x+a.x*view.scale,top:flat?q.y:view.y+a.y*view.scale,width:flat?diameter:diameter*view.scale*d,height:flat?diameter:diameter*view.scale*d,transform:`translate(-50%,${flat||camera.mode==="top"?"-50%":"-100%"}) rotate(${media.options.rotation}deg)`,opacity:media.options.opacity}}>
    {failed||reduced?<div className="ans-custom-vfx-fallback">{failed?"Nem lejátszható":media.asset.name}</div>:url&&(media.asset.kind==="video"?<video src={url} autoPlay loop muted playsInline onError={()=>setFailed(true)}/>:<img src={url} alt="" draggable={false} onError={()=>setFailed(true)}/>)}
  </div>;
  if(!flat)return sprite;
  return <div className="ans-custom-vfx-map" style={{width:size.width,height:size.height,transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})`}}><div className="ans-custom-vfx-plane" style={{transform:planeTransform(camera,size)}}>{sprite}</div></div>;
}
export function CustomVfxLayer({instances,size,camera,view}:{instances:VfxInstance[];size:Dimensions;camera:MapCamera;view:View}){
  const [clock,setClock]=useState(()=>performance.now());
  useEffect(()=>{
    const now=performance.now();
    const deadlines=instances.filter(e=>e.custom&&!e.persistent&&isVfxActive(e,now)).map(e=>e.createdAt+e.duration);
    if(!deadlines.length)return;
    const timer=window.setTimeout(()=>setClock(performance.now()),Math.max(1,Math.min(...deadlines)-now+10));
    return()=>clearTimeout(timer);
  },[instances,clock]);
  // Unmount expired media to release object URLs and stop hidden playback.
  const current=Math.max(clock,performance.now());
  return <div className="ans-custom-vfx-layer" aria-hidden="true">{instances.filter(e=>e.custom&&isVfxActive(e,current)).map(effect=><CustomSprite key={effect.id} effect={effect} size={size} camera={camera} view={view}/>)}</div>;
}
