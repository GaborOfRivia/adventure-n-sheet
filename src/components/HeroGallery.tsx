import {useEffect,useMemo,useRef,useState} from "react";
import {RotateCcw,RotateCw,Shield} from "lucide-react";
import {BUILTIN_CONTENT} from "@/lib/content";
import {normalizeCharacter,type Character} from "@/lib/character";
import {loadContentPacks} from "@/lib/storage";
import {deriveSheet} from "@/lib/engine";
import {includedMini} from "./builtInMinis";
import {paint} from "./miniProjection";

export function HeroGallery({sheet,open}:{sheet:Character;open:()=>void}){
  const [angle,turn]=useState(0);
  const [failed,fail]=useState(false);
  const drag=useRef<{id:number;x:number;angle:number}|null>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const {c,stats,model}=useMemo(()=>{
    const packs=[BUILTIN_CONTENT,...loadContentPacks().packs];
    const c=normalizeCharacter(sheet,packs)??sheet;
    return {c,stats:deriveSheet(c,packs),model:c.miniDisplay?.model};
  },[sheet]);
  useEffect(()=>{fail(false);turn(0);},[model]);
  useEffect(()=>{
    if(!model||failed)return;
    let active=true;
    const frame=requestAnimationFrame(()=>{
      void includedMini(model).then(({model:mesh})=>{
        if(active&&canvas.current&&mesh)paint(canvas.current,mesh,angle*Math.PI/180);
      }).catch(()=>{if(active)fail(true);});
    });
    return ()=>{active=false;cancelAnimationFrame(frame);};
  },[model,angle,failed]);
  const gear=c.equipment?.filter(item=>item.equipped).map(item=>item.name).join(" · ");
  const rotate=(a:number)=>turn((Math.round(a)%360+360)%360);
  return <section className="hero-exhibit" aria-label="Karakter előnézete">
    <div className="hero-light">
      {!model||failed?<Shield size={56}/>:<canvas width={288} height={456} ref={canvas}
        aria-label="Mini forgatása" role="slider" aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} tabIndex={0}
        onKeyDown={e=>{
          if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();rotate(angle+(e.key==="ArrowRight"?15:-15));}
          if(e.key==="Home")rotate(0);
        }}
        onPointerDown={e=>{if(e.button!==0||drag.current)return;drag.current={id:e.pointerId,x:e.clientX,angle};e.currentTarget.setPointerCapture?.(e.pointerId);}}
        onPointerMove={e=>{const d=drag.current;if(d?.id===e.pointerId&&d)rotate(d.angle+(e.clientX-d.x)*1.6);}}
        onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}/>}
      <button type="button" disabled={!model||failed} aria-label="Forgatás balra" onClick={()=>rotate(angle-30)}><RotateCcw size={17}/></button>
      <button type="button" disabled={!model||failed} aria-label="Forgatás jobbra" onClick={()=>rotate(angle+30)}><RotateCw size={17}/></button>
    </div>
    <small>{failed?"Az előnézet nem érhető el":model??"Nincs modell-előnézet"}</small>
    <h3>{c.name||"Névtelen"}</h3>
    <p>{c.miniDisplay?.campaign||"Nincs mentett kampány"}</p>
    <dl>{[["HP",c.hp.current+"/"+stats.hitPoints.max],["Védelem",stats.armorClass],["Kezdem.",(stats.initiative>=0?"+":"")+stats.initiative],["Sebesség",stats.speed+"′"]].map(([key,value])=>
      <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    <details><summary>Viselt felszerelés</summary><p>{gear||"Nincs felszerelt tárgy."}</p></details>
    <button className="gold add" type="button" onClick={open}>Karakterlap megnyitása</button>
  </section>;
}
