import { useEffect, useRef, useState, type CSSProperties } from "react";
import { defaultRoomAppearance, type RoomAppearance } from "./roomAppearanceModel";
import { DIORAMA_BACKGROUND } from "./liveDioramaRenderer";

export function usesOriginalRoom(appearance: RoomAppearance) {
  return appearance.environment === defaultRoomAppearance.environment && appearance.background === defaultRoomAppearance.background && appearance.table === defaultRoomAppearance.table;
}
/** Original empty miniature and original sprite art; all motion is rendered locally. */
export function OriginalDiorama({ appearance, embedded=false, style }: { appearance: RoomAppearance; embedded?: boolean; style?: CSSProperties }) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const element=canvas.current;
    if(!element||typeof CanvasRenderingContext2D==="undefined"||typeof window.matchMedia!=="function")return;
    let active=true;let renderer:{dispose:()=>void}|undefined;
    void import("./liveDioramaRenderer").then(({createLiveDiorama})=>createLiveDiorama(element,()=>{if(active)setReady(true);})).then(result=>{if(active)renderer=result;else result.dispose();}).catch(()=>{/* Original still remains if Canvas fails. */});
    return ()=>{active=false;renderer?.dispose();};
  },[]);
  return <div className="ans-original-diorama" data-original-room={!embedded&&usesOriginalRoom(appearance)} data-embedded={embedded} data-live={ready} style={style} aria-hidden="true">
    <img src={DIORAMA_BACKGROUND} alt="" decoding="async"/>
    <canvas ref={canvas} width={900} height={506}/>
  </div>;
}
