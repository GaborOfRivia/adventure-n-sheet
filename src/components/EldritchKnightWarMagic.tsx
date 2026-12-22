import React, { useState } from "react";
import type { Character, EldritchKnightAttackSource } from "@/lib/character";
import type { SpellRule } from "@/types/rules";
import { spellDisplayName } from "@/lib/rules";
import { eldritchKnightLevel } from "@/lib/eldritch-knight-spellbook";
import { canUseEldritchKnightAttackAction, canUseEldritchKnightImprovedWarMagic, canUseEldritchKnightWarMagic, eldritchKnightAttackActionRemaining, eldritchKnightAttackActionState, eldritchKnightAttackCount, isEldritchKnightImprovedWarMagicSpell, isEldritchKnightWarMagicCantrip } from "@/lib/eldritch-knight-war-magic";

export type EldritchKnightAttackChoice = EldritchKnightAttackSource | "extra";

export function EldritchKnightWarMagic({ character, spells, source, onSourceChange, onCast, onManualAttack, busy }: {
  character: Character;
  spells: SpellRule[];
  source: EldritchKnightAttackChoice;
  onSourceChange: (source: EldritchKnightAttackChoice) => void;
  onCast: (spell: SpellRule, source: EldritchKnightAttackSource, mode: "cantrip" | "improved") => void;
  onManualAttack: (source: EldritchKnightAttackSource) => void;
  busy: boolean;
}) {
  const [selectedId, setSelectedId] = useState("");
  const [selectedSpellId, setSelectedSpellId] = useState("");
  const cantrips = spells.filter(spell => isEldritchKnightWarMagicCantrip(character, spell)).sort((a, b) => a.name.localeCompare(b.name, "hu"));
  const selected = cantrips.find(spell => spell.id === selectedId);
  const improvedSpells = spells.filter(spell => isEldritchKnightImprovedWarMagicSpell(character, spell)).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "hu"));
  const selectedSpell = improvedSpells.find(spell => spell.id === selectedSpellId);
  const max = eldritchKnightAttackCount(eldritchKnightLevel(character));
  const sources: EldritchKnightAttackSource[] = character.fighterActionSurgeUsedThisTurn ? ["normal", "surge"] : ["normal"];
  return <section className="ddb-feature-controls" aria-label="Háborús mágia">
    <strong>Háborús mágia (War Magic)</strong>
    <small>Az egyik támadásod helyett egy 1 akciós Varázsló-varázstrükköt mondhatsz el; Támadás akciónként egyszer.</small>
    {character.fighterChampionTurnStarted !== true && <small role="status">A használathoz jelöld a saját köröd kezdetét a körkezelőben.</small>}
    {sources.map(item => {
      const remaining = eldritchKnightAttackActionRemaining(character, item);
      return <div key={item} className="ddb-inline-edit">
        <strong>{item === "normal" ? "Támadás akció" : "Akcióhullám · további Támadás akció"}</strong>
        <span>{max - remaining}/{max} támadás felhasználva · {eldritchKnightAttackActionState(character, item)?.warMagicUsed ? "varázstrükk felhasználva" : "varázstrükk elérhető"} · {eldritchKnightAttackActionState(character, item)?.improvedWarMagicUsed ? "Fejlesztett háborús mágia felhasználva" : "fejlesztett varázslat elérhető"}</span>
      </div>;
    })}
    <label className="ddb-inline-edit">A következő támadás forrása
      <select value={source} disabled={busy} onChange={event => onSourceChange(event.target.value as EldritchKnightAttackChoice)}>
        <option value="normal">Normál Támadás akció</option>
        {sources.includes("surge") && <option value="surge">Akcióhullám · Támadás akció</option>}
        <option value="extra">Külön engedélyezett extra támadás (pl. Nick, Gyorsítás)</option>
      </select>
    </label>
    {source === "extra" ? <small>A külön engedélyezett támadás nem használja a normál támadáskeretet, és nem cserélhető le Háborús mágiával. A jogosultságát kézzel ellenőrizd.</small> : <>
      <label className="ddb-inline-edit">Varázstrükk a támadás helyett
        <select value={selectedId} onChange={event => setSelectedId(event.target.value)} disabled={busy}>
          <option value="">Válassz ismert varázstrükköt…</option>
          {cantrips.map(spell => <option key={spell.id} value={spell.id}>{spellDisplayName(spell)}</option>)}
        </select>
      </label>
      {selected && <details><summary>Varázstrükk leírása</summary><p>{selected.description}</p></details>}
      {selected?.id === "true-strike" && <small>Az Igaz csapás saját fegyveres támadását a varázstrükk részeként, Intelligenciával kezeld; nem fogyaszt még egy támadást.</small>}
      {!cantrips.length && <small>Először válassz megfelelő varázstrükköt a Boszorkánylovag varázskönyvében.</small>}
      <button type="button" disabled={busy || !selected || !canUseEldritchKnightWarMagic(character, selected, source)} onClick={() => { if (selected) onCast(selected, source, "cantrip"); }}>Elmondás · 1 támadás helyett</button>
      {eldritchKnightLevel(character) >= 18 && <>
        <small>Fejlesztett háborús mágia: egy ismert 1. vagy 2. szintű, egyakciós Varázsló-varázslattal két támadást helyettesíthetsz; a varázshelyet elköltöd.</small>
        <label className="ddb-inline-edit">Varázslat két támadás helyett
          <select value={selectedSpellId} onChange={event => setSelectedSpellId(event.target.value)} disabled={busy}>
            <option value="">Válassz előkészített varázslatot…</option>
            {improvedSpells.map(spell => <option key={spell.id} value={spell.id}>{spellDisplayName(spell)} · {spell.level}. szint</option>)}
          </select>
        </label>
        {selectedSpell && <details><summary>Varázslat leírása</summary><p>{selectedSpell.description}</p></details>}
        {!improvedSpells.length && <small>Nincs kiválasztott, használható 1. vagy 2. szintű Varázsló-varázslat.</small>}
        <button type="button" disabled={busy || !selectedSpell || !canUseEldritchKnightImprovedWarMagic(character, selectedSpell, source)} onClick={() => { if (selectedSpell) onCast(selectedSpell, source, "improved"); }}>Elmondás · 2 támadás helyett</button>
      </>}
      <button type="button" className="ddb-secondary-button" disabled={busy || !canUseEldritchKnightAttackAction(character, source)} onClick={() => onManualAttack(source)}>Más, kézzel kezelt támadás jelölése</button>
      <small>A támadáslista normál dobásai automatikusan fogyasztják a kiválasztott akció támadáskeretét.</small>
    </>}
  </section>;
}
