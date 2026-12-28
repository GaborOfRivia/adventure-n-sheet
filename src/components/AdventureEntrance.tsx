import {HeroHall} from "./HeroHall";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Backpack, ScrollText, Shield, Swords } from "lucide-react";
import { getOnlineAuthClient } from "@/lib/onlineAuthClient";
import { PortalLogin } from "./PortalLogin";
import { GameMasterRoom } from "./GameMasterRoom";
import "./AdventureEntrance.css";

export type AdventureRoom = "player" | "dm";
export type AdventureDestination = "overview" | "combat" | "equipment" | "log";
type Phase = "login" | "player" | "dm";

const destinations = [
  { id: "overview", label: "Karakterlap", hint: "A karaktered képességei és állapota", icon: Shield },
  { id: "combat", label: "Harc", hint: "Támadások és harci lehetőségek", icon: Swords },
  { id: "equipment", label: "Felszerelés", hint: "Tárgyak és készletek", icon: Backpack },
  { id: "log", label: "Dobásnapló", hint: "Korábbi kockadobások", icon: ScrollText },
] as const;

export function AdventureEntrance({ initiallyEntered = false, initialRoom = "dm", onSelect }: {
  initiallyEntered?: boolean;
  initialRoom?: AdventureRoom;
  onSelect: (destination: AdventureDestination, room?: AdventureRoom) => void;
}) {
  // Returning from a character sheet keeps the player in their own room.
  const [phase, setPhase] = useState<Phase>(initiallyEntered ? initialRoom : "login");
  const [signingOut, setSigningOut] = useState(false);
  const [hall,setHall]=useState(false);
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
        setHall(false);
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

  if (phase === "login") return <PortalLogin onEnter={enter} />;
  return (
    <main className="ans-home ans-menu" data-phase={phase} data-static="true">
      <div className="ans-cinema">
        {phase === "player" && <>
          <div className="ans-room-art ans-room-art--player" aria-hidden="true" />
          <section className="ans-hall ans-role-hall ans-player-hall" aria-label="Kalandorok főmenü">
            <button type="button" className="ans-role-return" onClick={() => setPhase("dm")}>
              <ArrowLeft size={17} aria-hidden="true" /> Vissza a szobába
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
        {notice && <p className="ans-menu-notice" role="status">{notice}</p>}
        {phase === "dm" && <>
          <GameMasterRoom heading={heading} onBack={signOut} onOpenCharacter={()=>setHall(true)} />
          {hall&&<HeroHall close={()=>setHall(false)} open={()=>{setHall(false);onSelect("overview","dm");}}/>}
        </>}
      </div>
    </main>
  );
}
