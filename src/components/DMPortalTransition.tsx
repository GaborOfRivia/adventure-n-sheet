
import {useEffect,useRef} from "react";

export function DMPortalTransition({onFinish}:{onFinish:()=>void}){
  const media=useRef<HTMLVideoElement>(null),skip=useRef<HTMLButtonElement>(null),done=useRef(false);
  const finishRef=useRef(onFinish);finishRef.current=onFinish;
  function finish(){
    if(done.current)return;
    done.current=true;media.current?.pause();finishRef.current();
  }
  useEffect(()=>{
    done.current=false;
    skip.current?.focus();
    let live=true;
    const element=media.current;
    const timeout=window.setTimeout(finish,18000);
    try{if(element)void element.play().catch(()=>{if(live)finish();});else finish();}catch{finish();}
    return ()=>{live=false;done.current=true;window.clearTimeout(timeout);element?.pause();};
  },[]);
  return <section className="ans-dm-portal-transition" aria-label="Átvezető a játékmester szobájába">
    <video ref={media} className="ans-dm-portal-video" src="/adventure-dm-portal.mp4" poster="/adventure-role-counter.webp" preload="auto" muted playsInline disablePictureInPicture onEnded={finish} onError={finish}/>
    <button ref={skip} type="button" className="ans-skip" onClick={finish}>Átugrás</button>
    <span className="ans-sr-only" role="status">Áthaladás a mágikus portálon…</span>
  </section>;
}
