import { useEffect, useState, type FormEvent } from "react";
import { getOnlineAuthClient } from "@/lib/onlineAuthClient";
import { WIZARD_LINES, nextWizardLine } from "@/lib/portalEntrance";
import { WIZARD_ATTEMPT_MS } from "@/lib/portalWizardMotion";
import { PortalCanvas } from "./PortalCanvas";
import "./PortalLogin.css";

export function PortalLogin({onEnter}:{onEnter:()=>void}) {
  const [register,setRegister]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [active,setActive]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [line,setLine]=useState(0);
  useEffect(()=>{
    const client=getOnlineAuthClient();
    if(!client){setMessage("Az online bejelentkezés nincs konfigurálva.");return;}
    let alive=true;
    void client.auth.getSession().then(({data})=>{if(alive)setActive(Boolean(data.session));});
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{if(alive)setActive(Boolean(session));});
    return ()=>{alive=false;subscription.unsubscribe();};
  },[]);
  useEffect(()=>{if(active)return;const timer=window.setInterval(()=>setLine(nextWizardLine),WIZARD_ATTEMPT_MS);return ()=>window.clearInterval(timer);},[active]);
  useEffect(()=>{if(!active)return;const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;const timer=window.setTimeout(onEnter,reduced?0:3500);return ()=>window.clearTimeout(timer);},[active,onEnter]);
  async function login(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const client=getOnlineAuthClient();if(!client||busy)return;
    setBusy(true);setMessage("");
    try{
      if(register){const {data,error}=await client.auth.signUp({email,password});if(error)setMessage("A regisztráció sikertelen.");else if(!data.session)setMessage("Ellenőrizd az e-mail-fiókodat a megerősítéshez.");}
      else {const {error}=await client.auth.signInWithPassword({email,password});if(error)setMessage("A bejelentkezés sikertelen. Ellenőrizd az adatokat.");}
      setPassword("");
    }
    catch{setMessage("A kapcsolat nem érhető el.");}
    finally{setBusy(false);}
  }
  return <main className="portal-login">
    <PortalCanvas active={active} onArrived={onEnter}/>
    <section className="portal-login-panel">
      <h1>A kaland itt kezdődik</h1>
      <p aria-live="polite">{active?"Na végre! Tudtam, hogy működni fog!":WIZARD_LINES[line]}</p>
      {active&&<button type="button" className="portal-login-continue" onClick={onEnter}>Tovább a menübe</button>}
      {!active&&<form onSubmit={login} className="portal-login-form">
        <label>E-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>Jelszó<input type="password" autoComplete={register?"new-password":"current-password"} minLength={register?8:undefined} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <button type="submit" disabled={busy}>{busy?"Folyamatban…":register?"Regisztráció":"Portál aktiválása"}</button>
      <button type="button" disabled={busy} onClick={()=>{setRegister(!register);setMessage("");setPassword("");}}>{register?"Már van fiókom":"Új fiók létrehozása"}</button>
      </form>}
      <p role="status">{message}</p>
    </section>
  </main>;
}
