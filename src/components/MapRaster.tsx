import {useEffect,useLayoutEffect,useRef,type RefObject,type CSSProperties} from "react";
import type {Dimensions,MapCamera,View} from "./battlemapMath";
import {createMapRaster} from "./battlemapRaster";

type Props={source:RefObject<HTMLImageElement|null>|RefObject<HTMLVideoElement|null>;size:Dimensions;camera:MapCamera;view:View;transition:string;style:CSSProperties;onReady:(ready:boolean)=>void};

/** Native media remains mounted for animated formats, fog capture and GPU fallback. */
export function MapRaster(props:Props){
  const canvas=useRef<HTMLCanvasElement>(null),latest=useRef(props),schedule=useRef<()=>void>(()=>{});
  latest.current=props;
  useEffect(()=>{
    const node=canvas.current,source=latest.current.source.current;
    if(!node||!source||typeof WebGLRenderingContext==="undefined")return;
    let renderer:ReturnType<typeof createMapRaster>;
    try{renderer=createMapRaster(node);}catch{return;}
    if(!renderer)return;
    const raster=renderer;
    const video=source instanceof HTMLVideoElement?source:null;
    let frame=0,stopped=false,ready=false,uploaded=false,lastTime=-1;
    const fail=()=>{stopped=true;cancelAnimationFrame(frame);latest.current.onReady(false);};
    const draw=()=>{
      frame=0;
      if(stopped)return;
      const {size,view,camera,onReady}=latest.current;
      try{
        if(video?video.readyState>=2:(source as HTMLImageElement).complete&&(source as HTMLImageElement).naturalWidth>0){
          if(!uploaded||video&&video.currentTime!==lastTime){raster.upload(source,size);uploaded=true;lastTime=video?.currentTime??0;}
          const painted=raster.draw(size,{width:node.clientWidth,height:node.clientHeight},view,camera);
          if(painted&&!ready){ready=true;onReady(true);}
          else if(!painted&&node.clientWidth&&node.clientHeight){fail();return;}
        }
      }catch{fail();return;}
      if(video&&!video.paused&&!video.ended)request();
    };
    const request=()=>{if(!stopped&&!frame)frame=requestAnimationFrame(draw);};
    schedule.current=request;
    const lost=(event:Event)=>{event.preventDefault();fail();};
    node.addEventListener("webglcontextlost",lost);
    const observe=typeof ResizeObserver==="undefined"?null:new ResizeObserver(request);
    observe?.observe(node);
    for(const type of ["loadeddata","play","pause","seeked","load"])source.addEventListener(type,request);
    request();
    return()=>{
      stopped=true;cancelAnimationFrame(frame);schedule.current=()=>{};
      node.removeEventListener("webglcontextlost",lost);observe?.disconnect();
      for(const type of ["loadeddata","play","pause","seeked","load"])source.removeEventListener(type,request);
      raster.dispose();
    };
  },[]);
  useLayoutEffect(()=>schedule.current(),[props.size,props.view,props.camera]);
  return <canvas aria-hidden="true" className="ans-map-raster" data-floor-transition={props.transition} style={props.style} ref={canvas}/>;
}
