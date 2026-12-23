import { useEffect, useRef, useState } from "react";
import { ArrowRight, Backpack, BookOpen, Dices, DoorOpen, Swords } from "lucide-react";
import "./AdventureEntrance.css";

export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
type Phase = "door" | "arriving" | "checkpoint" | "walking" | "menu";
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
  const [phase, setPhase] = useState<Phase>(initiallyEntered ? "menu" : "door");
  const [staticMode, setStaticMode] = useState(initiallyEntered);
  const video = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Keep the exact same video element alive from the opening through the checkpoint.
  const currentPhase = useRef(phase);
  currentPhase.current = phase;

  useEffect(() => {
    if (phase === "menu" || phase === "checkpoint") heading.current?.focus();
  }, [phase]);

  function finishWithoutVideo() {
    setStaticMode(true);
    video.current?.pause();
    setPhase(current => current === "arriving" ? "checkpoint" : current === "walking" ? "menu" : current);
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
      setPhase("menu");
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
    else if (currentPhase.current === "walking") setPhase("menu");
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
      setPhase("menu");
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
        {phase === "door" && (
          <button type="button" className="ans-door-target" onClick={enter} aria-label="Nyisd ki az ajtót – belépés">
            <span><DoorOpen size={19} aria-hidden="true" /> Belépés <ArrowRight size={17} aria-hidden="true" /></span>
          </button>
        )}
        {(phase === "arriving" || phase === "walking") && (
          <><button type="button" className="ans-skip" onClick={skip}>Átugrás</button>
          <span className="ans-sr-only" role="status">{phase === "arriving" ? "Belépés a fogadóba…" : "Útban a pulthoz…"}</span></>
        )}
        {phase === "checkpoint" && (
          <section className="ans-guard-panel" aria-label="Fogadó kidobója">
            <p className="ans-guard-name">A fogadó kidobója</p>
            <h1 ref={heading} tabIndex={-1}>„Állj, idegen!”</h1>
            <p>Jártál már nálunk, vagy új kalandor vagy? A fiókos belépés még készül, addig vendégként fogadlak.</p>
            <button type="button" className="ans-guest" onClick={continueAsGuest}>Belépés vendégként <ArrowRight size={19} aria-hidden="true" /></button>
          </section>
        )}
        {phase === "menu" && <div className="ans-hall">
          <header className="ans-hall-header">
            <p className="ans-hall-brand">Adventure’n’Sheet</p>
            <h1 ref={heading} tabIndex={-1}>A kaland itt kezdődik.</h1>
          </header>
          <nav className="ans-portal-grid" aria-label="Főmenü">
            {destinations.map(({ id, label, subtitle, icon: Icon }) => (
              <button type="button" className="ans-portal" key={id} onClick={() => onSelect(id)}>
                <Icon size={28} aria-hidden="true" />
                <span><strong>{label}</strong><small>{subtitle}</small></span>
                <ArrowRight size={18} aria-hidden="true" className="ans-portal-arrow" />
              </button>
            ))}
          </nav>
        </div>}
      </div>
    </main>
  );
}
