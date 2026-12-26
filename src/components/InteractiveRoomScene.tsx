import { useEffect, useRef, useState } from "react";
import { OriginalDiorama } from "./OriginalDiorama";
import { MINIATURE_PLACEMENT, PORTRAIT_PLACEMENT, MINIATURE_SHAPE, MINIATURE_FOOTPRINT, roomTargets, portraitTargets, shapeClip, shapeOutline, type RoomAction } from "./roomInteractionModel";
import type { RoomAppearance } from "./roomAppearanceModel";
export const PORTRAIT_ART="/assets/dm-room/interactive-study-portrait-aligned.webp";
export const ROOM_ART="/assets/dm-room/interactive-study.webp";

export function InteractiveRoomScene({appearance,onAction}:{appearance:RoomAppearance;onAction:(action:RoomAction)=>void}){
  const [portrait,setPortrait]=useState(false);
  useEffect(()=>{
    if(typeof window.matchMedia!=="function")return;
    const query=window.matchMedia("(max-aspect-ratio: 1/1)");
    const update=()=>setPortrait(query.matches);
    update();query.addEventListener?.("change",update);
    return ()=>query.removeEventListener?.("change",update);
  },[]);
  const targets=portrait?portraitTargets:roomTargets;
  const placement=portrait?PORTRAIT_PLACEMENT:MINIATURE_PLACEMENT;
  const placementStyle={left:`${placement.x}%`,top:`${placement.y}%`,width:`${placement.width}%`,height:`${placement.height}%`};
  const [hover,setHover]=useState<string|null>(null);
  const [focus,setFocus]=useState<string|null>(null);
  const [pressed,setPressed]=useState<string|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
  function activate(action:RoomAction,id:string,detail:number){
    if(timer.current!==null)return;
    if(detail===0||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){onAction(action);return;}
    setPressed(id);timer.current=setTimeout(()=>{timer.current=null;setPressed(null);setHover(null);onAction(action);},170);
  }
  const current=pressed??hover??focus;
  const target=targets.find(t=>t.id===current);
  return <div className="ans-interactive-scene ans-room-scenery" data-layout={portrait?"portrait":"landscape"} data-environment={appearance.environment} data-background={appearance.background} data-table={appearance.table}>
    <img className="ans-interactive-room-art" src={portrait?PORTRAIT_ART:ROOM_ART} alt="" decoding="async"/>
    <div className="ans-room-light" aria-hidden="true"/>
    <div className="ans-miniature-shadow" style={placementStyle} aria-hidden="true">
      <div className="ans-miniature-shadow-soft"><div style={{clipPath:shapeClip(MINIATURE_FOOTPRINT)}}/></div>
      <div className="ans-miniature-shadow-contact"><div style={{clipPath:shapeClip(MINIATURE_FOOTPRINT)}}/></div>
    </div>
    <OriginalDiorama appearance={appearance} embedded style={{...placementStyle,clipPath:shapeClip(MINIATURE_SHAPE)}}/>
    <div className="ans-room-objects" aria-label="A szoba interaktív tárgyai">
      {targets.map(t=><div key={t.id} className="ans-room-object" data-lit={current===t.id}>
        <button type="button" className={`ans-scene-target ans-scene-target--${t.action}`} style={{clipPath:shapeClip(t.shape)}} aria-label={t.label} data-target={t.id}
          onPointerEnter={event=>{if(event.pointerType!=="touch")setHover(t.id);}} onPointerLeave={()=>setHover(null)} onFocus={()=>setFocus(t.id)} onBlur={()=>setFocus(null)} onClick={event=>activate(t.action,t.id,event.detail)}/>
        <div className="ans-scene-contour" aria-hidden="true"><div style={{clipPath:shapeOutline(t.shape)}}/></div>
      </div>)}
    </div>
    {target&&<div className="ans-room-object-hint" aria-hidden="true">{target.label}</div>}
  </div>;
}
