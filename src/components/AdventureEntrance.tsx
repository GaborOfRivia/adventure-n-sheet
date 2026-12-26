import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Backpack, LogOut, Map, ScrollText, Shield, Swords } from "lucide-react";
import { getOnlineAuthClient } from "@/lib/onlineAuthClient";
import { PortalLogin } from "./PortalLogin";
import { GameMasterRoom } from "./GameMasterRoom";
import "./AdventureEntrance.css";

export type AdventureRoom = "player" | "dm";
export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
type Phase = "login" | "roles" | "player" | "dm";

const destinations = [
  { id: "overview", label: "Karakterlap", hint: "A karaktered képességei és állapota", icon: Shield },
  { id: "combat", label: "Harc", hint: "Támadások és harci lehetőségek", icon: Swords },
  { id: "equipment", label: "Felszerelés", hint: "Tárgyak és készletek", icon: Backpack },
  { id: "log", label: "Dobásnapló", hint: "Korábbi kockadobások", icon: ScrollText },
] as const;

export function AdventureEntrance({ initiallyEntered = false, initialRoom = "player", onSelect }: {
  initiallyEntered?: boolean;
  initialRoom?: AdventureRoom;
  onSelect: (destination: AdventureDestination, room?: AdventureRoom) => void;
}) {
  // Returning from a character sheet keeps the player in their own room.
  const [phase, setPhase] = useState<Phase>(initiallyEntered ? initialRoom : "login");
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const enter = useCallback(() => setPhase(previous => previous === "login" ? "dm" : previous), []);
  const inMenu = phase !== "login";

  useEffect(() => {
    if (inMenu) heading.current?.focus();
  }, [phase, inMenu]);

  useEffect(() => {
    if (!inMenu) return;
    const client = getOnlineAuthClient();
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setNotice("");
        setPhase("login");
      }
    });
    return () => subscription.unsubscribe();
  }, [inMenu]);

  async function signOut() {
    const client = getOnlineAuthClient();
    if (!client || signingOut) return;
    setSigningOut(true);
    setNotice("");
    try {
      const { error } = await client.auth.signOut();
      if (error) setNotice("A kijelentkezés nem sikerült. Próbáld újra.");
      else setPhase("login");
    } catch {
      setNotice("A kijelentkezés nem sikerült. Próbáld újra.");
    } finally {
      setSigningOut(false);
    }
  }

  if (phase === "login") return <PortalLogin onEnter={enter} direct />;
  return (
    <main className="ans-home ans-menu" data-phase={phase} data-static="true">
      <div className="ans-cinema">
        {phase === "roles" && (
          <section className="ans-role-hub" aria-label="Szerepválasztás">
            <header className="ans-menu-topbar">
              <span className="ans-menu-brand">Adventure’n’Sheet</span>
              <button type="button" className="ans-menu-signout" onClick={signOut} disabled={signingOut}>
                <LogOut size={18} aria-hidden="true" /> {signingOut ? "Kijelentkezés…" : "Kijelentkezés"}
              </button>
            </header>
            <div className="ans-role-choice">
              <h1 ref={heading} tabIndex={-1}>Melyik szerepet választod?</h1>
              <div className="ans-role-cards">
                <button type="button" className="ans-role-card ans-role-card--player" onClick={() => setPhase("player")}>
                  <span className="ans-role-card-art" aria-hidden="true" />
                  <span className="ans-role-card-body">
                    <Swords size={30} aria-hidden="true" />
                    <strong>Kalandorok</strong>
                    <small>Karakterlap, harc, felszerelés és dobások.</small>
                    <span className="ans-role-card-enter">Belépés <ArrowRight size={17} aria-hidden="true" /></span>
                  </span>
                </button>
                <button type="button" className="ans-role-card ans-role-card--dm" onClick={() => setPhase("dm")}>
                  <span className="ans-role-card-art" aria-hidden="true" />
                  <span className="ans-role-card-body">
                    <Map size={30} aria-hidden="true" />
                    <strong>Játékmester</strong>
                    <small>Terepasztal, kampányjegyzetek és jelenetek.</small>
                    <span className="ans-role-card-enter">Belépés <ArrowRight size={17} aria-hidden="true" /></span>
                  </span>
                </button>
              </div>
              {notice && <p className="ans-menu-notice" role="status">{notice}</p>}
            </div>
          </section>
        )}
        {phase === "player" && <>
          <div className="ans-room-art ans-room-art--player" aria-hidden="true" />
          <section className="ans-hall ans-role-hall ans-player-hall" aria-label="Kalandorok főmenü">
            <button type="button" className="ans-role-return" onClick={() => setPhase("roles")}>
              <ArrowLeft size={17} aria-hidden="true" /> Szerepválasztás
            </button>
            <header className="ans-hall-header">
              <h1 ref={heading} tabIndex={-1}>A kalandorok terme</h1>
            </header>
            <div className="ans-portal-grid ans-player-destinations">
              {destinations.map(({ id, label, hint, icon: Icon }) => (
                <button key={id} type="button" className="ans-portal" onClick={() => onSelect(id)}>
                  <Icon size={28} aria-hidden="true" />
                  <span><strong>{label}</strong><small>{hint}</small></span>
                  <ArrowRight className="ans-portal-arrow" size={20} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        </>}
        {phase === "dm" && <>
          <GameMasterRoom heading={heading} onBack={() => setPhase("roles")} onOpenCharacter={()=>onSelect("overview","dm")} />
        </>}
      </div>
    </main>
  );
}
