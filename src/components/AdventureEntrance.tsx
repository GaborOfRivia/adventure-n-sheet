import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Backpack, BookOpen, Dices, DoorOpen, Swords } from "lucide-react";
import { TavernScene } from "./TavernScene";
import { GameMasterRoom } from "./GameMasterRoom";
import { DMPortalTransition } from "./DMPortalTransition";
import "./AdventureEntrance.css";

export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
type Phase = "door" | "arriving" | "checkpoint" | "walking" | "counter" | "to-player" | "to-dm" | "player" | "dm";
type Role = "player" | "dm";
const CHECKPOINT = 5;
const destinations = [
  { id: "overview", label: "Karakterlap", subtitle: "Képességek és karakteralkotó", icon: BookOpen },
  { id: "combat", label: "Harc", subtitle: "Akciók és támadások", icon: Swords },
  { id: "equipment", label: "Felszerelés", subtitle: "Tárgyak és fegyverek", icon: Backpack },
  { id: "log", label: "Dobásnapló", subtitle: "A kaland dobásai", icon: Dices },
] as const;
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

export function AdventureEntrance({ initiallyEntered = false, onSelect }: {
  initiallyEntered?: boolean;
  onSelect: (destination: AdventureDestination) => void;
}) {
  const [phase, setPhase] = useState<Phase>(initiallyEntered ? "player" : "door");
  const [staticMode, setStaticMode] = useState(initiallyEntered);
  const [liveTavern, setLiveTavern] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Keep the exact same video element alive from the opening through the checkpoint.
  const currentPhase = useRef(phase);
  currentPhase.current = phase;

  useEffect(() => {
    if (phase === "counter" || phase === "player" || phase === "dm" || phase === "checkpoint") heading.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (phase !== "to-player") return;
    const timer = window.setTimeout(() => setPhase("player"), 1250);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "checkpoint" && phase !== "counter") return;
    for (const src of ["/adventure-role-counter.webp", "/adventure-dungeon.webp", "/adventure-dm-portal-room.webp"]) {
      const image = new Image(); image.src = src;
    }
  }, [phase]);

  function chooseRole(role: Role) {
    if (phase !== "counter") return;
    setPhase(reducedMotion() ? role : role === "player" ? "to-player" : "to-dm");
  }
  function returnToCounter() { setPhase("counter"); }

  function finishWithoutVideo() {
    setStaticMode(true);
    video.current?.pause();
    setPhase(current => current === "arriving" ? "checkpoint" : current === "walking" ? "counter" : current);
  }
  useEffect(() => {
    if (phase !== "arriving" && phase !== "walking") return;
    // A missing/stalled media request never blocks the guest or menu controls.
    const timeout = window.setTimeout(finishWithoutVideo, 20000);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  function play() {
    const element = video.current;
    if (!element) { finishWithoutVideo(); return; }
    try {
      void element.play().catch(finishWithoutVideo);
    } catch { finishWithoutVideo(); }
  }

  function enter() {
    if (phase !== "door") return;
    if (staticMode || reducedMotion()) {
      setStaticMode(true);
      setPhase("checkpoint");
      return;
    }
    setPhase("arriving");
    play();
  }

  function checkpoint() {
    if (currentPhase.current !== "arriving") return;
    const element = video.current;
    if (element) {
      element.pause();
      try { element.currentTime = CHECKPOINT; } catch { setStaticMode(true); }
    }
    setPhase("checkpoint");
  }

  function continueAsGuest() {
    if (staticMode || reducedMotion()) {
      setStaticMode(true);
      setPhase("counter");
      return;
    }
    setPhase("walking");
    play();
  }

  function handleTimeUpdate() {
    if (currentPhase.current === "arriving" && (video.current?.currentTime ?? 0) >= CHECKPOINT) checkpoint();
  }

  function handleEnded() {
    if (currentPhase.current === "arriving") checkpoint();
    else if (currentPhase.current === "walking") setPhase("counter");
  }

  function skip() {
    if (phase === "arriving") {
      // The exact checkpoint frame is always available, even before media metadata loads.
      setStaticMode(true);
      video.current?.pause();
      setPhase("checkpoint");
    } else if (phase === "walking") {
      video.current?.pause();
      setStaticMode(true);
      setPhase("counter");
    }
  }

  return (
    <main className="ans-home" data-phase={phase} data-static={staticMode}>
      <div className="ans-cinema">
        <div className="ans-cinema-backdrop" aria-hidden="true" />
        <div className="ans-cinema-frame" aria-hidden="true">
          <div className="ans-cinema-still" />
          {!initiallyEntered && <video ref={video} className="ans-cinema-video"
            src="/adventure-intro.mp4" poster="/adventure-intro-poster.webp"
            preload="auto" muted playsInline disablePictureInPicture
            onTimeUpdate={handleTimeUpdate} onEnded={handleEnded} onError={finishWithoutVideo} />}
        </div>
        {liveTavern && (phase === "checkpoint" || phase === "counter") && <div style={{ position: "absolute", inset: 0, zIndex: -1, overflow: "hidden" }}><TavernScene view={phase === "checkpoint" ? "guard" : "bar"} onArrived={() => {}} /></div>}
        {phase === "door" && (
          <><button type="button" className="ans-skip" style={{ top: 72 }} onClick={() => { setLiveTavern(true); setStaticMode(true); setPhase("checkpoint"); }}>Élő fogadó (próba)</button><button type="button" className="ans-skip" onClick={() => { setStaticMode(true); setPhase("checkpoint"); }}>Gyors belépés</button>
          <button type="button" className="ans-door-target" onClick={enter} aria-label="Nyisd ki az ajtót – belépés">
            <span><DoorOpen size={19} aria-hidden="true" /> Belépés <ArrowRight size={17} aria-hidden="true" /></span>
          </button></>
        )}
        {(phase === "arriving" || phase === "walking") && (
          <><button type="button" className="ans-skip" onClick={skip}>Átugrás</button>
          <span className="ans-sr-only" role="status">{phase === "arriving" ? "Belépés a fogadóba…" : "Útban a pulthoz…"}</span></>
        )}
        {phase === "checkpoint" && (
          <section className="ans-guard-panel" aria-label="Fogadó kidobója">
            <p className="ans-guard-name">A fogadó kidobója</p>
            <h1 ref={heading} tabIndex={-1}>„Állj, idegen!”</h1>
            <p>Jártál már nálunk? A vendégkönyvet épp egy goblin rendezgeti. Addig vendégként fogadlak.</p>
            <button type="button" className="ans-guest" onClick={continueAsGuest}>Belépés vendégként <ArrowRight size={19} aria-hidden="true" /></button>
          </section>
        )}
        {(phase === "counter" || phase === "to-player") && (
          <section className="ans-role-picker" aria-label="Szerepválasztás">
            <h1 ref={heading} tabIndex={-1}>Melyik utat választod?</h1>
            <div className="ans-role-stage">
              <img src="/adventure-role-counter.webp" alt="" width={1280} height={960} style={liveTavern ? { opacity: 0 } : undefined} />
              <button type="button" className="ans-role-button ans-role-button--player" disabled={phase !== "counter"} onClick={() => chooseRole("player")}>
                <span>Kalandor <ArrowRight size={17} aria-hidden="true" /></span>
              </button>
              <button type="button" className="ans-role-button ans-role-button--dm" disabled={phase !== "counter"} onClick={() => chooseRole("dm")}>
                <span>Játékmester <ArrowRight size={17} aria-hidden="true" /></span>
              </button>
            </div>
            {phase !== "counter" && <button className="ans-skip" type="button" onClick={() => setPhase("player")}>Átugrás</button>}
            <span className="ans-sr-only" role="status">{phase === "to-player" ? "Útban a kazamatába…" : ""}</span>
          </section>
        )}
        {phase === "player" && <div className="ans-hall ans-role-hall">
          <button type="button" className="ans-role-return" onClick={returnToCounter}><ArrowLeft size={17} aria-hidden="true" /> Vissza a pulthoz</button>
          <header className="ans-hall-header">
            <p className="ans-hall-brand">Adventure’n’Sheet</p>
            <h1 ref={heading} tabIndex={-1}>Kalandorok kazamatája</h1>
          </header>
          <nav className="ans-portal-grid" aria-label="Kalandor főmenü">
            {destinations.map(({ id, label, subtitle, icon: Icon }) => (
              <button type="button" className="ans-portal" key={id} onClick={() => onSelect(id)}>
                <Icon size={28} aria-hidden="true" />
                <span><strong>{label}</strong><small>{subtitle}</small></span>
                <ArrowRight size={18} aria-hidden="true" className="ans-portal-arrow" />
              </button>
            ))}
          </nav>
        </div>}
        {phase === "to-dm" && <DMPortalTransition onFinish={()=>setPhase("dm")} />}
        {phase === "dm" && <GameMasterRoom heading={heading} onBack={returnToCounter} />}
      </div>
    </main>
  );
}
