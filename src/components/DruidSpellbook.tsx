import { useMemo, useState } from "react";
import type { Character } from "@/lib/character";
import { spellDisplayName } from "@/lib/rules";
import {
  canCastDruidSpell,
  canReplaceDruidCantrip,
  druidAutomaticSpellIds,
  druidCantripLimit,
  druidCantripRangeWithPotentSpellcasting,
  druidClassLevel,
  druidPreparationLimit,
  isDruidSpell,
  preparedDruidSpells,
  selectedDruidCantrips,
  toggleDruidSpell,
} from "@/lib/druid-spellbook";
import type { SpellRule } from "@/types/rules";

interface DruidSpellbookProps {
  character: Character;
  spells: SpellRule[];
  onCharacterChange: (character: Character) => void;
  onCast: (spell: SpellRule) => void;
}

export function DruidSpellbook({ character, spells, onCharacterChange, onCast }: DruidSpellbookProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [expandedSpellId, setExpandedSpellId] = useState<string | null>(null);
  const [selectedAvailableSpellId, setSelectedAvailableSpellId] = useState("");
  const level = druidClassLevel(character);
  const automaticIds = druidAutomaticSpellIds(level, character.subclasses?.druid, character.druidLandType);
  const druidSpells = useMemo(
    () => spells.filter((spell) => isDruidSpell(spell) || automaticIds.includes(spell.id))
      .sort((a, b) => a.level - b.level || spellDisplayName(a).localeCompare(spellDisplayName(b), "hu")),
    [spells, automaticIds],
  );
  const cantrips = selectedDruidCantrips(character, spells);
  const prepared = preparedDruidSpells(character, spells, automaticIds);
  const cantripLimit = druidCantripLimit(level, character.druidPrimalOrder);
  const preparationLimit = druidPreparationLimit(level);
  const maxSpellLevel = Math.min(9, Math.floor((level + 1) / 2));
  const [editingPreparation, setEditingPreparation] = useState(false);
  const [draftPreparedIds, setDraftPreparedIds] = useState<string[]>([]);
  const filtered = druidSpells.filter((spell) => {
    if (spell.level > maxSpellLevel) return false;
    const query = search.trim().toLocaleLowerCase("hu-HU");
    const matches = !query || [spellDisplayName(spell), spell.englishName, spell.description, spell.school]
      .some((value) => value?.toLocaleLowerCase("hu-HU").includes(query));
    return matches && !automaticIds.includes(spell.id) &&
      (levelFilter === "all" || spell.level === Number(levelFilter));
  });
  const selectedIds = new Set([...cantrips, ...prepared, ...automaticIds]);
  const displayedPrepared = editingPreparation ? draftPreparedIds : prepared;

  function displayName(spell: SpellRule) {
    return spell.englishName ? `${spellDisplayName(spell)} (${spell.englishName})` : spellDisplayName(spell);
  }

  function toggleDraftPreparation(spellId: string) {
    setDraftPreparedIds((current) => current.includes(spellId)
      ? current.filter((id) => id !== spellId)
      : current.length < preparationLimit ? [...current, spellId] : current);
  }

  function confirmPreparation() {
    const druidSpellIds = new Set(druidSpells.filter((spell) => spell.level > 0).map((spell) => spell.id));
    onCharacterChange({
      ...character,
      preparedSpellIds: [
        ...(character.preparedSpellIds ?? []).filter((id) => !druidSpellIds.has(id)),
        ...draftPreparedIds,
      ],
      druidSpellPreparationAvailable: false,
    });
    setEditingPreparation(false);
  }

  return (
    <section className="ddb-cleric-spellbook" aria-label="Druida varázskönyve">
      <h3>Druida varázskönyve</h3>
      <p className="ddb-muted">Az előkészített varázslataidat hosszú pihenő után módosíthatod. Varázstrükkből druida-szintlépésenként egyet cserélhetsz.</p>
      <section className="ddb-prepared-spells" aria-label="Ősi rend választása">
        <h4>Ősi rend</h4>
        <label className="ddb-field">Válaszd ki a druida rendjét
          <select value={character.druidPrimalOrder ?? ""} disabled={Boolean(character.druidPrimalOrder)} onChange={(event) => onCharacterChange({
            ...character,
            druidPrimalOrder: (event.target.value || undefined) as Character["druidPrimalOrder"],
          })}>
            <option value="">Válassz…</option>
            <option value="magician">Mágus · +1 druida varázstrükk</option>
            <option value="warden">Őrző · hadi fegyverek és közepes páncélzat</option>
          </select>
        </label>
        {character.druidPrimalOrder && <p className="ddb-muted">A választott Ősi Rend: {character.druidPrimalOrder === "magician" ? "Mágus" : "Őrző"}. Ez a választás később nem módosítható.</p>}
      </section>
      {character.subclasses?.druid === "circle-of-the-land" && level >= 3 && (
        <section className="ddb-prepared-spells" aria-label="A Föld köre területtípus">
          <h4>A Föld köre · Területtípus</h4>
          <p className="ddb-muted">Hosszú pihenő végén válassz egy területtípust. A választott terület és az alacsonyabb szintek körvarázslatai mindig előkészítettek, és nem foglalják az előkészítési keretedet.</p>
          <label className="ddb-field">Választott terület
            <select
              value={character.druidLandType ?? ""}
              disabled={Boolean(character.druidLandType) && character.druidLandChoiceAvailable !== true}
              onChange={(event) => onCharacterChange({
                ...character,
                druidLandType: (event.target.value || undefined) as Character["druidLandType"],
                druidLandChoiceAvailable: false,
              })}
            >
              <option value="">Válassz területet…</option>
              <option value="arid">Száraz</option>
              <option value="polar">Sarki</option>
              <option value="temperate">Mérsékelt</option>
              <option value="tropical">Trópusi</option>
            </select>
          </label>
          {character.druidLandType && character.druidLandChoiceAvailable !== true
            ? <p className="ddb-muted">A területtípus a következő hosszú pihenő végéig rögzített.</p>
            : <p className="ddb-muted">A területtípus most kiválasztható.</p>}
        </section>
      )}
      <div className="ddb-spellbook-toolbar">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
          placeholder="Varázslat keresése név vagy leírás alapján…" aria-label="Druida varázslatok keresése" />
        <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} aria-label="Varázslatszint szűrése">
          <option value="all">Minden szint</option>
          <option value="0">Varázstrükkök</option>
          {Array.from({ length: 9 }, (_, index) => <option key={index + 1} value={String(index + 1)}>{index + 1}. szint</option>)}
        </select>
      </div>
      <div className="ddb-spellbook-limits">
        <span>Varázstrükkök: {cantrips.length}/{cantripLimit}</span>
        <span>Előkészített varázslatok: {prepared.length}/{preparationLimit}</span>
        <span>Bölcsesség módosító: {character.abilities.wis >= 10 ? "+" : ""}{Math.floor((character.abilities.wis - 10) / 2)}</span>
      </div>
      <section className="ddb-prepared-spells" aria-label="Mindig előkészített druida varázslatok">
        <h4>Mindig előkészítve</h4>
        <p className="ddb-muted">Ezek a varázslatok képességből vagy alosztályból adódnak, nem számítanak bele az előkészítési keretbe.</p>
        <div className="ddb-prepared-spell-list">
          {druidSpells.filter((spell) => automaticIds.includes(spell.id)).map((spell) => (
            <div className="ddb-prepared-spell" key={spell.id}>
              <div className="ddb-prepared-spell-main">
                <strong>{displayName(spell)}</strong>
                <small>{spell.level === 0 ? "Varázstrükk" : `${spell.level}. szint`} · {spell.school ?? "Iskola nincs megadva"}</small>
                {spell.description && <p>{spell.description}</p>}
              </div>
              <button type="button" onClick={() => onCast(spell)}>Elmondás</button>
            </div>
          ))}
        </div>
      </section>
      <section className="ddb-prepared-spells" aria-label="Kiválasztott druida varázstrükkök">
        <h4>Kiválasztott varázstrükkök</h4>
        {druidSpells.filter((spell) => spell.level === 0 && cantrips.includes(spell.id)).length ? (
          <div className="ddb-prepared-spell-list">
            {druidSpells.filter((spell) => spell.level === 0 && cantrips.includes(spell.id)).map((spell) => (
              <div className="ddb-prepared-spell" key={spell.id}>
                <div className="ddb-prepared-spell-main">
                  <strong>{displayName(spell)}</strong>
                  <small>Varázstrükk · {spell.school ?? "Iskola nincs megadva"}</small>
                  <button type="button" className="ddb-spellbook-detail-button"
                    aria-expanded={expandedSpellId === spell.id}
                    onClick={() => setExpandedSpellId(expandedSpellId === spell.id ? null : spell.id)}>
                    {expandedSpellId === spell.id ? "Leírás elrejtése" : "Részletes leírás"}
                  </button>
                  {expandedSpellId === spell.id && <p>{spell.description || "Ehhez a varázslathoz még nincs teljes leírás a tartalomcsomagban."}</p>}
                </div>
                <button type="button" onClick={() => onCast(spell)} disabled={!canCastDruidSpell(character, spell, automaticIds)}>Elmondás</button>
              </div>
            ))}
          </div>
        ) : <p className="ddb-muted">Még nincs kiválasztott varázstrükk.</p>}
        {!canReplaceDruidCantrip(character) && <p className="ddb-muted">Ebben a druida-szintben már lecserélted a varázstrükködet.</p>}
      </section>
      <section className="ddb-prepared-spells" aria-label="Előkészített druida varázslatok">
        <h4>Előkészített varázslatok</h4>
        {character.druidSpellPreparationAvailable && !editingPreparation && (
          <button type="button" onClick={() => {
            setDraftPreparedIds(prepared);
            setEditingPreparation(true);
          }}>Előkészítés módosítása</button>
        )}
        {editingPreparation && (
          <div className="ddb-inline-editor">
            <p>Válaszd ki a hosszú pihenő után előkészítendő varázslatokat ({draftPreparedIds.length}/{preparationLimit}).</p>
            <button type="button" disabled={draftPreparedIds.length !== preparationLimit} onClick={confirmPreparation}>Választás mentése</button>
            <button type="button" onClick={() => setEditingPreparation(false)}>Mégse</button>
          </div>
        )}
        {displayedPrepared.length ? (
          <div className="ddb-prepared-spell-list">
            {druidSpells.filter((spell) => spell.level > 0 && displayedPrepared.includes(spell.id)).map((spell) => (
              <div className="ddb-prepared-spell" key={spell.id}>
                <div className="ddb-prepared-spell-main"><strong>{displayName(spell)}</strong><small>{spell.level}. szint · {spell.school ?? "Iskola nincs megadva"}</small>{spell.description && <p>{spell.description}</p>}</div>
                <button type="button" onClick={() => onCast(spell)}>Elmondás</button>
              </div>
            ))}
          </div>
        ) : <p className="ddb-muted">Még nincs előkészített varázslat.</p>}
      </section>
      <section className="ddb-prepared-spells ddb-compact-spell-picker" aria-label="Druida varázslatlista">
        <h4>Választható varázslatok</h4>
        <label className="ddb-field">Varázslat kiválasztása
          <select value={selectedAvailableSpellId} onChange={(event) => setSelectedAvailableSpellId(event.target.value)}>
            <option value="">Válassz varázslatot…</option>
            {filtered.map((spell) => (
              <option key={spell.id} value={spell.id}>
                {displayName(spell)} · {spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"}
              </option>
            ))}
          </select>
        </label>
        {(() => {
          const spell = filtered.find((entry) => entry.id === selectedAvailableSpellId);
          if (!spell) return <p className="ddb-muted">Válassz egy varázslatot a teljes leírás megtekintéséhez.</p>;
          const selected = spell.level === 0 ? selectedIds.has(spell.id) : displayedPrepared.includes(spell.id);
          const locked = spell.id === "speak-with-animals";
          const full = spell.level === 0 ? cantrips.length >= cantripLimit : displayedPrepared.length >= preparationLimit;
          const canReplace = spell.level === 0 && canReplaceDruidCantrip(character);
          const canPrepare = spell.level === 0
            ? (!selected && !full) || (selected && canReplace)
            : editingPreparation && ((!selected && !full) || selected);
          return (
            <div className="ddb-compact-spell-preview">
              <strong>{displayName(spell)}</strong>
              <small>{spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"} · {spell.school ?? "Iskola nincs megadva"}</small>
              <div className="ddb-spellbook-details ddb-prepared-spell-details">
                <p>{spell.description || "Ehhez a varázslathoz még nincs teljes leírás a tartalomcsomagban."}</p>
                <div className="ddb-spellbook-metadata">
                  <span>Varázslási idő: {spell.castingTime}</span>
                  <span>Hatótáv: {spell.level === 0 ? druidCantripRangeWithPotentSpellcasting(spell.range, level, character.druidElementalFuryChoice) : spell.range}</span>
                  <span>Időtartam: {spell.duration ?? "—"}</span>
                  <span>Összetevők: {[spell.components.verbal ? "V" : "", spell.components.somatic ? "S" : "", spell.components.material ? "M" : ""].filter(Boolean).join(", ") || "—"}{spell.components.material && spell.components.materialDescription ? " · " + spell.components.materialDescription : ""}</span>
                  <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
                  {spell.ritual && <span>Rituálé: +10 perc, varázshely nélkül</span>}
                </div>
              </div>
              <button type="button" disabled={locked || !canPrepare}
                onClick={() => spell.level === 0
                  ? onCharacterChange(toggleDruidSpell(character, spell, spells, automaticIds))
                  : editingPreparation && toggleDraftPreparation(spell.id)}>
                {locked ? "Mindig előkészítve" : spell.level === 0 ? (selected ? "Csere szintlépéskor" : "Kiválasztás") : !editingPreparation ? "Előkészítés hosszú pihenő után" : selected ? "Eltávolítás az előkészítettek közül" : "Előkészítés"}
              </button>
              {spell.level > 0 && !editingPreparation && <small className="ddb-muted">A druida a varázslatait hosszú pihenő után készítheti elő.</small>}
            </div>
          );
        })()}
        {!filtered.length && <p className="ddb-muted">Nincs találat a jelenleg elérhető druida-varázslatok között.</p>}
      </section>
    </section>
  );
}
