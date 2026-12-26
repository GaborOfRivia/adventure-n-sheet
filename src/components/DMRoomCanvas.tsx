import { useEffect, useRef, useState } from "react";
import type { RoomAppearance } from "./roomAppearanceModel";
import type { createDMRoomRenderer } from "./dmRoomRenderer";

export function DMRoomCanvas({ appearance, preview }: { appearance: RoomAppearance; preview: boolean }) {
  const host=useRef<HTMLDivElement>(null);
  const renderer=useRef<ReturnType<typeof createDMRoomRenderer> | null>(null);
  const latest=useRef(appearance);
  latest.current=appearance;
  const [status,setStatus]=useState<"loading"|"ready"|"fallback">("loading");
  useEffect(()=>{
    const node=host.current;
    // Keep the readable CSS scene on unsupported devices and in SSR/test environments.
    if(!node || typeof WebGL2RenderingContext==="undefined"){setStatus("fallback");return;}
    let active=true;
    void import("./dmRoomRenderer").then(async ({createDMRoomRenderer,loadRoomSurfaceAssets})=>{
      await loadRoomSurfaceAssets();
      if(!active)return;
      try{
        const instance=createDMRoomRenderer(node,latest.current,preview,()=>{if(active)setStatus("fallback");});
        renderer.current=instance;
        setStatus("ready");
      }catch{if(active)setStatus("fallback");}
    }).catch(()=>{if(active)setStatus("fallback");});
    return ()=>{active=false;renderer.current?.dispose();renderer.current=null;};
  },[preview]);
  useEffect(()=>{renderer.current?.update(appearance);},[appearance]);
  return <div ref={host} className="ans-room-webgl" data-renderer={status}/>;
}
