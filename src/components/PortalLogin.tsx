import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { getOnlineAuthClient } from "@/lib/onlineAuthClient";
import { accountErrorMessage } from "@/lib/onlineAccount";
import { WIZARD_LINES, nextWizardLine } from "@/lib/portalEntrance";
import { WIZARD_ATTEMPT_MS } from "@/lib/portalWizardMotion";
import { PortalCanvas } from "./PortalCanvas";
import "./PortalLogin.css";

export function PortalLogin({onEnter,direct=false}:{onEnter:()=>void;direct?:boolean}) {
  const [register,setRegister]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [active,setActive]=useState(false);
  const [available,setAvailable]=useState<boolean|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [confirmation,setConfirmation]=useState(false);
  const [line,setLine]=useState(0);
  const generation=useRef(0);
  const authenticated=useRef(false);
  const mounted=useRef(false);
  const setSession=useCallback((exists:boolean)=>{
    generation.current++;
    authenticated.current=exists;
    setActive(exists);
    if(exists){setMessage("");setConfirmation(false);}
  },[]);
  const enter=useCallback(()=>{if(authenticated.current)onEnter();},[onEnter]);

  useEffect(()=>{
    mounted.current=true;
    let client;
    try{client=getOnlineAuthClient();}catch{client=null;}
    setAvailable(Boolean(client));
    if(!client){
      setMessage("Az online bejelentkezés nincs konfigurálva ezen a címen. A bejelentkezés és a regisztráció jelenleg nem érhető el.");
      return ()=>{mounted.current=false;};
    }
    let alive=true;
    const initial=generation.current;
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{if(alive)setSession(Boolean(session));});
    void client.auth.getSession().then(({data,error})=>{
      if(!alive||generation.current!==initial)return;
      if(error){setMessage(accountErrorMessage(error.code));return;}
      setSession(Boolean(data.session));
    }).catch(()=>{if(alive&&generation.current===initial)setMessage("A kapcsolat nem érhető el. Próbáld újra.");});
    return ()=>{alive=false;mounted.current=false;subscription.unsubscribe();};
  },[setSession]);
  useEffect(()=>{if(active)return;const timer=window.setInterval(()=>setLine(nextWizardLine),WIZARD_ATTEMPT_MS);return ()=>window.clearInterval(timer);},[active]);
  useEffect(()=>{if(!active)return;if(direct){enter();return;}const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;const timer=window.setTimeout(enter,reduced?0:3500);return ()=>window.clearTimeout(timer);},[active,enter,direct]);

  async function login(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy||available!==true)return;
    const client=getOnlineAuthClient();
    if(!client){setAvailable(false);setMessage("A bejelentkezés nincs konfigurálva.");return;}
    setBusy(true);setMessage("");setConfirmation(false);
    try{
      const normalizedEmail=email.trim();
      const {data,error}=register
        ? await client.auth.signUp({email:normalizedEmail,password,options:{emailRedirectTo:window.location.origin+"/"}})
        : await client.auth.signInWithPassword({email:normalizedEmail,password});
      if(!mounted.current)return;
      if(error){
        setMessage(accountErrorMessage(error.code));
      }else if(data.session){
        // Use the real Auth response as well as auth-state events, so the portal
        // does not depend on the exact timing of the SDK's event dispatch.
        setSession(true);setPassword("");
      }else if(register){
        setPassword("");setConfirmation(true);
        setMessage("Ellenőrizd az e-mail-fiókodat (a levélszemét mappát is), majd erősítsd meg a címedet. Ezután jelentkezz be.");
      }else{
        setMessage("Nem jött létre bejelentkezési munkamenet. Próbáld újra.");
      }
    }
    catch{if(mounted.current)setMessage("A kapcsolat nem érhető el. Próbáld újra.");}
    finally{if(mounted.current)setBusy(false);}
  }
  async function resend(){
    if(busy||!confirmation||!email.trim())return;
    const client=getOnlineAuthClient();if(!client)return;
    setBusy(true);
    try{
      const {error}=await client.auth.resend({type:"signup",email:email.trim(),options:{emailRedirectTo:window.location.origin+"/"}});
      if(mounted.current)setMessage(error?accountErrorMessage(error.code):"Ha a fiók megerősítésre vár, elküldtük az új megerősítő levelet.");
    }catch{if(mounted.current)setMessage("A kapcsolat nem érhető el. Próbáld újra.");}
    finally{if(mounted.current)setBusy(false);}
  }
  function toggleRegister(){setRegister(!register);setMessage(available===false?"A bejelentkezés nincs konfigurálva.":"");setConfirmation(false);setPassword("");}
  return <main className="portal-login">
    <PortalCanvas active={active} onArrived={enter} dialogue={active?"Na végre! Tudtam, hogy működni fog!":WIZARD_LINES[line]}/>
    <section className="portal-login-panel">
      <h1>A kaland itt kezdődik</h1>
      {active&&<button type="button" className="portal-login-continue" onClick={enter}>Tovább a menübe</button>}
      {!active&&<form onSubmit={login} className="portal-login-form">
        <label>E-mail<input type="email" autoComplete="email" required disabled={busy||available===false} value={email} onChange={e=>{setEmail(e.target.value);setConfirmation(false);}}/></label>
        <label>Jelszó<input type="password" autoComplete={register?"new-password":"current-password"} minLength={register?8:undefined} required disabled={busy||available===false} value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <button type="submit" disabled={busy||available!==true}>{busy?"Folyamatban…":available===null?"Ellenőrzés…":register?"Regisztráció":"Portál aktiválása"}</button>
        {confirmation&&<button type="button" disabled={busy} onClick={resend}>Megerősítő levél újraküldése</button>}
        <button type="button" disabled={busy||available!==true} onClick={toggleRegister}>{register?"Már van fiókom":"Új fiók létrehozása"}</button>
      </form>}
      <p role="status" aria-live="polite">{message}</p>
    </section>
  </main>;
}
