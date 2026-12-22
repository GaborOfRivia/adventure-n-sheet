import { useMemo, useState } from "react";
import type { Character } from "@/lib/character";
import { spellDisplayName } from "@/lib/rules";
import {
  eldritchKnightCantripLimit,
  canReplaceEldritchKnightSelection,
  eldritchKnightCanPrepareSpell,
  eldritchKnightLevel,
  eldritchKnightMaximumSpellLevel,
  eldritchKnightPreparationLimit,
  manuallyPreparedEldritchKnightSpells,
  selectedEldritchKnightCantrips,
  replaceEldritchKnightSpell,
  toggleEldritchKnightSpell,
} from "@/lib/eldritch-knight-spellbook";
import type { SpellRule } from "@/types/rules";

interface EldritchKnightSpellbookProps {
  character: Character;
  spells: SpellRule[];
  onCharacterChange: (character: Character) => void;
  onCast: (spell: SpellRule, slotLevel?: number) => void;
  availableSlots: (spell: SpellRule) => number[];
}

function Details({ spell }: { spell: SpellRule }) {
  return (
    <div className="ddb-spellbook-details ddb-prepared-spell-details">
      <p>{spell.description || "Ehhez a varázslathoz még nincs leírás."}</p>
      <div className="ddb-spellbook-metadata">
        <span>Varázslási idő: {spell.castingTime}</span>
        <span>Hatótáv: {spell.range}</span>
        <span>Időtartam: {spell.duration ?? "—"}</span>
        <span>Összetevők: {[spell.components.verbal ? "V" : "", spell.components.somatic ? "S" : "", spell.components.material ? "M" : ""].filter(Boolean).join(", ") || "—"}{spell.components.material && spell.components.materialDescription ? ` · ${spell.components.materialDescription}` : ""}</span>
        <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
      </div>
    </div>
  );
}

export function EldritchKnightSpellbook({ character, spells, onCharacterChange, onCast, availableSlots }: EldritchKnightSpellbookProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [slotLevels, setSlotLevels] = useState<Record<string, number>>({});
  const [replacementTarget, setReplacementTarget] = useState<{ spellId: string; isCantrip: boolean } | null>(null);
  const level = eldritchKnightLevel(character);
  const cantrips = selectedEldritchKnightCantrips(character, spells);
  const prepared = manuallyPreparedEldritchKnightSpells(character, spells);
  const cantripLimit = eldritchKnightCantripLimit(level);
  const preparationLimit = eldritchKnightPreparationLimit(level);
  const maximumSpellLevel = eldritchKnightMaximumSpellLevel(level);
  const wizardSpells = useMemo(() => spells.filter((spell) =>
    [...(spell.classIds ?? []), ...(spell.classes ?? [])].some((id) => id.toLowerCase() === "wizard") &&
    (spell.level === 0 || eldritchKnightCanPrepareSpell(spell, level))
  ).sort((a, b) => a.level - b.level || spellDisplayName(a).localeCompare(spellDisplayName(b), "hu")),
  [spells, level]);
  const filtered = wizardSpells.filter((spell) => {
    const query = search.trim().toLocaleLowerCase("hu-HU");
    const matches = !query || [spellDisplayName(spell), spell.englishName, spell.description, spell.school]
      .some((value) => value?.toLocaleLowerCase("hu-HU").includes(query));
    return matches && (levelFilter === "all" || spell.level === Number(levelFilter)) &&
      (!replacementTarget || (replacementTarget.isCantrip ? spell.level === 0 : spell.level > 0));
  });
  const selected = wizardSpells.find((spell) => spell.id === selectedId);
  const selectedIds = new Set([...cantrips, ...prepared]);
  const displayName = spellDisplayName;
  const change = (spell: SpellRule) => {
    if (replacementTarget) {
      onCharacterChange(replaceEldritchKnightSpell(character, replacementTarget.spellId, spell, spells, replacementTarget.isCantrip));
      setReplacementTarget(null);
      setSelectedId("");
      return;
    }
    onCharacterChange(toggleEldritchKnightSpell(character, spell, spells));
  };
  const cast = (spell: SpellRule) => {
    const options = availableSlots(spell);
    onCast(spell, options.includes(slotLevels[spell.id] ?? spell.level) ? (slotLevels[spell.id] ?? spell.level) : options[0]);
  };

  return (
    <section className="ddb-cleric-spellbook" aria-label="Boszorkánylovag varázskönyve">
      <h3>Boszorkánylovag varázskönyve</h3>
      <p className="ddb-muted">Intelligenciával varázsolsz. Kizárólag a varázsló varázslistájáról választhatsz.</p>
      <div className="ddb-spellbook-toolbar">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Varázslat keresése név vagy leírás alapján…" aria-label="Boszorkánylovag varázslatok keresése" />
        <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} aria-label="Varázslatszint szűrése">
          <option value="all">Minden szint</option>
          <option value="0">Varázstrükkök</option>
          {Array.from({ length: maximumSpellLevel }, (_, index) => <option key={index + 1} value={String(index + 1)}>{index + 1}. szint</option>)}
        </select>
      </div>
      <div className="ddb-spellbook-limits">
        <span>Varázstrükkök: {cantrips.length}/{cantripLimit}</span>
        <span>Előkészített varázslatok: {prepared.length}/{preparationLimit}</span>
        <span>Varázslás: Intelligencia</span>
      </div>
      <section className="ddb-prepared-spells" aria-label="Kiválasztott varázstrükkök">
        <h4>Kiválasztott varázstrükkök</h4>
        {wizardSpells.filter((spell) => spell.level === 0 && cantrips.includes(spell.id)).map((spell) => (
          <div className="ddb-prepared-spell" key={spell.id}>
            <div className="ddb-prepared-spell-main"><strong>{displayName(spell)}</strong><small>Varázstrükk · {spell.school ?? "Iskola nincs megadva"}</small>
              <button type="button" className="ddb-spellbook-detail-button" onClick={() => setExpandedId(expandedId === spell.id ? null : spell.id)}>{expandedId === spell.id ? "Leírás elrejtése" : "Részletes leírás"}</button>
            </div><div className="ddb-prepared-spell-actions"><button type="button" onClick={() => onCast(spell)}>Elmondás</button>{canReplaceEldritchKnightSelection(character, true) && <button type="button" onClick={() => { setReplacementTarget({ spellId: spell.id, isCantrip: true }); setSelectedId(""); setLevelFilter("all"); }}>Csere</button>}</div>
            {expandedId === spell.id && <Details spell={spell} />}
          </div>
        ))}
        {!cantrips.length && <p className="ddb-muted">Még nincs kiválasztott varázstrükk.</p>}
      </section>
      <section className="ddb-prepared-spells" aria-label="Előkészített boszorkánylovag-varázslatok">
        <h4>Előkészített varázslatok</h4>
        {wizardSpells.filter((spell) => spell.level > 0 && prepared.includes(spell.id)).map((spell) => {
          const slots = availableSlots(spell);
          const chosenSlot = slots.includes(slotLevels[spell.id] ?? spell.level) ? (slotLevels[spell.id] ?? spell.level) : slots[0];
          return <div className="ddb-prepared-spell" key={spell.id}>
            <div className="ddb-prepared-spell-main"><strong>{displayName(spell)}</strong><small>{spell.level}. szint · {spell.school ?? "Iskola nincs megadva"} · Előkészítve</small>
              <button type="button" className="ddb-spellbook-detail-button" onClick={() => setExpandedId(expandedId === spell.id ? null : spell.id)}>{expandedId === spell.id ? "Leírás elrejtése" : "Részletes leírás"}</button>
            </div>
            {slots.length > 1 && <label className="ddb-field">Varázshely szintje
              <select value={String(chosenSlot ?? "")} onChange={(event) => setSlotLevels((current) => ({ ...current, [spell.id]: Number(event.target.value) }))}>
                {slots.map((slot) => <option key={slot} value={slot}>{slot}. szint</option>)}
              </select>
            </label>}
            <div className="ddb-prepared-spell-actions"><button type="button" disabled={!slots.length} onClick={() => cast(spell)}>Elmondás</button>{canReplaceEldritchKnightSelection(character, false) && <button type="button" onClick={() => { setReplacementTarget({ spellId: spell.id, isCantrip: false }); setSelectedId(""); setLevelFilter("all"); }}>Csere</button>}</div>
            {expandedId === spell.id && <Details spell={spell} />}
          </div>;
        })}
        {!prepared.length && <p className="ddb-muted">Még nincs előkészített varázslat.</p>}
      </section>
      <section className="ddb-prepared-spells ddb-compact-spell-picker" aria-label="Választható varázslatok">
        <h4>{replacementTarget ? "Cserevarázslat kiválasztása" : "Választható varázslatok"}</h4>
        {replacementTarget && <p className="ddb-muted">Válaszd ki, melyik varázslattal cseréled le a korábbit. A cserét szintlépésenként egyszer használhatod.</p>}
        <label className="ddb-field">Varázslat kiválasztása
          <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
            <option value="">Válassz varázslatot…</option>
            {filtered.map((spell) => <option key={spell.id} value={spell.id}>{displayName(spell)} · {spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"}</option>)}
          </select>
        </label>
        {selected && <div className="ddb-compact-spell-preview">
          <strong>{displayName(selected)}</strong><small>{selected.level === 0 ? "Varázstrükk" : selected.level + ". szint"} · {selected.school ?? "Iskola nincs megadva"}</small>
          <Details spell={selected} />
          <button type="button" disabled={replacementTarget ? (selectedIds.has(selected.id) || (replacementTarget.isCantrip ? selected.level !== 0 : selected.level === 0)) : (selectedIds.has(selected.id) || (selected.level === 0 ? cantrips.length >= cantripLimit : prepared.length >= preparationLimit))} onClick={() => change(selected)}>
            {replacementTarget ? "Csere végrehajtása" : selectedIds.has(selected.id) ? "Már kiválasztva" : selected.level === 0 ? "Varázstrükk kiválasztása" : "Előkészítés"}
          </button>
        </div>}
        {replacementTarget && <button type="button" onClick={() => setReplacementTarget(null)}>Mégse</button>}
        {!filtered.length && <p className="ddb-muted">Nincs a keresésnek megfelelő, jelenleg elérhető varázslat.</p>}
      </section>
    </section>
  );
}
