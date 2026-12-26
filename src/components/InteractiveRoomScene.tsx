import { useEffect, useRef, useState } from "react";
import { IntegratedRoomParty, INTEGRATED_ROOM_ART } from "./IntegratedRoomParty";
import { roomSecrets, roomTargets, shapeClip, shapeOutline, type RoomAction } from "./roomInteractionModel";
import type { RoomAppearance } from "./roomAppearanceModel";
export function InteractiveRoomScene({appearance,onAction}:{appearance:RoomAppearance;onAction:(action:RoomAction)=>void}){
  const viewport=useRef<HTMLDivElement>(null);
  const [portrait,setPortrait]=useState(false);
  useEffect(()=>{
    if(typeof window.matchMedia!=="function")return;
    const query=window.matchMedia("(max-aspect-ratio: 1/1)");
    const update=()=>setPortrait(query.matches);
    update();query.addEventListener?.("change",update);
    return ()=>query.removeEventListener?.("change",update);
  },[]);
  useEffect(()=>{
    const node=viewport.current;
    if(!node)return;
    // Center on the miniature to start; the user can pan horizontally to the seats.
    const center=()=>{node.scrollLeft=(node.scrollWidth-node.clientWidth)/2;};
    const frame=requestAnimationFrame(center);
    return ()=>cancelAnimationFrame(frame);
  },[portrait]);
  const targets=roomTargets;
  const [hover,setHover]=useState<string|null>(null);
  const [focus,setFocus]=useState<string|null>(null);
  const [pressed,setPressed]=useState<string|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const secretTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [secret,setSecret]=useState<string|null>(null);
  const [secretHover,setSecretHover]=useState<string|null>(null);
  useEffect(()=>()=>{if(secretTimer.current!==null)clearTimeout(secretTimer.current);},[]);
  const revealSecret=(message:string)=>{
    if(secretTimer.current!==null)clearTimeout(secretTimer.current);
    setSecret(message);
    secretTimer.current=setTimeout(()=>{setSecret(null);secretTimer.current=null;},5200);
  };
  useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
  function activate(action:RoomAction,id:string,detail:number){
    if(timer.current!==null)return;
    if(detail===0||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){onAction(action);return;}
    setPressed(id);timer.current=setTimeout(()=>{timer.current=null;setPressed(null);setHover(null);onAction(action);},170);
  }
  const current=pressed??hover??focus;
  const target=targets.find(t=>t.id===current);
  return <><div className="ans-room-pan" ref={viewport} role="region" aria-label="Interaktív szoba" tabIndex={portrait?0:undefined}><div className="ans-interactive-scene ans-room-scenery" data-layout={portrait?"portrait":"landscape"} data-environment={appearance.environment} data-background={appearance.background} data-table={appearance.table}>
    <img className="ans-interactive-room-art" src={INTEGRATED_ROOM_ART} alt="" decoding="async" draggable={false}/>
    <IntegratedRoomParty/>
    <div className="ans-room-light" aria-hidden="true"/>
    <div className="ans-room-objects" aria-label="A szoba interaktív tárgyai">
      {targets.map(t=><div key={t.id} className="ans-room-object" data-lit={current===t.id}>
        <button type="button" className={`ans-scene-target ans-scene-target--${t.action}`} style={{clipPath:shapeClip(t.shape)}} aria-label={t.label} data-target={t.id}
          onPointerEnter={event=>{if(event.pointerType!=="touch")setHover(t.id);}} onPointerLeave={()=>setHover(null)} onFocus={()=>setFocus(t.id)} onBlur={()=>setFocus(null)} onClick={event=>activate(t.action,t.id,event.detail)}/>
        <div className="ans-scene-contour" aria-hidden="true"><div style={{clipPath:shapeOutline(t.shape)}}/></div>
      </div>)}
      {roomSecrets.map(egg=><div key={egg.id} className="ans-room-object ans-room-secret" data-lit={secretHover===egg.id}>
        <button type="button" className="ans-scene-target" style={{clipPath:shapeClip(egg.shape)}} aria-label={egg.label} data-secret={egg.id}
          onPointerEnter={event=>{if(event.pointerType!=="touch")setSecretHover(egg.id);}} onPointerLeave={()=>setSecretHover(null)}
          onFocus={()=>setSecretHover(egg.id)} onBlur={()=>setSecretHover(null)} onClick={()=>revealSecret(egg.message)}/>
        <div className="ans-scene-contour" aria-hidden="true"><div style={{clipPath:shapeOutline(egg.shape)}}/></div>
      </div>)}
    </div>
    {!secret&&target&&<div className="ans-room-object-hint" aria-hidden="true">{target.label}</div>}
  </div></div>{secret&&<div className="ans-room-secret-message" role="status">{secret}</div>}{portrait&&<span className="ans-room-pan-hint">Húzd oldalra a szobát</span>}</>;
}
