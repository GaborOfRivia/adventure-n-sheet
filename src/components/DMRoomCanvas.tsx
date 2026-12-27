import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RoomAppearance } from "./roomAppearanceModel";
import type { RoomTheme } from "./roomThemes";
import type { RoomMapView } from "./dmRoomTableCamera";
import type { createDMRoomRenderer } from "./dmRoomRenderer";

export function DMRoomCanvas({ appearance, preview, light, mapView }: { appearance: RoomAppearance; preview: boolean; light?: RoomTheme["light"]; mapView?: RoomMapView }) {
  const host=useRef<HTMLDivElement>(null);
  const renderer=useRef<ReturnType<typeof createDMRoomRenderer> | null>(null);
  const latest=useRef(appearance);
  latest.current=appearance;
  const latestLight=useRef(light);latestLight.current=light;
  const latestMapView=useRef(mapView);latestMapView.current=mapView;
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
        const instance=createDMRoomRenderer(node,latest.current,preview,()=>{if(active)setStatus("fallback");},latestLight.current,latestMapView.current);
        renderer.current=instance;
        setStatus("ready");
      }catch{if(active)setStatus("fallback");}
    }).catch(()=>{if(active)setStatus("fallback");});
    return ()=>{active=false;renderer.current?.dispose();renderer.current=null;};
  },[preview]);
  useEffect(()=>{renderer.current?.update(appearance,light);},[appearance,light]);
  useLayoutEffect(()=>{renderer.current?.setMapView(mapView);},[mapView]);
  return <div ref={host} className="ans-room-webgl" data-renderer={status}/>;
}
