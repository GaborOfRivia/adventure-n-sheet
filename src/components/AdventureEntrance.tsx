import { useEffect, useRef, useState } from "react";
import { ArrowRight, Backpack, BookOpen, Dices, DoorOpen, Swords } from "lucide-react";
import { TavernScene } from "./TavernScene";
import "./AdventureEntrance.css";

export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
const destinations = [
  { id: "overview", label: "Karakterlap", subtitle: "Képességek és karakteralkotó", icon: BookOpen },
  { id: "combat", label: "Harc", subtitle: "Akciók és támadások", icon: Swords },
  { id: "equipment", label: "Felszerelés", subtitle: "Tárgyak és fegyverek", icon: Backpack },
  { id: "log", label: "Dobásnapló", subtitle: "A kaland dobásai", icon: Dices },
] as const;

export function AdventureEntrance({ initiallyEntered = false, onSelect }: {
  initiallyEntered?: boolean;
  onSelect: (destination: AdventureDestination) => void;
}) {
  const [phase, setPhase] = useState<"door" | "opening" | "arriving" | "checkpoint" | "walking" | "menu">(initiallyEntered ? "menu" : "door");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (phase !== "opening") return;
    const timeout = window.setTimeout(() => setPhase("arriving"), 1800);
    return () => window.clearTimeout(timeout);
  }, [phase]);
  useEffect(() => {
    if (phase === "menu" || phase === "checkpoint") heading.current?.focus();
  }, [phase]);

  function enter() {
    if (phase !== "door") return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setPhase(reducedMotion ? "checkpoint" : "opening");
  }

  // The text controls remain usable even when WebGL is slow or unavailable.
  useEffect(() => {
    if (phase !== "arriving" && phase !== "walking") return;
    const timeout = window.setTimeout(() => setPhase(phase === "arriving" ? "checkpoint" : "menu"), 5000);
    return () => window.clearTimeout(timeout);
  }, [phase]);
  function arrive() {
    setPhase(current => current === "arriving" ? "checkpoint" : current === "walking" ? "menu" : current);
  }
  function continueAsGuest() {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduced ? "menu" : "walking");
  }

  return (
    <main className="ans-home" data-phase={phase}>
      {phase === "door" || phase === "opening" ? (
        <div className="ans-entrance" aria-label="Adventure'n'Sheet bejárata">
          <div className="ans-entrance-backdrop" aria-hidden="true" />
          <div className="ans-entrance-photo">
            <div className="ans-doorway" aria-hidden="true" />
            <div className="ans-door-leaf" aria-hidden="true" />
            <button type="button" className="ans-door-target" onClick={enter}
              disabled={phase === "opening"} aria-label="Nyisd ki az ajtót – belépés">
              <span><DoorOpen size={19} aria-hidden="true" /> Belépés <ArrowRight size={17} aria-hidden="true" /></span>
            </button>
          </div>
          <div className="ans-vignette" aria-hidden="true" />
          {phase === "opening" && <button type="button" className="ans-skip" onClick={() => setPhase("checkpoint")}>Átugrás</button>}
          <span className="ans-sr-only" role="status">{phase === "opening" ? "Az ajtó nyílik…" : ""}</span>
        </div>
      ) : (
        <div className="ans-world">
          <TavernScene view={phase === "walking" || phase === "menu" ? "bar" : "guard"} onArrived={arrive} />
          {phase !== "menu" && <div className="ans-guard-portrait" aria-hidden="true">
            <img src="/adventure-orc-bouncer.jpg" alt="" width={1152} height={1536} />
          </div>}
          {(phase === "arriving" || phase === "walking") && <button type="button" className="ans-skip" onClick={arrive}>Átugrás</button>}
          {phase === "checkpoint" && (
            <section className="ans-guard-panel" aria-label="Fogadó kidobója">
              <p className="ans-guard-name">A fogadó kidobója</p>
              <h1 ref={heading} tabIndex={-1}>„Állj, idegen!”</h1>
              <p>Jártál már nálunk, vagy új kalandor vagy? A fiókos belépés még készül, addig vendégként fogadlak.</p>
              <button type="button" className="ans-guest" onClick={continueAsGuest}>Belépés vendégként <ArrowRight size={19} aria-hidden="true" /></button>
            </section>
          )}
          {phase === "menu" && <div className="ans-hall ans-hall--in-world">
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
      )}
    </main>
  );
}
