import { useState, type Dispatch, type SetStateAction } from "react";
import type { Character } from "@/lib/character";
import { markEldritchStrikeTarget } from "@/lib/eldritch-strike";
import { hasIncapacitatingCondition } from "@/lib/engine";
import { eldritchKnightLevel } from "@/lib/eldritch-knight-spellbook";
import { bindEldritchKnightWeapon, eldritchKnightArcaneChargeAvailable, eldritchKnightBondedWeapons, eldritchKnightDisarmProtected, summonEldritchKnightWeapon, useEldritchKnightArcaneCharge } from "@/lib/eldritch-knight-combat";

export function EldritchKnightCombat({ character, setCharacter }: { character: Character; setCharacter: Dispatch<SetStateAction<Character>> }) {
  const [weaponId, setWeaponId] = useState("");
  const [replaceId, setReplaceId] = useState("");
  const [ritualConfirmed, setRitualConfirmed] = useState(false);
  const [samePlane, setSamePlane] = useState(false);
  const [distance, setDistance] = useState("");
  const [destinationConfirmed, setDestinationConfirmed] = useState(false);
  const [timing, setTiming] = useState<"before" | "after">("before");
  const [notice, setNotice] = useState("");
  const [eldritchTarget, setEldritchTarget] = useState("");
  const level = eldritchKnightLevel(character);
  const bonded = eldritchKnightBondedWeapons(character);
  const choices = (character.equipment ?? []).filter(item => item.kind === "weapon" && item.quantity === 1 && !bonded.some(bond => bond.id === item.id));
  const unable = character.hp.current <= 0 || hasIncapacitatingCondition(character.conditions);
  const charge = eldritchKnightArcaneChargeAvailable(character);
  if (character.subclasses?.fighter !== "eldritch-knight" || level < 3) return null;
  return <section className="ddb-feature-controls" aria-label="Boszorkánylovag harci képességei">
    <strong>Fegyverkötés · {bonded.length}/2</strong>
    {bonded.map(item => <div key={item.id} className="ddb-feature-controls">
      <strong>{item.name}</strong>
      <small>{eldritchKnightDisarmProtected(character, item.id) ? "Lefegyverzés ellen védett." : "A lefegyverzés elleni védelem jelenleg nem aktív."}</small>
      <button type="button" disabled={!samePlane || unable || character.turnActionUsage?.bonusAction === true} onClick={() => {
        setCharacter(current => summonEldritchKnightWeapon(current, item.id, samePlane));
        setSamePlane(false);
        setNotice(item.name + ": kézbe idézés jelölve; a térképen a fegyver helyét kézzel vezesd.");
      }}>Kézbe idézés · bónuszakció</button>
    </div>)}
    {bonded.length > 0 && <label className="ddb-inline-edit"><input type="checkbox" checked={samePlane} onChange={event => setSamePlane(event.target.checked)} /> Az idézendő fegyver ugyanazon a létsíkon van.</label>}
    <label className="ddb-inline-edit">Kötendő fegyver
      <select value={weaponId} onChange={event => { setWeaponId(event.target.value); setRitualConfirmed(false); }}>
        <option value="">Válassz fegyvert…</option>
        {choices.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    {!choices.length && <small>A felszereléshez adj hozzá egyedi, egy darabos fegyverbejegyzést.</small>}
    {bonded.length === 2 && <label className="ddb-inline-edit">Megszüntetendő korábbi kötés
      <select value={replaceId} onChange={event => setReplaceId(event.target.value)}>
        <option value="">Válassz korábbi fegyvert…</option>
        {bonded.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>}
    <label className="ddb-inline-edit"><input type="checkbox" checked={ritualConfirmed} onChange={event => setRitualConfirmed(event.target.checked)} /> Az egyórás szertartás befejeződött, a fegyver végig elérhető volt és megérintetted. Más Harcos nem kötődik hozzá, és más nem hangolódott rá.</label>
    <button type="button" disabled={unable || !ritualConfirmed || !choices.some(item => item.id === weaponId) || (bonded.length === 2 && !bonded.some(item => item.id === replaceId))}
      onClick={() => {
        setCharacter(current => bindEldritchKnightWeapon(current, weaponId, ritualConfirmed, replaceId));
        setWeaponId(""); setReplaceId(""); setRitualConfirmed(false);
        setNotice("A fegyverkötés rögzítve.");
      }}>Fegyverkötés rögzítése</button>
    {level >= 10 && <div className="ddb-feature-controls">
      <strong>Eldritch Strike</strong>
      <small>Fegyveres találat után jelöld meg a célpontot. A következő, ellene irányuló varázslatmentőjét a KM hátránnyal dobatja; a jelölés a következő saját köröd végéig él.</small>
      <label className="ddb-inline-edit">Találatot kapott célpont<input value={eldritchTarget} onChange={event => setEldritchTarget(event.target.value)} placeholder="Célpont neve" /></label>
      <button type="button" disabled={!eldritchTarget.trim() || unable} onClick={() => { setCharacter(current => markEldritchStrikeTarget(current, eldritchTarget)); setNotice(eldritchTarget.trim() + " megjelölve Eldritch Strike-kal."); setEldritchTarget(""); }}>Fegyveres találat rögzítése</button>
      {(character.fighterEldritchStrikeTargets ?? []).map(mark => <small key={mark.name}>{mark.name} · hátrány a következő varázslat elleni mentőre · {mark.turnStartsRemaining === 2 ? "a jelenlegi és a következő körödben" : "a következő köröd végéig"}</small>)}
    </div>}
    {level >= 15 && <div className="ddb-feature-controls">
      <strong>Arkán roham</strong>
      <small>{character.fighterEldritchKnightArcaneChargeUsedThisTurn ? "Ebben a körben felhasználtad." : charge ? "Az Akcióhullám után elérhető." : "Az Akcióhullám aktiválása szükséges."} A teleportálás nem fogyaszt további akciót.</small>
      {charge && <>
        <label className="ddb-inline-edit">Távolság (láb)<input type="number" min="0" max="30" step="any" value={distance} onChange={event => { setDistance(event.target.value); setDestinationConfirmed(false); }} /></label>
        <label className="ddb-inline-edit">Időzítés<select value={timing} onChange={event => setTiming(event.target.value as "before" | "after")}><option value="before">A további akció előtt</option><option value="after">A további akció után</option></select></label>
        <label className="ddb-inline-edit"><input type="checkbox" checked={destinationConfirmed} onChange={event => setDestinationConfirmed(event.target.checked)} /> A célhely látható és szabad.</label>
        <button type="button" disabled={!destinationConfirmed || !distance.trim() || !Number.isFinite(Number(distance)) || Number(distance) < 0 || Number(distance) > 30} onClick={() => {
          setCharacter(current => useEldritchKnightArcaneCharge(current, Number(distance), destinationConfirmed));
          setNotice("Arkán roham: " + distance + " láb teleportálás a további akció " + (timing === "before" ? "előtt" : "után") + ". A token mozgatását kézzel végezd.");
          setDistance(""); setDestinationConfirmed(false);
        }}>Teleportálás jelölése</button>
      </>}
    </div>}
    {notice && <small role="status">{notice}</small>}
  </section>;
}
